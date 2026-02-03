from pydantic import BaseModel
from datetime import datetime

class PostCreate(BaseModel):
    caption: str
    image_url: str | None = None
    scheduled_at: datetime | None = None
