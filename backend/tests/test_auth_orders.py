import pytest

from catalog.models import Product
from orders.models import Order

pytestmark = pytest.mark.django_db


def test_register_returns_token(api):
    r = api.post("/api/auth/register/",
                 {"username": "anton", "email": "a@example.com", "password": "Secret12345"},
                 format="json")
    assert r.status_code == 201
    assert r.json()["token"]


def test_register_rejects_short_password(api):
    r = api.post("/api/auth/register/",
                 {"username": "anton", "password": "123"}, format="json")
    assert r.status_code == 400


def test_login_ok_and_fail(api, user):
    ok = api.post("/api/auth/login/", {"username": "buyer", "password": "StrongPass123"},
                  format="json")
    assert ok.status_code == 200 and ok.json()["token"]
    bad = api.post("/api/auth/login/", {"username": "buyer", "password": "wrong"},
                   format="json")
    assert bad.status_code == 400


def test_me_requires_auth(api, auth_api):
    assert api.get("/api/auth/me/").status_code == 401
    assert auth_api.get("/api/auth/me/").json()["username"] == "buyer"


def _order_payload(product_id, qty=1):
    return {"full_name": "Іван Петренко", "phone": "+380501234567",
            "address": "Київ, вул. Хрещатик, 1",
            "items": [{"product": product_id, "quantity": qty}]}


def test_orders_require_auth(api, catalog):
    p = Product.objects.first()
    assert api.post("/api/orders/", _order_payload(p.id), format="json").status_code == 401
    assert api.get("/api/orders/").status_code == 401


def test_create_order_calculates_total_and_decrements_stock(auth_api, catalog):
    p = Product.objects.get(slug="jbl-charge-5")
    stock_before = p.stock
    r = auth_api.post("/api/orders/", _order_payload(p.id, 2), format="json")
    assert r.status_code == 201, r.json()
    assert float(r.json()["total"]) == float(p.price) * 2
    assert r.json()["status"] == "new"
    p.refresh_from_db()
    assert p.stock == stock_before - 2


def test_cannot_order_more_than_stock(auth_api, catalog):
    p = Product.objects.get(slug="sony-wh-1000xm5")  # stock = 0
    r = auth_api.post("/api/orders/", _order_payload(p.id), format="json")
    assert r.status_code == 400


def test_empty_cart_rejected(auth_api, catalog):
    payload = _order_payload(1)
    payload["items"] = []
    assert auth_api.post("/api/orders/", payload, format="json").status_code == 400


def test_order_history_only_own(auth_api, api, catalog, django_user_model):
    p = Product.objects.get(slug="jbl-charge-5")
    auth_api.post("/api/orders/", _order_payload(p.id), format="json")
    other = django_user_model.objects.create_user("other", password="OtherPass123")
    Order.objects.create(user=other, full_name="x", phone="1", address="y")
    r = auth_api.get("/api/orders/")
    assert r.json()["count"] == 1


def test_payment_success_and_double_pay(auth_api, catalog):
    p = Product.objects.get(slug="jbl-charge-5")
    order_id = auth_api.post("/api/orders/", _order_payload(p.id), format="json").json()["id"]
    r = auth_api.post(f"/api/orders/{order_id}/pay/", {"card_number": "4242 4242 4242 4242"},
                      format="json")
    assert r.status_code == 200
    assert r.json()["status"] == "paid"
    assert r.json()["payment_ref"].startswith("PAY-")
    again = auth_api.post(f"/api/orders/{order_id}/pay/",
                          {"card_number": "4242424242424242"}, format="json")
    assert again.status_code == 400


def test_payment_declined(auth_api, catalog):
    p = Product.objects.get(slug="jbl-charge-5")
    order_id = auth_api.post("/api/orders/", _order_payload(p.id), format="json").json()["id"]
    r = auth_api.post(f"/api/orders/{order_id}/pay/", {"card_number": "4000000000000002"},
                      format="json")
    assert r.status_code == 402
    assert Order.objects.get(pk=order_id).status == "new"
