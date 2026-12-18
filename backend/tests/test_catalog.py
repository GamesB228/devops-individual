import pytest

pytestmark = pytest.mark.django_db


def test_health(api):
    r = api.get("/api/health/")
    assert r.status_code == 200
    assert r.json() == {"status": "healthy", "db": "ok"}


def test_metrics_endpoint(api):
    r = api.get("/metrics")
    assert r.status_code == 200
    assert b"django_http_requests" in r.content


def test_product_list_paginated(api, catalog):
    r = api.get("/api/products/")
    assert r.status_code == 200
    data = r.json()
    assert data["count"] == 12
    assert len(data["results"]) == 12
    assert {"name", "price", "category", "brand", "stock"} <= data["results"][0].keys()


def test_filter_by_category(api, catalog):
    r = api.get("/api/products/", {"category": "laptops"})
    names = [p["name"] for p in r.json()["results"]]
    assert len(names) == 3
    assert all(p["category"]["slug"] == "laptops" for p in r.json()["results"])


def test_filter_by_price_range_and_brand(api, catalog):
    r = api.get("/api/products/", {"brand": "samsung", "price_max": 20000})
    results = r.json()["results"]
    assert [p["name"] for p in results] == ["Samsung UE50DU7100"]


def test_filter_in_stock(api, catalog):
    r = api.get("/api/products/", {"in_stock": "true"})
    assert all(p["stock"] > 0 for p in r.json()["results"])
    assert r.json()["count"] == 11


def test_search_and_ordering(api, catalog):
    r = api.get("/api/products/", {"search": "apple", "ordering": "-price"})
    prices = [float(p["price"]) for p in r.json()["results"]]
    assert len(prices) == 2
    assert prices == sorted(prices, reverse=True)


def test_product_detail_by_slug(api, catalog):
    r = api.get("/api/products/lenovo-loq-15ahp9/")
    assert r.status_code == 200
    assert r.json()["brand"]["name"] == "Lenovo"


def test_unknown_product_404(api, catalog):
    assert api.get("/api/products/no-such-product/").status_code == 404


def test_categories_and_brands(api, catalog):
    assert len(api.get("/api/categories/").json()) == 5
    assert "Apple" in [b["name"] for b in api.get("/api/brands/").json()]


def test_catalog_is_read_only(api, catalog):
    r = api.post("/api/products/", {"name": "hack"}, format="json")
    assert r.status_code == 405
