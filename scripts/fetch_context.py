import csv
import io
import json
import os
import re
import urllib.request
from datetime import datetime, timezone, timedelta

# Preserve verified stadium coordinates (add more clubs here as you verify them)
STADIUMS = {
    "Hull": (53.7461, -0.3678),
    "Liverpool": (53.4308, -2.9608),
    "Aston Villa": (52.5092, -1.8847),
    "Leeds": (53.7778, -1.5722),
    "Rayo Vallecano": (40.3919, -3.6589),
    "Atlético de Madrid": (40.4361, -3.5994),
    "Cagliari": (39.1997, 9.1375),
    "Levante UD": (39.4947, -0.3642),
}

DEFAULT_FIXTURE_URLS = {
    "eng-premier-league": "https://raw.githubusercontent.com/oladeeayo/open-matchday/master/data/ENG_1_premier-league/fixtures_2627.csv",
    "esp-la-liga": "https://raw.githubusercontent.com/oladeeayo/open-matchday/master/data/ESP_1_la-liga/fixtures_2627.csv",
    "ita-serie-a": "https://raw.githubusercontent.com/oladeeayo/open-matchday/master/data/ITA_1_serie-a/fixtures_2627.csv",
}


def load_fixture_urls() -> dict:
    if not os.path.exists("leagues.json"):
        return DEFAULT_FIXTURE_URLS
    try:
        with open("leagues.json", "r", encoding="utf-8") as f:
            cfg = json.load(f)
        base = cfg.get(
            "fallbackBaseUrl",
            "https://raw.githubusercontent.com/oladeeayo/open-matchday/master/data",
        ).rstrip("/")
        default_fx = cfg.get("fixturesFile", "fixtures_2627.csv")
        urls = {}
        for lg in cfg.get("leagues", []):
            if lg.get("enabled") and lg.get("weatherSupported"):
                folder = lg["folder"]
                fx_file = lg.get("fixturesFile", default_fx)
                urls[lg["id"]] = f"{base}/{folder}/{fx_file}"
        return urls or DEFAULT_FIXTURE_URLS
    except Exception as exc:
        print(f"Could not read leagues.json ({exc}); using default URLs.")
        return DEFAULT_FIXTURE_URLS


def fetch_text(url: str) -> str:
    req = urllib.request.Request(url, headers={"User-Agent": "TheQuadrantBot/2.0"})
    with urllib.request.urlopen(req, timeout=15) as resp:
        return resp.read().decode("utf-8-sig")


def normalize_date(date_raw: str) -> str:
    s = date_raw.strip()
    m_dmy = re.match(r"^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$", s)
    if m_dmy:
        return f"{m_dmy.group(3)}-{m_dmy.group(2).zfill(2)}-{m_dmy.group(1).zfill(2)}"
    m_ymd = re.match(r"^(\d{4})[/-](\d{1,2})[/-](\d{1,2})$", s)
    if m_ymd:
        return f"{m_ymd.group(1)}-{m_ymd.group(2).zfill(2)}-{m_ymd.group(3).zfill(2)}"
    return s


def fetch_weather(lat: float, lon: float, kickoff_iso: str) -> dict:
    """Fetch hourly weather near kickoff from Open-Meteo (free, no key).
    Adjustments returned here apply strictly to Corners.
    """
    date_str = kickoff_iso[:10]
    url = (
        f"https://api.open-meteo.com/v1/forecast"
        f"?latitude={lat}&longitude={lon}"
        f"&hourly=temperature_2m,precipitation,windspeed_10m"
        f"&start_date={date_str}&end_date={date_str}&timezone=UTC"
    )
    data = json.loads(fetch_text(url))
    hourly = data.get("hourly", {})
    times = hourly.get("time", [])
    target_hour = kickoff_iso[:13] + ":00"
    idx = times.index(target_hour) if target_hour in times else 0

    temp = hourly["temperature_2m"][idx]
    precip = hourly["precipitation"][idx]
    wind = hourly["windspeed_10m"][idx]

    adj_pct = 0.0
    note = "Clear / calm"
    if precip >= 2.0 or wind >= 30.0:
        adj_pct = -0.05
        note = "Heavy rain or strong wind (-5%)"
    elif precip >= 0.5 or wind >= 20.0:
        adj_pct = -0.02
        note = "Light rain or breezy (-2%)"

    return {
        "status": "ok",
        "temp_c": temp,
        "precip_mm": precip,
        "wind_kmh": wind,
        "adj_pct": adj_pct,
        "note": note,
        "applies_to": ["corners"],
    }


def main() -> None:
    now_utc = datetime.now(timezone.utc)
    window_end = now_utc + timedelta(days=7)
    retention_cutoff = now_utc - timedelta(days=14)

    try:
        with open("context.json", "r", encoding="utf-8") as f:
            context = json.load(f)
    except FileNotFoundError:
        context = {}

    # Retain recent records cleanly so context.json stays compact without erasing live history
    pruned = {}
    for key, val in context.items():
        ko = val.get("kickoff_utc", "") if isinstance(val, dict) else ""
        try:
            ko_dt = datetime.fromisoformat(ko.replace("Z", "+00:00"))
            if ko_dt >= retention_cutoff:
                pruned[key] = val
        except ValueError:
            pruned[key] = val
    context = pruned

    fixture_urls = load_fixture_urls()
    unmapped_clubs = set()

    for league_id, url in fixture_urls.items():
        try:
            text = fetch_text(url)
        except Exception as exc:
            print(f"Skipping {league_id}: {exc}")
            continue

        reader = csv.DictReader(io.StringIO(text))
        for row in reader:
            row_l = {k.strip().lower(): (v or "").strip() for k, v in row.items() if k}
            home = row_l.get("hometeam") or row_l.get("home_team") or row_l.get("home") or ""
            away = row_l.get("awayteam") or row_l.get("away_team") or row_l.get("away") or ""
            date_raw = row_l.get("date") or ""
            time_raw = row_l.get("time") or row_l.get("kickoff") or "15:00"
            if not home or not away or not date_raw:
                continue

            date_iso = normalize_date(date_raw)
            time_hhmm = time_raw[:5] if re.match(r"^\d{1,2}:\d{2}", time_raw) else "15:00"
            if len(time_hhmm) == 4:
                time_hhmm = "0" + time_hhmm

            # Feed uses CET (+01:00) convention
            try:
                dt_local = datetime.strptime(f"{date_iso} {time_hhmm}", "%Y-%m-%d %H:%M")
                dt_utc = (dt_local - timedelta(hours=1)).replace(tzinfo=timezone.utc)
            except ValueError:
                continue

            if not (now_utc - timedelta(minutes=15) <= dt_utc <= window_end):
                continue

            key = f"{date_iso}_{home}_vs_{away}"
            entry = context.get(
                key,
                {
                    "league": league_id,
                    "home": home,
                    "away": away,
                    "kickoff_utc": dt_utc.isoformat(),
                    "weather": None,
                    "team_news": {"adj_pct": 0.0, "note": "No update yet"},
                    "game_script": {"adj_pct": 0.0, "note": "Normal"},
                },
            )
            entry["league"] = league_id
            entry["kickoff_utc"] = dt_utc.isoformat()

            if home in STADIUMS:
                lat, lon = STADIUMS[home]
                try:
                    entry["weather"] = fetch_weather(lat, lon, dt_utc.isoformat())
                except Exception as exc:
                    print(f"Weather error for {key}: {exc}")
                    entry["weather"] = {
                        "status": "unavailable",
                        "adj_pct": 0.0,
                        "note": "Venue weather unavailable",
                        "applies_to": ["corners"],
                    }
            else:
                unmapped_clubs.add(f"{league_id}:{home}")
                entry["weather"] = {
                    "status": "unmapped",
                    "adj_pct": 0.0,
                    "note": "Venue unmapped",
                    "applies_to": ["corners"],
                }

            context[key] = entry

    if unmapped_clubs:
        print("Unmapped home venues (no Corners weather adjustment applied):")
        for club in sorted(unmapped_clubs):
            print(f"  - {club}")

    with open("context.json", "w", encoding="utf-8") as f:
        json.dump(context, f, indent=2, ensure_ascii=False)
    print(f"Saved context.json ({len(context)} entries)")


if __name__ == "__main__":
    main()
