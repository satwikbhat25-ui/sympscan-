import ChatUI from '../components/chat/ChatUI.jsx'
import { useEffect, useRef, useState } from 'react'
import { db } from '../db/dexie.js'
import { useOfflineSync } from '../hooks/useOfflineSync.js'

function makeId(prefix) {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return `${prefix}_${crypto.randomUUID()}`
  return `${prefix}_${Date.now()}_${Math.random().toString(16).slice(2)}`
}

function makeMessage(side, text) {
  return { id: makeId(side), side, text, createdAt: Date.now() }
}

export default function Chat() {
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)

  const timersRef = useRef(new Set())

  const offline = useOfflineSync({
    db,
    syncFn: async () => {
      // Replace with real API call later.
      await new Promise((r) => setTimeout(r, 250))
    },
  })

  useEffect(() => {
    const timers = timersRef.current
    return () => {
      for (const t of timers) clearTimeout(t)
      timers.clear()
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const rows = await db.messages.orderBy('createdAt').toArray()
        if (cancelled) return

        if (rows.length) {
          setMessages(rows)
          return
        }

        const seed = makeMessage('ai', 'Hi! Ask me anything.')
        await db.messages.put(seed)
        if (!cancelled) setMessages([seed])
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()

    return () => {
      cancelled = true
    }
  }, [])

  async function addMessage(side, text) {
    const msg = makeMessage(side, text)
    setMessages((prev) => [...prev, msg])
    await db.messages.put(msg)
    if (!offline.online) {
      await offline.enqueue({ type: 'message', message: msg })
    }
  }

  function sendMessage(text) {
    const trimmed = text.trim()
    if (!trimmed) return Promise.resolve()

    void addMessage('user', trimmed)

    return new Promise((resolve) => {
      const t = setTimeout(() => {
        void addMessage('ai', `Mock reply: I received “${trimmed}”.`)
        timersRef.current.delete(t)
        resolve()
      }, 1000)

      timersRef.current.add(t)
    })
  }

  return (
    <div className="min-h-[100svh] w-full bg-zinc-100">
      <ChatUI
        title="Chat"
        messages={messages}
        onSend={sendMessage}
        status={offline.statusLabel}
        loading={loading}
      />
    </div>
  )
}

