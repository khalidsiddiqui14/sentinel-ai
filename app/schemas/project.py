from pydantic import BaseModel, Field, HttpUrl


class ProjectCreate(BaseModel):
    name: str = Field(min_length=3, max_length=150)
    repository_url: HttpUrl


class ProjectResponse(BaseModel):
    id: int
    name: str
    repository_url: str
    owner_id: int

    model_config = {"from_attributes": True}
