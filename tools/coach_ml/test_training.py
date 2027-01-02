import json
import tempfile
import unittest
from dataclasses import replace
from pathlib import Path
from unittest.mock import patch

from history import Board, DAY, Lobby, ROUTES, TIERS, collect_dakgg, collect_riot, sample_players, unit_key
from train import DATA, fit, main, select_population, split

NOW = 1_800_000_000_000
UNITS = [{"character_id": f"TFT19_Unit{letter}"} for letter in "ABCDEFGHIJKLMNOP"]
CHAMPS = [f"DA_Unit{letter}19" for letter in "ABCDEFGHIJKLMNOP"]


class Feed:
    def get(self, host, path):
        if host == "dakgg":
            if "leaderboards" in path:
                return {"summonerRankings": [
                    dict(gameName="A B", tagLine="VN", tier="CHALLENGER"),
                    dict(gameName="C", tagLine="VN", tier="MASTER"),
                    dict(gameName="D", tagLine="VN", tier="DIAMOND"),
                ]}
            assert "A%20B-VN" in path or "C-VN" in path
            assert "season=set19" in path
            match = dict(matchId=1, queueId=1100, gameCreatedAt=NOW,
                         participants=[dict(gameName=name, tagLine="vn", placement=i, units=UNITS[:8])
                                       for name, i in (("a b", 4), ("C", 5), ("D", 1))])
            return {"matches": [match, dict(match, matchId=2, queueId=1160),
                                dict(match, matchId=3, gameCreatedAt=NOW - 2 * DAY),
                                dict(match, matchId=4, tftSetNumber=18)]}
        if "league" in path:
            return {"entries": [{"puuid": "expert"}]}
        if "by-puuid" in path:
            return ["VN2_1", "VN2_2"]
        return {"info": dict(game_version="Version 16." + path[-1] + ".33",
                             queue_id=1100, game_datetime=NOW, tft_set_number=19,
                             participants=[dict(puuid="expert", placement=1, units=UNITS[:8])])}


def synthetic():
    good, bad = frozenset(CHAMPS[:8]), frozenset(CHAMPS[8:])
    return [Lobby(NOW - 200 + i, (16, 1), (
        Board(good, 1 if i % 5 else 8, "challenger"),
        Board(bad, 8 if i % 5 else 1, "challenger")), "NA1", str(i))
            for i in range(200)]


class TrainingTest(unittest.TestCase):
    @patch("history.ROUTES", {"VN2": "sea"})
    def test_feeds(self):
        for collector, expected in [(collect_dakgg, [1, 0]), (collect_riot, [1])]:
            games = collector(Feed(), "19", CHAMPS, NOW - DAY, NOW)
            self.assertEqual(len(games), 1)
            self.assertEqual([r.top4 for r in games[0].rows], expected)
            self.assertEqual(games[0].rows[0].units, frozenset(CHAMPS[:8]))
        self.assertNotEqual(unit_key("TFT18_Ashe", "19"), unit_key("DA_Ashe19", "19"))
        self.assertEqual(unit_key("TFT19_Ahri", "19"), unit_key("DA_19_Ahri", "19"))

    def test_priority(self):
        quotas = {region: [len(sample_players(region, tier, range(100))) for tier in TIERS]
                  for region in ROUTES}
        for region in ("NA1", "JP1", "TW2"):
            self.assertEqual(quotas[region], [16, 2, 1])
        self.assertEqual(sum(map(sum, quotas.values())), 73)

        games = synthetic()
        mixed = [replace(g, rows=(*g.rows, replace(g.rows[0], tier="master"))) for g in games]
        self.assertEqual(select_population(mixed, NOW), ("challenger", games))
        for tier in ("grandmaster", "master"):
            limited = [replace(g, rows=(g.rows[0], replace(g.rows[1], tier=tier))) for g in games]
            self.assertEqual(select_population(limited, NOW), (tier, limited))
        self.assertIsNone(select_population(games, NOW + 3 * DAY))

    def test_gates(self):
        games = synthetic()
        self.assertLess(split(games)[0][-1].timestamp, split(games)[1][0].timestamp)
        self.assertIsNone(fit(games[:100], CHAMPS, [], NOW))
        self.assertIsNone(fit(games, CHAMPS, [frozenset(CHAMPS[4:12])], NOW))
        inverted = [replace(g, rows=tuple(replace(r, placement=9-r.placement) for r in g.rows))
                    for g in games[160:]]
        self.assertIsNone(fit(games[:160] + inverted, CHAMPS, [frozenset(CHAMPS[:8])], NOW))

    def test_export(self):
        # Exercise the actual CatBoost fit and file export in an isolated directory.
        catalog = json.loads((DATA / "champions.json").read_text())
        ids = [c["apiName"] for c in catalog["data"] if c["cost"] == 2][:16]
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            data = root / "data"
            data.mkdir()
            (data / "champions.json").write_text(json.dumps(catalog))
            (data / (catalog["version"] + ".json")).write_text(json.dumps({"registeredAt": NOW-DAY}))
            for kind in ("traits", "items", "augments"):
                (data / f"{kind}.json").write_text('{"data":[]}')
            (data / "guides.json").write_text(json.dumps({"guides": [
                {"slug": board[0], "mainChampion": {"apiName": board[0]}, "finalComp": [{"apiName": x} for x in board]} for board in (ids[:8], ids[8:])]}))
            with patch("test_training.CHAMPS", ids), patch("train.ROOT", root), patch("train.DATA", data), \
                    patch("sys.argv", ["train.py"]), patch("train.time.time", return_value=NOW/1000), \
                    patch("train.collect_dakgg", return_value=synthetic()) as collect:
                main()
                target = data / "coach-catboost.json"
                output = json.loads(target.read_text())
                self.assertTrue((root / ".coach/model.cbm").exists())
                self.assertLess(output["loss"], output["baseline"])
                self.assertEqual(output["minimumTier"], "challenger")
                self.assertEqual(output["boardsByTier"], {"challenger": 400})
                self.assertEqual(output["matchesByRegion"], {"NA1": 200})
                for board, sign in [(ids[:8], 1), (ids[8:], -1)]:
                    prediction = output["boards"]["|".join(sorted(board))]
                    self.assertGreater(sign * prediction["signal"], 0)
                    self.assertEqual(prediction["support"], 160)
                ranking = json.loads((data / "ai-tier-list.json").read_text())
                self.assertEqual([comp["tier"] for comp in ranking["comps"]], ["S", "C"])
                (root / ".coach/history/dakgg.json.gz").unlink()
                collect.return_value = synthetic()[:5]
                main()
                self.assertEqual(json.loads(target.read_text()), output)
