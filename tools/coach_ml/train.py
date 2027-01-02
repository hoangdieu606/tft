"""Train locally on CPU and export only per-board tie breakers to the site."""
import argparse
import json
import math
import os
import time
from collections import Counter, defaultdict
from dataclasses import replace
from pathlib import Path

import numpy as np
from catboost import CatBoostClassifier, Pool

from history import Client, DAY, TIERS, collect_dakgg, collect_riot, roll_history

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "data" / "en"


def guide_boards(guides, champions):
    return {frozenset(unit["apiName"] for unit in guide["finalComp"]
                      if unit["apiName"] in champions)
            for guide in guides if guide.get("isPublic") is not False}


def encode(boards, champions):
    return np.array([[int(name in board) for name in champions] for board in boards],
                    dtype=np.float32)


def split(games):
    # Never split participants from the same match or timestamp across folds.
    cutoff = games[len(games) * 4 // 5].timestamp
    return ([g for g in games if g.timestamp < cutoff],
            [g for g in games if g.timestamp >= cutoff])


def logloss(labels, logits):
    return float(np.mean(np.logaddexp(0, logits) - labels * logits))


def select_population(games, now):
    # Check rank per participant, including validation. Do not try other pools
    # after seeing validation loss, even if the Challenger model fails.
    for i, minimum in enumerate(TIERS):
        eligible = []
        for game in games:
            rows = tuple(row for row in game.rows if row.tier in TIERS[:i + 1])
            if rows:
                eligible.append(replace(game, rows=rows))
        if len(eligible) < 150 or eligible[-1].timestamp < now - 2 * DAY:
            continue
        train, test = split(eligible)
        rows = [row for game in train for row in game.rows]
        holdout = [row for game in test for row in game.rows]
        print(f"{minimum}+: {len(eligible)} matches, {len(rows)} training, {len(holdout)} validation.")
        if len(rows) < 300 or len(holdout) < 75:
            continue
        labels = Counter(row.top4 for row in rows)
        if (min(labels[0], labels[1]) < 60 or len({row.units for row in rows}) < 2
                or len({row.top4 for row in holdout}) < 2):
            continue
        return minimum, eligible


def fit(games, champions, boards, now):
    population = select_population(games, now)
    if not population:
        print("Insufficient fresh matches or board diversity across all ranks.")
        return
    minimum, games = population
    train, test = split(games)
    rows = [(row.units, row.top4) for game in train for row in game.rows]
    holdout = [(row.units, row.top4) for game in test for row in game.rows]
    x, y = zip(*rows)
    vx, vy = zip(*holdout)

    # A player who survives longer can field more units. Learn residuals above
    # a smoothed board-size baseline, then omit the baseline for tie-breaking.
    outcomes = defaultdict(list)
    for board, label in rows:
        outcomes[len(board)].append(label)
    offsets = {size: math.log((sum(values) + 10) / (len(values) - sum(values) + 10))
               for size, values in outcomes.items()}
    pool = Pool(encode(x, champions), label=list(y), feature_names=champions,
                baseline=[offsets[len(b)] for b in x])
    model = CatBoostClassifier(iterations=90, depth=4, learning_rate=0.05, l2_leaf_reg=5,
                               random_seed=42, thread_count=2, verbose=False,
                               allow_writing_files=False, boost_from_average=False)
    model.fit(pool)
    base = np.array([offsets.get(len(b), 0) for b in vx])
    residual = model.predict(encode(vx, champions), prediction_type="RawFormulaVal")
    baseline, loss = logloss(vy, base), logloss(vy, base + residual)
    print(f"Validation log loss {loss:.5f}, size baseline {baseline:.5f}.")
    if not math.isfinite(loss) or loss + 0.002 >= baseline:
        print("Insufficient validation improvement.")
        return

    supported = {}
    for board in boards:
        if not 6 <= len(board) <= 10:
            continue
        # Count distinct training matches, including at most one vote per lobby.
        support = sum(any(10 * len(board & other.units) >= 7 * max(len(board), len(other.units))
                          for other in game.rows) for game in train)
        if support >= 5:
            supported[board] = support
    if not supported:
        print("No guide board has enough similar matches.")
        return
    signals = model.predict(encode(supported, champions), prediction_type="RawFormulaVal")
    predictions = {"|".join(sorted(board)): {
        "support": support,
        "signal": round(float(value) * support / (support + 10), 3),
    } for (board, support), value in zip(supported.items(), signals)}
    return model, {
        "minimumTier": minimum,
        "matchesByRegion": dict(Counter(game.platform for game in games)),
        "boardsByTier": dict(Counter(row.tier for game in games for row in game.rows)),
        "matches": len(games), "latest": games[-1].timestamp,
        "trainingRows": len(rows), "validationRows": len(holdout),
        "loss": round(loss, 6), "baseline": round(baseline, 6),
        "boards": predictions,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", choices=("dakgg", "riot"), default="dakgg")
    parser.add_argument("--collect-only", action="store_true", help="Refresh local match history only")
    args = parser.parse_args()
    key = os.environ.get("RIOT_API_KEY") if args.source == "riot" else None
    if args.source == "riot" and not key:
        parser.error("Direct Riot access requires RIOT_API_KEY. Omit --source to use DAK.GG.")
    catalog = json.loads((DATA / "champions.json").read_text())
    season, patch = str(catalog["set"]), catalog["version"]
    champions = sorted({c["apiName"] for c in catalog["data"] if c["cost"] > 0})
    now = int(time.time() * 1000)
    notes = json.loads((DATA / f"{patch}.json").read_text())
    since = max(now - 10 * DAY, int(notes["registeredAt"]))
    collect = collect_dakgg if args.source == "dakgg" else collect_riot
    games = collect(Client(key), season, champions, since, now)
    local = ROOT / ".coach"
    history_path = local / f"history/{args.source}.json.gz"
    games = roll_history(history_path, games, season, patch, since, now)
    if args.collect_only:
        return
    guides = json.loads((DATA / "guides.json").read_text())["guides"]
    population = select_population(games, now)
    if population:
        from meta import Catalog, rank_comps
        path = ROOT / "data" / "ai-tier-list.json"
        prior = json.loads(path.read_text()) if path.exists() else None
        if not prior or prior.get("season") != season or prior.get("patch") != patch:
            prior = {}
        ranking = rank_comps(population, guides, Catalog.load(DATA, catalog), prior)
        if ranking and ranking["latest"] > prior.get("latest", 0):
            write_json(path, dict(season=season, patch=patch, **ranking))
            print(f"Ranked {sum(bool(c['tier']) for c in ranking['comps'])} comps, "
                  f"{sum(c['discovered'] for c in ranking['comps'])} discovered.")
        else:
            print("No fresh, validated AI Tier List. Keeping previous rankings.")
    result = fit(games, champions, guide_boards(guides, champions), now)
    if not result:
        print("Keeping previous export. Check sample size, freshness and metrics.")
        return
    model, stats = result
    model.save_model(str(local / "model.cbm"))
    export = dict(schema=1, source=args.source, season=season, patch=patch, **stats)
    write_json(ROOT / "data" / "coach-catboost.json", export)
    print(f"Exported {len(stats['boards'])} boards for {patch}.")


def write_json(target, export):
    tmp = target.with_suffix(".tmp")
    tmp.write_text(json.dumps(export, indent=2, sort_keys=True, allow_nan=False) + "\n")
    tmp.replace(target)


if __name__ == "__main__":
    main()
