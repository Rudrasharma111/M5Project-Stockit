from typing import Literal
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import inspect, or_, text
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
    "price_asc": Item.price.asc(),
    "price_desc": Item.price.desc(),
}


def has_history(item_id: int, db: Session) -> bool:
    existing = inspect(db.get_bind()).get_table_names()
    for table in ("stock_ledger", "restock_orders"):
        if table in existing:
            row = db.execute(text(f"SELECT 1 FROM {table} WHERE item_id = :id LIMIT 1"), {"id": item_id}).first()
            if row:
                return True
    return False


def get_item_or_404(item_id: int, db: Session) -> Item:
    item = db.get(Item, item_id)
    if not item:
        raise HTTPException(404, "Item not found")
    return item


@router.post("", response_model=ItemOut, status_code=201)
def create_item(data: ItemIn, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    item = Item(**data.model_dump(), created_by=user.id)
    db.add(item)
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
        "price_asc",
        "price_desc",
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
    item = get_item_or_404(item_id, db)
    can_edit_qty = user.role in ("admin", "inventory_manager")
    if not can_edit_qty and data.quantity != item.quantity:
        raise HTTPException(403, "Only admin or inventory manager can change quantity")

    item.name = data.name
    item.category = data.category
    item.brand = data.brand
    if can_edit_qty:
        item.quantity = data.quantity
    item.price = data.price
    db.commit()
    db.refresh(item)
    return item


@router.delete("/{item_id}", status_code=204, dependencies=[Depends(require_admin_or_manager)])
def delete_item(item_id: int, db: Session = Depends(get_db)):
    item = get_item_or_404(item_id, db)
    if has_history(item_id, db):
        raise HTTPException(409, "This item has stock or restock history and cannot be deleted")
    db.delete(item)
    db.commit()