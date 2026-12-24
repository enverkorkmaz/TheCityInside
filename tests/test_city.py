import json
import unittest

from reader.city import KEEP, SHOPS, City, level


def row(pid, name, mb=100, cpu=0.0, windowed=False, system=False):
    return dict(pid=pid, created=pid, name=name, title=name[:-4], mb=mb, cpu=cpu, started=0, windowed=windowed, system=system)


def by_id(programs):
    return {p["id"]: p for p in programs}


class CityTest(unittest.TestCase):
    def test_groups_processes_and_sends_the_rest_to_city_hall(self):
        c = City()
        c.update([row(1, "Chrome.exe", 300, 0, True)], 100, 4)
        p = by_id(c.update([row(1, "Chrome.exe", 300, 4, True), row(2, "chrome.exe", 200), row(3, "svchost.exe", 50, system=True), row(4, "tiny.exe", 2)], 110, 4))
        self.assertEqual((p["chrome"]["mb"], p["chrome"]["cpu"], p["chrome"]["size"]), (500, 10.0, "big"))
        self.assertEqual(p["windows"]["mb"], 52)
        self.assertEqual(set(p), {"chrome", "windows"})

    def test_address_survives_restart_and_closing(self):
        c = City()
        c.update([row(1, "a.exe", 500, windowed=True), row(2, "b.exe", 100, windowed=True)], 100)
        c = City(json.loads(json.dumps({"apps": c.apps})))
        p = by_id(c.update([row(9, "b.exe", 900, windowed=True), row(8, "new.exe", 999, windowed=True)], 200))
        self.assertEqual([(p[i]["lot"], p[i]["open"]) for i in ("a", "b", "new")], [(0, False), (1, True), (2, True)])
        self.assertEqual(p["a"]["mb"], 500)

    def test_shop_moves_once_when_it_opens_a_window(self):
        c = City()
        self.assertEqual(by_id(c.update([row(1, "a.exe")], 1))["a"]["size"], "shop")
        self.assertEqual(by_id(c.update([row(1, "a.exe", windowed=True)], 2))["a"]["size"], "big")
        self.assertEqual(by_id(c.update([row(1, "a.exe")], 3))["a"]["size"], "big")

    def test_full_map_only_replaces_long_closed_programs(self):
        c = City()
        c.update([row(i, f"s{i}.exe") for i in range(1, SHOPS + 1)], 1)
        self.assertNotIn("late", by_id(c.update([row(99, "late.exe")], 2)))
        self.assertIn("late", by_id(c.update([row(99, "late.exe")], KEEP + 100)))

    def test_use_counts_fully_and_background_time_a_little(self):
        c, rows = City(), lambda: [dict(row(1, "a.exe", windowed=True), active=True), row(2, "b.exe", windowed=True)]
        for i in range(361):
            p = by_id(c.update(rows(), 100 + i * 10))
        self.assertEqual((p["a"]["hours"], p["b"]["hours"]), (1.05, 0.05))
        self.assertEqual((p["a"]["level"], p["a"]["next"], p["b"]["level"]), (2, 2, 1))
        c.update(rows(), 100 + 3600 + 8 * 3600)  # the computer slept, so the gap must not count
        self.assertLess(c.apps["a"]["hours"], 1.1)
        self.assertEqual([level(h) for h in (0, 0.5, 99, 500)], [1, 2, 7, 8])


if __name__ == "__main__":
    unittest.main()
