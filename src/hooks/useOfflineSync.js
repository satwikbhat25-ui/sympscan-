import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

export function useOfflineSync({ db, syncFn } = {}) {
  const canSync = Boolean(db?.outbox && typeof syncFn === 'function')
  // `navigator.onLine` is best-effort; we treat it as a signal to try syncing,
  // and keep failures in the outbox for later retries.

  const [online, setOnline] = useState(() =>
    typeof navigator === 'undefined' ? true : Boolean(navigator.onLine),
  )
  const [syncing, setSyncing] = useState(false)
  const [lastError, setLastError] = useState(null)
  const [queueCount, setQueueCount] = useState(0)

  const syncingRef = useRef(false)

  const refreshQueueCount = useCallback(async () => {
    if (!db?.outbox) return
    const count = await db.outbox.count()
    setQueueCount(count)
  }, [db])

  useEffect(() => {
    if (!db?.outbox) return
    // Initialize queue count from IndexedDB without triggering the lint rule
    // about setting state directly inside the effect body.
    const t = setTimeout(() => {
      void refreshQueueCount()
    }, 0)
    return () => clearTimeout(t)
  }, [db, refreshQueueCount])

  useEffect(() => {
    if (typeof window === 'undefined') return
    function handleOnline() {
      setOnline(true)
      void refreshQueueCount()
    }
    function handleOffline() {
      setOnline(false)
    }

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [refreshQueueCount])

  const enqueue = useCallback(
    async (payload) => {
      if (!db?.outbox) return
      const item = {
        id: payload?.id ?? `q_${Date.now()}_${Math.random().toString(16).slice(2)}`,
        createdAt: payload?.createdAt ?? Date.now(),
        status: 'queued',
        payload,
      }
      await db.outbox.put(item)
      await refreshQueueCount()
    },
    [db, refreshQueueCount],
  )

  const syncNow = useCallback(async () => {
    if (!canSync) return
    if (!online) return
    if (syncingRef.current) return

    syncingRef.current = true
    setSyncing(true)
    setLastError(null)

    try {
      const items = await db.outbox.orderBy('createdAt').toArray()
      for (const it of items) {
        try {
          await syncFn(it.payload)
          await db.outbox.delete(it.id)
          await refreshQueueCount()
        } catch {
          setLastError('Failed to sync some messages.')
          break
        }
      }
    } finally {
      syncingRef.current = false
      setSyncing(false)
    }
  }, [canSync, db, online, refreshQueueCount, syncFn])

  useEffect(() => {
    if (online) void syncNow()
  }, [online, syncNow])

  const statusLabel = useMemo(() => {
    if (!online) return 'Offline'
    if (syncing) return 'Syncing…'
    if (queueCount > 0) return `Online • ${queueCount} queued`
    return 'Online'
  }, [online, queueCount, syncing])

  return {
    online,
    syncing,
    lastError,
    queueCount,
    statusLabel,
    enqueue,
    syncNow,
    refreshQueueCount,
  }
}

