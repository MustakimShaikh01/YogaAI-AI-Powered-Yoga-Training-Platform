import Head from 'next/head'
import { useEffect, useRef, useState, useCallback } from 'react'
import { useRouter } from 'next/router'
import AppLayout from '@/components/AppLayout'
import ScoreRing from '@/components/ScoreRing'
import HoldTimer from '@/components/HoldTimer'
import { useAuthStore, usePoseStore } from '@/store'
import { usePoseWebSocket } from '@/hooks/usePoseWebSocket'
import { useVoiceCoach } from '@/hooks/useVoiceCoach'
import { sessionsApi } from '@/lib/api'

const POSE_EMOJIS: Record<string, string> = {
  mountain_pose: '🏔️', tree_pose: '🌳', warrior_1: '⚔️',
  warrior_2: '🛡️', cobra_pose: '🐍', child_pose: '🧒', downward_dog: '🐕', unknown: '❓',
}

const POSE_LABELS = [
  'mountain_pose', 'tree_pose', 'warrior_1', 'warrior_2',
  'cobra_pose', 'child_pose', 'downward_dog',
]

export default function Trainer() {
  const router = useRouter()
  const { isAuthenticated } = useAuthStore()
  const {
    currentPose, confidence, accuracy, balance, stability, score,
    feedback, angles, isConnected, isActive,
    setActive, setSessionId, sessionId, sessionDuration, incrementDuration, reset,
  } = usePoseStore()
  const { connect, disconnect, sendFrame } = usePoseWebSocket()
  const { speak, cancel } = useVoiceCoach()

  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const frameIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const lastFeedbackRef = useRef<string>('')
  const [audioEnabled, setAudioEnabled] = useState(true)
  const [selectedPose, setSelectedPose] = useState('')
  const [camError, setCamError] = useState('')
  const [holdActive, setHoldActive] = useState(false)

  useEffect(() => {
    if (!isAuthenticated) router.push('/auth/login')
  }, [isAuthenticated, router])

  // Voice feedback — debounced to avoid repetition
  useEffect(() => {
    if (!audioEnabled || !isActive) return
    const msg = feedback[0]
    if (msg && msg !== lastFeedbackRef.current) {
      lastFeedbackRef.current = msg
      speak(msg)
    }
  }, [feedback, audioEnabled, isActive, speak])

  // Activate hold timer when pose is stable
  useEffect(() => {
    setHoldActive(isActive && stability > 0.75 && currentPose !== '' && currentPose !== 'unknown')
  }, [isActive, stability, currentPose])

  // Session timer
  useEffect(() => {
    if (isActive) {
      timerRef.current = setInterval(incrementDuration, 1000)
    } else {
      if (timerRef.current) clearInterval(timerRef.current)
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [isActive, incrementDuration])

  const startCamera = useCallback(async () => {
    setCamError('')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' },
        audio: false,
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }
    } catch (err) {
      setCamError('Camera access denied. Please allow camera permissions.')
    }
  }, [])

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
  }, [])

  const captureAndSend = useCallback(() => {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas || video.readyState < 2) return

    const ctx = canvas.getContext('2d')!
    canvas.width = 640
    canvas.height = 480
    // Mirror the video for natural selfie view
    ctx.save()
    ctx.scale(-1, 1)
    ctx.drawImage(video, -640, 0, 640, 480)
    ctx.restore()
    const base64 = canvas.toDataURL('image/jpeg', 0.7).split(',')[1]
    sendFrame(base64)
  }, [sendFrame])

  const handleStart = useCallback(async () => {
    reset()
    await startCamera()
    connect()
    setActive(true)
    // Create session
    try {
      const res = await sessionsApi.create({ pose: selectedPose || 'unknown' })
      setSessionId(res.data.id)
    } catch (_) {}
    // Capture frames at ~15fps
    frameIntervalRef.current = setInterval(captureAndSend, 67)
    speak('Session started. Get into position.')
  }, [startCamera, connect, setActive, selectedPose, setSessionId, captureAndSend, reset, speak])

  const handleStop = useCallback(async () => {
    setActive(false)
    if (frameIntervalRef.current) clearInterval(frameIntervalRef.current)
    disconnect()
    stopCamera()
    cancel()
    speak('Great session! Well done.')
    // Persist session
    if (sessionId) {
      try {
        await sessionsApi.create({
          pose: currentPose || selectedPose || 'unknown',
          score,
          accuracy,
          balance,
          stability,
          duration: sessionDuration,
        })
      } catch (_) {}
    }
  }, [setActive, disconnect, stopCamera, cancel, speak, sessionId, currentPose, selectedPose, score, accuracy, balance, stability, sessionDuration])

  const formatTime = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`

  return (
    <>
      <Head>
        <title>AI Trainer — YogaAI</title>
        <meta name="description" content="Realtime AI yoga trainer with live pose detection, skeleton overlay, and voice coaching." />
      </Head>
      <AppLayout title="AI Trainer">
        <div className="grid grid-cols-2 gap-6" style={{ alignItems: 'start' }}>

          {/* Left — Webcam */}
          <div>
            <div className="webcam-container" style={{ aspectRatio: '4/3', background: '#000' }}>
              <video
                ref={videoRef}
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: isActive ? 'block' : 'none' }}
                muted
                playsInline
              />
              <canvas ref={canvasRef} style={{ display: 'none' }} />

              {!isActive && (
                <div className="flex flex-col items-center justify-center" style={{ height: '100%', gap: '1rem' }}>
                  <div style={{ fontSize: '4rem' }}>🧘</div>
                  <p className="color-muted text-lg">Camera feed will appear here</p>
                  {camError && <p style={{ color: 'var(--color-danger)', fontSize: '0.85rem' }}>{camError}</p>}
                </div>
              )}

              {isActive && (
                <div className="webcam-overlay">
                  <div className="pose-label-badge">
                    {POSE_EMOJIS[currentPose] || '🧘'} {currentPose?.replace(/_/g, ' ') || 'Detecting…'}
                  </div>
                  <div className="confidence-badge">
                    {Math.round(confidence * 100)}% conf
                  </div>
                  {/* Timer */}
                  <div style={{
                    position: 'absolute', bottom: '1rem', left: '50%', transform: 'translateX(-50%)',
                    background: 'rgba(7,11,20,0.85)', border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-full)', padding: '0.4rem 1.2rem',
                    fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.1rem',
                    color: 'var(--color-primary)', backdropFilter: 'blur(10px)',
                  }}>
                    ⏱ {formatTime(sessionDuration)}
                  </div>
                </div>
              )}
            </div>

            {/* Controls */}
            <div className="card p-4 mt-4">
              <div className="flex items-center gap-3 flex-wrap">
                <select
                  id="pose-select"
                  className="form-input flex-1"
                  value={selectedPose}
                  onChange={(e) => setSelectedPose(e.target.value)}
                  disabled={isActive}
                  style={{ maxWidth: '200px' }}
                >
                  <option value="">Auto-detect Pose</option>
                  {POSE_LABELS.map((p) => (
                    <option key={p} value={p}>{p.replace(/_/g, ' ')}</option>
                  ))}
                </select>

                <button
                  id={isActive ? 'stop-session-btn' : 'start-session-btn'}
                  className={`btn ${isActive ? 'btn-danger' : 'btn-primary'} btn-lg flex-1`}
                  onClick={isActive ? handleStop : handleStart}
                >
                  {isActive ? '⏹ Stop Session' : '▶ Start Session'}
                </button>

                <button
                  id="toggle-audio-btn"
                  className="btn btn-secondary"
                  onClick={() => { setAudioEnabled(!audioEnabled); if (audioEnabled) cancel() }}
                  title={audioEnabled ? 'Mute coach' : 'Unmute coach'}
                >
                  {audioEnabled ? '🔊' : '🔇'}
                </button>
              </div>

              <div className="flex items-center gap-2 mt-3">
                <div style={{
                  width: 8, height: 8, borderRadius: '50%',
                  background: isConnected ? 'var(--color-success)' : 'var(--color-danger)',
                  boxShadow: isConnected ? '0 0 6px var(--color-success)' : 'none',
                }} />
                <span className="text-xs color-muted">
                  {isConnected ? 'WebSocket connected' : 'Not connected'}
                </span>
              </div>
            </div>
          </div>

          {/* Right — Scores & Feedback */}
          <div className="flex flex-col gap-4">
            {/* Score Rings */}
            <div className="card p-6">
              <h2 className="font-semibold text-lg mb-6">Live Scores</h2>
              <div className="flex justify-around flex-wrap gap-4">
                <ScoreRing value={score} label="Overall" size={110} color="#38bdf8" />
                <ScoreRing value={Math.round(accuracy * 100)} label="Accuracy" size={110} color="#a78bfa" />
                <ScoreRing value={Math.round(balance * 100)} label="Balance" size={110} color="#34d399" />
                <ScoreRing value={Math.round(stability * 100)} label="Stability" size={110} color="#fbbf24" />
              </div>
            </div>

            {/* Hold Timer + angle readout */}
            <div className="card p-5 flex items-center gap-6">
              <div>
                <div className="font-semibold text-sm mb-2 color-muted">POSE HOLD</div>
                <HoldTimer
                  isActive={holdActive}
                  targetSeconds={20}
                  onComplete={() => speak('Amazing! Hold complete.')}
                />
              </div>
              <div className="flex-1">
                <div className="font-semibold text-sm mb-3 color-muted">KEY JOINT ANGLES</div>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(angles).slice(0, 6).map(([joint, angle]) => (
                    <div key={joint} className="flex flex-col" style={{ gap: 2 }}>
                      <div className="text-xs color-muted capitalize">{joint.replace(/_/g, ' ')}</div>
                      <div className="flex items-center gap-2">
                        <div className="progress-bar-wrap flex-1">
                          <div
                            className="progress-bar-fill"
                            style={{ width: `${Math.min(((angle as number) / 180) * 100, 100)}%`, background: 'var(--gradient-primary)' }}
                          />
                        </div>
                        <span className="text-xs font-semibold" style={{ color: 'var(--color-primary)', minWidth: 36 }}>
                          {Math.round(angle as number)}°
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
                {Object.keys(angles).length === 0 && (
                  <p className="text-xs color-muted">Start a session to see live angles</p>
                )}
              </div>
            </div>

            {/* Feedback Messages */}
            <div className="card p-6">
              <h2 className="font-semibold text-lg mb-4">
                🎙 AI Coach Feedback
                {audioEnabled && <span className="badge badge-success ml-2 text-xs">Audio ON</span>}
              </h2>
              <div className="flex flex-col gap-2" style={{ minHeight: '120px' }}>
                {feedback.length === 0 ? (
                  <p className="color-muted text-sm">
                    {isActive ? 'Analyzing your pose…' : 'Start a session to receive coaching.'}
                  </p>
                ) : (
                  feedback.map((msg, i) => (
                    <div
                      key={i}
                      className={`feedback-item ${msg.includes('Great') ? 'success' : 'warning'}`}
                    >
                      <span>{msg.includes('Great') ? '✅' : '⚠️'}</span>
                      <span>{msg}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Pose Guide */}
            <div className="card p-6">
              <h2 className="font-semibold text-lg mb-4">🧘 Pose Reference</h2>
              <div className="grid grid-cols-2 gap-2">
                {POSE_LABELS.map((p) => (
                  <div
                    key={p}
                    className="p-2 rounded-lg flex items-center gap-2 text-sm cursor-pointer"
                    style={{
                      background: currentPose === p ? 'rgba(56,189,248,0.1)' : 'rgba(255,255,255,0.02)',
                      border: `1px solid ${currentPose === p ? 'var(--color-primary)' : 'var(--color-border)'}`,
                      color: currentPose === p ? 'var(--color-primary)' : '#94a3b8',
                      transition: 'all 0.2s ease',
                    }}
                    onClick={() => setSelectedPose(p)}
                  >
                    <span>{POSE_EMOJIS[p]}</span>
                    <span className="capitalize">{p.replace(/_/g, ' ')}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </AppLayout>
    </>
  )
}
