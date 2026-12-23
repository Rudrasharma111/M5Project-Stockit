from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, or_
from sqlalchemy.orm import Session

from app.core.security import get_current_user, require_admin_or_manager
from app.database.database import get_db
from app.models.models import Item, RestockOrder, StockLedger, User
from app.schemas.schemas import ItemIn, ItemOut, ItemPage, ItemUpdate

router = APIRouter(
    prefix="/items",
    tags=["Items"],
    dependencies=[Depends(get_current_user)],
)


def _clean_label(value: str) -> str:
    cleaned = " ".join(value.split())
    return cleaned[:1].upper() + cleaned[1:]


def _get_item_or_404(item_id: int, db: Session) -> Item:
    item = db.get(Item, item_id)
    if not item:
        raise HTTPException(404, "Item not found")
    return item


def _check_unique(db: Session, name: str, category: str, exclude_id: int | None = None) -> None:
    query = db.query(Item.id).filter(
        func.lower(Item.name) == name.lower(),
        func.lower(Item.category) == category.lower(),
    )
    if exclude_id is not None:
        query = query.filter(Item.id != exclude_id)
    if query.first():
        raise HTTPException(409, "Item with same name and category already exists")


def _add_ledger_row(db: Session, item: Item, change: int, user_id: int) -> None:
    db.add(
        StockLedger(
            item_id=item.id,
            item_name=item.name,
            type="IN" if change > 0 else "OUT",
            quantity=abs(change),
            performed_by=user_id,
        )
    )


@router.post("", response_model=ItemOut, status_code=201)
def create_item(
    data: ItemIn,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    name = _clean_label(data.name)
    category = _clean_label(data.category)
    _check_unique(db, name, category)

    item = Item(name=name, category=category, quantity=data.quantity, created_by=user.id)
    db.add(item)
    db.flush()
    _add_ledger_row(db, item, item.quantity, user.id)
    db.commit()
    db.refresh(item)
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
        term = f"%{search.strip()}%"
        query = query.filter(or_(Item.name.ilike(term), Item.category.ilike(term)))
    if category:
        query = query.filter(Item.category == category.strip())

    total = query.count()
    offset = (page - 1) * limit
    items = query.order_by(Item.id).offset(offset).limit(limit).all()
    return ItemPage(page=page, limit=limit, total=total, items=items)


@router.get("/{item_id}", response_model=ItemOut)
def get_item(item_id: int, db: Session = Depends(get_db)):
    return _get_item_or_404(item_id, db)


@router.put("/{item_id}", response_model=ItemOut)
def update_item(
    item_id: int,
    data: ItemUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    item = _get_item_or_404(item_id, db)

    change = 0 if data.quantity is None else data.quantity - item.quantity
    if change and user.role == "staff":
        raise HTTPException(403, "Only admin or inventory manager can change quantity")

    name = _clean_label(data.name)
    category = _clean_label(data.category)
    _check_unique(db, name, category, exclude_id=item_id)

    item.name = name
    item.category = category
    item.quantity += change

    if change:
        _add_ledger_row(db, item, change, user.id)

    db.commit()
    db.refresh(item)
    return item


@router.delete("/{item_id}", status_code=204, dependencies=[Depends(require_admin_or_manager)])
def delete_item(item_id: int, db: Session = Depends(get_db)):
    item = _get_item_or_404(item_id, db)

    ledger = db.query(StockLedger).filter_by(item_id=item_id)
    # Old order rows still reference items through a database foreign key
    has_old_orders = db.query(RestockOrder.id).filter_by(item_id=item_id).first()
    # Sales are OUT rows; received stock is an IN row with a note
    has_history = any(row.type != "IN" or row.note is not None for row in ledger)
    if has_old_orders or has_history:
        raise HTTPException(409, "This item has stock history and cannot be deleted")

    ledger.delete()
    db.delete(item)
    db.commit()