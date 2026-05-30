import os
import urllib.request
import urllib.error
import json
from dotenv import load_dotenv
from pathlib import Path
load_dotenv(dotenv_path=Path(__file__).resolve().parent.parent / ".env", override=True)


OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions"
OPENROUTER_MODEL = "openrouter/free"

def call_llm(system: str, user: str, max_tokens: int = 3000) -> str:
    api_key = os.getenv("OPENROUTER_API_KEY", "")
    if not api_key:
        raise ValueError("OPENROUTER_API_KEY is not set in your .env file.")

    payload = json.dumps({
        "model": OPENROUTER_MODEL,
        "messages": [
            {"role": "system", "content": system},
            {"role": "user", "content": user}
        ],
        "max_tokens": max_tokens,
        "temperature": 0.7
    }).encode("utf-8")

    req = urllib.request.Request(
        OPENROUTER_API_URL,
        data=payload,
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {api_key}"
        },
        method="POST"
    )

    
    try:
        with urllib.request.urlopen(req) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            print("DEBUG RESPONSE:", json.dumps(data, indent=2)[:300])
            message = data["choices"][0]["message"]
            content = message.get("content") or message.get("reasoning") or ""
            return content
    except urllib.error.HTTPError as e:
        error_body = e.read().decode("utf-8")
        # If rate limited, wait and retry once
        if e.code == 429:
            import time
            print("Rate limited, waiting 20 seconds...")
            time.sleep(20)
            with urllib.request.urlopen(req) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                message = data["choices"][0]["message"]
                return message.get("content") or message.get("reasoning") or ""
        raise RuntimeError(f"OpenRouter API error {e.code}: {error_body}")