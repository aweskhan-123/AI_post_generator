from apscheduler.schedulers.background import BackgroundScheduler
from datetime import datetime
from database.db_connection import posts_collection

scheduler = BackgroundScheduler()
scheduler.start()


def schedule_post(post_id: str, scheduled_at: datetime):
    """
    Schedule a post by post_id (single source of truth)
    """

    job = scheduler.add_job(
        func=execute_post,
        trigger="date",
        run_date=scheduled_at,
        args=[post_id],
        id=post_id,               # 🔑 job_id = post_id
        replace_existing=True
    )

    posts_collection.update_one(
        {"post_id": post_id},
        {"$set": {
            "scheduled_at": scheduled_at,
            "job_id": job.id,
            "status": "scheduled",
            "updated_at": datetime.utcnow()
        }}
    )

    return job.id


def execute_post(post_id: str):
    """
    Simulates publishing to Instagram-like feed
    """

    post = posts_collection.find_one({"post_id": post_id})

    if not post:
        print(f"❌ Post not found: {post_id}")
        return

    print("=== EXECUTING POST JOB ===")
    print("Post ID:", post_id)
    print("Caption:", post.get("caption"))
    print("Image:", post.get("image_url"))
    print("Executed at:", datetime.utcnow())

    try:
        # 🚧 FUTURE: instagram_service.publish(...)
        # For now, mark as posted

        posts_collection.update_one(
            {"post_id": post_id},
            {"$set": {
                "status": "posted",
                "posted_at": datetime.utcnow()
            }}
        )

        print("✅ POSTED SUCCESSFULLY")

    except Exception as e:
        posts_collection.update_one(
            {"post_id": post_id},
            {"$set": {
                "status": "failed",
                "error": str(e),
                "updated_at": datetime.utcnow()
            }}
        )
        print("❌ POST FAILED:", e)
