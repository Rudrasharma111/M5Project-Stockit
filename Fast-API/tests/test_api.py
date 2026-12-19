from app.core.security import hash_password
from app.database import SessionLocal
from app.models import User
from sqlalchemy import text

ITEM = {
    "name": "Keyboard",
    "category": "Electronics",
    "brand": "Logitech",
    "quantity": 10,
    "price": 49.99,
}
USER = {"name": "Test User", "email": "user@example.com", "password": "password123"}


def test_signup_and_login(client):
    assert client.post("/auth/signup", json=USER).status_code == 201
    assert client.post("/auth/signup", json=USER).status_code == 409
    ok = client.post("/auth/login", json={"email": USER["email"], "password": USER["password"]})
    assert "access_token" in ok.json()
    wrong = client.post("/auth/login", json={"email": USER["email"], "password": "wrong-pass"})
    assert wrong.status_code == 401


def test_item_crud(client, staff_headers):
    assert client.get("/items").status_code == 401
    created = client.post("/items", json=ITEM, headers=staff_headers)
    assert created.status_code == 201
    data = created.json()
    assert data["category"] == "Electronics"
    assert data["brand"] == "Logitech"
    item_id = data["id"]

    assert client.get(f"/items/{item_id}", headers=staff_headers).status_code == 200
    updated = client.put(
        f"/items/{item_id}",
        json={**ITEM, "category": "  Office Supplies  ", "brand": "  Dell  "},
        headers=staff_headers,
    )
    assert updated.status_code == 200
    assert updated.json()["category"] == "Office Supplies"
    assert updated.json()["brand"] == "Dell"
    assert updated.json()["quantity"] == ITEM["quantity"]

    assert client.post("/items", json={**ITEM, "quantity": -1}, headers=staff_headers).status_code == 422


def test_quantity_rbac_on_edit(client, staff_headers, admin_headers):
    item_id = client.post("/items", json=ITEM, headers=staff_headers).json()["id"]

    blocked = client.put(f"/items/{item_id}", json={**ITEM, "quantity": 3}, headers=staff_headers)
    assert blocked.status_code == 403

    admin_ok = client.put(f"/items/{item_id}", json={**ITEM, "quantity": 3}, headers=admin_headers)
    assert admin_ok.status_code == 200
    assert admin_ok.json()["quantity"] == 3

    with SessionLocal() as db:
        db.add(
            User(
                name="Manager",
                email="manager@example.com",
                password_hash=hash_password("managerpass123"),
                role="inventory_manager",
            )
        )
        db.commit()
    mgr_login = client.post(
        "/auth/login",
        json={"email": "manager@example.com", "password": "managerpass123"},
    )
    mgr_headers = {"Authorization": f"Bearer {mgr_login.json()['access_token']}"}
    mgr_ok = client.put(f"/items/{item_id}", json={**ITEM, "quantity": 0}, headers=mgr_headers)
    assert mgr_ok.status_code == 200
    assert mgr_ok.json()["quantity"] == 0

    zero_ok = client.put(
        f"/items/{item_id}",
        json={**ITEM, "quantity": 0, "price": 99.5},
        headers=staff_headers,
    )
    assert zero_ok.status_code == 200
    assert zero_ok.json()["price"] == 99.5


def test_list_items_search_and_sort(client, staff_headers):
    client.post(
        "/items",
        json={"name": "Keyboard", "category": "Electronics", "brand": "Logitech", "quantity": 10, "price": 1200},
        headers=staff_headers,
    )
    client.post(
        "/items",
        json={"name": "Rice Bag", "category": "Grocery", "brand": "India Gate", "quantity": 25, "price": 800},
        headers=staff_headers,
    )
    client.post(
        "/items",
        json={"name": "USB Hub", "category": "Electronics", "brand": "Anker", "quantity": 5, "price": 2000},
        headers=staff_headers,
    )

    by_search = client.get("/items?search=logi", headers=staff_headers).json()
    assert [i["name"] for i in by_search["items"]] == ["Keyboard"]

    by_cat_sort = client.get("/items?category=Electronics&sort=price_desc", headers=staff_headers).json()
    assert [i["name"] for i in by_cat_sort["items"]] == ["USB Hub", "Keyboard"]

    by_qty = client.get("/items?sort=qty_asc", headers=staff_headers).json()
    assert [i["name"] for i in by_qty["items"]] == ["USB Hub", "Keyboard", "Rice Bag"]

    by_brand = client.get("/items?brand=Anker", headers=staff_headers).json()
    assert [i["name"] for i in by_brand["items"]] == ["USB Hub"]


def test_item_category_and_brand_validation(client, staff_headers):
    missing_category = {k: v for k, v in ITEM.items() if k != "category"}
    missing_brand = {k: v for k, v in ITEM.items() if k != "brand"}
    assert client.post("/items", json=missing_category, headers=staff_headers).status_code == 422
    assert client.post("/items", json=missing_brand, headers=staff_headers).status_code == 422
    assert client.post("/items", json={**ITEM, "category": "   "}, headers=staff_headers).status_code == 422
    assert client.post("/items", json={**ITEM, "brand": "   "}, headers=staff_headers).status_code == 422
    assert client.post("/items", json={**ITEM, "category": "Other"}, headers=staff_headers).status_code == 422
    assert client.post("/items", json={**ITEM, "brand": "other"}, headers=staff_headers).status_code == 422
    assert client.post("/items", json={**ITEM, "category": "!!!"}, headers=staff_headers).status_code == 422
    assert client.post("/items", json={**ITEM, "brand": "---"}, headers=staff_headers).status_code == 422


def test_roles(client, staff_headers, admin_headers):
    item_id = client.post("/items", json=ITEM, headers=staff_headers).json()["id"]
    assert client.delete(f"/items/{item_id}", headers=staff_headers).status_code == 403
    assert client.get("/users", headers=staff_headers).status_code == 403
    assert client.delete(f"/items/{item_id}", headers=admin_headers).status_code == 204

def test_pending_user_blocked(client):
    client.post("/auth/signup", json=USER)
    login = client.post("/auth/login", json={"email": USER["email"], "password": USER["password"]})
    headers = {"Authorization": f"Bearer {login.json()['access_token']}"}
    assert client.get("/items", headers=headers).status_code == 403
    assert client.post("/items", json=ITEM, headers=headers).status_code == 403

def test_delete_blocked_when_item_has_history(client, staff_headers, admin_headers):
    item_id = client.post("/items", json=ITEM, headers=staff_headers).json()["id"]
    with SessionLocal() as db:
        db.execute(text("CREATE TABLE stock_ledger (id INTEGER PRIMARY KEY, item_id INTEGER)"))
        db.execute(text("INSERT INTO stock_ledger (item_id) VALUES (:id)"), {"id": item_id})
        db.commit()
    try:
        assert client.delete(f"/items/{item_id}", headers=admin_headers).status_code == 409
    finally:
        with SessionLocal() as db:
            db.execute(text("DROP TABLE stock_ledger"))
            db.commit()
    assert client.delete(f"/items/{item_id}", headers=admin_headers).status_code == 204