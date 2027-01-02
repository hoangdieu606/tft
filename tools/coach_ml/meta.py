"""Estimate relative comp strength on ranked end boards. No editorial labels."""
from collections import Counter, defaultdict
from dataclasses import dataclass
from functools import lru_cache
from typing import Callable
import hashlib
import json
import re

from catboost import CatBoostClassifier, Pool
import numpy as np
from scipy.special import expit
from sklearn.cluster import HDBSCAN
from sklearn.feature_extraction import DictVectorizer
from sklearn.linear_model import LogisticRegression

MIN_MATCHES = 12
TIERS = "SABC"
# Legacy internal names still found in match histories.
ITEM_ALIASES = {
    "unfreezingfist": "quicksilver", "rapidfirecannon": "redbuff",
    "redemption": "spiritvisage", "statikkshiv": "voidstaff",
    "guardianangel": "edgeofnight",
    "seraphsembrace": "bluebuff", "forceofnature": "tacticianscrown",
    "madredsbloodrazor": "giantslayer",
    "frozenheart": "protectorsvow", "unstableconcoction": "handofjustice",
    "lordsedge": "deathblade",
}
DEFENSIVE = {
    "BrambleVest", "DragonsClaw", "GargoyleStoneplate", "WarmogsArmor", "SpiritVisage",
    "SunfireCape", "ProtectorsVow", "Evenshroud", "SteadfastHeart", "IonicSpark",
}


def token(name):
    base = re.sub(r"^(DA_|TFT\d*_)(?:Item_|Augment_)?", "", name, flags=re.I)
    return re.sub("[^a-z0-9]", "", base.lower())


def resolver(entries, items=False):
    by_key = {}
    for entry in entries:
        key = token(entry["apiName"])
        by_key[key] = entry["apiName"] if key not in by_key else None

    @lru_cache(maxsize=4096)
    def resolve(name):
        key = token(name)
        return by_key.get(key) or (by_key.get(ITEM_ALIASES.get(key)) if items else None)
    return resolve


@dataclass
class Catalog:
    costs: dict
    traits: list
    item: Callable[[str], str | None]
    augment: Callable[[str], str | None]

    @classmethod
    def load(cls, folder, catalog):
        def read(name):
            return json.loads((folder / f"{name}.json").read_text())["data"]
        return cls({c["apiName"]: c["cost"] for c in catalog["data"] if c["cost"] > 0},
                   [(t["apiName"], set(t["champions"]), set(t["breakpoints"])) for t in read("traits")],
                   resolver([x for x in read("items") if x["type"] != "components"], True),
                   resolver(read("augments")))


def prepare(board, catalog):
    features = {name: 1 for name in board.units}
    gear = {}
    for name, stars, items in board.gear:
        known = tuple(filter(None, map(catalog.item, items)))
        if name not in gear or (len(known), stars) > (len(gear[name][1]), gear[name][0]):
            gear[name] = stars, known
    for name, members, thresholds in catalog.traits:
        count = len(members & board.units)
        level = max((n for n in thresholds if n <= count), default=0)
        if level:
            features["trait:" + name] = level
    for name in filter(None, map(catalog.augment, board.augments)):
        features["augment:" + name] = 1
    for name, (stars, items) in gear.items():
        features["stars:" + name] = stars
        for item in items:
            features["item:" + item] = 1
            features[name + ":" + item] = 1
    # Estimate the baseline at similar investment before crediting a composition.
    investment = (len(board.units), board.level or len(board.units),
                  sum(catalog.costs[u] for u in board.units),
                  sum(stars - 1 for stars, _ in gear.values()),
                  sum(len(items) for _, items in gear.values()))
    return features, investment, gear


def predict(rows, cut, catalog):
    features, investment, gear = zip(*(prepare(row, catalog) for row in rows))
    labels = np.array([r.top4 for r in rows])
    baseline = LogisticRegression(max_iter=500).fit(investment[:cut], labels[:cut])
    logits = baseline.decision_function(investment)
    # Drop rare holder/item pairs and never select features from the holdout.
    vectorizer = DictVectorizer(dtype=np.float32)
    matrix = vectorizer.fit_transform(features[:cut])
    keep = np.asarray(matrix.getnnz(axis=0)).ravel() >= 5
    matrix = matrix[:, keep].tocsr()
    pool = Pool(matrix, label=labels[:cut], baseline=logits[:cut])
    model = CatBoostClassifier(iterations=110, depth=5, learning_rate=0.06, l2_leaf_reg=6,
                               random_seed=42, thread_count=2, verbose=False,
                               boost_from_average=False, allow_writing_files=False)
    model.fit(pool)
    valid = vectorizer.transform(features[cut:])[:, keep].tocsr()
    delta = model.predict(valid, prediction_type="RawFormulaVal")

    def loss(z):
        return float(np.mean(np.logaddexp(0, z) - labels[cut:] * z))

    base, score = loss(logits[cut:]), loss(logits[cut:] + delta)
    print(f"Tier List: held-out log loss {score:.5f}, investment baseline {base:.5f}.")
    if not np.isfinite(score) or score + .002 >= base:
        return None
    residual = np.concatenate((model.predict(matrix, prediction_type="RawFormulaVal"), delta))
    # Predicted lift over a comparable board, not the probability of winning.
    return (expit(logits + residual) - expit(logits), gear,
            {"loss": round(score, 6), "baseline": round(base, 6)})


@dataclass(frozen=True)
class Comp:
    slug: str
    units: frozenset
    carry: str
    discovered: bool = False


def references(guides, costs):
    result = []
    for guide in guides:
        if guide.get("isPublic") is False:
            continue
        units = frozenset(u["apiName"] for u in guide["finalComp"] if u["apiName"] in costs)
        if units:
            result.append(Comp(guide["slug"], units, guide["mainChampion"]["apiName"]))
    return result


def closest(board, gear, comps):
    # Each observed board contributes to at most one comp, even for similar guides.
    best, selected = None, None
    for comp in comps:
        common = len(board & comp.units)
        size = max(len(board), len(comp.units))
        if common * 3 < size * 2:
            continue
        carry = gear.get(comp.carry, (0, ()))
        key = (common / size, common, len(carry[1]), carry[0], comp.slug)
        if best is None or key > best:
            best, selected = key, comp
    return selected


def discover(boards, costs):
    """Cluster only unassigned boards. Cap quadratic Jaccard memory on the runner."""
    if len(boards) < 2 * MIN_MATCHES:
        return []
    if len(boards) > 2400:
        indices = np.random.default_rng(42).choice(len(boards), 2400, replace=False)
        boards = [boards[i] for i in sorted(indices)]
    values = np.array([[u in b for u in costs] for b in boards], dtype=bool)
    labels = HDBSCAN(min_cluster_size=MIN_MATCHES, min_samples=4, metric="jaccard",
                     algorithm="brute", n_jobs=1).fit_predict(values)
    clusters = []
    for label in sorted(set(labels) - {-1}):
        group = [boards[i] for i in np.flatnonzero(labels == label)]
        freq = Counter(u for board in group for u in board)
        # Choose an observed lineup close to the cluster's common core.
        representative = max(group, key=lambda b: sum(freq[u] for u in b) / (len(b) + 8))
        clusters.append((len(group), representative))
    found = []
    for _, units in sorted(clusters, key=lambda pair: -pair[0]):
        if closest(units, {}, found):
            continue
        signature = hashlib.sha256("|".join(sorted(units)).encode()).hexdigest()[:16]
        found.append(Comp("ai-" + signature, units, "", True))
    return found


def loadouts(comp, indices, gear, costs):
    holders = defaultdict(Counter)
    attackers, tanks, upgrades = Counter(), Counter(), Counter()
    for i in indices:
        for name, (stars, items) in gear[i].items():
            if name not in comp.units:
                continue
            if stars >= 3:
                upgrades[name] += 1
            armor = sum(item.removeprefix("DA_") in DEFENSIVE for item in items)
            if items:
                holders[name].update(sorted(set(items)))
                attackers[name] += len(items) - armor
                tanks[name] += armor
    priority = sorted(comp.units, key=lambda u: (-attackers[u], -costs[u], u))
    carry = comp.carry if comp.carry in comp.units else priority[0]
    tank = next((u for u, n in tanks.most_common() if n >= 3 and u != carry), None)
    order = list(dict.fromkeys([carry] + ([tank] if tank else []) + priority))
    recommendations = {name: [k for k, n in holders[name].most_common(3) if n >= 3]
                       for name in order}
    return order, tank, recommendations, upgrades[carry]


def summarize(comp, indices, games, rows, lifts, gear, catalog, previous):
    placements = [rows[i].placement for i in indices]
    count = len(indices)
    matches = len({games[i].key for i in indices})
    order, tank, items, upgraded = loadouts(comp, indices, gear, catalog.costs)
    carry = order[0]
    # A proposed swap requires repeated observations of that exact one-for-one change.
    swaps = Counter()
    for i in indices:
        removed, added = comp.units - rows[i].units, rows[i].units - comp.units
        if len(removed) == len(added) == 1 and carry not in removed:
            swaps[(next(iter(removed)), next(iter(added)))] += 1
    result = {
        "slug": comp.slug, "discovered": comp.discovered, "units": order,
        "carry": carry, "tank": tank, "items": {u: v for u, v in items.items() if v},
        "swaps": [[a, b, n] for (a, b), n in swaps.most_common(3) if n >= 3],
        "boards": count, "matches": matches, "tier": None,
    }
    if not count:
        return result
    levels = [rows[i].level or len(rows[i].units) for i in indices]
    result.update(top4=sum(p <= 4 for p in placements), wins=placements.count(1),
                  average=round(float(np.mean(placements)), 2), level=round(float(np.mean(levels)), 1),
                  pick=round(count / len(rows), 5))
    if comp.discovered:
        cost = catalog.costs[carry]
        result["style"] = (f"{cost}-Cost Reroll" if cost <= 3 and upgraded >= count / 2
                           else "Fast 9" if result["level"] >= 9 else "Flex")
    if matches < MIN_MATCHES:
        return result
    # Shrink sparse estimates towards zero. Tiers are relative to expected Top 4
    # at the same investment, not quantiles that always force an S-tier pick.
    lift = float(np.mean(lifts[indices])) * matches / (matches + 20)
    tier = "S" if lift >= .045 else "A" if lift >= 0 else "B" if lift >= -.045 else "C"
    result.update(tier=tier, lift=round(lift, 5))
    # Compare play share across chronological halves of this snapshot.
    half = len(rows) // 2
    early = sum(i < half for i in indices)
    result["shareDelta"] = round((count - early) / (len(rows) - half) - early / half, 5)
    if previous and previous.get("tier") in list(TIERS):
        result["previousTier"] = previous["tier"]
    return result


def rank_comps(population, guides, catalog, previous):
    minimum, games = population
    cutoff = games[len(games) * 4 // 5].timestamp
    sources = [g for g in games for _ in g.rows]
    rows = [row for g in games for row in g.rows]
    cut = sum(g.timestamp < cutoff for g in sources)
    predictions = predict(rows, cut, catalog)
    if predictions is None:
        return
    lifts, gear, metrics = predictions
    refs = references(guides, catalog.costs)
    groups = defaultdict(list)
    for i, row in enumerate(rows):
        groups[closest(row.units, gear[i], refs)].append(i)
    unknown = groups.pop(None, [])
    # Learn cluster representatives using only the earlier matches.
    found = discover([rows[i].units for i in unknown if i < cut], catalog.costs)
    for i in unknown:
        match = closest(rows[i].units, gear[i], found)
        if match:
            groups[match].append(i)
    old = {r["slug"]: r for r in previous.get("comps", [])}
    comps = []
    for comp in refs + found:
        stats = summarize(comp, groups[comp], sources, rows, lifts, gear, catalog, old.get(comp.slug))
        if not comp.discovered or stats["tier"]:
            comps.append(stats)
    if not any(c["tier"] for c in comps):
        return
    comps.sort(key=lambda c: (-c.get("lift", -1), c["slug"]))
    return dict(schema=1, latest=games[-1].timestamp, minimumTier=minimum, matches=len(games),
                matchesByRegion=dict(Counter(g.platform for g in games)),
                trainingRows=cut, validationRows=len(rows) - cut, minMatches=MIN_MATCHES,
                comps=comps, **metrics)
