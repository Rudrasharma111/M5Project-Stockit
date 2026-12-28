from sqlalchemy import CheckConstraint, Column, DateTime, ForeignKey, Index, Integer, String, func
from app.database.database import Base


class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True)
    name = Column(String(100), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255))  # empty for Google-only accounts
    role = Column(String(20), nullable=False, default="pending")


class Item(Base):
    __tablename__ = "items"
    __table_args__ = (CheckConstraint("quantity >= 0", name="chk_items_quantity_non_negative"),)

    id = Column(Integer, primary_key=True)
    name = Column(String(100), nullable=False)
    category = Column(String(60), index=True, nullable=False)
    quantity = Column(Integer, nullable=False, default=0)
    created_by = Column(Integer, ForeignKey("users.id"), nullable=False)


Index("uq_items_name_category", func.lower(func.trim(Item.name)), func.lower(func.trim(Item.category)), unique=True)


class StockLedger(Base):
    __tablename__ = "stock_ledger"
    id = Column(Integer, primary_key=True)
    item_id = Column(Integer, ForeignKey("items.id", ondelete="RESTRICT"), index=True, nullable=False)
    item_name = Column(String(100), nullable=False)
    type = Column(String(10), nullable=False)  
    quantity = Column(Integer, nullable=False)
    performed_by = Column(Integer, nullable=False)  
    note = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())