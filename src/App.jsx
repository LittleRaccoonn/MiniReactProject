import { useEffect, useMemo, useState } from "react";
import { fetchForecast, searchLocations } from "./api/openMeteo.js";
import CurrentWeather from "./Components/CurrentWeather.jsx";
import HourlyGrid from "./Components/HourlyGrid.jsx";

export default function App() {
  const [city, setCity] = useState("Bishkek");
  const [locations, setLocations] = useState([]);
  const [selectedId, setSelectedId] = useState("");

  const [current, setCurrent] = useState(null);
  const [hourly, setHourly] = useState(null);

  const [loadingLoc, setLoadingLoc] = useState(false);
  const [loadingFc, setLoadingFc] = useState(false);
  const [error, setError] = useState("");

  const selected = useMemo(() => {
    return locations.find((l) => String(l.id) === String(selectedId)) || null;
  }, [locations, selectedId]);

  async function handleSearch() {
    if (!city.trim()) return;

    try {
      setError("");
      setLoadingLoc(true);
      setLocations([]);
      setSelectedId("");

      const results = await searchLocations(city);
      setLocations(results);

      if (results.length) {
        setSelectedId(String(results[0].id));
      } else {
        setError("No locations found");
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setLoadingLoc(false);
    }
  }

  useEffect(() => {
    if (!selected) return;

    const controller = new AbortController();

    (async () => {
      try {
        setLoadingFc(true);
        const data = await fetchForecast(
          {
            latitude: selected.latitude,
            longitude: selected.longitude,
            timezone: selected.timezone
          },
          controller.signal
        );

        // Open-Meteo may return `current_weather` (object) and `hourly` fields.
        setCurrent(data.current || data.current_weather || null);
        setHourly(data.hourly || null);
      } catch (e) {
        if (e.name !== "AbortError") setError(e.message);
      } finally {
        setLoadingFc(false);
      }
    })();

    return () => controller.abort();
  }, [selected?.id]);

  useEffect(() => {
    handleSearch();
  }, []);

  const formattedDate = new Date().toLocaleString(undefined, {
    weekday: "long",
    hour: "2-digit",
    minute: "2-digit",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  function pickBackground(code) {
    // Map open-meteo weather codes to local images (fallbacks)
    // Clear: 0 -> ясно, partly cloud: 1-3 -> Переменная облачность
    // Map open-meteo weather codes to local images (fallbacks).
    // Return absolute path starting with '/', and URL-encode it.
    let file = "photo/Лёгкая морось.jpeg";
    if (code === 0) file = "photo/ясно, погода.jpg";
    else if (code >= 1 && code <= 3) file = "photo/Переменная облачность.jpg";
    else if (code >= 45 && code <= 48) file = "photo/Туман.jpg";
    else if ((code >= 51 && code <= 67) || (code >= 80 && code <= 86)) file = "photo/Ливневый дождь.jpg";
    else if (code >= 71 && code <= 77) file = "photo/Сильный снег.jpg";
    else if (code >= 95 && code <= 99) file = "photo/Гроза.webp";

    return encodeURI('/' + file);
  }

  const weatherCode =
    current?.weathercode ??
    (hourly?.weather_code ? hourly.weather_code[0] : undefined);

  const bgSrc = weatherCode !== undefined ? pickBackground(Number(weatherCode)) : encodeURI('/photo/ясно, погода.jpg');
  // debug
  console.log('weatherCode ->', weatherCode, 'bgSrc ->', bgSrc);

  // Use CSS background with gradient fallback to avoid black screen if image fails to load
  const bgStyle = {
    backgroundImage: `url("${bgSrc}")`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat',
    backgroundColor: '#0b1220',
  };

  return (
    <main className="home-desktop">
      <div className="bg-weather" role="img" aria-label="Weather background image" style={bgStyle} />
      <div className="bg-blur" aria-hidden="true"></div>

      <section className="main-weather-display">
        <div className="temperature-display">
          <span className="text-wrapper" id="currentTemp">
            {current?.temperature_2m ? Math.round(current.temperature_2m) + '°' : '--'}
          </span>
        </div>
        <div className="group">
          <h1 className="text-wrapper-2" id="cityName">{city}</h1>
          <time className="p" id="currentDate">{formattedDate}</time>
        </div>
      </section>

      <aside className="sidebar">
        <form
          className="search-form"
          role="search"
          aria-label="Search location"
          onSubmit={(e) => {
            e.preventDefault();
            handleSearch();
          }}
        >
          <label htmlFor="location-search" className="visually-hidden">Search Location</label>
          <input
            type="search"
            id="location-search"
            className="search-input"
            placeholder="Search Location..."
            aria-label="Search Location"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
          <button type="submit" className="search-button" aria-label="Search">
            <span className="group-2" aria-hidden="true">🔍</span>
          </button>
        </form>

        <section className="weather-details-section">
          <h2 className="text-wrapper-4">Weather Details...</h2>
          <div className="frame">
            <p className="thunderstorm-with" id="weatherDescription">
              {current?.weathercode ?? "—"}
            </p>
            <div className="weather-detail-item group-4">
              <div className="group-5">
                <span className="text-wrapper-9">Temp max</span>
                <span className="text-wrapper-10" id="tempMax">--</span>
              </div>
            </div>
            <div className="weather-detail-item group-4">
              <div className="group-5">
                <span className="text-wrapper-9">Temp min</span>
                <span className="text-wrapper-10" id="tempMin">--</span>
              </div>
            </div>

            <div className="weather-detail-item group-6">
              <div className="group-7">
                <span className="text-wrapper-11">Humidity</span>
                <span className="text-wrapper-12" id="humidity">{current?.relative_humidity_2m ?? '--'}</span>
              </div>
            </div>

            <div className="weather-detail-item group-8">
              <div className="group-9">
                <span className="text-wrapper-13">Cloudy</span>
                <span className="text-wrapper-12" id="cloudiness">{current?.cloudcover ?? '--'}</span>
              </div>
            </div>

            <div className="weather-detail-item group-10">
              <div className="group-11">
                <span className="text-wrapper-14">Wind</span>
                <span className="text-wrapper-15" id="windSpeed">{current?.wind_speed_10m ?? '--'}km/h</span>
              </div>
            </div>
          </div>
        </section>

        <section className="forecast-section">
          <h2 className="text-wrapper-5" style={{ marginTop: 16 }}>Today's Weather Forecast...</h2>

          <div className="hourly-scroll" id="hourlyContainer" aria-label="Hourly forecast">
            {hourly && <HourlyGrid hourly={hourly} />}
          </div>
        </section>
      </aside>

      <div id="loader" className={`loader ${loadingFc ? '' : 'hidden'}`}>Loading...</div>
      <div id="error" className={`error ${error ? '' : 'hidden'}`}>{error}</div>
    </main>
  );
}