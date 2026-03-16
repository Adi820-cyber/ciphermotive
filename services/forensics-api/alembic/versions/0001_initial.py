"""Initial schema

Revision ID: 0001_initial
Revises: 
Create Date: 2026-03-10 13:30:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = '0001_initial'
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.execute("""
    CREATE TABLE IF NOT EXISTS cases (
        id UUID PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        status VARCHAR(50) NOT NULL DEFAULT 'open',
        priority VARCHAR(50) NOT NULL DEFAULT 'medium',
        created_by VARCHAR(255) NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS case_notes (
        id UUID PRIMARY KEY,
        case_id UUID NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
        content TEXT NOT NULL,
        created_by VARCHAR(255) NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS case_addresses (
        id UUID PRIMARY KEY,
        case_id UUID NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
        address VARCHAR(255) NOT NULL,
        blockchain VARCHAR(50) NOT NULL,
        added_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        UNIQUE(case_id, address, blockchain)
    );

    CREATE TABLE IF NOT EXISTS watchlist (
        id UUID PRIMARY KEY,
        address VARCHAR(255) NOT NULL,
        blockchain VARCHAR(50) NOT NULL,
        label VARCHAR(255),
        alert_on_any_tx BOOLEAN NOT NULL DEFAULT TRUE,
        alert_threshold NUMERIC,
        created_by VARCHAR(255) NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        UNIQUE(address, blockchain)
    );
    """)


def downgrade() -> None:
    op.execute("""
    DROP TABLE IF EXISTS watchlist;
    DROP TABLE IF EXISTS case_addresses;
    DROP TABLE IF EXISTS case_notes;
    DROP TABLE IF EXISTS cases;
    """)
