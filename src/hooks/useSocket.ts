'use client'
import { useEffect, useRef } from 'react'
import { io, Socket } from 'socket.io-client'
import { useAuth } from '@/store/auth'
import { useChatStore } from '@/store/chat'
import { useNotifStore } from '@/store/notif'
import toast from 'react-hot-toast'

let socket: Socket | null = null
export const getSocket = () => socket

export function useSocket() {
  const { token, user } = useAuth()
  const chat = useChatStore()
  const notif = useNotifStore()

  useEffect(() => {
    if (!token || !user) return

    socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:4000', {
      auth: { token },
      reconnectionAttempts: 10,
    })

    socket.on('connect', () => console.log('[Socket] connected'))
    socket.on('disconnect', r => console.log('[Socket] disconnected:', r))
    socket.on('connect_error', e => console.error('[Socket] error:', e.message))

    socket.on('chat:message', msg => {
      chat.addMessage(msg)
      if (chat.activeChannel !== msg.channelId && msg.sender.id !== user.id) {
        chat.incUnread(msg.channelId)
      }
    })
    socket.on('chat:message:edited', msg => chat.updateMessage(msg))
    socket.on('chat:message:deleted', ({ messageId, channelId }) => chat.deleteMessage(messageId, channelId))
    socket.on('chat:typing', ({ userId, channelId, isTyping }) => { if (userId !== user.id) chat.setTyping(userId, channelId, isTyping) })
    socket.on('chat:reaction:added', ({ messageId, channelId, userId: uid, emoji }) => chat.addReaction(messageId, channelId, uid, emoji))
    socket.on('chat:reaction:removed', ({ messageId, channelId, userId: uid, emoji }) => chat.removeReaction(messageId, channelId, uid, emoji))

    socket.on('notification:new', n => { notif.add(n); toast(n.title, { icon: '🔔', duration: 4000 }) })

    socket.on('ticket:created', t => window.dispatchEvent(new CustomEvent('ticket:created', { detail: t })))
    socket.on('ticket:updated', t => window.dispatchEvent(new CustomEvent('ticket:updated', { detail: t })))

    return () => { socket?.disconnect(); socket = null }
  }, [token, user?.id])
}
