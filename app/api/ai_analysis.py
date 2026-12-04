
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.services.ai_analysis_service import analyze_and_save_finding

router = APIRouter(
    prefix="/ai",
    tags=["AI Analysis"]
)


@router.post("/findings/{finding_id}/analyze")
def analyze_security_finding(
    finding_id: int,
    db: Session = Depends(get_db)
):
    try:
        finding = analyze_and_save_finding(db, finding_id)

        return {
            "message": "AI analysis completed successfully",
            "finding_id": finding.id,
            "title": finding.title,
            "severity": finding.severity,
            "ai_explanation": finding.ai_explanation,
            "ai_impact": finding.ai_impact,
            "ai_recommendation": finding.ai_recommendation
        }

    except ValueError as exc:
        raise HTTPException(
            status_code=404,
            detail=str(exc)
        )

    except RuntimeError as exc:
        raise HTTPException(
            status_code=503,
            detail=str(exc)
        )

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"AI analysis failed: {str(exc)}"
        )
