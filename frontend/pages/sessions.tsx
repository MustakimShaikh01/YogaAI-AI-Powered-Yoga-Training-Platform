import Head from 'next/head'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import AppLayout from '@/components/AppLayout'
import { useAuthStore } from '@/store'
import { sessionsApi } from '@/lib/api'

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

const POSE_EMOJIS: Record<string, string> = {
  mountain_pose: '🏔️', tree_pose: '🌳', warrior_1: '⚔️',
  warrior_2: '🛡️', cobra_pose: '🐍', child_pose: '🧒', downward_dog: '🐕', unknown: '❓',
}

export default function Sessions() {
  const router = useRouter()
  const { isAuthenticated } = useAuthStore()
  const [sessions, setSessions] = useState<Session[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isAuthenticated) { router.push('/auth/login'); return }
    sessionsApi.list()
      .then((r) => setSessions(r.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [isAuthenticated, router])

  return (
    <>
      <Head>
        <title>Session History — YogaAI</title>
        <meta name="description" content="View your complete yoga session history with detailed performance metrics." />
      </Head>
      <AppLayout title="Session History">
        <div className="flex items-center justify-between mb-8">
          <h1 className="font-display font-bold text-3xl">Session History</h1>
          <span className="badge badge-primary">{sessions.length} sessions</span>
        </div>

        <div className="card overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center p-16">
              <div className="spinner" style={{ width: 40, height: 40 }} />
            </div>
          ) : sessions.length === 0 ? (
            <div className="text-center py-16 color-muted">
              <div style={{ fontSize: '4rem' }}>📋</div>
              <p className="mt-4 text-lg">No sessions yet.</p>
              <p className="text-sm mt-2">Complete your first training session to see it here.</p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Pose</th>
                  <th>Score</th>
                  <th>Accuracy</th>
                  <th>Balance</th>
                  <th>Stability</th>
                  <th>Duration</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {sessions.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <div className="flex items-center gap-2">
                        <span>{POSE_EMOJIS[s.pose] || '🧘'}</span>
                        <span className="capitalize font-medium">{s.pose?.replace(/_/g, ' ')}</span>
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${s.score >= 70 ? 'badge-success' : s.score >= 50 ? 'badge-warning' : 'badge-danger'}`}>
                        {s.score}%
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="progress-bar-wrap" style={{ width: 80 }}>
                          <div className="progress-bar-fill" style={{ width: `${Math.round(s.accuracy * 100)}%` }} />
                        </div>
                        <span className="text-xs color-muted">{Math.round(s.accuracy * 100)}%</span>
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="progress-bar-wrap" style={{ width: 80 }}>
                          <div className="progress-bar-fill" style={{ width: `${Math.round(s.balance * 100)}%`, background: '#a78bfa' }} />
                        </div>
                        <span className="text-xs color-muted">{Math.round(s.balance * 100)}%</span>
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="progress-bar-wrap" style={{ width: 80 }}>
                          <div className="progress-bar-fill" style={{ width: `${Math.round(s.stability * 100)}%`, background: '#34d399' }} />
                        </div>
                        <span className="text-xs color-muted">{Math.round(s.stability * 100)}%</span>
                      </div>
                    </td>
                    <td>
                      <span className="text-sm">{Math.floor(s.duration / 60)}m {s.duration % 60}s</span>
                    </td>
                    <td>
                      <span className="text-sm color-muted">
                        {new Date(s.created_at).toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </AppLayout>
    </>
  )
}
