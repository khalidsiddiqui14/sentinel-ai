from pydantic import BaseModel, Field, HttpUrl
from typing import Optional
from datetime import datetime

class ProjectCreate(BaseModel):
    name: str = Field(min_length=3, max_length=150)
    repository_url: HttpUrl

class ProjectResponse(BaseModel):
    id: int
    name: str
    repository_url: str
    owner_id: int
    created_at: Optional[datetime] = None  # <-- YE ADD KIYA HAI

    model_config = {"from_attributes": True}