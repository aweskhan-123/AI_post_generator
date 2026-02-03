import os
import requests
from pathlib import Path
from dotenv import load_dotenv

load_dotenv()

HF_TOKEN = os.getenv("HF_API_TOKEN")
if not HF_TOKEN:
    raise EnvironmentError("HUGGINGFACEHUB_API_TOKEN not set")

API_URL = "https://router.huggingface.co/hf-inference/models/stabilityai/stable-diffusion-xl-base-1.0"

HEADERS = {
    "Authorization": f"Bearer {HF_TOKEN}",
    "Content-Type": "application/json"
}

BASE_DIR = Path(__file__).resolve().parent.parent
IMAGE_DIR = BASE_DIR / "generated" / "images"
IMAGE_DIR.mkdir(parents=True, exist_ok=True)


def generate_image(prompt: str, post_id: str) -> dict:
    payload = {
        "inputs": prompt,
        "options": {
            "wait_for_model": True
        }
    }

    response = requests.post(
        API_URL,
        headers=HEADERS,
        json=payload,
        timeout=120
    )

    if response.status_code != 200:
        raise RuntimeError(
            f"HuggingFace API error {response.status_code}: {response.text}"
        )

    image_file = IMAGE_DIR / f"post_{post_id}.png"

    with open(image_file, "wb") as f:
        f.write(response.content)

    image_url = f"/generated/images/post_{post_id}.png"

    return {
        "image_file": str(image_file),
        "image_url": image_url
    }
