import Head from 'next/head'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import AppLayout from '@/components/AppLayout'
import ScoreRing from '@/components/ScoreRing'
import { useAuthStore } from '@/store'
import { analyticsApi } from '@/lib/api'

interface WeeklyStats {
  date: string
  sessions: number
  avg_score: number
  avg_duration: number
}

interface Summary {
  total_sessions: number
  avg_score: number
  total_duration: number
  weekly: WeeklyStats[]
}

export default function Analytics() {
  const router = useRouter()
  const { isAuthenticated } = useAuthStore()
  const [data, setData] = useState<Summary | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isAuthenticated) { router.push('/auth/login'); return }
    analyticsApi.summary()
      .then((r) => setData(r.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [isAuthenticated, router])

  const maxScore = data ? Math.max(...data.weekly.map((w) => w.avg_score), 1) : 1

  return (
    <>
      <Head>
        <title>Analytics — YogaAI</title>
        <meta name="description" content="Track your yoga progress with detailed performance analytics and weekly charts." />
      </Head>
      <AppLayout title="Analytics">
        <h1 className="font-display font-bold text-3xl mb-8">Your Progress Analytics</h1>

        {loading ? (
          <div className="flex items-center justify-center" style={{ height: '60vh' }}>
            <div className="spinner" style={{ width: 48, height: 48 }} />
          </div>
        ) : !data ? (
          <p className="color-muted">No data available.</p>
        ) : (
          <>
            {/* Top Stats */}
            <div className="grid grid-cols-3 gap-6 mb-8">
              <div className="stat-card text-center">
                <ScoreRing value={data.avg_score} label="Avg Score" size={140} color="#38bdf8" />
                <div className="mt-4 font-semibold">Overall Average</div>
              </div>
              <div className="stat-card text-center">
                <ScoreRing
                  value={Math.min(data.total_sessions * 5, 100)}
                  label="Sessions"
                  size={140}
                  color="#a78bfa"
                />
                <div className="mt-4 font-semibold">{data.total_sessions} Total Sessions</div>
              </div>
              <div className="stat-card text-center">
                <ScoreRing
                  value={Math.min(Math.round(data.total_duration / 36), 100)}
                  label="Practice"
                  size={140}
                  color="#34d399"
                />
                <div className="mt-4 font-semibold">{Math.round(data.total_duration / 60)} Total Minutes</div>
              </div>
            </div>

            {/* Weekly Score Chart */}
            <div className="card p-6 mb-6">
              <h2 className="font-semibold text-xl mb-6">Weekly Score Trend</h2>
              <div className="flex items-end gap-3" style={{ height: '200px' }}>
                {data.weekly.map((w) => {
                  const pct = w.sessions > 0 ? (w.avg_score / maxScore) : 0
                  const height = Math.max(pct * 180, w.sessions > 0 ? 16 : 8)
                  return (
                    <div key={w.date} className="flex flex-col items-center gap-2 flex-1">
                      <div className="text-xs color-muted font-medium">
                        {w.sessions > 0 ? `${Math.round(w.avg_score)}` : '—'}
                      </div>
                      <div
                        className="w-full rounded-lg"
                        style={{
                          height: `${height}px`,
                          background: w.sessions > 0 ? 'var(--gradient-primary)' : 'rgba(255,255,255,0.05)',
                          boxShadow: w.sessions > 0 ? '0 0 12px rgba(56,189,248,0.3)' : 'none',
                          transition: 'height 0.5s ease',
                        }}
                      />
                      <div className="text-xs color-muted">
                        {new Date(w.date).toLocaleDateString('en', { weekday: 'short' })}
                      </div>
                      {w.sessions > 0 && (
                        <div className="badge badge-primary" style={{ fontSize: '0.65rem' }}>
                          {w.sessions}x
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Weekly Details Table */}
            <div className="card overflow-hidden">
              <div className="p-6 border-t" style={{ borderTop: 'none' }}>
                <h2 className="font-semibold text-xl mb-4">Daily Breakdown</h2>
              </div>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Sessions</th>
                    <th>Avg Score</th>
                    <th>Avg Duration</th>
                    <th>Performance</th>
                  </tr>
                </thead>
                <tbody>
                  {data.weekly.map((w) => (
                    <tr key={w.date}>
                      <td className="font-medium">
                        {new Date(w.date).toLocaleDateString('en', { weekday: 'long', month: 'short', day: 'numeric' })}
                      </td>
                      <td>{w.sessions}</td>
                      <td>
                        {w.sessions > 0 ? (
                          <span className={`badge ${w.avg_score >= 70 ? 'badge-success' : w.avg_score >= 50 ? 'badge-warning' : 'badge-danger'}`}>
                            {Math.round(w.avg_score)}%
                          </span>
                        ) : <span className="color-muted">—</span>}
                      </td>
                      <td>
                        <span className="text-sm">{w.sessions > 0 ? `${Math.round(w.avg_duration)}s` : '—'}</span>
                      </td>
                      <td>
                        {w.sessions > 0 && (
                          <div className="progress-bar-wrap" style={{ width: 120 }}>
                            <div className="progress-bar-fill" style={{ width: `${w.avg_score}%` }} />
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </AppLayout>
    </>
  )
}
