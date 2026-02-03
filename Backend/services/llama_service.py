import requests

OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL = "llama3.2:latest"

def generate_caption(user_prompt: str) -> str:
    system_prompt = f"""
You are an Instagram caption generator.

STRICT RULES:
- Output ONLY an Instagram caption followed by hashtags
- NO explanations
- NO questions
- NO metadata

FORMAT:
<caption>
#hashtags

Topic: {user_prompt}
"""

    payload = {
        "model": MODEL,
        "prompt": system_prompt,
        "stream": False
    }

    res = requests.post(OLLAMA_URL, json=payload, timeout=60)
    res.raise_for_status()

    data = res.json()
    return data["response"].strip()
