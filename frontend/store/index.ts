import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface AuthState {
  token: string | null
  userId: string | null
  name: string | null
  role: string | null
  isAuthenticated: boolean
  login: (token: string, userId: string, name: string, role: string) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      userId: null,
      name: null,
      role: null,
      isAuthenticated: false,
      login: (token, userId, name, role) =>
        set({ token, userId, name, role, isAuthenticated: true }),
      logout: () =>
        set({ token: null, userId: null, name: null, role: null, isAuthenticated: false }),
    }),
    { name: 'yoga-auth' }
  )
)

interface PoseState {
  currentPose: string
  confidence: number
  accuracy: number
  balance: number
  stability: number
  score: number
  feedback: string[]
  landmarks: any[]
  angles: Record<string, number>
  isConnected: boolean
  isActive: boolean
  sessionId: string | null
  sessionDuration: number
  setResult: (result: any) => void
  setConnected: (v: boolean) => void
  setActive: (v: boolean) => void
  setSessionId: (id: string | null) => void
  incrementDuration: () => void
  reset: () => void
}

export const usePoseStore = create<PoseState>((set) => ({
  currentPose: '',
  confidence: 0,
  accuracy: 0,
  balance: 0,
  stability: 0,
  score: 0,
  feedback: [],
  landmarks: [],
  angles: {},
  isConnected: false,
  isActive: false,
  sessionId: null,
  sessionDuration: 0,
  setResult: (result) =>
    set({
      currentPose: result.pose || '',
      confidence: result.confidence || 0,
      accuracy: result.accuracy || 0,
      balance: result.balance || 0,
      stability: result.stability || 0,
      score: result.score || 0,
      feedback: result.feedback || [],
      landmarks: result.landmarks || [],
      angles: result.angles || {},
    }),
  setConnected: (isConnected) => set({ isConnected }),
  setActive: (isActive) => set({ isActive }),
  setSessionId: (sessionId) => set({ sessionId }),
  incrementDuration: () => set((s) => ({ sessionDuration: s.sessionDuration + 1 })),
  reset: () =>
    set({
      currentPose: '',
      confidence: 0,
      accuracy: 0,
      balance: 0,
      stability: 0,
      score: 0,
      feedback: [],
      landmarks: [],
      angles: {},
      sessionId: null,
      sessionDuration: 0,
    }),
}))
