from pydantic import BaseModel, ConfigDict


class FindingResponse(BaseModel):
    id: int
    scan_id: int
    title: str
    severity: str
    description: str
    scanner_source: str
    file_path: str | None
    line_number: int | None
    recommendation: str | None

    model_config = ConfigDict(from_attributes=True)