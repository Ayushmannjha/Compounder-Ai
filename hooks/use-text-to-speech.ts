'use client'

import { useCallback, useRef, useEffect } from 'react'

export function useTextToSpeech() {
  const synthesisRef = useRef<SpeechSynthesis | null>(null)
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null)
  const isSpeakingRef = useRef(false)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      synthesisRef.current = window.speechSynthesis
    }
  }, [])

  const speak = useCallback((text: string, onComplete?: () => void) => {
    if (!synthesisRef.current) return

    // Cancel any ongoing speech
    synthesisRef.current.cancel()

    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate = 1.0
    utterance.pitch = 1.2
    utterance.volume = 0.8

    utterance.onstart = () => {
      isSpeakingRef.current = true
    }

    utterance.onend = () => {
      isSpeakingRef.current = false
      onComplete?.()
    }

    utterance.onerror = () => {
      isSpeakingRef.current = false
    }

    utteranceRef.current = utterance
    synthesisRef.current.speak(utterance)
  }, [])

  const stop = useCallback(() => {
    if (synthesisRef.current) {
      synthesisRef.current.cancel()
      isSpeakingRef.current = false
    }
  }, [])

  const isSpeaking = () => isSpeakingRef.current

  return { speak, stop, isSpeaking }
}
