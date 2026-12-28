# Items API (port 8000). Tables: items and stock_ledger (quantity history).
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, or_
from sqlalchemy.orm import Session

from app.core.security import get_current_user, require_admin_or_manager
from app.database.database import get_db
from app.models.models import Item, StockLedger, User
from app.schemas.schemas import ItemIn, ItemOut, ItemPage, ItemUpdate

router = APIRouter(prefix="/items", tags=["Items"], dependencies=[Depends(get_current_user)])


def _clean_label(value: str) -> str:
    text = " ".join(value.split())
    return text.capitalize()


def _get_item(db: Session, item_id: int, lock: bool = False) -> Item:
    item = db.get(Item, item_id, with_for_update=lock)
    if not item:
        raise HTTPException(404, "Item not found")
    return item


# Stop two items with the same name and category (own_id = the item being edited)
def _check_unique(db: Session, name: str, category: str, own_id: int | None = None):
    found = db.query(Item).filter(
        func.lower(Item.name) == name.lower(),
        func.lower(Item.category) == category.lower(),
    ).first()
    if found and found.id != own_id:
        raise HTTPException(409, "Item with same name and category already exists")


def _log_ledger(db: Session, item: Item, change: int, user_id: int, note: str):
    if change == 0:
        return

    db.add(
        StockLedger(
            item_id=item.id,
            item_name=item.name,
            type="IN" if change > 0 else "OUT",
            quantity=abs(change),
            note=note,
            performed_by=user_id,
        )
    )


# ADD a new item
@router.post("", response_model=ItemOut, status_code=201)
def create_item(data: ItemIn, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    name = _clean_label(data.name)
    category = _clean_label(data.category)
    _check_unique(db, name, category)

    item = Item(name=name, category=category, quantity=data.quantity, created_by=user.id)
    db.add(item)
    db.flush()  # the database gives item.id now
    _log_ledger(db, item, item.quantity, user.id, "Initial stock")
    db.commit()
    return item







@router.get("", response_model=ItemPage)
def list_items(
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    search: str | None = Query(None, max_length=100),
    category: str | None = Query(None, max_length=60),
    db: Session = Depends(get_db),
):
    query = db.query(Item)

    if search:
        text = search.strip()
        in_name = Item.name.icontains(text, autoescape=True)
        in_category = Item.category.icontains(text, autoescape=True)
        query = query.filter(or_(in_name, in_category))

    if category:
        query = query.filter(Item.category == category.strip())

    total = query.count()
    skip = (page - 1) * limit  # page 2 skips the first 10
    items = query.order_by(Item.id).offset(skip).limit(limit).all()
    return ItemPage(page=page, limit=limit, total=total, items=items)


# ONE item
@router.get("/{item_id}", response_model=ItemOut)
def get_item(item_id: int, db: Session = Depends(get_db)):
    return _get_item(db, item_id)


# EDIT an item
@router.put("/{item_id}", response_model=ItemOut)
def update_item(item_id: int, data: ItemUpdate, db: Session = Depends(get_db),
                user: User = Depends(get_current_user)):
    item = _get_item(db, item_id, lock=True)

    # How much did the quantity change?
    change = 0
    if data.quantity is not None:
        change = data.quantity - item.quantity

    if change != 0 and user.role == "staff":
        raise HTTPException(403, "Only admin or inventory manager can change quantity")

    name = _clean_label(data.name)
    category = _clean_label(data.category)
    _check_unique(db, name, category, own_id=item_id)

    item.name = name
    item.category = category
    item.quantity += change
    _log_ledger(db, item, change, user.id, "Manual adjustment")
    db.commit()
    return item


# DELETE an item (admin or manager only)
@router.delete("/{item_id}", status_code=204, dependencies=[Depends(require_admin_or_manager)])
def delete_item(item_id: int, db: Session = Depends(get_db)):
    item = _get_item(db, item_id, lock=True)
    history = db.query(StockLedger).filter(StockLedger.item_id == item_id)

    rows = history.count()
    sales = history.filter(StockLedger.type == "OUT").count()

    # Only the "Initial stock" row is allowed
    if rows > 1 or sales > 0:
        raise HTTPException(409, "This item has stock history and cannot be deleted")

    history.delete()
    db.delete(item)
    db.commit()