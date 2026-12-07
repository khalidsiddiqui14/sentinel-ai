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

    # FIX: Ollama Render pe nahi hai, to fail mat kar - fallback report de de
    try:
        result = run_security_workflow(finding_data)
    except Exception as e:
        print(f"AGENT FAILED, using fallback: {e}")
        result = {
            "analysis": f"Security issue found: {finding_data.get('title')} - {finding_data.get('description', '')}. Severity: {finding_data.get('severity')}. File: {finding_data.get('file_path')}:{finding_data.get('line_number')}",
            "research_context": "Manual review recommended. Check OWASP guidelines for this vulnerability type.",
            "verification": "Needs manual verification - AI model not available on Render Free.",
            "final_report": f"FIX: Review {finding_data.get('file_path')} line {finding_data.get('line_number')} and apply secure coding fix for {finding_data.get('title')}.",
            "errors": [str(e)]
        }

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