"""Ensure cases.priority column exists

Revision ID: 0002_add_priority_column_cases
Revises: 0001_initial
Create Date: 2026-03-14 00:00:00.000000
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "0002_add_priority_column_cases"
down_revision: Union[str, None] = "0001_initial"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Use ADD COLUMN IF NOT EXISTS to support databases created before 0001_initial
    op.execute(
        """
        ALTER TABLE cases
        ADD COLUMN IF NOT EXISTS priority VARCHAR(50) NOT NULL DEFAULT 'medium';
        """
    )


def downgrade() -> None:
    # Only drop the column if it exists to avoid errors on partial schemas
    op.execute(
        """
        ALTER TABLE cases
        DROP COLUMN IF EXISTS priority;
        """
    )

