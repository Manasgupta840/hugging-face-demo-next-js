import sqlite3
from datetime import datetime, timedelta
from fastapi import FastAPI, Query
import httpx
from apscheduler.schedulers.background import BackgroundScheduler

app = FastAPI()
scheduler = BackgroundScheduler()
scheduler.start()

DB_FILE = "reminders.db"


def init_db():
    conn = sqlite3.connect(DB_FILE)
    cur = conn.cursor()
    cur.execute(
        """CREATE TABLE IF NOT EXISTS reminders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            message TEXT,
            remind_at TEXT
        )"""
    )
    conn.commit()
    conn.close()


init_db()


async def get_coordinates(city: str):
    url = "https://geocoding-api.open-meteo.com/v1/search"
    params = {"name": city, "count": 1}
    async with httpx.AsyncClient() as client:
        resp = await client.get(url, params=params)
        data = resp.json()
        if "results" not in data:
            return None
        first = data["results"][0]
        return first["latitude"], first["longitude"]


async def get_weather(city: str):
    coords = await get_coordinates(city)
    if not coords:
        return {"error": "City not found"}
    lat, lon = coords
    url = "https://api.open-meteo.com/v1/forecast"
    params = {"latitude": lat, "longitude": lon, "hourly": "precipitation_probability"}
    async with httpx.AsyncClient() as client:
        resp = await client.get(url, params=params)
        data = resp.json()

    rain_hours = []
    for t, prob in zip(data["hourly"]["time"], data["hourly"]["precipitation_probability"]):
        if prob >= 50:  # 50% chance of rain
            rain_hours.append((t, prob))

    return {
        "city": city,
        "rain_expected": len(rain_hours) > 0,
        "details": rain_hours[:5],  # show first few
        "suggestion": "Carry an umbrella!" if rain_hours else None,
    }


@app.get("/api/weather")
async def weather(city: str = Query(..., description="City name")):
    return await get_weather(city)


@app.post("/api/reminder")
def add_reminder(message: str, minutes_from_now: int = 1):
    remind_at = datetime.utcnow() + timedelta(minutes=minutes_from_now)
    conn = sqlite3.connect(DB_FILE)
    cur = conn.cursor()
    cur.execute("INSERT INTO reminders (message, remind_at) VALUES (?, ?)", (message, remind_at.isoformat()))
    conn.commit()
    conn.close()

    # schedule job
    scheduler.add_job(
        lambda: print(f"Reminder: {message}"),  # for now just print
        "date",
        run_date=remind_at,
    )
    return {"message": message, "remind_at": remind_at.isoformat()}
