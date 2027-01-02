import tempfile
import unittest
from dataclasses import replace
from pathlib import Path

from history import roll_history
from meta import Catalog, discover, prepare, rank_comps, resolver
from test_training import CHAMPS, NOW, synthetic


class MetaTest(unittest.TestCase):
    def test_cache(self):
        games = synthetic()
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "cache.gz"
            roll_history(path, games[:100], "19", "19.2", 0, NOW)
            self.assertEqual(roll_history(path, games[80:], "19", "19.2", 0, NOW), games)
            self.assertEqual(roll_history(path, games[-1:], "19", "19.2", NOW-3, NOW), games[-3:])
            self.assertEqual(roll_history(path, games[-1:], "19", "19.3", 0, NOW), games[-1:])

    def test_new_comps_and_controls(self):
        games = synthetic()
        costs = dict.fromkeys(CHAMPS, 2)
        catalog = Catalog(costs, [], resolver([]), resolver([]))
        self.assertEqual(len(discover([b.units for g in games for b in g.rows], costs)), 2)
        result = rank_comps(("challenger", games), [], catalog, {})
        self.assertEqual([c["tier"] for c in result["comps"]], ["S", "C"])
        self.assertTrue(all(c["discovered"] for c in result["comps"]))
        guide = dict(slug="example", finalComp=[{"apiName": u} for u in CHAMPS[:8]],
                     mainChampion={"apiName": CHAMPS[0]}, tier="S")
        first = rank_comps(("challenger", games), [guide], catalog, {})
        guide.update(tier="C", sticker=3)
        self.assertEqual(first, rank_comps(("challenger", games), [guide], catalog, {}))
        # When cost alone explains the labels, do not promote a model.
        costs.update(dict.fromkeys(CHAMPS[8:], 4))
        self.assertIsNone(rank_comps(("challenger", games), [guide], catalog, {}))

    def test_gear(self):
        unit = CHAMPS[0]
        catalog = Catalog(dict.fromkeys(CHAMPS, 2), [("trait", set(CHAMPS), {2, 4, 9})],
                          resolver([{"apiName": "DA_InfinityEdge"}], True), resolver([]))
        board = replace(synthetic()[0].rows[0], gear=((unit, 3, ("TFT_Item_InfinityEdge", "other")),))
        features, _, gear = prepare(board, catalog)
        self.assertEqual(features["trait:trait"], 4)
        self.assertEqual(gear[unit], (3, ("DA_InfinityEdge",)))
        self.assertNotIn("placement", features)
