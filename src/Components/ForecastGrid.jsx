export default function ForecastGrid({ daily }) {
  if (!daily) return null;

  return (
    <div className="daily-list">
      {daily.time.map((date, i) => (
        <div className="hourly-item" key={date}>
          <div className="hour">{new Date(date).toLocaleDateString()}</div>
          <div className="temp">{Math.round(daily.temperature_2m_max[i])}°</div>
          <div className="desc">{Math.round(daily.temperature_2m_min[i])}°</div>
        </div>
      ))}
    </div>
  );
}