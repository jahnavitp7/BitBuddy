from getpass import getpass

from app.platform import db, init, now, password

init()
p = getpass("Instructor password: ")
if not 8 <= len(p) <= 128:
    raise SystemExit("Use 8–128 characters")
with db() as c:
    r = c.execute(
        "SELECT * FROM roster WHERE netid='instructor' AND role='admin'"
    ).fetchone()
    c.execute(
        "INSERT INTO users(uin,netid,name,role,password,created) VALUES(?,?,?,?,?,?)",
        (r["uin"], r["netid"], r["name"], r["role"], password(p), now()),
    )
print("Instructor provisioned")
