'use client'
import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/store/auth'
import { useChatStore } from '@/store/chat'
import { useNotifStore } from '@/store/notif'
import { useSocket } from '@/hooks/useSocket'
import { api } from '@/lib/api'
import { cn } from '@/lib/utils'
import { LayoutDashboard, FolderKanban, MessageSquare, CheckSquare, FileText, BarChart2, Users, Settings, Zap, Hash, LogOut, Bell, Search } from 'lucide-react'
import toast from 'react-hot-toast'

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { user, token, loadUser, logout } = useAuth()
  const { channels, setChannels } = useChatStore()
  const { setAll, unread } = useNotifStore()
  const router = useRouter()
  const pathname = usePathname()
  const [ready, setReady] = useState(false)
  const [searchQ, setSearchQ] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchResults, setSearchResults] = useState<any>(null)

  useSocket()

  useEffect(() => {
    const init = async () => {
      if (!localStorage.getItem('token')) { router.push('/auth/login'); return }
      await loadUser()
      setReady(true)
    }
    init()
  }, [])

  useEffect(() => {
    if (!user) return
    api.get('/chat/channels').then(r => setChannels(r.data.data)).catch(() => {})
    api.get('/notifications').then(r => setAll(r.data.data, r.data.unreadCount)).catch(() => {})
  }, [user?.id])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); setSearchOpen(v => !v) }
      if (e.key === 'Escape') { setSearchOpen(false) }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  useEffect(() => {
    if (!searchQ.trim() || searchQ.length < 2) { setSearchResults(null); return }
    const t = setTimeout(() => {
      api.get(`/search?q=${encodeURIComponent(searchQ)}`).then(r => setSearchResults(r.data.data)).catch(() => {})
    }, 300)
    return () => clearTimeout(t)
  }, [searchQ])

  if (!ready || !user) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#0a0a0f]">
        <div className="spinner" />
      </div>
    )
  }

  const navLinks = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/projects', label: 'Projects', icon: FolderKanban },
    { href: '/todo', label: 'My Tasks', icon: CheckSquare },
    { href: '/reports', label: 'Daily Report', icon: FileText },
  ]
  const adminLinks = [
    { href: '/reports/analytics', label: 'Analytics', icon: BarChart2 },
    { href: '/admin/users', label: 'Users', icon: Users },
  ]

  const pubChannels = channels.filter(c => c.type !== 'DIRECT')
  const dms = channels.filter(c => c.type === 'DIRECT')

  return (
    <div className="flex h-screen bg-[#0a0a0f] overflow-hidden">
      {/* Sidebar */}
      <aside className="w-60 flex-shrink-0 flex flex-col glass border-r">
        {/* Logo */}
        <div className="px-4 py-4 border-b border-white/8">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-sm">FlowWork</span>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
          {navLinks.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} className={cn('nav-item', pathname.startsWith(href) && 'active')}>
              <Icon className="w-4 h-4 flex-shrink-0" />
              {label}
            </Link>
          ))}

          {(user.role === 'ADMIN' || user.role === 'MANAGER') && (
            <>
              <div className="pt-3 pb-1 px-3 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Team</div>
              {adminLinks.map(({ href, label, icon: Icon }) => (
                <Link key={href} href={href} className={cn('nav-item', pathname.startsWith(href) && 'active')}>
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  {label}
                </Link>
              ))}
            </>
          )}

          <div className="pt-3 pb-1 px-3 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Channels</div>
          {pubChannels.map(ch => (
            <Link key={ch.id} href={`/chat/${ch.id}`} className={cn('nav-item text-xs', pathname === `/chat/${ch.id}` && 'active')}>
              <Hash className="w-3 h-3 flex-shrink-0" />
              <span className="flex-1 truncate">{ch.name}</span>
              {ch.unreadCount > 0 && <span className="text-[10px] bg-brand-600 text-white rounded-full px-1.5">{ch.unreadCount}</span>}
            </Link>
          ))}

          {dms.length > 0 && (
            <>
              <div className="pt-3 pb-1 px-3 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Messages</div>
              {dms.map(ch => {
                const other = ch.members.find(m => m.userId !== user.id)?.user
                return (
                  <Link key={ch.id} href={`/chat/${ch.id}`} className={cn('nav-item text-xs', pathname === `/chat/${ch.id}` && 'active')}>
                    <div className="relative w-4 h-4 flex-shrink-0">
                      <div className="w-4 h-4 rounded-full bg-brand-600/30 flex items-center justify-center text-[8px]">{other?.fullName?.[0]}</div>
                      {other?.isOnline && <span className="absolute -bottom-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-emerald-500 border border-[#0a0a0f]" />}
                    </div>
                    <span className="flex-1 truncate">{other?.fullName || 'User'}</span>
                    {ch.unreadCount > 0 && <span className="text-[10px] bg-brand-600 text-white rounded-full px-1.5">{ch.unreadCount}</span>}
                  </Link>
                )
              })}
            </>
          )}

          <Link href="/settings" className={cn('nav-item mt-2', pathname === '/settings' && 'active')}>
            <Settings className="w-4 h-4 flex-shrink-0" />
            Settings
          </Link>
        </nav>

        {/* User */}
        <div className="p-3 border-t border-white/8 flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-brand-600/30 flex items-center justify-center text-xs font-semibold flex-shrink-0">
            {user.fullName[0]}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium truncate">{user.fullName}</p>
            <p className="text-[10px] text-slate-500">@{user.username}</p>
          </div>
          <button onClick={logout} className="text-slate-500 hover:text-white transition-colors">
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {children}
      </div>

      {/* Search overlay */}
      {searchOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-start justify-center pt-[15vh] px-4" onClick={e => e.target === e.currentTarget && setSearchOpen(false)}>
          <div className="w-full max-w-lg glass rounded-2xl border border-white/10 shadow-2xl overflow-hidden">
            <div className="flex items-center gap-3 px-4 py-3 border-b border-white/8">
              <Search className="w-4 h-4 text-slate-400" />
              <input
                autoFocus value={searchQ} onChange={e => setSearchQ(e.target.value)}
                placeholder="Search tickets, messages, projects, people..."
                className="flex-1 bg-transparent text-sm focus:outline-none placeholder:text-slate-500"
              />
            </div>
            {searchResults ? (
              <div className="max-h-80 overflow-y-auto p-2">
                {['tickets', 'projects', 'messages', 'users'].map(key => {
                  const items = searchResults[key] || []; if (!items.length) return null
                  return (
                    <div key={key} className="mb-3">
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider px-2 mb-1">{key}</p>
                      {items.map((item: any) => (
                        <button key={item.id} onClick={() => { setSearchOpen(false); router.push(key === 'tickets' ? `/projects/${item.project?.id}` : key === 'projects' ? `/projects/${item.id}` : key === 'messages' ? `/chat/${item.channel?.id}` : '/admin/users') }}
                          className="w-full text-left px-3 py-2 rounded-lg hover:bg-white/5 text-sm transition-colors">
                          {item.title || item.body || item.name || item.fullName}
                          {item.project && <span className="text-slate-500 text-xs ml-2">{item.project.key}-{item.number}</span>}
                        </button>
                      ))}
                    </div>
                  )
                })}
              </div>
            ) : (
              <p className="text-xs text-slate-500 text-center py-6">Type to search across everything</p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
