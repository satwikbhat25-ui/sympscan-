import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

function getSpeechRecognition() {
  if (typeof window === 'undefined') return null
  return window.SpeechRecognition || window.webkitSpeechRecognition || null
}

export function useSpeech({ lang = 'en-US', interimResults = true } = {}) {
  const SpeechRecognition = useMemo(() => getSpeechRecognition(), [])
  const supported = Boolean(SpeechRecognition)

  const recognitionRef = useRef(null)
  const [listening, setListening] = useState(false)
  const [error, setError] = useState(null)

  const start = useCallback(() => {
    setError(null)

    if (!SpeechRecognition) {
      setError('Speech recognition is not supported in this browser.')
      return
    }

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop()
      } catch {
        // ignore
      }
      recognitionRef.current = null
    }

    const rec = new SpeechRecognition()
    recognitionRef.current = rec

    rec.lang = lang
    rec.interimResults = interimResults
    rec.continuous = false

    rec.onstart = () => setListening(true)
    rec.onend = () => setListening(false)

    rec.onerror = (e) => {
      const code = e?.error
      if (code === 'not-allowed' || code === 'service-not-allowed') {
        setError('Microphone permission denied.')
      } else if (code === 'audio-capture') {
        setError('No microphone was found.')
      } else if (code === 'network') {
        setError('Network error while using speech recognition.')
      } else {
        setError('Speech recognition error.')
      }
    }

    rec.onresult = () => {
      // consumer reads transcript via getTranscript() for maximum compatibility
    }

    try {
      rec.start()
    } catch {
      setError('Unable to start speech recognition.')
      setListening(false)
    }
  }, [SpeechRecognition, interimResults, lang])

  const stop = useCallback(() => {
    try {
      recognitionRef.current?.stop()
    } catch {
      // ignore
    }
  }, [])

  const getTranscript = useCallback(() => {
    const rec = recognitionRef.current
    if (!rec || !rec.results) return ''

    let text = ''
    for (let i = 0; i < rec.results.length; i += 1) {
      text += rec.results[i]?.[0]?.transcript ?? ''
    }
    return text.trim()
  }, [])

  const bindResultHandler = useCallback((onText) => {
    const rec = recognitionRef.current
    if (!rec) return

    rec.onresult = (event) => {
      let text = ''
      for (let i = 0; i < event.results.length; i += 1) {
        text += event.results[i]?.[0]?.transcript ?? ''
      }
      const next = text.trim()
      if (next) onText(next, { isFinal: Boolean(event.results?.[0]?.isFinal) })
    }
  }, [])

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop()
      } catch {
        // ignore
      }
      recognitionRef.current = null
    }
  }, [])

  return { supported, listening, error, start, stop, bindResultHandler, getTranscript }
}

