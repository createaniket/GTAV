'use client'
import { useEffect, useRef, useState } from 'react'
import { Send, Hash, Phone, Video, Paperclip } from 'lucide-react'
import { useChatStore } from '@/store/chat'
import { useAuth } from '@/store/auth'
import { api } from '@/lib/api'
import { getSocket } from '@/hooks/useSocket'
import { cn } from '@/lib/utils'
import { v4 as uuid } from 'uuid'

function formatTime(d: string) {
  const date = new Date(d)
  const now = new Date()
  const today = now.toDateString() === date.toDateString()
  if (today) return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export default function ChatPage({ params }: { params: { channelId: string } }) {
  const { user } = useAuth()
  const { channels, messages: allMsgs, addMessage, setMessages, setTyping, typing, markRead, activeChannel, setActive } = useChatStore()
  const channel = channels.find(c => c.id === params.channelId)
  const msgs = allMsgs[params.channelId] || []

  const [body, setBody] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const typingTimer = useRef<any>()

  useEffect(() => {
    setActive(params.channelId)
    setLoading(true)
    api.get(`/chat/channels/${params.channelId}/messages`)
      .then(r => { setMessages(params.channelId, r.data.data || []); markRead(params.channelId) })
      .finally(() => setLoading(false))
    return () => setActive(null)
  }, [params.channelId])

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [msgs.length])

  const chanTypers = typing.filter(t => t.channelId === params.channelId && t.userId !== user?.id)

  const send = () => {
    if (!body.trim()) return
    const tempId = uuid()
    addMessage({ id: tempId, tempId, body: body.trim(), channelId: params.channelId, sender: { id: user!.id, fullName: user!.fullName, username: user!.username, avatarUrl: user?.avatarUrl }, reactions: [], attachments: [], isEdited: false, createdAt: new Date().toISOString() })
    getSocket()?.emit('chat:send', { channelId: params.channelId, body: body.trim(), tempId })
    setBody('')
    getSocket()?.emit('chat:typing:stop', { channelId: params.channelId })
  }

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() }
  }

  const handleTyping = () => {
    getSocket()?.emit('chat:typing:start', { channelId: params.channelId })
    clearTimeout(typingTimer.current)
    typingTimer.current = setTimeout(() => getSocket()?.emit('chat:typing:stop', { channelId: params.channelId }), 2000)
  }

  const react = (msgId: string, emoji: string) => {
    getSocket()?.emit('chat:react', { messageId: msgId, emoji, channelId: params.channelId })
  }

  const otherMember = channel?.type === 'DIRECT' ? channel.members.find(m => m.userId !== user?.id)?.user : null
  const title = channel?.type === 'DIRECT' ? otherMember?.fullName : (channel?.name ? `#${channel.name}` : 'Channel')

  // Group consecutive messages from same sender
  const groups: { sender: any; msgs: any[] }[] = []
  msgs.forEach(msg => {
    const last = groups[groups.length - 1]
    if (last && last.sender.id === msg.sender.id) last.msgs.push(msg)
    else groups.push({ sender: msg.sender, msgs: [msg] })
  })

  const QUICK_EMOJI = ['👍', '❤️', '😂', '🔥', '✅', '👀']

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="h-14 border-b border-white/8 px-4 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-2.5">
          {channel?.type === 'DIRECT' ? (
            <div className="relative">
              <div className="w-7 h-7 rounded-full bg-brand-600/30 flex items-center justify-center text-xs font-bold">{otherMember?.fullName?.[0]}</div>
              {otherMember?.isOnline && <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500 border border-[#0a0a0f]" />}
            </div>
          ) : (
            <div className="w-7 h-7 rounded-lg bg-white/5 flex items-center justify-center"><Hash className="w-3.5 h-3.5 text-slate-400" /></div>
          )}
          <div>
            <p className="text-sm font-semibold">{title}</p>
            {channel?.description && <p className="text-[10px] text-slate-500">{channel.description}</p>}
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button className="p-2 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-colors"><Phone className="w-4 h-4" /></button>
          <button className="p-2 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-colors"><Video className="w-4 h-4" /></button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {loading ? (
          <div className="flex items-center justify-center h-full"><div className="spinner" /></div>
        ) : msgs.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center text-slate-500">
            <Hash className="w-10 h-10 mb-3 opacity-20" />
            <p className="font-medium text-slate-300">Start the conversation</p>
            <p className="text-sm mt-1">Send a message to {title}</p>
          </div>
        ) : (
          groups.map((g, gi) => (
            <div key={gi} className="flex gap-3 group">
              <div className="w-8 h-8 rounded-full bg-brand-600/30 flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0.5">{g.sender.fullName?.[0]}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-2 mb-0.5">
                  <span className="text-sm font-semibold">{g.sender.fullName}</span>
                  <span className="text-[10px] text-slate-500">{formatTime(g.msgs[0].createdAt)}</span>
                </div>
                {g.msgs.map(msg => (
                  <div key={msg.id} className="relative group/msg">
                    <div className={cn('py-0.5 px-1 -mx-1 rounded-lg text-sm leading-relaxed hover:bg-white/3 transition-colors', msg.deletedAt && 'text-slate-500 italic')}>
                      {msg.body}
                      {msg.isEdited && <span className="text-[10px] text-slate-600 ml-1">(edited)</span>}
                    </div>
                    {msg.reactions?.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {Object.entries(msg.reactions.reduce((a: any, r: any) => { a[r.emoji] = a[r.emoji] || []; a[r.emoji].push(r.userId); return a }, {})).map(([emoji, users]: [string, any]) => (
                          <button key={emoji} onClick={() => react(msg.id, emoji)}
                            className={cn('flex items-center gap-0.5 text-xs px-1.5 py-0.5 rounded-full border transition-colors',
                              users.includes(user?.id) ? 'bg-brand-600/20 border-brand-500/30 text-brand-400' : 'bg-white/5 border-white/10 hover:border-brand-500/30')}>
                            {emoji} {users.length}
                          </button>
                        ))}
                      </div>
                    )}
                    <div className="absolute right-0 top-0 -mt-3 hidden group-hover/msg:flex items-center gap-0.5 bg-[#1a1a2e] border border-white/10 rounded-lg px-1 py-0.5 shadow-lg z-10">
                      {QUICK_EMOJI.map(e => <button key={e} onClick={() => react(msg.id, e)} className="text-sm hover:scale-125 transition-transform p-0.5">{e}</button>)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}

        {chanTypers.length > 0 && (
          <div className="flex items-center gap-2 text-xs text-slate-500 pl-11">
            <div className="flex gap-0.5">{[0,1,2].map(i => <span key={i} className="w-1.5 h-1.5 rounded-full bg-slate-500 animate-bounce" style={{ animationDelay: `${i*0.15}s` }} />)}</div>
            Someone is typing...
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="p-3 border-t border-white/8 flex-shrink-0">
        <div className="flex items-end gap-2 glass rounded-xl px-3 py-2 border-white/10">
          <button className="text-slate-500 hover:text-white transition-colors p-1"><Paperclip className="w-4 h-4" /></button>
          <textarea
            value={body} onChange={e => { setBody(e.target.value); handleTyping() }} onKeyDown={handleKey}
            placeholder={`Message ${title}...`} rows={1}
            className="flex-1 bg-transparent text-sm resize-none focus:outline-none placeholder:text-slate-600 max-h-32 py-0.5"
          />
          <button onClick={send} disabled={!body.trim()} className="p-1.5 rounded-lg bg-brand-600 hover:bg-brand-500 text-white disabled:opacity-40 transition-colors flex-shrink-0">
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
        <p className="text-[10px] text-slate-600 mt-1 ml-1">Enter to send · Shift+Enter for new line</p>
      </div>
    </div>
  )
}
