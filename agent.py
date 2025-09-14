from nvidia_nat import Agent, tool
import asyncio
import httpx
from datetime import datetime, timedelta
import nvidia_nat
print(nvidia_nat.__version__)
# ---- Weather tool ----
@tool
async def weather_tool(city: str) -> str:
    """Get weather for a city and suggest umbrella if rain expected."""
    # call your FastAPI backend
    url = f"http://127.0.0.1:8000/api/weather?city={city}"
    async with httpx.AsyncClient() as client:
        resp = await client.get(url)
        data = resp.json()
    
    if data.get("error"):
        return f"City '{city}' not found."
    
    suggestion = data.get("suggestion") or "No rain expected today."
    return f"Weather for {city}: Rain expected: {data['rain_expected']}. {suggestion}"

# ---- Reminder tool ----
@tool
def reminder_tool(message: str, minutes_from_now: int = 1) -> str:
    """Add a reminder via backend."""
    url = f"http://127.0.0.1:8000/api/reminder?message={message}&minutes_from_now={minutes_from_now}"
    resp = httpx.post(url)
    return f"Reminder set: {resp.json().get('message')} at {resp.json().get('remind_at')}"

# ---- Create agent ----
agent = Agent(name="WeatherReminderAgent", tools=[weather_tool, reminder_tool])

# ---- Test agent ----
async def main():
    user_input = "Will it rain in Delhi today? If yes, set a reminder."
    response = await agent.aget(user_input)
    print("Agent response:", response)

if __name__ == "__main__":
    asyncio.run(main())

