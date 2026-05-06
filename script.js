const form = document.querySelector("#weather-form");
const cityInput = document.querySelector("#city-input");
const statusMessage = document.querySelector("#status-message");
const weatherCard = document.querySelector("#weather-card");
const searchButton = form.querySelector("button");

const fields = {
  locationName: document.querySelector("#location-name"),
  weatherSummary: document.querySelector("#weather-summary"),
  weatherIcon: document.querySelector("#weather-icon"),
  currentTemp: document.querySelector("#current-temp"),
  feelsLike: document.querySelector("#feels-like"),
  humidity: document.querySelector("#humidity"),
  windSpeed: document.querySelector("#wind-speed"),
  highTemp: document.querySelector("#high-temp"),
  lowTemp: document.querySelector("#low-temp"),
};

const weatherCodes = {
  0: ["Clear sky", "SUN"],
  1: ["Mainly clear", "SUN"],
  2: ["Partly cloudy", "CLOUD"],
  3: ["Overcast", "CLOUD"],
  45: ["Fog", "FOG"],
  48: ["Rime fog", "FOG"],
  51: ["Light drizzle", "RAIN"],
  53: ["Drizzle", "RAIN"],
  55: ["Heavy drizzle", "RAIN"],
  61: ["Light rain", "RAIN"],
  63: ["Rain", "RAIN"],
  65: ["Heavy rain", "RAIN"],
  71: ["Light snow", "SNOW"],
  73: ["Snow", "SNOW"],
  75: ["Heavy snow", "SNOW"],
  80: ["Rain showers", "RAIN"],
  81: ["Rain showers", "RAIN"],
  82: ["Heavy showers", "STORM"],
  95: ["Thunderstorm", "STORM"],
  96: ["Thunderstorm with hail", "STORM"],
  99: ["Thunderstorm with hail", "STORM"],
};

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const city = cityInput.value.trim();
  if (!city) {
    showStatus("Enter a city name first.", true);
    return;
  }

  setLoading(true);
  showStatus(`Finding weather for ${city}...`);

  try {
    const location = await findLocation(city);
    const weather = await fetchWeather(location);
    renderWeather(location, weather);
    showStatus("");
  } catch (error) {
    weatherCard.classList.add("hidden");
    showStatus(error.message, true);
  } finally {
    setLoading(false);
  }
});

async function findLocation(city) {
  const url = new URL("https://geocoding-api.open-meteo.com/v1/search");
  url.search = new URLSearchParams({
    name: city,
    count: "1",
    language: "en",
    format: "json",
  });

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Could not reach the city search service.");
  }

  const data = await response.json();
  if (!data.results?.length) {
    throw new Error("No matching city found. Try a nearby larger city.");
  }

  return data.results[0];
}

async function fetchWeather(location) {
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.search = new URLSearchParams({
    latitude: location.latitude,
    longitude: location.longitude,
    current: "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m",
    daily: "temperature_2m_max,temperature_2m_min",
    timezone: "auto",
  });

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Could not load the weather forecast.");
  }

  return response.json();
}

function renderWeather(location, weather) {
  const current = weather.current;
  const daily = weather.daily;
  const [summary, icon] = weatherCodes[current.weather_code] ?? ["Weather update", "CLOUD"];
  const place = [location.name, location.admin1, location.country].filter(Boolean).join(", ");

  fields.locationName.textContent = place;
  fields.weatherSummary.textContent = summary;
  fields.weatherIcon.textContent = icon;
  fields.currentTemp.textContent = Math.round(current.temperature_2m);
  fields.feelsLike.textContent = `Feels like ${Math.round(current.apparent_temperature)}\u00B0C`;
  fields.humidity.textContent = `${current.relative_humidity_2m}%`;
  fields.windSpeed.textContent = `${Math.round(current.wind_speed_10m)} km/h`;
  fields.highTemp.textContent = `${Math.round(daily.temperature_2m_max[0])}\u00B0C`;
  fields.lowTemp.textContent = `${Math.round(daily.temperature_2m_min[0])}\u00B0C`;

  weatherCard.classList.remove("hidden");
}

function setLoading(isLoading) {
  searchButton.disabled = isLoading;
  searchButton.textContent = isLoading ? "Searching" : "Search";
}

function showStatus(message, isError = false) {
  statusMessage.textContent = message;
  statusMessage.classList.toggle("error", isError);
}
