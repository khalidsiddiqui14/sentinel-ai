from sqlalchemy import ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class Finding(Base):
    __tablename__ = "findings"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True
    )

    scan_id: Mapped[int] = mapped_column(
        ForeignKey("scans.id")
    )

    title: Mapped[str] = mapped_column(String(255))
    severity: Mapped[str] = mapped_column(String(30))

    scanner_source: Mapped[str] = mapped_column(
        String(30),
        default="bandit",
        nullable=False
    )

    description: Mapped[str] = mapped_column(Text)

    file_path: Mapped[str | None] = mapped_column(
        String(500),
        nullable=True
    )

    line_number: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True
    )

    recommendation: Mapped[str | None] = mapped_column(
        Text,
        nullable=True
    )

    ai_explanation: Mapped[str | None] = mapped_column(
        Text,
        nullable=True
    )

    ai_impact: Mapped[str | None] = mapped_column(
        Text,
        nullable=True
    )

    ai_recommendation: Mapped[str | None] = mapped_column(
        Text,
        nullable=True
    )

    agent_analysis: Mapped[str | None] = mapped_column(
        Text,
        nullable=True
    )

    agent_research: Mapped[str | None] = mapped_column(
        Text,
        nullable=True
    )

    agent_verification: Mapped[str | None] = mapped_column(
        Text,
        nullable=True
    )

    agent_final_report: Mapped[str | None] = mapped_column(
        Text,
        nullable=True
    )
