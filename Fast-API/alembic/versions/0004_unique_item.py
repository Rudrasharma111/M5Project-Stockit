from alembic import op

revision = "0004_unique_item"
down_revision = "0003_drop_brand_from_items"

def upgrade() -> None:
    op.execute("CREATE UNIQUE INDEX uq_items_name_category ON items (lower(trim(name)), lower(trim(category)))")

def downgrade() -> None:
    op.execute("DROP INDEX uq_items_name_category")
