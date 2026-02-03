from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from pathlib import Path
from dotenv import load_dotenv
from datetime import datetime
import uuid
import traceback

# ===============================
# ENV
# ===============================
load_dotenv()

# ===============================
# APP INIT
# ===============================
app = FastAPI(title="AI Instagram Post Generator")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ===============================
# IMPORT SERVICES
# ===============================
from services.llama_service import generate_caption
from services.image_service import generate_image
from services.schedular_service import scheduler, schedule_post, execute_post
from database.db_connection import posts_collection

# ===============================
# PATHS
# ===============================
BASE_DIR = Path(__file__).resolve().parent
FRONTEND_DIR = BASE_DIR.parent / "frontend" / "public"

GENERATED_DIR = BASE_DIR / "generated"
CAPTION_DIR = GENERATED_DIR / "captions"
IMAGE_DIR = GENERATED_DIR / "images"

CAPTION_DIR.mkdir(parents=True, exist_ok=True)
IMAGE_DIR.mkdir(parents=True, exist_ok=True)

# ===============================
# REQUEST MODELS
# ===============================
class CaptionRequest(BaseModel):
    prompt: str

class ImageRequest(BaseModel):
    prompt: str
    post_id: str | None = None

class ScheduleRequest(BaseModel):
    post_id: str
    scheduled_at: str

# ===============================
# HEALTH
# ===============================
@app.get("/health")
def health():
    return {"status": "ok"}

# ===============================
# CAPTION API
# ===============================
@app.post("/api/generate-caption")
def generate_caption_api(req: CaptionRequest):
    try:
        post_id = str(uuid.uuid4())
        caption = generate_caption(req.prompt)

        caption_file = CAPTION_DIR / f"post_{post_id}.txt"
        caption_file.write_text(caption, encoding="utf-8")

        posts_collection.insert_one({
            "post_id": post_id,
            "caption": caption,
            "caption_file": str(caption_file),
            "status": "draft",
            "created_at": datetime.utcnow()
        })

        return {"post_id": post_id, "caption": caption}

    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

# ===============================
# IMAGE API
# ===============================
@app.post("/api/generate-image")
def image_api(req: ImageRequest):
    try:
        post_id = req.post_id or str(uuid.uuid4())
        result = generate_image(req.prompt, post_id)

        posts_collection.update_one(
            {"post_id": post_id},
            {"$set": {
                "image_file": result["image_file"],
                "image_url": result["image_url"],
                "updated_at": datetime.utcnow()
            }},
            upsert=True
        )

        return {"post_id": post_id, "image_url": result["image_url"]}

    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

# ===============================
# SCHEDULER API
# ===============================
@app.post("/api/schedule")
def schedule_api(req: ScheduleRequest):
    try:
        post = posts_collection.find_one({"post_id": req.post_id})
        if not post:
            raise HTTPException(status_code=404, detail="Post not found")

        run_time = datetime.fromisoformat(req.scheduled_at)

        job_id = schedule_post(
            post_id=req.post_id,
            scheduled_at=run_time
        )

        return {"job_id": job_id}

    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

# ===============================
# FEED API (PROFILE VIEW)
# ===============================
@app.get("/api/feed")
def get_feed(limit: int = 20):
    posts = list(
        posts_collection.find(
            {"status": {"$in": ["posted", "scheduled", "draft"]}},
            {"_id": 0}
        )
        .sort("created_at", -1)
        .limit(limit)
    )
    return posts

# ===============================
# SINGLE POST
# ===============================
@app.get("/api/post/{post_id}")
def get_post(post_id: str):
    post = posts_collection.find_one({"post_id": post_id}, {"_id": 0})
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    return post

# ===============================
# RESTORE SCHEDULED JOBS (FIXED)
# ===============================
@app.on_event("startup")
def restore_jobs():
    jobs = posts_collection.find({"status": "scheduled"})
    for job in jobs:
        scheduler.add_job(
            func=execute_post,
            trigger="date",
            run_date=job["scheduled_at"],
            args=[job["post_id"]],
            id=job["post_id"],
            replace_existing=True
        )

# ===============================
# STATIC FILES
# ===============================
app.mount("/generated", StaticFiles(directory=GENERATED_DIR), name="generated")
app.mount("/", StaticFiles(directory=FRONTEND_DIR, html=True), name="frontend")
