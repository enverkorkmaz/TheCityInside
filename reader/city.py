"""Turns process rows into buildings and remembers their addresses. Pure logic, no Windows calls."""
import re

BIG, SHOPS = 15, 12          # lots the map can hold
SHOP_MB = 15                 # smaller background programs stay in City Hall
KEEP = 14 * 86400            # a closed program can lose its lot after this, and only if the map is full
LEVELS = (0, 0.5, 2, 6, 15, 35, 70, 100)  # hours needed for levels 1 to 8
BACKGROUND = 1 / 20      # an hour in the background counts this much
SAME = {"onedrive.sync.service": "onedrive", "steamwebhelper": "steam", "steamservice": "steam", "codex-command-runner": "codex"}


def level(hours):
    return sum(hours >= need for need in LEVELS)


def key(name):
    base = re.sub(r"\.exe$", "", name.lower())
    return SAME.get(base, base)


class City:
    """state: {"apps": {id: {name, size, lot, first, seen, hours (running), used (in front), mb}}}"""

    def __init__(self, state=None):
        self.apps = (state or {}).get("apps", {})
        self.before, self.at = {}, None
        self.changed = False

    def _lot(self, size, now):
        used = {a["lot"] for a in self.apps.values() if a["size"] == size}
        free = next((i for i in range(BIG if size == "big" else SHOPS) if i not in used), None)
        if free is not None:
            return free
        old = min((a["seen"], i) for i, a in self.apps.items() if a["size"] == size)
        return self.apps.pop(old[1])["lot"] if now - old[0] > KEEP else None

    def update(self, rows, now, cores=1):
        """rows: pid, created, name, title, mb, cpu (total seconds), started, windowed, system, active"""
        gap = now - self.at if self.at else 0
        current, groups = {}, {}
        hall = dict(mb=0.0, cpu=0.0, started=now)
        for r in rows:
            ident = (r["pid"], r["created"])
            current[ident] = r["cpu"]
            r["load"] = max(0.0, r["cpu"] - self.before.get(ident, r["cpu"])) / gap / cores * 100 if gap > 0 else 0.0
            groups.setdefault(key(r["name"]), []).append(r)
        self.before, self.at = current, now

        found = []
        for i, group in groups.items():
            g = dict(id=i, mb=sum(r["mb"] for r in group), cpu=sum(r["load"] for r in group), started=min(r["started"] for r in group),
                     windowed=any(r["windowed"] for r in group), system=all(r["system"] for r in group), active=any(r.get("active") for r in group),
                     title=next((r["title"] for r in group if r["title"]), i))
            found.append(g)
        open_now = set()
        for g in sorted(found, key=lambda g: (-g["windowed"], -g["mb"])):
            app = self.apps.get(g["id"])
            if g["system"] and not g["windowed"] and not app:
                size = None
            elif g["windowed"] or (app and app["size"] == "big"):
                size = "big"
            else:
                size = "shop" if app or g["mb"] >= SHOP_MB else None
            if size and (not app or app["size"] != size):  # new here, or a shop that earned a real building
                lot = self._lot(size, now)
                if lot is not None:
                    app = self.apps[g["id"]] = {**(app or dict(first=now, hours=0.0)), "name": g["title"], "size": size, "lot": lot}
                    self.changed = True
            if not app:
                hall["mb"] += g["mb"]; hall["cpu"] += g["cpu"]; hall["started"] = min(hall["started"], g["started"])
                continue
            passed = min(gap, 30) / 3600  # only time the city was watching
            app["hours"] += passed
            app["used"] = app.get("used", 0.0) + (passed if g["active"] else 0)
            app.update(seen=now, mb=round(g["mb"], 1), name=g["title"])
            app["_cpu"], app["_started"] = g["cpu"], g["started"]
            open_now.add(g["id"])

        programs = [dict(id="windows", size="hall", lot=0, open=True, **self._numbers(hall["mb"], hall["cpu"], hall["started"], now))]
        for i, a in self.apps.items():
            cpu, started = a.pop("_cpu", 0), a.pop("_started", now)
            xp = a.get("used", 0.0) + a["hours"] * BACKGROUND
            now_at = level(xp)
            programs.append(dict(id=i, level=now_at, hours=round(xp, 2), base=LEVELS[now_at - 1], next=LEVELS[now_at] if now_at < len(LEVELS) else None,
                                  name=a["name"], size=a["size"], lot=a["lot"], open=i in open_now, **self._numbers(a["mb"], cpu, started, now)))
        return programs

    @staticmethod
    def _numbers(mb, cpu, started, now):
        return dict(mb=round(mb), cpu=round(cpu, 1), minutes=max(0, int((now - started) / 60)))
