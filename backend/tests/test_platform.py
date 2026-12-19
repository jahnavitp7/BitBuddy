from fastapi.testclient import TestClient

from app import platform
from app.main import app


def test_platform(tmp_path, monkeypatch):
    monkeypatch.setattr(platform, "DB", tmp_path / "test.sqlite3")
    roster = tmp_path / "permitted_students.csv"
    roster.write_text("uin\n900000001\n900000002\n")
    monkeypatch.setattr(platform, "ROSTER_CSV", roster)
    platform.init()
    a = TestClient(app)
    b = TestClient(app)
    assert a.get("/api/state").status_code == 401
    assert (
        a.post(
            "/api/platform/register",
            json={"netid": "bad", "uin": "900000000", "password": "Test!Pass2026"},
        ).status_code
        == 403
    )
    for c, n, u in [(a, "demo", "900000001"), (b, "alex", "900000002")]:
        assert (
            c.post(
                "/api/platform/register",
                json={"netid": n, "uin": u, "password": "Test!Pass2026"},
            ).status_code
            == 200
        )
        assert (
            c.post(
                "/api/platform/records",
                json={
                    "kind": "buddy",
                    "key": "preferences",
                    "value": {
                        "slots": ["Mon-0"],
                        "places": ["ECEB"],
                        "goal": "similar",
                        "hours": 5,
                        "comfort": {},
                        "shareEmail": True,
                    },
                },
            ).status_code
            == 200
        )
    assert (
        a.post(
            "/api/platform/register",
            json={"netid": "demo", "uin": "900000001", "password": "Test!Pass2026"},
        ).status_code
        == 409
    )
    assert a.post("/api/register", json={"index": 0, "value": 123}).status_code == 200
    assert a.get("/api/state").json()["registers"][0] == 123
    assert b.get("/api/state").json()["registers"][0] == 0
    aid = a.get("/api/platform/me").json()["id"]
    bid = b.get("/api/platform/me").json()["id"]
    a.post(
        "/api/platform/records", json={"kind": "swipe", "key": str(bid), "value": "yes"}
    )
    assert a.get("/api/platform/peers").json()[0]["contact"] is None
    b.post(
        "/api/platform/records", json={"kind": "swipe", "key": str(aid), "value": "yes"}
    )
    assert a.get("/api/platform/peers").json()[0]["contact"] == "alex@illinois.edu"
    assert a.get("/api/platform/admin").status_code == 403
    a.post("/api/platform/logout", json={})
    assert a.get("/api/platform/me").status_code == 401
    assert (
        a.post(
            "/api/platform/login", json={"netid": "demo", "password": "Test!Pass2026"}
        ).status_code
        == 200
    )
