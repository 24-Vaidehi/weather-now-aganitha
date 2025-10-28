import React, { useState } from "react";

interface WeatherData {
  city: string;
  temperature: number;
  windspeed: number;
  weathercode: number;
}

function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [error, setError] = useState("");

  const handleSearch = async () => {
    if (!city.trim()) {
      setError("Please enter a city name.");
      setWeather(null);
      return;
    }

    try {
      setError("");
      setWeather(null);

      // Step 1: Get latitude and longitude from the city name
      const geoResponse = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${city}`
      );
      const geoData = await geoResponse.json();

      if (!geoData.results || geoData.results.length === 0) {
        throw new Error("City not found");
      }

      const { latitude, longitude, name } = geoData.results[0];

      // Step 2: Get current weather details
      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`
      );
      const weatherData = await weatherResponse.json();

      setWeather({
        city: name,
        temperature: weatherData.current_weather.temperature,
        windspeed: weatherData.current_weather.windspeed,
        weathercode: weatherData.current_weather.weathercode,
      });
    } catch (err) {
      console.error(err);
      setError("City not found. Please try again.");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-blue-100 to-blue-300 p-6">
      <h1 className="text-4xl font-bold mb-6 text-gray-800 drop-shadow-md">
        Weather Now 🌤️
      </h1>

      <div className="flex gap-2 mb-6">
        <input
          type="text"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="Enter city name"
          className="border border-gray-300 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 w-60"
        />
        <button
          onClick={handleSearch}
          className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-all"
        >
          Search
        </button>
      </div>

      {error && (
        <p className="text-red-600 font-medium bg-white px-4 py-2 rounded-lg shadow-sm">
          {error}
        </p>
      )}

      {weather && (
        <div className="bg-white rounded-2xl shadow-xl p-6 text-center w-80 transition-all hover:scale-105">
          <h2 className="text-2xl font-semibold text-gray-800 mb-2">
            {weather.city}
          </h2>
          <p className="text-4xl font-bold text-blue-600 mb-2">
            {weather.temperature}°C
          </p>
          <p className="text-gray-600">Wind Speed: {weather.windspeed} km/h</p>
        </div>
      )}
    </div>
  );
}

export default App;
