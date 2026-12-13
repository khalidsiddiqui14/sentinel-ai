from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.finding import Finding
from app.models.project import Project
from app.models.scan import Scan
from app.models.user import User
from app.schemas.project import ProjectCreate, ProjectResponse

router = APIRouter(prefix="/projects", tags=["Projects"])


def _own_project(db: Session, project_id: int, user: User):
    return db.query(Project).filter(
        Project.id == project_id,
        Project.owner_id == user.id,
    ).first()


@router.post("/", response_model=ProjectResponse, status_code=status.HTTP_201_CREATED)
def create_project(
    project_data: ProjectCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    new_project = Project(
        name=project_data.name.strip(),
        repository_url=str(project_data.repository_url),
        owner_id=current_user.id,
    )
    db.add(new_project)
    db.commit()
    db.refresh(new_project)
    return new_project


@router.get("/count")
def get_project_count(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    total = db.query(Project).filter(Project.owner_id == current_user.id).count()
    return {"total_projects": total}


@router.get("/", response_model=list[ProjectResponse])
def get_projects(
    skip: int = Query(0, ge=0),
    limit: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return (
        db.query(Project)
        .filter(Project.owner_id == current_user.id)
        .order_by(Project.id.asc())
        .offset(skip)
        .limit(limit)
        .all()
    )


@router.put("/{project_id}", response_model=ProjectResponse)
def update_project(
    project_id: int,
    project_data: ProjectCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    project = _own_project(db, project_id, current_user)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    project.name = project_data.name.strip()
    project.repository_url = str(project_data.repository_url)
    db.commit()
    db.refresh(project)
    return project


@router.delete("/{project_id}")
def delete_project(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    project = _own_project(db, project_id, current_user)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    try:
        scan_ids = [s.id for s in db.query(Scan.id).filter(Scan.project_id == project.id)]
        if scan_ids:
            db.query(Finding).filter(Finding.scan_id.in_(scan_ids)).delete(
                synchronize_session=False
            )
            db.query(Scan).filter(Scan.id.in_(scan_ids)).delete(
                synchronize_session=False
            )
        db.delete(project)
        db.commit()
    except Exception:
        db.rollback()
        raise HTTPException(status_code=500, detail="Project delete nahi ho paya")

    return {"message": "Project deleted successfully"}