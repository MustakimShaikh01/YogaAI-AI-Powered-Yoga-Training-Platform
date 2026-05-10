import { useState } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { authApi } from '@/lib/api'
import { useAuthStore } from '@/store'

export default function Register() {
  const router = useRouter()
  const { login } = useAuthStore()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (form.password !== form.confirm) {
      setError('Passwords do not match')
      return
    }
    setLoading(true)
    setError('')
    try {
      const res = await authApi.register({ name: form.name, email: form.email, password: form.password })
      const { access_token, user_id, name, role } = res.data
      login(access_token, user_id, name, role)
      router.push('/dashboard')
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Head>
        <title>Create Account — YogaAI</title>
        <meta name="description" content="Create your free YogaAI account and start AI-powered yoga training today." />
      </Head>

      <div className="min-h-screen flex items-center justify-center" style={{ padding: '2rem' }}>
        <div className="hero-bg-glow" />

        <div className="card p-10 w-full animate-fade-in" style={{ maxWidth: '460px' }}>
          <div className="text-center mb-8">
            <Link href="/" className="navbar-logo" style={{ display: 'inline-block', fontSize: '1.6rem' }}>
              🧘 YogaAI
            </Link>
            <h1 className="font-display font-bold text-2xl mt-4">Create your account</h1>
            <p className="color-muted text-sm mt-1">Start your AI yoga journey for free</p>
          </div>

          {error && (
            <div
              className="mb-6 p-3 rounded-lg text-sm"
              style={{ background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.3)', color: '#f87171' }}
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="flex flex-col gap-4">
              <div className="form-group">
                <label className="form-label" htmlFor="name">Full Name</label>
                <input
                  id="name"
                  type="text"
                  className="form-input"
                  placeholder="Arjun Sharma"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="reg-email">Email</label>
                <input
                  id="reg-email"
                  type="email"
                  className="form-input"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="reg-password">Password</label>
                <input
                  id="reg-password"
                  type="password"
                  className="form-input"
                  placeholder="min. 6 characters"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  minLength={6}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="confirm-password">Confirm Password</label>
                <input
                  id="confirm-password"
                  type="password"
                  className="form-input"
                  placeholder="repeat password"
                  value={form.confirm}
                  onChange={(e) => setForm({ ...form, confirm: e.target.value })}
                  required
                />
              </div>
            </div>

            <button
              id="register-btn"
              type="submit"
              className="btn btn-primary w-full mt-6"
              style={{ padding: '0.875rem' }}
              disabled={loading}
            >
              {loading ? <span className="spinner" /> : 'Create Account →'}
            </button>
          </form>

          <p className="text-center text-sm color-muted mt-6">
            Already have an account?{' '}
            <Link href="/auth/login" style={{ color: 'var(--color-primary)' }}>Sign in</Link>
          </p>
        </div>
      </div>
    </>
  )
}
