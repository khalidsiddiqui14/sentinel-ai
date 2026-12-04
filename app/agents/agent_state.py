from typing import TypedDict


class SecurityAgentState(TypedDict, total=False):
    finding_id: int
    title: str
    severity: str
    description: str
    file_path: str
    line_number: int

    analysis: str
    research_context: str
    verification: str
    final_report: str

    errors: list[str]
