import httpx
import os

OLLAMA_URL = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
MODEL_NAME = os.getenv("OLLAMA_MODEL", "llama3.2:3b")

def generate_response(prompt: str) -> str:
    # STEP 1: Pehle Ollama try kar (Local pe chalega)
    try:
        response = httpx.post(
            f"{OLLAMA_URL}/api/generate",
            json={
                "model": MODEL_NAME,
                "prompt": prompt,
                "stream": False
            },
            timeout=30.0  # 180 se 30 kar diya - Render pe zyada wait nahi karega
        )

        response.raise_for_status()
        result = response.json()
        answer = result.get("response", "")
        if answer:
            return answer
    except Exception as e:
        print(f"Ollama not available, using fallback: {e}")

    # STEP 2: Ollama nahi hai to fallback jawab de de - khali mat chhod
    # Prompt se samajh ke basic security guidance de de
    prompt_lower = prompt.lower()

    if "sql" in prompt_lower or "injection" in prompt_lower:
        return "SQL Injection Fix: Use parameterized queries / prepared statements. Never concatenate user input into SQL. Example (Python): cursor.execute('SELECT * FROM users WHERE id = %s', (user_id,)). Also validate input and use ORM like SQLAlchemy."
    elif "xss" in prompt_lower or "cross site" in prompt_lower:
        return "XSS Fix: Escape all user input before rendering in HTML. Use framework auto-escaping (React does this by default), set Content-Security-Policy header, and validate input on server side."
    elif "password" in prompt_lower or "hash" in prompt_lower:
        return "Password Security: Store passwords with argon2 or bcrypt, never plain text. Use PasswordHash.recommended() from pwdlib. Enforce min 8 chars, and use HTTPS."
    elif "secret" in prompt_lower or "api key" in prompt_lower or "token" in prompt_lower:
        return "Secret Handling: Never commit secrets to Git. Use .env file + .gitignore. Rotate leaked keys immediately. Use environment variables on Render."
    elif "scan" in prompt_lower or "vulnerab" in prompt_lower:
        return "Scan Result: Review the findings list, fix CRITICAL/HIGH first. Check file path + line number in report, apply secure coding fix, then re-scan to verify."
    else:
        return "SentinelAI Security Guidance: I could not connect to the AI model (Ollama not running on Render Free). General advice: 1) Validate all inputs, 2) Use parameterized queries, 3) Hash passwords with argon2, 4) Keep dependencies updated, 5) Follow OWASP Top 10. For detailed analysis, check the Findings + Agent Report section."