from sqlalchemy.orm import Session

from app.models.finding import Finding
from app.services.llm_service import generate_response


def _ctx(f: Finding) -> str:
    snippet = getattr(f, "code_snippet", None) or ""
    return (
        f"Title: {f.title}\n"
        f"Severity: {f.severity}\n"
        f"Scanner: {f.scanner_source}\n"
        f"Description: {(f.description or '')[:1500]}\n"
        f"File: {f.file_path}\n"
        f"Line: {f.line_number}\n"
        f"Existing recommendation: {(f.recommendation or '')[:800]}\n"
        + (f"Code snippet:\n{snippet[:1500]}\n" if snippet else "")
    )


def analyze_finding_with_agents(db: Session, finding_id: int) -> dict:
    finding = db.query(Finding).filter(Finding.id == finding_id).first()
    if finding is None:
        raise ValueError(f"Finding with ID {finding_id} not found")

    ctx = _ctx(finding)
    rules = "Do not invent facts. Say when information is missing. Be concise and practical."

    try:
        # Agent 1: Analyst
        analysis = generate_response(
            f"You are a security analyst. Explain this finding: what it is, "
            f"where it occurs and why it matters.\n\n{ctx}\n{rules}"
        )

        # Agent 2: Researcher
        research = generate_response(
            f"You are a security researcher. Give relevant background: related "
            f"CWE/OWASP category, common attack scenarios and best-practice fixes. "
            f"Only mention standards you are confident about.\n\n{ctx}\n"
            f"Analyst notes:\n{analysis}\n{rules}"
        )

        # Agent 3: Verifier
        verification = generate_response(
            f"You are a skeptical verifier. Review the analysis and research. "
            f"List what is well supported, what is uncertain, and whether this "
            f"could be a false positive.\n\n{ctx}\n"
            f"Analysis:\n{analysis}\n\nResearch:\n{research}\n{rules}"
        )

        # Agent 4: Report writer
        final_report = generate_response(
            f"Write a final remediation report with these sections: Summary, "
            f"Risk, Steps to Fix (with a short corrected code example if "
            f"possible), How to Verify the Fix.\n\n{ctx}\n"
            f"Analysis:\n{analysis}\n\nResearch:\n{research}\n\n"
            f"Verification:\n{verification}\n{rules}"
        )

        finding.agent_analysis = analysis
        finding.agent_research = research
        finding.agent_verification = verification
        finding.agent_final_report = final_report
        db.commit()
        db.refresh(finding)
    except Exception:
        db.rollback()
        raise

    return {
        "message": "Agent analysis completed",
        "finding_id": finding.id,
        "analysis": analysis,
        "research": research,
        "verification": verification,
        "final_report": final_report,
        "agent_final_report": final_report,
    }