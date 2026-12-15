#!/usr/bin/env python3
"""Сервер FlipLab: игроки, друзья и результаты.

Игра присылает строку initData, которую Telegram подписывает своим ключом.
Сервер проверяет подпись открытым ключом Telegram, поэтому токен бота ему не нужен.
Хранится только: номер игрока в Telegram, ник, прогресс и список друзей.
"""
import base64, json, os, re, secrets, sqlite3, sys, threading, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qsl
from cryptography.exceptions import InvalidSignature
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PublicKey

BOT_ID = os.environ.get("BOT_ID", "")
ORIGIN = os.environ.get("ORIGIN", "https://w1ldpetr.github.io")
DB = os.environ.get("DB", "/var/lib/fliplab/fliplab.db")
PORT = int(os.environ.get("PORT", "8090"))
TG_KEY = os.environ.get("TG_KEY", "e7bf03a2fa4602af4580703d88dda5bb59f32ed8b02a56c187fe7d34caed242d")
MAX_AGE = 48 * 3600      # сколько действует подпись после открытия игры
MAX_BODY = 32 * 1024
MAX_FRIENDS = 100
LEVELS = 250

SCHEMA = """
CREATE TABLE IF NOT EXISTS players(
  id INTEGER PRIMARY KEY, code TEXT UNIQUE NOT NULL, invite TEXT UNIQUE NOT NULL, nick TEXT NOT NULL, nick_lc TEXT UNIQUE NOT NULL,
  nick_changes INTEGER NOT NULL DEFAULT 0, lvl INTEGER NOT NULL DEFAULT 1, stars INTEGER NOT NULL DEFAULT 0,
  boss INTEGER NOT NULL DEFAULT 0, three INTEGER NOT NULL DEFAULT 0, c2 INTEGER NOT NULL DEFAULT 0,
  tangram INTEGER NOT NULL DEFAULT 0, bus INTEGER NOT NULL DEFAULT 0, best TEXT NOT NULL DEFAULT '{}',
  admin INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL, seen INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS friends(
  a INTEGER NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  b INTEGER NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  ok INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL, PRIMARY KEY(a,b));
CREATE INDEX IF NOT EXISTS friends_b ON friends(b);
CREATE TABLE IF NOT EXISTS visits(
  player INTEGER NOT NULL REFERENCES players(id) ON DELETE CASCADE, day INTEGER NOT NULL, PRIMARY KEY(player,day)) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS visits_day ON visits(day);
"""

LOCK = threading.Lock()


class Err(Exception):
    def __init__(self, code, status=400):
        super().__init__(code)
        self.code, self.status = code, status


def connect():
    c = sqlite3.connect(DB, timeout=10, check_same_thread=False)
    c.row_factory = sqlite3.Row
    c.execute("PRAGMA foreign_keys=ON")
    c.execute("PRAGMA journal_mode=WAL")
    c.executescript(SCHEMA)
    return c


def check_init(init, now=None):
    """Проверяет подпись Telegram и возвращает данные игрока."""
    if not isinstance(init, str) or len(init) > 8192:
        raise Err("auth", 401)
    pairs = parse_qsl(init, keep_blank_values=True)
    d = dict(pairs)
    if len(d) != len(pairs) or "signature" not in d:
        raise Err("old_telegram" if "hash" in d and "signature" not in d else "auth", 401)
    text = BOT_ID + ":WebAppData\n" + "\n".join(f"{k}={d[k]}" for k in sorted(d) if k not in ("hash", "signature"))
    try:
        sig = base64.urlsafe_b64decode(d["signature"] + "=" * (-len(d["signature"]) % 4))
        Ed25519PublicKey.from_public_bytes(bytes.fromhex(TG_KEY)).verify(sig, text.encode())
        age = (now or time.time()) - int(d["auth_date"])
        user = json.loads(d["user"])
        uid = int(user["id"])
    except (InvalidSignature, ValueError, KeyError, TypeError):
        raise Err("auth", 401)
    if not -300 <= age <= MAX_AGE:
        raise Err("expired", 401)
    return uid, user


RU = dict(zip("абвгдезийклмнопрстуфыэ", "abvgdeziyklmnoprstufye"))
RU.update({"ё": "e", "ж": "zh", "х": "kh", "ц": "ts", "ч": "ch", "ш": "sh", "щ": "sch", "ъ": "", "ь": "", "ю": "yu", "я": "ya"})
NICK = re.compile(r"[A-Za-z][A-Za-z0-9_]{2,13}")


def first_nick(c, user):
    """Первый ник делаем из имени в Telegram латиницей: Маша -> Masha, Masha2..."""
    s = "".join(RU.get(ch, ch) for ch in str(user.get("first_name", "")).lower())
    s = re.sub(r"[^a-z0-9_]", "", s).lstrip("0123456789_")[:11]
    s = s.capitalize() if len(s) >= 3 else "Player"
    n, i = s, 1
    while c.execute("SELECT 1 FROM players WHERE nick_lc=?", (n.lower(),)).fetchone():
        i += 1
        n = s + str(i if i < 50 else secrets.randbelow(900) + 100)
    return n


def new_code(c, col, size):
    abc = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"
    while True:
        s = "".join(secrets.choice(abc) for _ in range(size))
        if not c.execute(f"SELECT 1 FROM players WHERE {col}=?", (s,)).fetchone():
            return s


def num(v, hi):
    return max(0, min(hi, int(v))) if isinstance(v, (int, float)) and v == v and abs(v) < 1e9 else 0


def public(p):
    return {"code": p["code"], "nick": p["nick"], "lvl": p["lvl"], "stars": p["stars"], "boss": p["boss"],
            "three": p["three"], "c2": p["c2"], "tangram": p["tangram"], "bus": p["bus"], "seen": p["seen"]}


def get(c, uid):
    p = c.execute("SELECT * FROM players WHERE id=?", (uid,)).fetchone()
    if not p:
        raise Err("no_player", 404)
    return p


def find(c, q):
    q = str(q or "").strip().lstrip("@")[:20]
    p = c.execute("SELECT * FROM players WHERE code=? OR nick_lc=? ORDER BY code=? DESC", (q.upper(), q.lower(), q.upper())).fetchone()
    if not p:
        raise Err("not_found", 404)
    return p


def by_invite(c, q):
    """Секретный код из личной ссылки. Он есть только у тех, кому игрок сам отправил ссылку."""
    p = c.execute("SELECT * FROM players WHERE invite=?", (str(q or "")[:10],)).fetchone()
    if not p:
        raise Err("not_found", 404)
    return p


def state(c, uid):
    me = get(c, uid)
    fr = c.execute("SELECT p.* FROM friends f JOIN players p ON p.id=CASE WHEN f.a=? THEN f.b ELSE f.a END "
                   "WHERE f.ok=1 AND (f.a=? OR f.b=?)", (uid, uid, uid)).fetchall()
    inc = c.execute("SELECT p.code,p.nick FROM friends f JOIN players p ON p.id=f.a WHERE f.b=? AND f.ok=0 ORDER BY f.created", (uid,)).fetchall()
    out = c.execute("SELECT p.code,p.nick FROM friends f JOIN players p ON p.id=f.b WHERE f.a=? AND f.ok=0 ORDER BY f.created", (uid,)).fetchall()
    return {"me": dict(public(me), invite=me["invite"], admin=bool(me["admin"]), nickFree=me["nick_changes"] == 0),
            "friends": [dict(public(p), best=json.loads(p["best"])) for p in fr],
            "incoming": [dict(r) for r in inc], "outgoing": [dict(r) for r in out]}


def day_of(t):
    """Номер дня по московскому времени."""
    return (t + 3 * 3600) // 86400


def totals(c, now):
    """Сколько всего игроков, сколько активных и сколько вернулось на следующий день."""
    def seen(days):
        return c.execute("SELECT COUNT(*) FROM players WHERE seen>?", (now - days * 86400,)).fetchone()[0]
    today, start = day_of(now), c.execute("SELECT MIN(day) FROM visits").fetchone()[0]
    new = back = 0
    if start is not None:     # считаем новичков за 30 дней, у которых следующий день уже закончился
        for p in c.execute("SELECT id,created FROM players WHERE created>?", (now - 31 * 86400,)).fetchall():
            d = day_of(p["created"])
            if start <= d < today - 1:
                new += 1
                back += 1 if c.execute("SELECT 1 FROM visits WHERE player=? AND day=?", (p["id"], d + 1)).fetchone() else 0
    return {"total": c.execute("SELECT COUNT(*) FROM players").fetchone()[0],
            "today": seen(1), "week": seen(7), "month": seen(30), "new": new, "back": back}


def count(c, uid):
    return c.execute("SELECT COUNT(*) FROM friends WHERE a=? OR b=?", (uid, uid)).fetchone()[0]


def link(c, uid, other, ok):
    """ok=0: заявка. ok=1: оба согласны (встречная заявка или личная ссылка-приглашение)."""
    if other["id"] == uid:
        raise Err("self")
    row = c.execute("SELECT * FROM friends WHERE (a=? AND b=?) OR (a=? AND b=?)", (uid, other["id"], other["id"], uid)).fetchone()
    if row:
        if not row["ok"] and (ok or row["b"] == uid):
            c.execute("UPDATE friends SET ok=1 WHERE a=? AND b=?", (row["a"], row["b"]))
        return
    if max(count(c, uid), count(c, other["id"])) >= MAX_FRIENDS:
        raise Err("too_many")
    c.execute("INSERT INTO friends VALUES(?,?,?,?)", (uid, other["id"], ok, int(time.time())))


def handle(c, uid, user, q):
    op, now = q.get("op"), int(time.time())
    if op == "sync":
        if not c.execute("SELECT 1 FROM players WHERE id=?", (uid,)).fetchone():
            n = first_nick(c, user)
            c.execute("INSERT INTO players(id,code,invite,nick,nick_lc,created,seen) VALUES(?,?,?,?,?,?,?)",
                      (uid, new_code(c, "code", 6), new_code(c, "invite", 10), n, n.lower(), now, now))
        s = q.get("s") if isinstance(q.get("s"), dict) else {}
        best = {}
        for k, v in (s.get("best") if isinstance(s.get("best"), dict) else {}).items():
            if re.fullmatch(r"[1-9]\d{0,2}", str(k)) and int(k) <= LEVELS and num(v, 500) > 0:
                best[str(int(k))] = num(v, 500)
        c.execute("UPDATE players SET lvl=?,stars=?,boss=?,three=?,c2=?,tangram=?,bus=?,best=?,seen=? WHERE id=?",
                  (max(1, num(s.get("lvl"), LEVELS)), num(s.get("stars"), LEVELS * 3), num(s.get("boss"), 25), num(s.get("three"), LEVELS),
                   num(s.get("c2"), LEVELS), num(s.get("tangram"), 2000), num(s.get("bus"), 2000), json.dumps(best, separators=(",", ":")), now, uid))
        c.execute("INSERT OR IGNORE INTO visits VALUES(?,?)", (uid, day_of(now)))
        c.execute("DELETE FROM visits WHERE day<?", (day_of(now) - 60,))
        return state(c, uid)
    me = get(c, uid)
    if op == "who":                                   # чья ссылка-приглашение
        p = by_invite(c, q.get("q"))
        return {"code": p["code"], "nick": p["nick"]}
    if op == "add":
        link(c, uid, find(c, q.get("q")), 0)
    elif op == "join":                                # открыл личную ссылку и согласился
        link(c, uid, by_invite(c, q.get("q")), 1)
    elif op == "accept":
        p = find(c, q.get("q"))
        if not c.execute("UPDATE friends SET ok=1 WHERE a=? AND b=?", (p["id"], uid)).rowcount:
            raise Err("not_found", 404)
    elif op == "remove":                              # отклонить, отозвать заявку или удалить из друзей
        p = find(c, q.get("q"))
        c.execute("DELETE FROM friends WHERE (a=? AND b=?) OR (a=? AND b=?)", (uid, p["id"], p["id"], uid))
    elif op == "nick":
        n = str(q.get("nick", "")).strip()
        if not NICK.fullmatch(n):
            raise Err("nick_bad")
        if n != me["nick"]:
            if me["nick_changes"] > 0:
                raise Err("nick_used")
            if c.execute("SELECT 1 FROM players WHERE nick_lc=? AND id<>?", (n.lower(), uid)).fetchone():
                raise Err("nick_taken")
            c.execute("UPDATE players SET nick=?,nick_lc=?,nick_changes=nick_changes+1 WHERE id=?", (n, n.lower(), uid))
    elif op == "delete":
        c.execute("DELETE FROM players WHERE id=?", (uid,))
        return {"deleted": True}
    elif op == "players":
        if not me["admin"]:
            raise Err("forbidden", 403)
        rows = c.execute("SELECT * FROM players ORDER BY seen DESC LIMIT 300").fetchall()
        return {**totals(c, now),
                "players": [dict(public(p), created=p["created"]) for p in rows]}
    else:
        raise Err("op")
    return state(c, uid)


HITS = {}


def limited(uid, per=60):
    """Не больше 60 запросов в минуту от одного игрока."""
    m = int(time.time() // 60)
    if len(HITS) > 5000:
        HITS.clear()
    k = HITS.get(uid)
    HITS[uid] = (m, k[1] + 1) if k and k[0] == m else (m, 1)
    return HITS[uid][1] > per


class H(BaseHTTPRequestHandler):
    server_version, sys_version, timeout = "FlipLab", "", 15

    def out(self, status, obj):
        b = json.dumps(obj, ensure_ascii=False, separators=(",", ":")).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(b)))
        self.send_header("Cache-Control", "no-store")
        if self.headers.get("Origin") == ORIGIN:
            self.send_header("Access-Control-Allow-Origin", ORIGIN)
            self.send_header("Vary", "Origin")
        self.end_headers()
        self.wfile.write(b)

    def do_OPTIONS(self):
        self.send_response(204)
        if self.headers.get("Origin") == ORIGIN:
            self.send_header("Access-Control-Allow-Origin", ORIGIN)
            self.send_header("Access-Control-Allow-Methods", "POST")
            self.send_header("Access-Control-Allow-Headers", "Content-Type")
            self.send_header("Access-Control-Max-Age", "86400")
        self.send_header("Content-Length", "0")
        self.end_headers()

    def do_GET(self):
        self.out(200 if self.path == "/health" else 404, {"ok": self.path == "/health"})

    def do_POST(self):
        try:
            n = int(self.headers.get("Content-Length") or 0)
            if self.path != "/api" or not 0 < n <= MAX_BODY:
                self.close_connection = True
                raise Err("bad")
            try:
                q = json.loads(self.rfile.read(n))
            except ValueError:
                raise Err("bad")
            if not isinstance(q, dict):
                raise Err("bad")
            uid, user = check_init(q.get("init"))
            with LOCK:
                if limited(uid):
                    raise Err("slow", 429)
                try:
                    r = handle(self.server.db, uid, user, q)
                    self.server.db.commit()
                except BaseException:
                    self.server.db.rollback()
                    raise
            self.out(200, r)
        except Err as e:
            self.out(e.status, {"error": e.code})
        except Exception as e:                        # в журнал, без данных игрока
            print("error", type(e).__name__, e, file=sys.stderr, flush=True)
            self.out(500, {"error": "server"})

    def log_message(self, *a):
        pass


def ago(t):
    d = int(time.time()) - t
    return "только что" if d < 120 else f"{d//60} мин назад" if d < 7200 else f"{d//3600} ч назад" if d < 172800 else f"{d//86400} дн назад"


def cli(a):
    c = connect()
    if a[0] == "players":
        rows = c.execute("SELECT * FROM players ORDER BY seen DESC").fetchall()
        t = totals(c, int(time.time()))
        print(f"Всего игроков: {t['total']}, за сутки: {t['today']}, за неделю: {t['week']}, за месяц: {t['month']}")
        print(f"Вернулись на следующий день: {t['back']} из {t['new']}\n{'Ник':<15}{'Код':<8}{'Уровень':>8}{'Звёзды':>8}{'Глава 2':>9}{'Tangram':>9}{'Bus Out':>9}  Был в игре")
        for p in rows:
            print(f"{p['nick']:<15}{p['code']:<8}{p['lvl']:>8}{p['stars']:>8}{p['c2']:>9}{p['tangram']:>9}{p['bus']:>9}  {ago(p['seen'])}{'  (админ)' if p['admin'] else ''}")
    elif a[0] == "admin" and len(a) == 2:
        n = c.execute("UPDATE players SET admin=1 WHERE code=?", (a[1].upper(),)).rowcount
        c.commit()
        print("Готово: в профиле появится кнопка «Все игроки»" if n else "Нет игрока с таким кодом")
    elif a[0] == "backup" and len(a) == 2:
        b = sqlite3.connect(a[1]); c.backup(b); b.close(); print("Копия:", a[1])
    else:
        print("Команды: players | admin КОД | backup ФАЙЛ")


def main():
    if len(sys.argv) > 1:
        return cli(sys.argv[1:])
    if not BOT_ID.isdigit():
        sys.exit("Нужен BOT_ID: число до двоеточия в токене бота")
    s = ThreadingHTTPServer(("127.0.0.1", PORT), H)
    s.daemon_threads = True
    s.db = connect()
    print("FlipLab server on", PORT, flush=True)
    s.serve_forever()


if __name__ == "__main__":
    main()
