"""drop price from items

Revision ID: 0002_drop_price_from_items
Revises: 0002
Create Date: 2026-12-20
"""
from alembic import op
import sqlalchemy as sa

revision = "0002_drop_price_from_items"
down_revision = "0002"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.drop_column("items", "price")


def downgrade() -> None:
    op.add_column("items", sa.Column("price", sa.Numeric(10, 2), nullable=False, server_default="0.01"))