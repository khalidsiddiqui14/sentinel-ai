from app.services.llm_service import generate_response


def analyst_agent(state: dict) -> dict:
    prompt = f"""
You are SentinelAI Security Analyst Agent.

Analyze this security finding:

Title: {state.get("title", "Unknown")}
Severity: {state.get("severity", "Unknown")}
Description: {state.get("description", "Not provided")}
File: {state.get("file_path", "Unknown")}
Line: {state.get("line_number", "Unknown")}

Provide:
1. Vulnerability explanation
2. Root cause based on available evidence
3. Potential security impact
4. Recommended remediation

Do not invent facts.
Clearly mention missing evidence.
Do not modify source code.
"""

    try:
        analysis = generate_response(prompt)
        return {"analysis": analysis}

    except Exception as exc:
        return {
            "errors": [f"Analyst Agent failed: {str(exc)}"]
        }