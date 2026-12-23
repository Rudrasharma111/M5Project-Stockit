from sqlalchemy import Column, ForeignKey, Integer, String

from app.database.database import Base


class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True)
    name = Column(String(100), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255))
    role = Column(String(20), nullable=False, default="pending")


class Item(Base):
    __tablename__ = "items"
    id = Column(Integer, primary_key=True)
    name = Column(String(100), index=True, nullable=False)
    category = Column(String(60), index=True, nullable=False)
    quantity = Column(Integer, nullable=False, default=0)
    created_by = Column(Integer, ForeignKey("users.id"), nullable=False)


class StockLedger(Base):
    __tablename__ = "stock_ledger"
    id = Column(Integer, primary_key=True)
    item_id = Column(Integer, nullable=False)
    item_name = Column(String(100), nullable=False)
    type = Column(String(10), nullable=False)
    quantity = Column(Integer, nullable=False)
    performed_by = Column(Integer, nullable=False)
    note = Column(String(255))


# Legacy table from the old migration. Only used to guard item deletion.
class RestockOrder(Base):
    __tablename__ = "restock_orders"
    id = Column(Integer, primary_key=True)
    item_id = Column(Integer, nullable=False)