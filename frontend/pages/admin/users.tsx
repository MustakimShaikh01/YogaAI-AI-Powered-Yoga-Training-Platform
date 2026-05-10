import Head from 'next/head'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import AppLayout from '@/components/AppLayout'
import { useAuthStore } from '@/store'
import { adminApi } from '@/lib/api'

interface User {
  id: string
  name: string
  email: string
  role: string
  created_at: string
}

export default function AdminUsers() {
  const router = useRouter()
  const { isAuthenticated, role } = useAuthStore()
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    if (!isAuthenticated) { router.push('/auth/login'); return }
    if (role !== 'admin') { router.push('/dashboard'); return }
    adminApi.users()
      .then((r) => setUsers(r.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [isAuthenticated, role, router])

  const filtered = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <>
      <Head>
        <title>User Management — YogaAI Admin</title>
        <meta name="description" content="Manage all registered YogaAI users from the admin panel." />
      </Head>
      <AppLayout title="User Management">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display font-bold text-3xl">User Management</h1>
            <p className="color-muted mt-1">{users.length} registered users</p>
          </div>
          <span className="badge badge-warning">Admin Only</span>
        </div>

        {/* Search */}
        <div className="card p-4 mb-6">
          <input
            id="user-search"
            type="text"
            className="form-input"
            placeholder="🔍 Search by name or email…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="card overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center p-16">
              <div className="spinner" style={{ width: 40, height: 40 }} />
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16 color-muted">
              <div style={{ fontSize: '3rem' }}>👥</div>
              <p className="mt-4">{search ? 'No users match your search.' : 'No users yet.'}</p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Joined</th>
                  <th>ID</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div
                          style={{
                            width: 36, height: 36, borderRadius: '50%',
                            background: 'var(--gradient-primary)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontWeight: 700, fontSize: '0.85rem', color: '#fff', flexShrink: 0,
                          }}
                        >
                          {u.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-medium">{u.name}</span>
                      </div>
                    </td>
                    <td className="color-muted">{u.email}</td>
                    <td>
                      <span className={`badge ${u.role === 'admin' ? 'badge-warning' : 'badge-primary'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="text-sm color-muted">
                      {new Date(u.created_at).toLocaleDateString('en', {
                        month: 'short', day: 'numeric', year: 'numeric',
                      })}
                    </td>
                    <td>
                      <code style={{ fontSize: '0.7rem', color: '#4a5568' }}>
                        {u.id.slice(0, 8)}…
                      </code>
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
