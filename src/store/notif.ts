import { create } from 'zustand'

interface Notif { id: string; type: string; title: string; body?: string; link?: string; isRead: boolean; createdAt: string }
interface NotifStore {
  items: Notif[]; unread: number
  setAll: (items: Notif[], unread: number) => void
  add: (n: Omit<Notif, 'id' | 'createdAt' | 'isRead'>) => void
  markRead: (id: string) => void
  markAllRead: () => void
}

export const useNotifStore = create<NotifStore>(set => ({
  items: [], unread: 0,
  setAll: (items, unread) => set({ items, unread }),
  add: n => set(s => ({ items: [{ ...n, id: crypto.randomUUID(), isRead: false, createdAt: new Date().toISOString() }, ...s.items].slice(0, 50), unread: s.unread + 1 })),
  markRead: id => set(s => ({ items: s.items.map(n => n.id === id ? { ...n, isRead: true } : n), unread: Math.max(0, s.unread - 1) })),
  markAllRead: () => set(s => ({ items: s.items.map(n => ({ ...n, isRead: true })), unread: 0 })),
}))
