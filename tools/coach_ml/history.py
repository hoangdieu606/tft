"""Collect ranked final boards in memory. Never persist player or match IDs."""
import gzip
import hashlib
import http.client
import json
import random
import re
import time
from dataclasses import dataclass
from datetime import datetime
from urllib.parse import quote

ROUTES = {"NA1": "americas", "JP1": "asia", "TW2": "sea", "VN2": "sea", "KR": "asia"}
TIERS = ("challenger", "grandmaster", "master")
PRIORITY = {"NA1", "JP1", "TW2"}
DAY = 86_400_000


def sample_players(platform, tier, pool):
    # Limit history calls to 73 players across all five regions.
    limits = (16, 2, 1) if platform in PRIORITY else (6, 1, 1)
    return random.sample(sorted(pool), min(limits[TIERS.index(tier)], len(pool)))


class Client:
    def __init__(self, key=None):
        self.key = key
        self.next_request = 0

    def get(self, host, path):
        headers = {"User-Agent": "tftguide.org/1.0"}
        if host == "dakgg":
            domain = "tft.dakgg.io"
        elif host in {*ROUTES, *ROUTES.values()} and self.key:
            domain = host.lower() + ".api.riotgames.com"
            headers["X-Riot-Token"] = self.key
        else:
            raise ValueError("Unknown route or missing Riot key")
        for attempt in range(4):
            time.sleep(max(0, self.next_request - time.monotonic()))
            # Under 100 calls per 120 seconds, even across regions.
            self.next_request = time.monotonic() + 1.3
            conn = http.client.HTTPSConnection(domain, timeout=15)
            delay = 2 ** (attempt + 1)
            try:
                conn.request("GET", path, headers=headers)
                response = conn.getresponse()
                if response.status == 200:
                    return json.load(response)
                if response.status == 404:
                    return None
                if response.status == 429:
                    delay = max(delay, int(response.getheader("Retry-After") or 120))
                elif response.status < 500:
                    # No redirects. Keep paths and credentials out of logs.
                    raise RuntimeError(f"{host} returned HTTP {response.status}")
            except (OSError, http.client.HTTPException):
                pass
            finally:
                conn.close()
            self.next_request = time.monotonic() + delay
        raise RuntimeError(f"{host} retry budget exhausted")


@dataclass(frozen=True)
class Board:
    units: frozenset[str]
    placement: int
    tier: str
    level: int = 0
    # Per-unit star level and item keys. Never store the player profile.
    gear: tuple[tuple[str, int, tuple[str, ...]], ...] = ()
    augments: tuple[str, ...] = ()

    @property
    def top4(self):
        return int(self.placement <= 4)


@dataclass(frozen=True)
class Lobby:
    timestamp: int
    patch: tuple[int, int]
    rows: tuple[Board, ...]
    platform: str
    key: str = ""


def unit_key(name, season):
    prefix = re.match(r"^TFT(\d+)_", name, re.I)
    if prefix and prefix[1] != season:
        return ""
    name = re.sub(r"^(DA_|TFT\d*_)", "", name, flags=re.I)
    name = re.sub(rf"^{season}_|{season}(?=_|$)", "", name)
    return re.sub("[^a-z0-9]", "", name.lower())


def aliases(champions, season):
    result = {}
    for name in champions:
        key = unit_key(name, season)
        # Ambiguous aliases cannot be resolved safely.
        result[key] = None if key in result else name
    return result


def keys(values):
    return tuple(x for x in (values or []) if isinstance(x, str) and re.fullmatch(r"[a-zA-Z0-9_]{1,120}", x))


def parse_lobby(info, roster, platform, season, names, since, now, mid):
    timestamp = info.get("game_datetime", 0)
    version = re.search(r"\b(\d+)\.(\d+)\.", info.get("game_version") or "")
    if (info.get("queueId", info.get("queue_id")) != 1100
            or str(info.get("tft_set_number")) != season
            or not since <= timestamp <= now):
        return None
    rows = []
    for player in info.get("participants", []):
        placement = player.get("placement")
        if player.get("puuid") not in roster or placement not in range(1, 9):
            continue
        units = player.get("units", [])
        mapped = [names.get(unit_key(u.get("character_id", ""), season)) for u in units]
        board = frozenset(filter(None, mapped))
        if 6 <= len(board) <= 10 and mapped.count(None) <= len(units) / 4:
            gear = tuple((name, int(unit.get("tier") or 1), keys(unit.get("itemNames") or unit.get("items")))
                         for name, unit in zip(mapped, units) if name)
            rows.append(Board(board, placement, roster[player["puuid"]], int(player.get("level") or 0),
                              gear, keys(player.get("augments"))))
    if rows:
        fingerprint = hashlib.sha256(f"{platform}/{mid}".encode()).hexdigest()
        return Lobby(timestamp, tuple(map(int, version.groups())) if version else (0, 0),
                     tuple(rows), platform, fingerprint)


def collect_riot(api, season, champions, since, now):
    names = aliases(champions, season)
    lobbies = []
    for platform, region in ROUTES.items():
        roster = {}
        seeds = []
        for tier in TIERS:
            league = api.get(platform, f"/tft/league/v1/{tier}?queue=RANKED_TFT")
            if not league or not league.get("entries"):
                continue
            pool = sorted({p["puuid"] for p in league["entries"]
                           if re.fullmatch(r"[\w-]+", p.get("puuid") or "", re.ASCII)})
            if not pool:
                raise RuntimeError(f"Missing player identifiers for {platform} {tier}")
            for player in pool:
                roster.setdefault(player, tier)
            seeds.extend(sample_players(platform, tier, pool))
        games = set()
        for player in seeds:
            path = f"/tft/match/v1/matches/by-puuid/{player}/ids?start=0&count=7"
            for mid in api.get(region, path) or []:
                if re.fullmatch(rf"{platform}_[0-9]+", mid):
                    games.add(mid)
        count = len(lobbies)
        for mid in sorted(games):
            match = api.get(region, f"/tft/match/v1/matches/{mid}")
            if match:
                lobby = parse_lobby(match["info"], roster, platform, season, names, since, now, mid)
                if lobby and lobby.patch != (0, 0):
                    lobbies.append(lobby)
        print(f"{platform}: {len(lobbies)-count}/{len(games)} eligible matches", flush=True)
    if not lobbies:
        raise RuntimeError("No usable ranked matches. Check Riot schema, set and unit IDs.")
    # Riot game versions and the site's TFT patch labels use different numbering.
    patch = max(game.patch for game in lobbies)
    return sorted((g for g in lobbies if g.patch == patch), key=lambda g: g.timestamp)


def slug(p):
    return f"{p['gameName']}-{p['tagLine']}" if p.get("gameName") and p.get("tagLine") else ""


def timestamp_ms(value):
    if isinstance(value, str) and not value.isdigit():
        return int(datetime.fromisoformat(value).timestamp() * 1000)
    value = int(value)
    return value * 1000 if value < 10**11 else value


def dak_info(match, season):
    # Same projection as app/api/matches/route.ts. Season is a request filter.
    return {
        "queueId": match["queueId"],
        "game_datetime": timestamp_ms(match["gameCreatedAt"]),
        "game_version": match.get("gameVersion"),
        "tft_set_number": match.get("tftSetNumber", season),
        "participants": [{
            "puuid": slug(player).casefold(),
            "placement": player["placement"],
            "units": player["units"],
            "level": player.get("level"),
            "augments": player.get("augments"),
        } for player in match["participants"]],
    }


def collect_dakgg(api, season, champions, since, now):
    names = aliases(champions, season)
    lobbies = []
    for platform in ROUTES:
        shard = platform.lower()
        by_tier = {tier: set() for tier in TIERS}
        for page in (1, 2, 3, 6, 10, 15, 20):
            data = api.get("dakgg", f"/api/v1/leaderboards/summoners/{shard}"
                           f"?hl=vi&tier=ALL&queueId=1100&page={page}")
            if not data or not data["summonerRankings"]:
                break
            for entry in data["summonerRankings"]:
                tier = entry["tier"].lower()
                if tier in by_tier and slug(entry):
                    by_tier[tier].add(slug(entry))
            if all(by_tier.values()) and len(by_tier["challenger"]) >= 16:
                break

        roster = {}
        for tier, pool in by_tier.items():
            for player in pool:
                roster.setdefault(player.casefold(), tier)
        seen = set()
        count = len(lobbies)
        for tier, pool in by_tier.items():
            for player in sample_players(platform, tier, pool):
                history = api.get("dakgg", f"/api/v1/summoners/{shard}/{quote(player, safe='')}"
                                  f"/matches?season=set{season}&page=1&queueId=1100&size=10")
                if not history:
                    continue
                for match in history["matches"]:
                    mid = match["matchId"]
                    if not mid or mid in seen:
                        continue
                    seen.add(mid)
                    lobby = parse_lobby(dak_info(match, season), roster, platform, season, names, since, now, mid)
                    if lobby:
                        lobbies.append(lobby)
        print(f"{platform}: {len(lobbies)-count}/{len(seen)} eligible matches", flush=True)
    if not lobbies:
        raise RuntimeError("No usable matches. Check DAK.GG format, season and patch dates.")
    patch = max(game.patch for game in lobbies)
    return sorted((g for g in lobbies if g.patch == patch), key=lambda g: g.timestamp)


def roll_history(path, fresh, season, patch, since, now):
    """Bound the rolling cache. Prefer the first observed rank on repeat encounters."""
    current = fresh[-1].patch
    games = {game.key: game for game in fresh}
    if path.exists():
        with gzip.open(path, "rt") as stream:
            if json.loads(next(stream)) == [season, patch, list(current)]:
                for line in stream:
                    key, timestamp, platform, rows = json.loads(line)
                    if since <= timestamp <= now:
                        boards = tuple(Board(frozenset(u), place, rank, level,
                                             tuple((x, star, tuple(items)) for x, star, items in gear),
                                             tuple(augs)) for u, place, rank, level, gear, augs in rows)
                        games[key] = Lobby(timestamp, current, boards, platform, key)
    result = sorted(games.values(), key=lambda g: g.timestamp)[-30000:]
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(".tmp")
    with gzip.open(tmp, "wt", compresslevel=4) as out:
        print(json.dumps([season, patch, current]), file=out)
        for g in result:
            rows = [(sorted(b.units), b.placement, b.tier, b.level, b.gear, b.augments) for b in g.rows]
            print(json.dumps([g.key, g.timestamp, g.platform, rows], separators=(",", ":")), file=out)
    tmp.replace(path)
    print(f"Rolling history: {len(result)} unique matches.")
    return result
