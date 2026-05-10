import { useState } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { authApi } from '@/lib/api'
import { useAuthStore } from '@/store'

export default function Login() {
  const router = useRouter()
  const { login } = useAuthStore()
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await authApi.login(form)
      const { access_token, user_id, name, role } = res.data
      login(access_token, user_id, name, role)
      router.push('/dashboard')
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Head>
        <title>Sign In — YogaAI</title>
        <meta name="description" content="Sign in to YogaAI and continue your AI-guided yoga practice." />
      </Head>

      <div className="min-h-screen flex items-center justify-center" style={{ padding: '2rem' }}>
        <div className="hero-bg-glow" />

        <div className="card p-10 w-full animate-fade-in" style={{ maxWidth: '440px' }}>
          {/* Logo */}
          <div className="text-center mb-8">
            <Link href="/" className="navbar-logo" style={{ display: 'inline-block', fontSize: '1.6rem' }}>
              🧘 YogaAI
            </Link>
            <h1 className="font-display font-bold text-2xl mt-4">Welcome back</h1>
            <p className="color-muted text-sm mt-1">Sign in to your account</p>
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
                <label className="form-label" htmlFor="email">Email</label>
                <input
                  id="email"
                  type="email"
                  className="form-input"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="password">Password</label>
                <input
                  id="password"
                  type="password"
                  className="form-input"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                />
              </div>
            </div>

            <button
              id="login-btn"
              type="submit"
              className="btn btn-primary w-full mt-6"
              style={{ padding: '0.875rem' }}
              disabled={loading}
            >
              {loading ? <span className="spinner" /> : 'Sign In →'}
            </button>
          </form>

          <p className="text-center text-sm color-muted mt-6">
            Don't have an account?{' '}
            <Link href="/auth/register" style={{ color: 'var(--color-primary)' }}>
              Create one free
            </Link>
          </p>
        </div>
      </div>
    </>
  )
}
