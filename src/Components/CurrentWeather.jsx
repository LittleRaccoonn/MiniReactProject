export default function CurrentWeather({ data }) {
  return (
    <div>
      <h2>Current Weather</h2>
      <p>{Math.round(data.temperature_2m)}°</p>
      <p>Humidity: {data.relative_humidity_2m}%</p>
      <p>Wind: {data.wind_speed_10m} km/h</p>
    </div>
  );
}