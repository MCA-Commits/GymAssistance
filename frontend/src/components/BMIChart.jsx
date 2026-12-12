/**
 * Lightweight responsive SVG line chart for BMI history on the Dashboard.
 */
export default function BMIChart({ records = [] }) {
  if (!records.length) {
    return (
      <p style={{ color: "var(--text-secondary)", fontSize: "0.92rem" }}>
        No BMI records saved yet. Use the BMI Calculator to log your first measurement.
      </p>
    );
  }

  // Show chronological order (oldest -> newest)
  const ordered = [...records].reverse().slice(-10);
  const width = 520;
  const height = 190;
  const padX = 36;
  const padY = 24;

  const values = ordered.map((r) => r.bmi_value);
  const minVal = Math.min(...values, 16) - 2;
  const maxVal = Math.max(...values, 32) + 2;

  const points = ordered.map((rec, idx) => {
    const x =
      ordered.length === 1
        ? width / 2
        : padX + (idx / (ordered.length - 1)) * (width - padX * 2);
    const y =
      height -
      padY -
      ((rec.bmi_value - minVal) / (maxVal - minVal || 1)) * (height - padY * 2);
    return { x, y, rec };
  });

  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <div style={{ width: "100%", overflowX: "auto" }}>
      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: "100%", minWidth: "340px", height: "auto" }}>
        {/* Horizontal reference lines */}
        {[0.25, 0.5, 0.75].map((ratio, i) => (
          <line
            key={i}
            x1={padX}
            y1={padY + ratio * (height - padY * 2)}
            x2={width - padX}
            y2={padY + ratio * (height - padY * 2)}
            stroke="rgba(255,255,255,0.07)"
            strokeDasharray="4 4"
          />
        ))}

        {/* Trend line */}
        {points.length > 1 && (
          <polyline
            fill="none"
            stroke="#ff5a1f"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={polylinePoints}
          />
        )}

        {/* Data points + labels */}
        {points.map(({ x, y, rec }) => (
          <g key={rec.id}>
            <circle cx={x} cy={y} r="5.5" fill="#b8ff3c" stroke="#090a0f" strokeWidth="2" />
            <text
              x={x}
              y={y - 10}
              textAnchor="middle"
              fill="#f5f7fa"
              fontSize="11"
              fontWeight="600"
            >
              {rec.bmi_value}
            </text>
            <text
              x={x}
              y={height - 5}
              textAnchor="middle"
              fill="#6e7689"
              fontSize="10"
            >
              {new Date(rec.recorded_at).toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
              })}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
