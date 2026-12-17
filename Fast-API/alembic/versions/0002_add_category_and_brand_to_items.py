from alembic import op
import sqlalchemy as sa

revision = "0002"
down_revision = "0001"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "items",
        sa.Column(
            "category",
            sa.String(length=60),
            nullable=False,
            server_default="General",
        ),
    )
    op.add_column(
        "items",
        sa.Column(
            "brand",
            sa.String(length=60),
            nullable=False,
            server_default="Generic",
        ),
    )
    op.create_index("ix_items_category", "items", ["category"], unique=False)
    op.create_index("ix_items_brand", "items", ["brand"], unique=False)
    op.alter_column("items", "category", server_default=None)
    op.alter_column("items", "brand", server_default=None)


def downgrade() -> None:
    op.drop_index("ix_items_brand", table_name="items")
    op.drop_index("ix_items_category", table_name="items")
    op.drop_column("items", "brand")
    op.drop_column("items", "category")