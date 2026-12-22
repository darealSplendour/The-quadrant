import csv
import io
import json
import urllib.request
from datetime import datetime, timezone, timedelta

# 1. Open-matchday fixture feed (replace with your exact league CSV URLs)
FIXTURE_URLS = {
        "premier-league": "https://raw.githubusercontent.com/oladeeayo/open-matchday/master/data/ENG_1_premier-league/fixtures_2627.csv",
    # Add other leagues here as needed
}

# 2. Stadium coordinates (add more teams as needed)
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

def fetch_text(url):
    req = urllib.request.Request(url, headers={"User-Agent": "TheQuadrantBot/1.0"})
    with urllib.request.urlopen(req, timeout=15) as resp:
        return resp.read().decode("utf-8")

def fetch_weather(lat, lon, kickoff_iso):
    """Fetch hourly weather near kickoff from Open-Meteo (free, no key)."""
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

    # Simple corner adjustment heuristic for harsh weather
    adj_pct = 0.0
    note = "Clear / calm"
    if precip >= 2.0 or wind >= 30.0:
        adj_pct = -0.05
        note = "Heavy rain or strong wind (-5%)"
    elif precip >= 0.5 or wind >= 20.0:
        adj_pct = -0.02
        note = "Light rain or breezy (-2%)"

    return {
        "temp_c": temp,
        "precip_mm": precip,
        "wind_kmh": wind,
        "adj_pct": adj_pct,
        "note": note,
    }

def main():
    now_utc = datetime.now(timezone.utc)
    window_end = now_utc + timedelta(days=7)  # Check games kicking off in the next 7 days

    # Load existing context.json so we don't overwrite manual team_news entries
    try:
        with open("context.json", "r", encoding="utf-8") as f:
            context = json.load(f)
    except FileNotFoundError:
        context = {}

    for league, url in FIXTURE_URLS.items():
        try:
            text = fetch_text(url)
        except Exception as e:
            print(f"Skipping {league}: {e}")
            continue

        reader = csv.DictReader(io.StringIO(text))
        for row in reader:
            home = (row.get("HomeTeam") or row.get("home") or "").strip()
            away = (row.get("AwayTeam") or row.get("away") or "").strip()
            date_s = (row.get("Date") or row.get("date") or "").strip()
            time_s = (row.get("Time") or row.get("time") or "15:00").strip()
            if not home or not away or not date_s:
                continue

            # Parse YYYY-MM-DD HH:MM (feed uses CET +01:00)
            try:
                dt_local = datetime.strptime(f"{date_s} {time_s[:5]}", "%Y-%m-%d %H:%M")
                dt_utc = (dt_local - timedelta(hours=1)).replace(tzinfo=timezone.utc)
            except ValueError:
                continue

            if not (now_utc - timedelta(minutes=15) <= dt_utc <= window_end):
                continue

            key = f"{date_s}_{home}_vs_{away}"
            entry = context.get(key, {
                "home": home,
                "away": away,
                "kickoff_utc": dt_utc.isoformat(),
                "weather": None,
                "team_news": {"adj_pct": 0.0, "note": "No update yet"},
                "game_script": {"adj_pct": 0.0, "note": "Normal"},
            })

            if home in STADIUMS:
                lat, lon = STADIUMS[home]
                try:
                    entry["weather"] = fetch_weather(lat, lon, dt_utc.isoformat())
                except Exception as e:
                    print(f"Weather error for {key}: {e}")

            context[key] = entry

    with open("context.json", "w", encoding="utf-8") as f:
        json.dump(context, f, indent=2)
    print("Saved context.json")

if __name__ == "__main__":
    main()
