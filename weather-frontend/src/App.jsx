// src/App.jsx
import { useState, useEffect } from "react";

export default function App() {
  const [city, setCity] = useState("");
  const [result, setResult] = useState(null);
  const [reminders, setReminders] = useState([]);

  useEffect(() => {
    fetchReminders();
  }, []);

  async function fetchReminders() {
    const r = await fetch("http://localhost:8000/reminders");
    setReminders(await r.json());
  }

  async function checkWeather() {
    if (!city) return;
    const resp = await fetch(
      `http://localhost:8000/weather?city=${encodeURIComponent(city)}`
    );
    const json = await resp.json();
    setResult(json);
  }

  async function addReminder() {
    if (!result) return;
    const remindAt = new Date().toISOString(); // quick demo: now (replace with UI date)
    const body = {
      city: result.city,
      remind_at: remindAt,
      message: result.analysis.recommend ? "Carry umbrella" : "No umbrella",
    };
    await fetch("http://localhost:8000/reminders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    fetchReminders();
  }

  return (
    <div style={{ padding: 20, fontFamily: "sans-serif" }}>
      <h2>Weather + Reminder Agent</h2>
      <div>
        <input
          placeholder="City name"
          value={city}
          onChange={(e) => setCity(e.target.value)}
        />
        <button onClick={checkWeather} style={{ marginLeft: 8 }}>
          Check Weather
        </button>
      </div>

      {result && (
        <div style={{ marginTop: 20 }}>
          <h3>{result.city}</h3>
          <div>
            Current:{" "}
            {result.current ? `${result.current.temperature}°C` : "n/a"}
          </div>
          <div style={{ marginTop: 10 }}>
            <strong>Suggestion:</strong>
            <div>
              {result.analysis.recommend
                ? "Carry umbrella"
                : "No umbrella needed"}
            </div>
            {result.analysis.reason && (
              <div style={{ fontSize: 12, color: "#666" }}>
                {result.analysis.reason}
              </div>
            )}
          </div>

          <div style={{ marginTop: 10 }}>
            <button onClick={addReminder}>Save Reminder (demo)</button>
          </div>
        </div>
      )}

      <div style={{ marginTop: 30 }}>
        <h4>Saved reminders</h4>
        <ul>
          {reminders.map((r) => (
            <li key={r.id}>
              {r.city} — {r.remind_at} — {r.message}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
