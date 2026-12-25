# /items routes: list, add, edit, delete (port 8000).
# Tables: items, and stock_ledger for quantity history.

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, or_
from sqlalchemy.orm import Session

from app.core.security import get_current_user, require_admin_or_manager
from app.database.database import get_db
from app.models.models import Item, StockLedger, User
from app.schemas.schemas import ItemIn, ItemOut, ItemPage, ItemUpdate

router = APIRouter(
    prefix="/items",
    tags=["Items"],
    dependencies=[Depends(get_current_user)],
)


def _clean_label(value: str) -> str:
    s = " ".join(value.split())
    return s[:1].upper() + s[1:]


def _get_item(db: Session, item_id: int, lock: bool = False) -> Item:
    q = db.query(Item).filter(Item.id == item_id)
    if lock:
        q = q.with_for_update()
    item = q.first()
    if not item:
        raise HTTPException(404, "Item not found")
    return item


def _check_unique(db: Session, name: str, category: str, exclude_id: int | None = None) -> None:
    q = db.query(Item.id).filter(
        func.lower(Item.name) == name.lower(),
        func.lower(Item.category) == category.lower(),
    )
    if exclude_id is not None:
        q = q.filter(Item.id != exclude_id)
    if q.first():
        raise HTTPException(409, "Item with same name and category already exists")


def _log_ledger(db: Session, item: Item, delta: int, user_id: int, note: str) -> None:
    if not delta:
        return
    db.add(
        StockLedger(
            item_id=item.id,
            item_name=item.name,
            type="IN" if delta > 0 else "OUT",
            quantity=abs(delta),
            note=note,
            performed_by=user_id,
        )
    )


@router.post("", response_model=ItemOut, status_code=201)
def create_item(data: ItemIn, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    # Step 1: clean the text
    name = _clean_label(data.name)
    category = _clean_label(data.category)

    # Step 2: stop duplicates
    _check_unique(db, name, category)

    # Step 3: save the item (flush gives us item.id)
    item = Item(name=name, category=category, quantity=data.quantity, created_by=user.id)
    db.add(item)
    db.flush()

    # Step 4: write the first history row, then commit both together
    _log_ledger(db, item, item.quantity, user.id, "Initial stock")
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

    # Step 1: apply search and category, if sent
    if search:
        # autoescape: "%" and "_" are searched as normal characters
        text = search.strip()
        query = query.filter(or_(
            Item.name.icontains(text, autoescape=True),
            Item.category.icontains(text, autoescape=True),
        ))
    if category:
        query = query.filter(Item.category == category.strip())

    # Step 2: count all matches, then take only this page
    total = query.count()
    items = query.order_by(Item.id).offset((page - 1) * limit).limit(limit).all()
    return ItemPage(page=page, limit=limit, total=total, items=items)


@router.get("/{item_id}", response_model=ItemOut)
def get_item(item_id: int, db: Session = Depends(get_db)):
    return _get_item(db, item_id)


@router.put("/{item_id}", response_model=ItemOut)
def update_item(
    item_id: int,
    data: ItemUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    # Step 1: find and lock the item
    item = _get_item(db, item_id, lock=True)

    # Step 2: how much is the quantity changing? (0 if not sent)
    delta = 0
    if data.quantity is not None:
        delta = data.quantity - item.quantity

    # Step 3: staff cannot change quantity
    if delta != 0 and user.role == "staff":
        raise HTTPException(403, "Only admin or inventory manager can change quantity")

    # Step 4: clean the text and stop duplicates
    name = _clean_label(data.name)
    category = _clean_label(data.category)
    _check_unique(db, name, category, exclude_id=item_id)

    # Step 5: save the changes and the history row
    item.name = name
    item.category = category
    item.quantity += delta
    _log_ledger(db, item, delta, user.id, "Manual adjustment")
    db.commit()
    db.refresh(item)
    return item


@router.delete("/{item_id}", status_code=204, dependencies=[Depends(require_admin_or_manager)])
def delete_item(item_id: int, db: Session = Depends(get_db)):
    # Step 1: find and lock the item
    item = _get_item(db, item_id, lock=True)

    # Step 2: read its history rows
    history = db.query(StockLedger).filter(StockLedger.item_id == item_id)
    entries = history.all()

    # Step 3: only the "Initial stock" row is allowed
    has_stock_out = any(entry.type == "OUT" for entry in entries)
    if len(entries) > 1 or has_stock_out:
        raise HTTPException(409, "This item has stock history and cannot be deleted")

    # Step 4: delete the history row first, then the item
    history.delete(synchronize_session=False)
    db.delete(item)
    db.commit()