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
        json={**ITEM, "category": "  Office Supplies  ", "brand": "  Dell  ", "quantity": 3},
        headers=staff_headers,
    )
    assert updated.status_code == 200
    assert updated.json()["category"] == "Office Supplies"
    assert updated.json()["brand"] == "Dell"

    assert client.post("/items", json={**ITEM, "quantity": -1}, headers=staff_headers).status_code == 422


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