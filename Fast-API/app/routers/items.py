from typing import Literal
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import inspect, or_, text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from app.database.database import get_db
from app.models.models import Item, User
from app.schemas.schemas import ItemIn, ItemOut, ItemPage, ItemUpdate
from app.core.security import get_current_user, require_admin_or_manager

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
    if "stock_ledger" not in inspect(db.get_bind()).get_table_names():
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


@router.post("", response_model=ItemOut, status_code=201)
def create_item(data: ItemIn, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    item = Item(**data.model_dump(), created_by=user.id)
    db.add(item)
    db.flush()
    add_ledger_row(db, item, "IN", item.quantity, "Initial stock", user.id)
    db.commit()
    db.refresh(item)
    return item


@router.get("", response_model=ItemPage)
def list_items(
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    search: str | None = Query(None, max_length=100),
    category: str | None = Query(None, max_length=60),
    brand: str | None = Query(None, max_length=60),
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
                Item.brand.ilike(term),
            )
        )
    if category and category.strip():
        query = query.filter(Item.category == category.strip())
    if brand and brand.strip():
        query = query.filter(Item.brand == brand.strip())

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

    item.name = data.name
    item.category = data.category
    item.brand = data.brand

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

    db.commit()
    db.refresh(item)
    return item


@router.delete("/{item_id}", status_code=204, dependencies=[Depends(require_admin_or_manager)])
def delete_item(item_id: int, db: Session = Depends(get_db)):
    item = get_item_or_404(item_id, db, lock=True)
    existing = set(inspect(db.get_bind()).get_table_names())

    if "restock_orders" in existing:
        has_restock = db.execute(
            text("SELECT 1 FROM restock_orders WHERE item_id = :id LIMIT 1"),
            {"id": item_id},
        ).first()
        if has_restock:
            raise HTTPException(409, "This item has stock or restock history and cannot be deleted")

    if "stock_ledger" in existing:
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