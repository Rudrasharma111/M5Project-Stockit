from app.core.security import hash_password
from app.database.database import SessionLocal
from app.models.models import StockLedger, User

ITEM = {
    "name": "Keyboard",
    "category": "Electronics",
    "quantity": 10,
}

USER = {
    "name": "Test User",
    "email": "user@example.com",
    "password": "password123",
}


def login(client, email: str, password: str) -> dict[str, str]:
    response = client.post("/auth/login", json={"email": email, "password": password})
    return {"Authorization": f"Bearer {response.json()['access_token']}"}


def test_signup_and_login(client):
    assert client.post("/auth/signup", json=USER).status_code == 201
    assert client.post("/auth/signup", json=USER).status_code == 409
    ok = client.post("/auth/login", json={"email": USER["email"], "password": USER["password"]})
    assert "access_token" in ok.json()
    assert client.post("/auth/login", json={"email": USER["email"], "password": "wrong-pass"}).status_code == 401


def test_item_crud_and_validation(client, staff_headers, admin_headers):
    assert client.get("/items").status_code == 401

    created = client.post("/items", json=ITEM, headers=admin_headers)
    assert created.status_code == 201
    item_id = created.json()["id"]

    assert client.get(f"/items/{item_id}", headers=staff_headers).status_code == 200
    updated = client.put(
        f"/items/{item_id}",
        json={**ITEM, "category": "  Office Supplies  "},
        headers=admin_headers,
    )
    assert updated.status_code == 200
    assert updated.json()["category"] == "Office Supplies"

    assert client.post("/items", json={**ITEM, "quantity": -1}, headers=admin_headers).status_code == 422
    assert client.post("/items", json={"name": "Keyboard", "quantity": 10}, headers=admin_headers).status_code == 422


def test_quantity_rbac_on_edit(client, staff_headers, admin_headers):
    item_id = client.post("/items", json=ITEM, headers=admin_headers).json()["id"]

    assert client.put(f"/items/{item_id}", json={**ITEM, "quantity": 3}, headers=staff_headers).status_code == 403
    assert client.put(f"/items/{item_id}", json={**ITEM, "quantity": 3}, headers=admin_headers).status_code == 200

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
    mgr_headers = login(client, "manager@example.com", "managerpass123")
    assert client.put(f"/items/{item_id}", json={**ITEM, "quantity": 0}, headers=mgr_headers).status_code == 200


def test_list_items_search_and_filter(client, staff_headers, admin_headers):
    client.post("/items", json={"name": "Keyboard", "category": "Electronics", "quantity": 10}, headers=admin_headers)
    client.post("/items", json={"name": "Rice Bag", "category": "Grocery", "quantity": 25}, headers=admin_headers)
    client.post("/items", json={"name": "USB Hub", "category": "Electronics", "quantity": 5}, headers=admin_headers)

    by_search = client.get("/items?search=keyb", headers=staff_headers).json()
    assert [i["name"] for i in by_search["items"]] == ["Keyboard"]

    by_cat = client.get("/items?category=Electronics", headers=staff_headers).json()
    assert {i["name"] for i in by_cat["items"]} == {"Keyboard", "USB Hub"}


def test_roles_and_delete(client, staff_headers, admin_headers):
    item_id = client.post("/items", json=ITEM, headers=admin_headers).json()["id"]
    assert client.delete(f"/items/{item_id}", headers=staff_headers).status_code == 403
    assert client.get("/users", headers=staff_headers).status_code == 403
    assert client.delete(f"/items/{item_id}", headers=admin_headers).status_code == 204


def test_pending_user_and_history_delete_guard(client, admin_headers):
    client.post("/auth/signup", json=USER)
    pending_headers = login(client, USER["email"], USER["password"])
    assert client.get("/items", headers=pending_headers).status_code == 403

    item_id = client.post("/items", json=ITEM, headers=admin_headers).json()["id"]
    with SessionLocal() as db:
        db.add(StockLedger(item_id=item_id, item_name="Pen", type="OUT", quantity=1, performed_by=1))
        db.commit()
    assert client.delete(f"/items/{item_id}", headers=admin_headers).status_code == 409

def test_blank_category_and_wildcard_search(client, admin_headers):
    blank = {**ITEM, "category": "   "}
    assert client.post("/items", json=blank, headers=admin_headers).status_code == 422
    client.post("/items", json=ITEM, headers=admin_headers)
    assert client.get("/items?search=%25", headers=admin_headers).json()["total"] == 0