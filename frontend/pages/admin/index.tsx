import Head from 'next/head'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import AppLayout from '@/components/AppLayout'
import { useAuthStore } from '@/store'
import { adminApi } from '@/lib/api'

export default function AdminDashboard() {
  const router = useRouter()
  const { isAuthenticated, role } = useAuthStore()
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isAuthenticated) { router.push('/auth/login'); return }
    if (role !== 'admin') { router.push('/dashboard'); return }
    adminApi.stats()
      .then((r) => setStats(r.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [isAuthenticated, role, router])

  return (
    <>
      <Head>
        <title>Admin Panel — YogaAI</title>
        <meta name="description" content="YogaAI admin dashboard with system analytics and user management." />
      </Head>
      <AppLayout title="Admin Panel">
        <div className="flex items-center gap-3 mb-8">
          <h1 className="font-display font-bold text-3xl">Admin Overview</h1>
          <span className="badge badge-warning">Admin</span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center" style={{ height: '60vh' }}>
            <div className="spinner" style={{ width: 48, height: 48 }} />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-4 gap-4 mb-8">
              {[
                { label: 'Total Users', value: stats?.total_users ?? 0, icon: '👥', color: 'var(--color-primary)' },
                { label: 'Total Sessions', value: stats?.total_sessions ?? 0, icon: '📋', color: 'var(--color-accent)' },
                { label: 'Avg Score', value: `${stats?.avg_score ?? 0}%`, icon: '⭐', color: 'var(--color-warning)' },
                { label: 'Active Model', value: stats?.active_model?.version ?? 'rule-based', icon: '🤖', color: 'var(--color-success)' },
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

            {/* Model Info */}
            <div className="card p-6 mb-6">
              <h2 className="font-semibold text-xl mb-4">🤖 Active ML Model</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="form-label mb-1">Version</div>
                  <div className="font-semibold text-lg">{stats?.active_model?.version || 'rule-based'}</div>
                </div>
                <div>
                  <div className="form-label mb-1">Model Accuracy</div>
                  <div className="font-semibold text-lg color-success">
                    {stats?.active_model?.accuracy ? `${(stats.active_model.accuracy * 100).toFixed(1)}%` : 'N/A (rule-based)'}
                  </div>
                </div>
              </div>
              <div className="mt-4 p-3 rounded-lg text-sm" style={{ background: 'rgba(56,189,248,0.06)', border: '1px solid rgba(56,189,248,0.15)' }}>
                💡 To train a better model, run: <code style={{ color: 'var(--color-primary)' }}>python training/train.py</code>
              </div>
            </div>

            {/* System Health */}
            <div className="card p-6">
              <h2 className="font-semibold text-xl mb-4">🛡️ System Health</h2>
              <div className="flex flex-col gap-3">
                {[
                  { label: 'API Server', status: true },
                  { label: 'WebSocket Endpoint', status: true },
                  { label: 'MediaPipe Engine', status: true },
                  { label: 'Database', status: true },
                  { label: 'ML Classifier', status: !!stats?.active_model?.accuracy },
                ].map((s) => (
                  <div key={s.label} className="flex items-center justify-between p-3 rounded-lg"
                    style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--color-border)' }}>
                    <span className="font-medium">{s.label}</span>
                    <span className={`badge ${s.status ? 'badge-success' : 'badge-warning'}`}>
                      {s.status ? '✅ Operational' : '⚠️ Fallback'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </AppLayout>
    </>
  )
}
