
import json

from app.services.llm_service import generate_response


def analyze_finding(finding) -> dict:
    prompt = f"""
You are SentinelAI, a professional application security analyst.

Analyze this security finding:

Title: {finding.title}
Severity: {finding.severity}
Scanner: {finding.scanner_source}
Description: {finding.description}
File: {finding.file_path}
Line: {finding.line_number}
Existing recommendation: {finding.recommendation}

Return ONLY valid JSON with exactly these keys:

{{
  "ai_explanation": "Explain the vulnerability.",
  "ai_impact": "Explain its realistic security impact.",
  "ai_recommendation": "Explain how to fix it."
}}

Rules:
- Do not invent facts.
- Mention when information is missing.
- Give practical recommendations.
- Do not use Markdown code fences.
"""

    response = generate_response(prompt)

    try:
        result = json.loads(response)
    except json.JSONDecodeError as exc:
        raise ValueError(f"AI returned invalid JSON: {response}") from exc

    required_keys = {
        "ai_explanation",
        "ai_impact",
        "ai_recommendation",
    }

    if not required_keys.issubset(result):
        raise ValueError("AI response is missing required fields")

    return {
        key: str(result[key])
        for key in required_keys
    }
