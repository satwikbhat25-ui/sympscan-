import Dexie from 'dexie'

// Single local IndexedDB database for offline-first behavior:
// - `messages`: chat transcript
// - `outbox`: queued items to sync when back online
export const db = new Dexie('sympscan')

db.version(1).stores({
  messages: 'id, createdAt, side',
})

db.version(2).stores({
  messages: 'id, createdAt, side',
  outbox: 'id, createdAt, status',
})

