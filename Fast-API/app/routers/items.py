from typing import Literal
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import inspect, or_, text, func
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from app.database.database import get_db
from app.models.models import Item, User
from app.schemas.schemas import ItemIn, ItemOut, ItemPage, ItemUpdate
from app.core.security import get_current_user, require_admin_or_manager

def _capitalize_first(value: str) -> str:
    cleaned = " ".join(value.strip().split())
    if not cleaned:
        return cleaned
    return cleaned[0].upper() + cleaned[1:]


router = APIRouter(prefix="/items", tags=["Items"], dependencies=[Depends(get_current_user)])

SORT_OPTIONS = {
    "id_asc": Item.id.asc(),
    "id_desc": Item.id.desc(),
    "name_asc": Item.name.asc(),
    "name_desc": Item.name.desc(),
    "qty_asc": Item.quantity.asc(),
    "qty_desc": Item.quantity.desc(),
}


def add_ledger_row(
    db: Session,
    item: Item,
    movement_type: Literal["IN", "OUT"],
    quantity: int,
    note: str,
    user_id: int,
) -> None:
    if quantity <= 0:
        return
        return
    db.execute(
        text(
            "INSERT INTO stock_ledger (item_id, item_name, type, quantity, note, performed_by, created_at) "
            "VALUES (:item_id, :item_name, :type, :quantity, :note, :performed_by, CURRENT_TIMESTAMP)"
        ),
        {
            "item_id": item.id,
            "item_name": item.name,
            "type": movement_type,
            "quantity": quantity,
            "note": note,
            "performed_by": user_id,
        },
    )


def get_item_or_404(item_id: int, db: Session, lock: bool = False) -> Item:
    item = db.get(Item, item_id, with_for_update=lock)
    if not item:
        raise HTTPException(404, "Item not found")
    return item


def _ensure_unique_item(
    db: Session,
    name: str,
    category: str,
    exclude_id: int | None = None,
) -> None:
    query = db.query(Item).filter(
        func.lower(func.trim(Item.name)) == name.strip().lower(),
        func.lower(func.trim(Item.category)) == category.strip().lower(),
    )
    if exclude_id is not None:
        query = query.filter(Item.id != exclude_id)
    if query.first():
        raise HTTPException(409, "Item with same name and category already exists")


@router.post("", response_model=ItemOut, status_code=201)
def create_item(data: ItemIn, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    norm_name = _capitalize_first(data.name)
    norm_category = _capitalize_first(data.category)

    _ensure_unique_item(db, norm_name, norm_category)

    payload = data.model_dump()
    payload["name"] = norm_name
    payload["category"] = norm_category

    item = Item(**payload, created_by=user.id)
    db.add(item)
    db.flush()
    add_ledger_row(db, item, "IN", item.quantity, "Initial stock", user.id)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "Item with same name and category already exists")
    db.refresh(item)
    return item


@router.get("", response_model=ItemPage)
def list_items(
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    search: str | None = Query(None, max_length=100),
    category: str | None = Query(None, max_length=60),
    sort: Literal[
        "id_asc",
        "id_desc",
        "name_asc",
        "name_desc",
        "qty_asc",
        "qty_desc",
    ] = Query("id_asc"),
    db: Session = Depends(get_db),
):
    query = db.query(Item)
    if search and search.strip():
        term = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Item.name.ilike(term),
                Item.category.ilike(term),
            )
        )
    if category and category.strip():
        query = query.filter(Item.category == category.strip())

    total = query.count()
    items = (
        query.order_by(SORT_OPTIONS[sort], Item.id.asc())
        .offset((page - 1) * limit)
        .limit(limit)
        .all()
    )
    return ItemPage(page=page, limit=limit, total=total, items=items)


@router.get("/{item_id}", response_model=ItemOut)
def get_item(item_id: int, db: Session = Depends(get_db)):
    return get_item_or_404(item_id, db)


@router.put("/{item_id}", response_model=ItemOut)
def update_item(
    item_id: int,
    data: ItemUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    item = get_item_or_404(item_id, db, lock=True)
    can_edit_qty = user.role in ("admin", "inventory_manager")

    norm_name = _capitalize_first(str(data.name))
    norm_category = _capitalize_first(str(data.category))

    _ensure_unique_item(db, norm_name, norm_category, exclude_id=item_id)

    item.name = norm_name
    item.category = norm_category

    if data.quantity is not None and data.quantity != item.quantity:
        if not can_edit_qty:
            raise HTTPException(403, "Only admin or inventory manager can change quantity")
        diff = data.quantity - item.quantity
        item.quantity = data.quantity
        add_ledger_row(
            db,
            item,
            "IN" if diff > 0 else "OUT",
            abs(diff),
            "Manual adjustment",
            user.id,
        )

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "Item with same name and category already exists")
    db.refresh(item)
    return item


@router.delete("/{item_id}", status_code=204, dependencies=[Depends(require_admin_or_manager)])
def delete_item(item_id: int, db: Session = Depends(get_db)):
    item = get_item_or_404(item_id, db, lock=True)

    has_restock = db.execute(
        text("SELECT 1 FROM restock_orders WHERE item_id = :id LIMIT 1"),
        {"id": item_id},
    ).first()
    if has_restock:
        raise HTTPException(409, "This item has stock or restock history and cannot be deleted")

    rows = db.execute(
        text("SELECT type, note FROM stock_ledger WHERE item_id = :id"),
        {"id": item_id},
    ).all()
    only_initial = len(rows) == 1 and rows[0][0] == "IN" and rows[0][1] == "Initial stock"
    if len(rows) > 0 and not only_initial:
        raise HTTPException(409, "This item has stock or restock history and cannot be deleted")
    if only_initial:
        db.execute(text("DELETE FROM stock_ledger WHERE item_id = :id"), {"id": item_id})

    try:
        db.delete(item)
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "This item has stock or restock history and cannot be deleted")