import { useEffect, useMemo, useRef, useState } from 'react'
import { useSpeech } from '../../hooks/useSpeech.js'

function cn(...parts) {
  return parts.filter(Boolean).join(' ')
}

function Bubble({ side, message }) {
  const isUser = side === 'user'

  return (
    <div className={cn('w-full flex', isUser ? 'justify-end' : 'justify-start')}>
      <div
        className={cn(
          'max-w-[85%] sm:max-w-[70%] rounded-2xl px-3 py-2 text-[15px] leading-relaxed shadow-sm',
          'whitespace-pre-wrap break-words',
          isUser
            ? 'bg-teal-600 text-white rounded-br-md'
            : 'bg-zinc-200 text-zinc-900 rounded-bl-md',
        )}
      >
        {message}
      </div>
    </div>
  )
}

export default function ChatUI({
  title = 'Chat',
  messages: messagesProp,
  initialMessages,
  onSend,
  placeholder = 'Message…',
  status = 'online',
  loading = false,
}) {
  const seed = useMemo(
    () => [
      { id: 'm1', side: 'ai', text: 'Hi! How can I help today?' },
      { id: 'm2', side: 'user', text: 'Build a WhatsApp-style chat UI.' },
      { id: 'm3', side: 'ai', text: 'Sure — user bubbles right, AI left, input at bottom.' },
    ],
    [],
  )

  const [messagesState, setMessagesState] = useState(() =>
    Array.isArray(initialMessages) && initialMessages.length ? initialMessages : seed,
  )
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)

  const speech = useSpeech({ lang: 'en-US', interimResults: true })
  const speechError = speech.error

  const isControlled = Array.isArray(messagesProp)
  const messages = isControlled ? messagesProp : messagesState

  const scrollerRef = useRef(null)
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: 'end' })
  }, [messages.length])

  async function handleSend() {
    const text = draft.trim()
    if (!text || sending) return

    setDraft('')

    try {
      setSending(true)
      if (isControlled) {
        await onSend?.(text)
        return
      }

      const userMsg = { id: `u_${Date.now()}`, side: 'user', text }
      setMessagesState((m) => [...m, userMsg])

      const result = await onSend?.(text, { messages: [...messagesState, userMsg] })
      if (typeof result === 'string' && result.trim()) {
        setMessagesState((m) => [...m, { id: `a_${Date.now()}`, side: 'ai', text: result }])
      }
    } finally {
      setSending(false)
    }
  }

  function handleMicClick() {
    if (!speech.supported) {
      return
    }

    if (speech.listening) {
      speech.stop()
      return
    }

    speech.start()
    speech.bindResultHandler((text) => {
      setDraft(text)
    })
  }

  return (
    <div className="w-full h-[100svh] bg-zinc-50 flex flex-col">
      <header className="shrink-0 px-4 py-3 border-b border-zinc-200 bg-white/80 backdrop-blur">
        <div className="mx-auto w-full max-w-md flex items-center justify-between">
          <div className="min-w-0">
            <div className="text-sm font-semibold text-zinc-900 truncate">{title}</div>
            <div className="text-xs text-zinc-500 truncate">
              AI assistant • {sending ? 'typing…' : status}
            </div>
          </div>

          <div className="shrink-0 flex items-center gap-2">
            <span
              className={cn(
                'inline-flex h-2 w-2 rounded-full',
                status.toLowerCase().includes('offline') ? 'bg-zinc-400' : 'bg-emerald-500',
              )}
            />
          </div>
        </div>
      </header>

      <main className="flex-1 min-h-0">
        <div
          ref={scrollerRef}
          className="h-full overflow-y-auto px-3 py-4"
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          <div className="mx-auto w-full max-w-md space-y-2">
            {loading ? (
              <div className="py-6 text-center text-sm text-zinc-500">Loading messages…</div>
            ) : (
              messages.map((m) => <Bubble key={m.id} side={m.side} message={m.text} />)
            )}
            <div ref={bottomRef} />
          </div>
        </div>
      </main>

      <footer className="shrink-0 border-t border-zinc-200 bg-white">
        <div className="mx-auto w-full max-w-md px-3 py-3">
          <div className="flex items-end gap-2">
            <div className="flex-1 rounded-2xl border border-zinc-200 bg-zinc-50 px-3 py-2 focus-within:ring-2 focus-within:ring-teal-500/40">
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    handleSend()
                  }
                }}
                rows={1}
                placeholder={placeholder}
                className="w-full resize-none bg-transparent text-[15px] leading-5 text-zinc-900 placeholder:text-zinc-500 outline-none"
              />
            </div>

            <button
              type="button"
              onClick={handleMicClick}
              className={cn(
                'shrink-0 rounded-2xl px-3 py-2 text-sm font-semibold',
                'border border-zinc-200 bg-white text-zinc-900 shadow-sm',
                'active:translate-y-[1px]',
                'focus:outline-none focus:ring-2 focus:ring-teal-500/40',
              )}
              aria-label={speech.listening ? 'Stop voice input' : 'Start voice input'}
              title={speech.listening ? 'Stop' : 'Voice'}
            >
              {speech.listening ? (
                <span className="inline-flex items-center gap-2">
                  <span className="inline-flex h-2 w-2 rounded-full bg-rose-500" />
                  Stop
                </span>
              ) : (
                'Mic'
              )}
            </button>

            <button
              type="button"
              onClick={handleSend}
              disabled={!draft.trim() || sending || loading}
              className={cn(
                'shrink-0 rounded-2xl px-4 py-2 text-sm font-semibold',
                'bg-teal-600 text-white shadow-sm',
                'disabled:opacity-50 disabled:cursor-not-allowed',
                'active:translate-y-[1px]',
                'focus:outline-none focus:ring-2 focus:ring-teal-500/40',
              )}
              aria-label="Send message"
            >
              {sending ? 'Sending…' : 'Send'}
            </button>
          </div>

          <div className="mt-2 text-[11px] text-zinc-500">
            Enter to send • Shift+Enter for new line
          </div>
          {speechError ? (
            <div className="mt-1 text-[11px] text-rose-600">{speechError}</div>
          ) : null}
        </div>
      </footer>
    </div>
  )
}

