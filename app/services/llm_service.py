import httpx

from app.core.config import settings

GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"


def _groq(prompt: str, json_mode: bool) -> str:
    payload = {
        "model": settings.GROQ_MODEL,
        "messages": [{"role": "user", "content": prompt}],
        "temperature": 0.2,
    }
    if json_mode:
        payload["response_format"] = {"type": "json_object"}

    try:
        r = httpx.post(
            GROQ_URL,
            headers={"Authorization": f"Bearer {settings.GROQ_API_KEY}"},
            json=payload,
            timeout=60.0,
        )
    except httpx.HTTPError as exc:
        raise RuntimeError(f"AI service se connect nahi ho paya: {type(exc).__name__}")

    if r.status_code in (401, 403):
        raise RuntimeError("AI API key galat ya expire hai. Render Environment check karo.")
    if r.status_code == 429:
        raise RuntimeError("AI ki free limit lag gayi. 1 minute baad try karo.")
    if r.status_code >= 400:
        raise RuntimeError(f"AI service error ({r.status_code}).")

    return r.json()["choices"][0]["message"]["content"]


def _ollama(prompt: str, json_mode: bool) -> str:
    base = settings.OLLAMA_BASE_URL
    model = settings.OLLAMA_MODEL or "llama3.2:3b"
    payload = {"model": model, "prompt": prompt, "stream": False}
    if json_mode:
        payload["format"] = "json"

    try:
        r = httpx.post(f"{base}/api/generate", json=payload, timeout=120.0)
        r.raise_for_status()
        answer = r.json().get("response", "")
    except Exception:
        raise RuntimeError(
            "AI model available nahi hai. Live ke liye GROQ_API_KEY set karo, "
            "local ke liye Ollama chalao."
        )
    if not answer:
        raise RuntimeError("AI ne khali jawab diya. Dobara try karo.")
    return answer


def generate_response(prompt: str, json_mode: bool = False) -> str:
    if settings.GROQ_API_KEY:
        return _groq(prompt, json_mode)
    return _ollama(prompt, json_mode)