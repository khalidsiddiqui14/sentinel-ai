from app.services.llm_service import generate_response


def fix_verification_agent(state: dict) -> dict:
    prompt = f"""
You are SentinelAI Fix Verification Agent.

Review the following security analysis.

Original Finding:
{state.get("title", "Unknown")}

Severity:
{state.get("severity", "Unknown")}

Analyst Report:
{state.get("analysis", "Not available")}

Retrieved Security Knowledge:
{state.get("research_context", "No knowledge retrieved")}

Your tasks:
1. Check whether the analysis is supported by the available evidence.
2. Evaluate whether the recommended remediation is practical.
3. Identify missing information or unverified assumptions.
4. Suggest verification steps to confirm the vulnerability is fixed.

IMPORTANT:
- Do not claim that code has been fixed.
- Do not execute or modify source code.
- Clearly distinguish recommendations from verified results.
- Do not invent security evidence.

Return a structured verification report.
"""

    verification = generate_response(prompt)

    return {"verification": verification}
