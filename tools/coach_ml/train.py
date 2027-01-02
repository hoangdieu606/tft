"""Train locally on CPU and export only per-board tie breakers to the site."""
import argparse
import json
import math
import os
import time
from collections import defaultdict
from pathlib import Path

import numpy as np
from catboost import CatBoostClassifier, Pool

from history import Client, DAY, collect_dakgg, collect_riot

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


def fit(games, champions, boards):
    if len(games) < 150:
        print(f"Only {len(games)} matches, need 150.")
        return
    train, test = split(games)
    rows = [row for game in train for row in game.rows]
    holdout = [row for game in test for row in game.rows]
    if len(rows) < 300 or len(holdout) < 75:
        print(f"Insufficient training/validation boards: {len(rows)}/{len(holdout)}.")
        return
    x, y = zip(*rows)
    vx, vy = zip(*holdout)
    if min(y.count(0), y.count(1)) < 60 or len(set(vy)) < 2 or len(set(x)) < 2:
        print("Insufficient outcome or board diversity.")
        return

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
        support = sum(any(10 * len(board & other) >= 7 * max(len(board), len(other))
                          for other, _ in game.rows) for game in train)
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
        "matches": len(games), "latest": games[-1].timestamp,
        "trainingRows": len(rows), "validationRows": len(holdout),
        "loss": round(loss, 6), "baseline": round(baseline, 6),
        "boards": predictions,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", choices=("dakgg", "riot"), default="dakgg")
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
    guides = json.loads((DATA / "guides.json").read_text())["guides"]
    result = fit(games, champions, guide_boards(guides, champions))
    if not result or games[-1].timestamp < now - 2 * DAY:
        print("Keeping previous export. Check sample size, freshness and metrics.")
        return
    model, stats = result
    local = ROOT / ".coach"
    local.mkdir(exist_ok=True)
    model.save_model(str(local / "model.cbm"))
    export = dict(schema=1, source=args.source, season=season, patch=patch, **stats)
    target = ROOT / "data" / "coach-catboost.json"
    tmp = target.with_suffix(".tmp")
    tmp.write_text(json.dumps(export, indent=2, sort_keys=True, allow_nan=False) + "\n")
    tmp.replace(target)
    print(f"Exported {len(stats['boards'])} boards for {patch}.")


if __name__ == "__main__":
    main()
