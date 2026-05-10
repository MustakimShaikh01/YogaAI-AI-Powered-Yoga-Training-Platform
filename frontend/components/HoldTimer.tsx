import { useEffect, useRef, useState } from 'react'

interface Props {
  isActive: boolean
  targetSeconds?: number
  onComplete?: () => void
}

/**
 * HoldTimer — shows a countdown ring while the user holds a pose.
 * Counts up to targetSeconds; calls onComplete when reached.
 */
export default function HoldTimer({ isActive, targetSeconds = 30, onComplete }: Props) {
  const [elapsed, setElapsed] = useState(0)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const completedRef = useRef(false)

  useEffect(() => {
    if (!isActive) {
      if (intervalRef.current) clearInterval(intervalRef.current)
      setElapsed(0)
      completedRef.current = false
      return
    }

    intervalRef.current = setInterval(() => {
      setElapsed((prev) => {
        const next = prev + 1
        if (next >= targetSeconds && !completedRef.current) {
          completedRef.current = true
          onComplete?.()
        }
        return next
      })
    }, 1000)

    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [isActive, targetSeconds, onComplete])

  const pct = Math.min((elapsed / targetSeconds) * 100, 100)
  const size = 100
  const strokeWidth = 8
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (pct / 100) * circumference
  const isComplete = elapsed >= targetSeconds

  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
          <circle
            cx={size / 2} cy={size / 2} r={radius}
            fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2} cy={size / 2} r={radius}
            fill="none"
            stroke={isComplete ? 'var(--color-success)' : 'var(--color-warning)'}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{
              transition: 'stroke-dashoffset 0.9s ease',
              filter: `drop-shadow(0 0 5px ${isComplete ? '#34d399' : '#fbbf24'}80)`,
            }}
          />
        </svg>
        <div style={{ position: 'absolute', textAlign: 'center' }}>
          <div
            className="font-display font-bold"
            style={{ fontSize: '1.1rem', color: isComplete ? 'var(--color-success)' : 'var(--color-warning)' }}
          >
            {isComplete ? '✓' : `${elapsed}s`}
          </div>
        </div>
      </div>
      <div className="text-xs color-muted mt-1">
        {isComplete ? 'Hold complete!' : `Hold ${targetSeconds - elapsed}s more`}
      </div>
    </div>
  )
}
