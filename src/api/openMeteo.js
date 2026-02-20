const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

export async function searchLocations(name, signal) {
  const url = new URL(GEO_URL);
  url.searchParams.set("name", name);
  url.searchParams.set("count", "5");
  url.searchParams.set("language", "en");
  url.searchParams.set("format", "json");

  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error("Failed to search locations");

  const data = await res.json();
  return data.results ?? [];
}

export async function fetchForecast({ latitude, longitude, timezone }, signal) {
  const url = new URL(FORECAST_URL);

  url.searchParams.set("latitude", String(latitude));
  url.searchParams.set("longitude", String(longitude));

  url.searchParams.set(
    "current",
    "temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code"
  );

  url.searchParams.set(
    "hourly",
    "temperature_2m,weather_code,relative_humidity_2m,wind_speed_10m"
  );

  url.searchParams.set(
    "daily",
    "temperature_2m_max,temperature_2m_min,precipitation_sum"
  );

  url.searchParams.set("timezone", timezone || "auto");

  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error("Failed to load forecast");

  return res.json();
}