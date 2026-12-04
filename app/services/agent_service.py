from sqlalchemy.orm import Session

from app.models.finding import Finding
from app.agents.security_workflow import run_security_workflow


def analyze_finding_with_agents(
    db: Session,
    finding_id: int
) -> dict:

    finding = db.query(Finding).filter(
        Finding.id == finding_id
    ).first()

    if finding is None:
        raise ValueError(
            f"Finding with ID {finding_id} not found"
        )

    finding_data = {
        "finding_id": finding.id,
        "title": finding.title,
        "severity": finding.severity,
        "description": finding.description or "",
        "file_path": finding.file_path or "",
        "line_number": finding.line_number or 0,
        "analysis": "",
        "research_context": "",
        "verification": "",
        "final_report": "",
        "errors": []
    }

    result = run_security_workflow(finding_data)

    finding.agent_analysis = result.get("analysis", "")
    finding.agent_research = result.get("research_context", "")
    finding.agent_verification = result.get("verification", "")
    finding.agent_final_report = result.get("final_report", "")

    db.commit()
    db.refresh(finding)

    return {
        "finding_id": finding.id,
        "title": finding.title,
        "severity": finding.severity,
        "analysis": finding.agent_analysis,
        "research_context": finding.agent_research,
        "verification": finding.agent_verification,
        "final_report": finding.agent_final_report,
        "errors": result.get("errors", [])
    }
