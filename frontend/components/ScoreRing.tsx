interface Props {
  value: number  // 0-100
  size?: number
  strokeWidth?: number
  label?: string
  color?: string
}

export default function ScoreRing({
  value,
  size = 120,
  strokeWidth = 10,
  label,
  color = '#38bdf8',
}: Props) {
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (value / 100) * circumference

  return (
    <div className="score-ring" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        {/* Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={strokeWidth}
        />
        {/* Progress */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.5s ease', filter: `drop-shadow(0 0 6px ${color}60)` }}
        />
      </svg>
      <div style={{ position: 'absolute', textAlign: 'center' }}>
        <div className="font-display font-bold" style={{ fontSize: size * 0.22, color }}>
          {Math.round(value)}
        </div>
        {label && (
          <div className="text-xs color-muted" style={{ marginTop: 2 }}>{label}</div>
        )}
      </div>
    </div>
  )
}
