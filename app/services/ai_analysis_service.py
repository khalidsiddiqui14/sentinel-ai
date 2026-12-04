
from sqlalchemy.orm import Session

from app.models.finding import Finding
from app.services.ai_analyzer import analyze_finding


def analyze_and_save_finding(
    db: Session,
    finding_id: int
) -> Finding:
    finding = db.query(Finding).filter(
        Finding.id == finding_id
    ).first()

    if finding is None:
        raise ValueError(f"Finding with ID {finding_id} not found")

    try:
        ai_result = analyze_finding(finding)

        finding.ai_explanation = ai_result["ai_explanation"]
        finding.ai_impact = ai_result["ai_impact"]
        finding.ai_recommendation = ai_result["ai_recommendation"]

        db.commit()
        db.refresh(finding)

        return finding

    except Exception:
        db.rollback()
        raise
