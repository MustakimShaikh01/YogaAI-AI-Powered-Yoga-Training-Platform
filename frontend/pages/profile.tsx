import Head from 'next/head'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import AppLayout from '@/components/AppLayout'
import ScoreRing from '@/components/ScoreRing'
import { useAuthStore } from '@/store'
import { authApi, analyticsApi, sessionsApi } from '@/lib/api'

export default function Profile() {
  const router = useRouter()
  const { isAuthenticated, name, logout } = useAuthStore()
  const [user, setUser] = useState<any>(null)
  const [analytics, setAnalytics] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isAuthenticated) { router.push('/auth/login'); return }
    Promise.all([authApi.me(), analyticsApi.summary()])
      .then(([u, a]) => { setUser(u.data); setAnalytics(a.data) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [isAuthenticated, router])

  return (
    <>
      <Head>
        <title>Profile — YogaAI</title>
        <meta name="description" content="Your YogaAI profile and training statistics." />
      </Head>
      <AppLayout title="Profile">
        <h1 className="font-display font-bold text-3xl mb-8">My Profile</h1>

        {loading ? (
          <div className="flex items-center justify-center" style={{ height: '60vh' }}>
            <div className="spinner" style={{ width: 48, height: 48 }} />
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-6">
            {/* Profile Card */}
            <div className="card p-8">
              <div className="flex items-center gap-5 mb-8">
                <div
                  style={{
                    width: 72, height: 72, borderRadius: '50%',
                    background: 'var(--gradient-primary)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '1.8rem', fontWeight: 800, color: '#fff',
                    boxShadow: '0 0 20px rgba(56,189,248,0.4)',
                  }}
                >
                  {user?.name?.charAt(0)?.toUpperCase()}
                </div>
                <div>
                  <div className="font-display font-bold text-2xl">{user?.name}</div>
                  <div className="color-muted text-sm mt-1">{user?.email}</div>
                  <span className={`badge mt-2 ${user?.role === 'admin' ? 'badge-warning' : 'badge-primary'}`}>
                    {user?.role}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between p-3 rounded-lg"
                  style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--color-border)' }}>
                  <span className="color-muted text-sm">Member Since</span>
                  <span className="font-medium text-sm">
                    {user?.created_at
                      ? new Date(user.created_at).toLocaleDateString('en', { month: 'long', year: 'numeric' })
                      : '—'}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg"
                  style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--color-border)' }}>
                  <span className="color-muted text-sm">Total Sessions</span>
                  <span className="font-bold text-lg color-primary">{analytics?.total_sessions ?? 0}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg"
                  style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--color-border)' }}>
                  <span className="color-muted text-sm">Total Practice Time</span>
                  <span className="font-bold text-lg color-success">
                    {Math.round((analytics?.total_duration ?? 0) / 60)} min
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg"
                  style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--color-border)' }}>
                  <span className="color-muted text-sm">Average Score</span>
                  <span className="font-bold text-lg color-warning">{analytics?.avg_score ?? 0}%</span>
                </div>
              </div>

              <button
                id="profile-logout-btn"
                className="btn btn-danger w-full mt-8"
                onClick={() => { logout(); router.push('/') }}
              >
                🚪 Sign Out
              </button>
            </div>

            {/* Performance Rings */}
            <div className="flex flex-col gap-6">
              <div className="card p-6">
                <h2 className="font-semibold text-lg mb-6">Performance Summary</h2>
                <div className="flex justify-around flex-wrap gap-6">
                  <ScoreRing
                    value={analytics?.avg_score ?? 0}
                    label="Avg Score"
                    size={130}
                    color="#38bdf8"
                  />
                  <ScoreRing
                    value={Math.min((analytics?.total_sessions ?? 0) * 8, 100)}
                    label="Consistency"
                    size={130}
                    color="#a78bfa"
                  />
                  <ScoreRing
                    value={Math.min(Math.round((analytics?.total_duration ?? 0) / 36), 100)}
                    label="Dedication"
                    size={130}
                    color="#34d399"
                  />
                </div>
              </div>

              <div className="card p-6">
                <h2 className="font-semibold text-lg mb-4">🏆 Achievements</h2>
                <div className="flex flex-col gap-3">
                  {[
                    { icon: '🥇', title: 'First Session', desc: 'Completed your first training', unlocked: (analytics?.total_sessions ?? 0) >= 1 },
                    { icon: '🔥', title: 'On Fire', desc: '5 sessions completed', unlocked: (analytics?.total_sessions ?? 0) >= 5 },
                    { icon: '💪', title: 'Dedicated Yogi', desc: '10 sessions completed', unlocked: (analytics?.total_sessions ?? 0) >= 10 },
                    { icon: '⭐', title: 'High Scorer', desc: 'Average score above 70%', unlocked: (analytics?.avg_score ?? 0) >= 70 },
                    { icon: '⏱️', title: 'Time Keeper', desc: '60 minutes of practice', unlocked: (analytics?.total_duration ?? 0) >= 3600 },
                  ].map((a) => (
                    <div
                      key={a.title}
                      className="flex items-center gap-3 p-3 rounded-lg"
                      style={{
                        background: a.unlocked ? 'rgba(56,189,248,0.06)' : 'rgba(255,255,255,0.02)',
                        border: `1px solid ${a.unlocked ? 'rgba(56,189,248,0.2)' : 'var(--color-border)'}`,
                        opacity: a.unlocked ? 1 : 0.45,
                      }}
                    >
                      <span style={{ fontSize: '1.5rem' }}>{a.icon}</span>
                      <div>
                        <div className="font-semibold text-sm">{a.title}</div>
                        <div className="text-xs color-muted">{a.desc}</div>
                      </div>
                      {a.unlocked && (
                        <span className="badge badge-success ml-auto">Unlocked</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </AppLayout>
    </>
  )
}
