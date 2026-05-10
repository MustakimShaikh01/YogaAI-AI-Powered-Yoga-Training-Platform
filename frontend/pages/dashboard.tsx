import Head from 'next/head'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import AppLayout from '@/components/AppLayout'
import ScoreRing from '@/components/ScoreRing'
import { useAuthStore } from '@/store'
import { analyticsApi, sessionsApi } from '@/lib/api'
import Link from 'next/link'

interface Session {
  id: string
  pose: string
  score: number
  accuracy: number
  balance: number
  stability: number
  duration: number
  created_at: string
}

interface AnalyticsSummary {
  total_sessions: number
  avg_score: number
  total_duration: number
  weekly: { date: string; sessions: number; avg_score: number }[]
}

export default function Dashboard() {
  const router = useRouter()
  const { isAuthenticated, name } = useAuthStore()
  const [sessions, setSessions] = useState<Session[]>([])
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isAuthenticated) { router.push('/auth/login'); return }
    Promise.all([sessionsApi.list(), analyticsApi.summary()])
      .then(([s, a]) => {
        setSessions(s.data.slice(0, 5))
        setAnalytics(a.data)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [isAuthenticated, router])

  const greetingHour = new Date().getHours()
  const greeting = greetingHour < 12 ? 'Good morning' : greetingHour < 17 ? 'Good afternoon' : 'Good evening'

  const POSE_EMOJIS: Record<string, string> = {
    mountain_pose: '🏔️', tree_pose: '🌳', warrior_1: '⚔️',
    warrior_2: '🛡️', cobra_pose: '🐍', child_pose: '🧒', downward_dog: '🐕', unknown: '❓',
  }

  return (
    <>
      <Head>
        <title>Dashboard — YogaAI</title>
        <meta name="description" content="Your personal yoga training dashboard with session history and progress analytics." />
      </Head>
      <AppLayout title="Dashboard">
        {loading ? (
          <div className="flex items-center justify-center" style={{ height: '60vh' }}>
            <div className="spinner" style={{ width: 48, height: 48 }} />
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="font-display font-bold text-3xl">{greeting}, {name?.split(' ')[0]} 👋</h1>
                <p className="color-muted mt-1">Ready for today's session?</p>
              </div>
              <Link href="/trainer" className="btn btn-primary btn-lg animate-pulse-glow">
                🧘 Start Training
              </Link>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-4 gap-4 mb-8">
              {[
                { label: 'Total Sessions', value: analytics?.total_sessions ?? 0, icon: '📋', color: 'var(--color-primary)' },
                { label: 'Avg Score', value: `${analytics?.avg_score ?? 0}`, icon: '⭐', color: 'var(--color-warning)' },
                { label: 'Total Minutes', value: Math.round((analytics?.total_duration ?? 0) / 60), icon: '⏱️', color: 'var(--color-success)' },
                { label: 'This Week', value: analytics?.weekly?.filter(w => w.sessions > 0).length ?? 0, icon: '🗓️', color: 'var(--color-accent)' },
              ].map((s) => (
                <div key={s.label} className="stat-card">
                  <div className="flex items-center justify-between mb-4">
                    <span style={{ fontSize: '1.75rem' }}>{s.icon}</span>
                    <span className="badge badge-primary">{s.label}</span>
                  </div>
                  <div className="font-display font-bold text-4xl" style={{ color: s.color }}>
                    {s.value}
                  </div>
                </div>
              ))}
            </div>

            {/* Score Rings + Recent Sessions */}
            <div className="grid grid-cols-2 gap-6">
              {/* Score Rings */}
              <div className="card p-6">
                <h2 className="font-semibold text-lg mb-6">Performance Overview</h2>
                <div className="flex justify-around items-center flex-wrap gap-6">
                  <ScoreRing
                    value={analytics?.avg_score ?? 0}
                    label="Avg Score"
                    color="#38bdf8"
                    size={130}
                  />
                  <ScoreRing
                    value={Math.min((analytics?.total_sessions ?? 0) * 10, 100)}
                    label="Consistency"
                    color="#a78bfa"
                    size={130}
                  />
                  <ScoreRing
                    value={Math.min((analytics?.total_duration ?? 0) / 36, 100)}
                    label="Duration"
                    color="#34d399"
                    size={130}
                  />
                </div>
              </div>

              {/* Recent Sessions */}
              <div className="card p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="font-semibold text-lg">Recent Sessions</h2>
                  <Link href="/sessions" className="btn btn-secondary btn-sm">View All</Link>
                </div>
                {sessions.length === 0 ? (
                  <div className="text-center py-8 color-muted">
                    <div style={{ fontSize: '3rem' }}>🧘</div>
                    <p className="mt-3">No sessions yet. Start training!</p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    {sessions.map((s) => (
                      <div key={s.id} className="flex items-center justify-between p-3 rounded-lg"
                        style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--color-border)' }}>
                        <div className="flex items-center gap-3">
                          <span style={{ fontSize: '1.5rem' }}>{POSE_EMOJIS[s.pose] || '🧘'}</span>
                          <div>
                            <div className="font-medium text-sm capitalize">{s.pose?.replace(/_/g, ' ')}</div>
                            <div className="text-xs color-muted">{new Date(s.created_at).toLocaleDateString()}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className={`badge ${s.score >= 70 ? 'badge-success' : s.score >= 50 ? 'badge-warning' : 'badge-danger'}`}>
                            {s.score}%
                          </span>
                          <span className="text-xs color-muted">{s.duration}s</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Weekly Activity */}
            {analytics && (
              <div className="card p-6 mt-6">
                <h2 className="font-semibold text-lg mb-6">7-Day Activity</h2>
                <div className="flex items-end gap-2" style={{ height: '120px' }}>
                  {analytics.weekly.map((w) => {
                    const height = w.sessions > 0 ? Math.max((w.avg_score / 100) * 120, 20) : 8
                    return (
                      <div key={w.date} className="flex flex-col items-center gap-2 flex-1">
                        <div
                          className="w-full rounded-lg"
                          style={{
                            height: `${height}px`,
                            background: w.sessions > 0
                              ? 'var(--gradient-primary)'
                              : 'rgba(255,255,255,0.06)',
                            transition: 'height 0.5s ease',
                            boxShadow: w.sessions > 0 ? '0 0 10px rgba(56,189,248,0.3)' : 'none',
                          }}
                        />
                        <div className="text-xs color-muted">{new Date(w.date).toLocaleDateString('en', { weekday: 'short' })}</div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </>
        )}
      </AppLayout>
    </>
  )
}
