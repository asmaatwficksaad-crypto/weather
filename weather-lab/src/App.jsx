
import { useState } from "react";
import "./App.css";
const countryNames = new Intl.DisplayNames(["en"], {
  type: "region",
});

function getWeatherDescription(code) {
  const weatherCodes = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Depositing rime fog",
    51: "Light drizzle",
    53: "Moderate drizzle",
    55: "Dense drizzle",
    61: "Slight rain",
    63: "Moderate rain",
    65: "Heavy rain",
    71: "Slight snow",
    73: "Moderate snow",
    75: "Heavy snow",
    80: "Rain showers",
    81: "Moderate rain showers",
    82: "Violent rain showers",
    95: "Thunderstorm",
    96: "Thunderstorm with hail",
    99: "Heavy thunderstorm with hail",
  };

  return weatherCodes[code] || "Unknown weather";
}

function App() {
  const [query, setQuery] = useState("");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSearch() {
    const name = query.trim();

    if (!name) {
      setError("Please enter a city name.");
      setWeather(null);
      return;
    }

    setLoading(true);
    setError("");
    setWeather(null);

    try {
      // 1. Search for city coordinates
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=1&language=en&format=json`
      );

      if (!geoRes.ok) {
        throw new Error("Geocoding request failed");
      }

      const geoData = await geoRes.json();

      if (!geoData.results || geoData.results.length === 0) {
        setError("Location not found. Try another city.");
        return;
      }

      const {
        name: city,
        country_code,
        latitude,
        longitude,
      } = geoData.results[0];

      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=auto`
      );

      if (!weatherRes.ok) {
        throw new Error("Weather request failed");
      }

      const weatherData = await weatherRes.json();
      const current = weatherData.current;

      setWeather({
        city,
        country:
          countryNames.of(country_code) || country_code,
        temp: Math.round(current.temperature_2m),
        description: getWeatherDescription(current.weather_code),
        humidity: current.relative_humidity_2m,
        feelsLike: Math.round(current.apparent_temperature),
        windSpeed: current.wind_speed_10m,
        lat: latitude,
        lon: longitude,
      });

    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <div className="card">
        <h1>Weather Lab</h1>

        <div className="search">
          <input
            type="text"
            placeholder="Enter city name"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) =>
              e.key === "Enter" && handleSearch()
            }
          />

          <button onClick={handleSearch} disabled={loading}>
            {loading ? "Loading..." : "Search"}
          </button>
        </div>

        {error && (
          <p className="message error">{error}</p>
        )}

        {weather && (
          <ul className="result">
            <li>
              <span>City</span>
              <strong>{weather.city}</strong>
            </li>

            <li>
              <span>Country</span>
              <strong>{weather.country}</strong>
            </li>

            <li>
              <span>Temperature</span>
              <strong>{weather.temp}°C</strong>
            </li>

            <li>
              <span>Weather</span>
              <strong>{weather.description}</strong>
            </li>

            <li>
              <span>Humidity</span>
              <strong>{weather.humidity}%</strong>
            </li>

            <li>
              <span>Feels Like</span>
              <strong>{weather.feelsLike}°C</strong>
            </li>

            <li>
              <span>Wind Speed</span>
              <strong>{weather.windSpeed} km/h</strong>
            </li>

            <li>
              <span>Latitude</span>
              <strong>{weather.lat}</strong>
            </li>

            <li>
              <span>Longitude</span>
              <strong>{weather.lon}</strong>
            </li>
          </ul>
        )}
      </div>
    </div>
  );
}

export default App;
