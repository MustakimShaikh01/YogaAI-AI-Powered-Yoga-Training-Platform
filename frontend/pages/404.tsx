import Head from 'next/head'
import Link from 'next/link'

export default function Custom404() {
  return (
    <>
      <Head>
        <title>404 — Page Not Found | YogaAI</title>
      </Head>
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          padding: '2rem',
        }}
      >
        <div style={{ fontSize: '6rem', marginBottom: '1rem' }}>🧘</div>
        <h1 className="font-display font-bold text-4xl gradient-text mb-4">404</h1>
        <p className="text-xl color-muted mb-2">This pose doesn't exist.</p>
        <p className="color-muted mb-8">The page you're looking for has wandered off the mat.</p>
        <Link href="/" className="btn btn-primary btn-lg">
          ← Return to Home
        </Link>
      </div>
    </>
  )
}
