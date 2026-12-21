from alembic import op
import sqlalchemy as sa

revision = "0003_drop_brand_from_items"
down_revision = "0002_drop_price_from_items"
branch_labels = None
depends_on = None


def upgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    cols = {c["name"] for c in inspector.get_columns("items")}
    if "brand" in cols:
        op.drop_column("items", "brand")


def downgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    cols = {c["name"] for c in inspector.get_columns("items")}
    if "brand" not in cols:
        op.add_column("items", sa.Column("brand", sa.String(), nullable=True))
