import { useCallback, useRef } from 'react'

interface SpeechOptions {
  lang?: string
  rate?: number
  pitch?: number
  volume?: number
}

export function useVoiceCoach() {
  const queueRef = useRef<string[]>([])
  const speakingRef = useRef(false)

  const processQueue = useCallback(() => {
    if (speakingRef.current || queueRef.current.length === 0) return
    const msg = queueRef.current.shift()!
    speakingRef.current = true

    const utterance = new SpeechSynthesisUtterance(msg)
    utterance.lang = 'en-US'
    utterance.rate = 0.95
    utterance.pitch = 1.05
    utterance.volume = 0.9

    utterance.onend = () => {
      speakingRef.current = false
      processQueue()
    }

    window.speechSynthesis.speak(utterance)
  }, [])

  const speak = useCallback(
    (text: string, opts?: SpeechOptions) => {
      if (typeof window === 'undefined' || !window.speechSynthesis) return
      // Don't queue duplicates
      if (queueRef.current.includes(text)) return
      if (queueRef.current.length > 2) queueRef.current = queueRef.current.slice(-1)
      queueRef.current.push(text)
      processQueue()
    },
    [processQueue]
  )

  const cancel = useCallback(() => {
    queueRef.current = []
    speakingRef.current = false
    window.speechSynthesis?.cancel()
  }, [])

  return { speak, cancel }
}
