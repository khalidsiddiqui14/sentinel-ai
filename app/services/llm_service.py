import httpx

OLLAMA_URL = "http://localhost:11434"
MODEL_NAME = "llama3.2:3b"


def generate_response(prompt: str) -> str:
    try:
        response = httpx.post(
            f"{OLLAMA_URL}/api/generate",
            json={
                "model": MODEL_NAME,
                "prompt": prompt,
                "stream": False
            },
            timeout=180.0
        )

        response.raise_for_status()

        result = response.json()
        return result.get("response", "")

    except httpx.TimeoutException:
        raise RuntimeError("Ollama request timed out")

    except httpx.HTTPStatusError as exc:
        raise RuntimeError(
            f"Ollama API error: {exc.response.text}"
        )

    except httpx.RequestError as exc:
        raise RuntimeError(
            f"Could not connect to Ollama: {exc}"
        )
