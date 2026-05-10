import React, { ReactNode } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { useAuthStore } from '@/store'

interface Props { children: ReactNode; title?: string }

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: '📊' },
  { href: '/trainer', label: 'AI Trainer', icon: '🧘' },
  { href: '/sessions', label: 'Sessions', icon: '📋' },
  { href: '/analytics', label: 'Analytics', icon: '📈' },
  { href: '/profile', label: 'Profile', icon: '👤' },
]

const ADMIN_ITEMS = [
  { href: '/admin', label: 'Overview', icon: '🛡️' },
  { href: '/admin/users', label: 'Users', icon: '👥' },
]

export default function AppLayout({ children, title }: Props) {
  const router = useRouter()
  const { name, role, logout } = useAuthStore()

  const handleLogout = () => {
    logout()
    router.push('/')
  }

  return (
    <div className="app-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="mb-8">
          <Link href="/dashboard" className="navbar-logo" style={{ fontSize: '1.3rem', padding: '0 0.5rem' }}>
            🧘 YogaAI
          </Link>
          <div className="mt-3 px-2">
            <div className="text-sm font-medium" style={{ color: '#e2e8f0' }}>{name}</div>
            <div className="text-xs color-muted capitalize">{role}</div>
          </div>
        </div>

        <div className="sidebar-section-label">Main</div>
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`sidebar-link ${router.pathname === item.href ? 'active' : ''}`}
          >
            <span>{item.icon}</span>
            {item.label}
          </Link>
        ))}

        {role === 'admin' && (
          <>
            <div className="sidebar-section-label">Admin</div>
            {ADMIN_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`sidebar-link ${router.pathname.startsWith(item.href) ? 'active' : ''}`}
              >
                <span>{item.icon}</span>
                {item.label}
              </Link>
            ))}
          </>
        )}

        <div style={{ position: 'absolute', bottom: '2rem', left: '1rem', right: '1rem' }}>
          <Link
            href="/profile"
            className={`sidebar-link w-full mb-2 ${router.pathname === '/profile' ? 'active' : ''}`}
            style={{ display: 'flex' }}
          >
            <span>👤</span> {name?.split(' ')[0]}
          </Link>
          <button
            id="logout-btn"
            className="sidebar-link w-full"
            style={{ color: 'var(--color-danger)', border: '1px solid rgba(248,113,113,0.2)', display: 'flex' }}
            onClick={handleLogout}
          >
            <span>🚪</span> Sign Out
          </button>
        </div>
      </aside>

      {/* Top navbar for mobile */}
      <nav className="navbar" style={{ left: '260px' }}>
        <h1 className="font-semibold text-lg" style={{ color: '#e2e8f0' }}>{title || 'YogaAI'}</h1>
        <div className="flex items-center gap-3">
          <div className="badge badge-primary">{role}</div>
        </div>
      </nav>

      {/* Main */}
      <main className="main-content">
        <div className="page-content">{children}</div>
      </main>
    </div>
  )
}
