export default function HourlyGrid({ hourly }) {
  const now = new Date();
  let start = hourly.time.findIndex((t) => new Date(t) >= now);
  if (start < 0) start = 0;

  const count = Math.min(24, hourly.time.length - start);

  return (
    <>
      {Array.from({ length: count }).map((_, i) => {
        const idx = start + i;
        const hour = new Date(hourly.time[idx]).getHours();
        return (
          <div className="hourly-item" key={idx}>
            <div className="hour">{hour}:00</div>
            <div className="temp">{Math.round(hourly.temperature_2m[idx])}°</div>
            <div className="desc">{/* placeholder for icon/text */}</div>
          </div>
        );
      })}
    </>
  );
}