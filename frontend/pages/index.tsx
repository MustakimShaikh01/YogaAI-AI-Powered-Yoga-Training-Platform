import Head from 'next/head'
import Link from 'next/link'

const FEATURES = [
  { icon: '🎯', title: 'Realtime Pose Detection', desc: 'MediaPipe tracks 33 body landmarks at 30fps — zero GPU needed.' },
  { icon: '🦴', title: 'Skeleton Overlay', desc: 'Live skeleton rendering directly on your webcam feed with colored joints.' },
  { icon: '🔊', title: 'AI Voice Coach', desc: '"Raise your left arm." Instant spoken corrections via browser SpeechSynthesis.' },
  { icon: '📊', title: 'Score System', desc: 'Accuracy, Balance, and Stability scores updated live every frame.' },
  { icon: '📈', title: 'Progress Analytics', desc: 'Weekly charts showing your improvement over time.' },
  { icon: '🧘', title: '7 Yoga Poses', desc: 'Mountain, Tree, Warrior I & II, Cobra, Child, Downward Dog.' },
]

const POSES = [
  { name: 'Mountain Pose', emoji: '🏔️', level: 'Beginner' },
  { name: 'Tree Pose', emoji: '🌳', level: 'Beginner' },
  { name: 'Warrior I', emoji: '⚔️', level: 'Intermediate' },
  { name: 'Warrior II', emoji: '🛡️', level: 'Intermediate' },
  { name: 'Cobra Pose', emoji: '🐍', level: 'Beginner' },
  { name: 'Child\'s Pose', emoji: '🧒', level: 'Beginner' },
  { name: 'Downward Dog', emoji: '🐕', level: 'Intermediate' },
]

export default function Home() {
  return (
    <>
      <Head>
        <title>YogaAI — Your Personal AI Yoga Instructor</title>
        <meta name="description" content="Realtime AI-powered yoga coaching with pose detection, instant corrections, voice guidance, and progress analytics. Free, CPU-optimized, works on any device." />
      </Head>

      {/* Navbar */}
      <nav className="navbar">
        <span className="navbar-logo font-display">🧘 YogaAI</span>
        <div className="navbar-links">
          <Link href="#features" className="nav-link">Features</Link>
          <Link href="#poses" className="nav-link">Poses</Link>
          <Link href="/auth/login" className="btn btn-secondary btn-sm" style={{ marginLeft: '0.5rem' }}>Sign In</Link>
          <Link href="/auth/register" className="btn btn-primary btn-sm">Get Started</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="hero-section">
        <div className="hero-bg-glow" />
        <div className="container text-center" style={{ paddingTop: '6rem' }}>
          <div className="badge badge-primary mb-6 mx-auto" style={{ width: 'fit-content' }}>
            ✨ CPU-Optimized · Free · Open Source
          </div>
          <h1
            className="font-display font-black text-6xl mb-6"
            style={{ lineHeight: 1.1 }}
          >
            Your Personal<br />
            <span className="gradient-text">AI Yoga Instructor</span>
          </h1>
          <p className="text-xl color-muted mb-8 mx-auto" style={{ maxWidth: '560px' }}>
            Realtime pose detection, instant voice coaching, and progress analytics —
            all running on your CPU, completely free.
          </p>
          <div className="flex justify-center gap-4 flex-wrap">
            <Link href="/auth/register" className="btn btn-primary btn-lg animate-pulse-glow">
              🚀 Start Training Free
            </Link>
            <Link href="/trainer" className="btn btn-secondary btn-lg">
              👁 Try Demo
            </Link>
          </div>

          {/* Stats row */}
          <div className="flex justify-center gap-12 mt-12 flex-wrap">
            {[
              { n: '33', label: 'Body Landmarks' },
              { n: '7', label: 'Yoga Poses' },
              { n: '30fps', label: 'Realtime Detection' },
              { n: '0', label: 'GPU Required' },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <div className="font-display font-bold text-3xl gradient-text">{s.n}</div>
                <div className="text-sm color-muted mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="font-display font-bold text-4xl mb-3">
              Everything You Need
            </h2>
            <p className="color-muted text-lg">Powered by MediaPipe, FastAPI, and scikit-learn</p>
          </div>
          <div className="grid grid-cols-3 gap-6">
            {FEATURES.map((f) => (
              <div key={f.title} className="card p-6">
                <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>{f.icon}</div>
                <h3 className="font-semibold text-xl mb-2">{f.title}</h3>
                <p className="color-muted text-sm" style={{ lineHeight: 1.6 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Poses */}
      <section id="poses" className="py-24" style={{ background: 'rgba(13,21,38,0.6)' }}>
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="font-display font-bold text-4xl mb-3">Supported Poses</h2>
            <p className="color-muted text-lg">7 poses with AI-powered correction feedback</p>
          </div>
          <div className="grid grid-cols-4 gap-4">
            {POSES.map((p) => (
              <div key={p.name} className="card p-6 text-center" style={{ cursor: 'pointer' }}>
                <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>{p.emoji}</div>
                <div className="font-semibold mb-2">{p.name}</div>
                <span className={`badge ${p.level === 'Beginner' ? 'badge-success' : 'badge-warning'}`}>
                  {p.level}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24">
        <div className="container text-center">
          <div
            className="card p-10 mx-auto"
            style={{ maxWidth: '640px', background: 'linear-gradient(135deg, rgba(56,189,248,0.05), rgba(129,140,248,0.05))' }}
          >
            <h2 className="font-display font-bold text-4xl mb-4">Ready to Begin?</h2>
            <p className="color-muted mb-8">
              Create your free account and start your AI-guided yoga journey in under 60 seconds.
            </p>
            <Link href="/auth/register" className="btn btn-primary btn-lg">
              Create Free Account →
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 text-center">
        <p className="color-muted text-sm">
          Built with ❤️ using MediaPipe · FastAPI · Next.js · scikit-learn
        </p>
      </footer>
    </>
  )
}
