'use client'
import { useEffect, useState } from 'react'
import { Search } from 'lucide-react'
import { useAuth } from '@/store/auth'
import { api } from '@/lib/api'
import toast from 'react-hot-toast'

const ROLE_BADGE: Record<string, string> = {
  ADMIN: 'bg-red-500/20 text-red-300 border-red-500/20',
  MANAGER: 'bg-brand-500/20 text-brand-300 border-brand-500/20',
  EMPLOYEE: 'bg-zinc-500/20 text-zinc-300 border-zinc-500/20',
}

export default function AdminUsersPage() {
  const { user: me } = useAuth()
  const [users, setUsers] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  const load = (q = '') => {
    setLoading(true)
    api.get(`/users?search=${encodeURIComponent(q)}&limit=50`)
      .then(r => setUsers(r.data.data || []))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])
  useEffect(() => { const t = setTimeout(() => load(search), 400); return () => clearTimeout(t) }, [search])

  const changeRole = async (userId: string, role: string) => {
    try {
      await api.patch(`/users/${userId}/role`, { role })
      setUsers(v => v.map(u => u.id === userId ? { ...u, role } : u))
      toast.success('Role updated')
    } catch { toast.error('Failed') }
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="h-14 border-b border-white/8 px-6 flex items-center justify-between flex-shrink-0">
        <div><h1 className="font-semibold">Users</h1><p className="text-[11px] text-slate-500">{users.length} members</p></div>
      </div>
      <div className="flex-1 overflow-hidden flex flex-col p-6">
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, email or username..." className="input pl-9" />
        </div>

        <div className="flex-1 overflow-y-auto glass rounded-xl">
          {loading ? (
            <div className="flex items-center justify-center h-32"><div className="spinner" /></div>
          ) : (
            <table className="w-full text-sm">
              <thead><tr className="border-b border-white/8 text-[10px] text-slate-500 uppercase tracking-wider">
                <th className="text-left px-5 py-3">User</th>
                <th className="text-left px-5 py-3">Username</th>
                <th className="text-left px-5 py-3">Role</th>
                <th className="text-left px-5 py-3">Status</th>
                <th className="text-left px-5 py-3">Joined</th>
                {me?.role === 'ADMIN' && <th className="text-left px-5 py-3">Actions</th>}
              </tr></thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} className="border-b border-white/5 hover:bg-white/3 transition-colors">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="relative">
                          <div className="w-8 h-8 rounded-full bg-brand-600/30 flex items-center justify-center text-sm font-semibold">{u.fullName[0]}</div>
                          {u.isOnline && <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-[#0a0a0f]" />}
                        </div>
                        <div>
                          <p className="font-medium">{u.fullName}</p>
                          <p className="text-[11px] text-slate-500">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-slate-400">@{u.username}</td>
                    <td className="px-5 py-3">
                      <span className={`text-[11px] px-2 py-0.5 rounded-full border font-medium ${ROLE_BADGE[u.role]}`}>{u.role}</span>
                    </td>
                    <td className="px-5 py-3">
                      <span className={`flex items-center gap-1.5 text-[11px] ${u.isOnline ? 'text-emerald-400' : 'text-slate-500'}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${u.isOnline ? 'bg-emerald-400' : 'bg-slate-500'}`} />
                        {u.isOnline ? 'Online' : 'Offline'}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-slate-500 text-xs">{new Date(u.createdAt).toLocaleDateString()}</td>
                    {me?.role === 'ADMIN' && (
                      <td className="px-5 py-3">
                        {u.id !== me.id && (
                          <select value={u.role} onChange={e => changeRole(u.id, e.target.value)}
                            className="bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-brand-500/40">
                            <option value="EMPLOYEE">Employee</option>
                            <option value="MANAGER">Manager</option>
                            <option value="ADMIN">Admin</option>
                          </select>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}
