
from datetime import datetime

from pydantic import BaseModel, ConfigDict


class ScanResponse(BaseModel):
    id: int
    project_id: int
    scan_type: str
    status: str
    started_at: datetime
    completed_at: datetime | None

    model_config = ConfigDict(from_attributes=True)


class ScanStatisticsResponse(BaseModel):
    scan_id: int
    total_findings: int
    critical_findings: int
    high_findings: int
    medium_findings: int
    low_findings: int
    unknown_findings: int
    bandit_findings: int
    osv_findings: int
    gitleaks_findings: int
