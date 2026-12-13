import json
import re

from app.services.llm_service import generate_response


def _extract_json(text: str) -> dict:
    """Model ke jawab se pehla {...} JSON object nikalta hai (fences/extra text hata ke)."""
    text = (text or "").strip()
    text = re.sub(r"^```(?:json)?\s*|\s*```$", "", text, flags=re.IGNORECASE)
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        pass
    start, end = text.find("{"), text.rfind("}")
    if start != -1 and end > start:
        try:
            return json.loads(text[start : end + 1])
        except json.JSONDecodeError:
            pass
    raise RuntimeError("AI ka jawab samajh nahi aaya. Dobara try karo.")


def analyze_finding(finding) -> dict:
    snippet = getattr(finding, "code_snippet", None) or getattr(finding, "code", None) or ""
    snippet_block = f"\nCode snippet:\n{snippet}\n" if snippet else ""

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
{snippet_block}
Return ONLY valid JSON with exactly these keys:

{{
  "ai_explanation": "Explain the vulnerability.",
  "ai_impact": "Explain its realistic security impact.",
  "ai_recommendation": "Explain how to fix it, with a short corrected code example if possible."
}}

Rules:
- Do not invent facts.
- Mention when information is missing.
- Give practical recommendations.
- Do not use Markdown code fences.
"""
    response = generate_response(prompt, json_mode=True)
    result = _extract_json(response)

    keys = ("ai_explanation", "ai_impact", "ai_recommendation")
    if not all(result.get(k) for k in keys):
        raise RuntimeError("AI ne poora jawab nahi diya. Dobara try karo.")

    return {k: str(result[k]) for k in keys}