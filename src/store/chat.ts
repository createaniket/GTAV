import { create } from 'zustand'

export interface Message {
  id: string; body: string; channelId: string; tempId?: string
  sender: { id: string; fullName: string; username: string; avatarUrl?: string }
  reactions: { emoji: string; userId: string }[]
  attachments: any[]; isEdited: boolean; createdAt: string; _count?: { replies: number }
}

export interface Channel {
  id: string; name: string; type: 'PUBLIC' | 'PRIVATE' | 'DIRECT'
  description?: string; unreadCount: number
  members: { userId: string; user: { id: string; fullName: string; avatarUrl?: string; isOnline: boolean } }[]
}

interface ChatStore {
  channels: Channel[]; messages: Record<string, Message[]>
  typing: { userId: string; channelId: string }[]
  activeChannel: string | null
  setChannels: (c: Channel[]) => void
  setActive: (id: string | null) => void
  setMessages: (channelId: string, msgs: Message[]) => void
  addMessage: (msg: Message) => void
  updateMessage: (msg: Partial<Message> & { id: string; channelId: string }) => void
  deleteMessage: (id: string, channelId: string) => void
  setTyping: (userId: string, channelId: string, isTyping: boolean) => void
  addReaction: (msgId: string, channelId: string, userId: string, emoji: string) => void
  removeReaction: (msgId: string, channelId: string, userId: string, emoji: string) => void
  markRead: (channelId: string) => void
  incUnread: (channelId: string) => void
}

export const useChatStore = create<ChatStore>((set) => ({
  channels: [], messages: {}, typing: [], activeChannel: null,
  setChannels: channels => set({ channels }),
  setActive: id => set({ activeChannel: id }),
  setMessages: (channelId, msgs) => set(s => ({ messages: { ...s.messages, [channelId]: msgs } })),
  addMessage: msg => set(s => {
    const existing = s.messages[msg.channelId] || []
    const filtered = msg.tempId ? existing.filter(m => m.tempId !== msg.tempId) : existing
    return { messages: { ...s.messages, [msg.channelId]: [...filtered, msg] } }
  }),
  updateMessage: upd => set(s => ({
    messages: { ...s.messages, [upd.channelId]: (s.messages[upd.channelId] || []).map(m => m.id === upd.id ? { ...m, ...upd } : m) }
  })),
  deleteMessage: (id, channelId) => set(s => ({
    messages: { ...s.messages, [channelId]: (s.messages[channelId] || []).filter(m => m.id !== id) }
  })),
  setTyping: (userId, channelId, isTyping) => set(s => ({
    typing: isTyping
      ? [...s.typing.filter(t => !(t.userId === userId && t.channelId === channelId)), { userId, channelId }]
      : s.typing.filter(t => !(t.userId === userId && t.channelId === channelId))
  })),
  addReaction: (msgId, channelId, userId, emoji) => set(s => ({
    messages: { ...s.messages, [channelId]: (s.messages[channelId] || []).map(m => m.id === msgId ? { ...m, reactions: [...m.reactions, { emoji, userId }] } : m) }
  })),
  removeReaction: (msgId, channelId, userId, emoji) => set(s => ({
    messages: { ...s.messages, [channelId]: (s.messages[channelId] || []).map(m => m.id === msgId ? { ...m, reactions: m.reactions.filter(r => !(r.userId === userId && r.emoji === emoji)) } : m) }
  })),
  markRead: channelId => set(s => ({ channels: s.channels.map(c => c.id === channelId ? { ...c, unreadCount: 0 } : c) })),
  incUnread: channelId => set(s => ({ channels: s.channels.map(c => c.id === channelId ? { ...c, unreadCount: (c.unreadCount || 0) + 1 } : c) })),
}))
