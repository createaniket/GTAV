'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useAuth } from '@/store/auth'
import { api } from '@/lib/api'
import { Plus, FolderKanban, Users } from 'lucide-react'
import toast from 'react-hot-toast'

export default function ProjectsPage() {
  const { user } = useAuth()
  const [projects, setProjects] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState({ name: '', key: '', description: '', orgId: 'acme' })

  useEffect(() => {
    api.get('/projects').then(r => setProjects(r.data.data || [])).finally(() => setLoading(false))
  }, [])

  const create = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const { data } = await api.post('/projects', form)
      setProjects(v => [data.data, ...v])
      setModal(false)
      setForm({ name: '', key: '', description: '', orgId: 'acme' })
      toast.success('Project created!')
    } catch (err: any) { toast.error(err?.response?.data?.error || 'Failed') }
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="h-14 border-b border-white/8 px-6 flex items-center justify-between flex-shrink-0">
        <h1 className="font-semibold">Projects</h1>
        {(user?.role === 'ADMIN' || user?.role === 'MANAGER') && (
          <button onClick={() => setModal(true)} className="btn-primary flex items-center gap-1.5 text-xs py-1.5 px-3">
            <Plus className="w-3.5 h-3.5" /> New Project
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => <div key={i} className="h-36 rounded-xl bg-white/3 animate-pulse" />)}
          </div>
        ) : projects.length === 0 ? (
          <div className="text-center py-20 text-slate-400">
            <FolderKanban className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p>No projects yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.map(p => (
              <Link key={p.id} href={`/projects/${p.id}`} className="glass rounded-xl p-5 hover:border-brand-500/40 transition-all group block">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-brand-600/20 flex items-center justify-center text-sm font-bold text-brand-400">{p.key}</div>
                  <span className="text-[11px] text-slate-500">{new Date(p.updatedAt || p.createdAt).toLocaleDateString()}</span>
                </div>
                <h3 className="font-semibold group-hover:text-brand-400 transition-colors">{p.name}</h3>
                {p.description && <p className="text-sm text-slate-400 mt-1 line-clamp-2">{p.description}</p>}
                <div className="flex items-center gap-4 mt-4 pt-4 border-t border-white/6 text-xs text-slate-500">
                  <span className="flex items-center gap-1"><FolderKanban className="w-3 h-3" />{p._count?.tickets || 0} tickets</span>
                  <span className="flex items-center gap-1"><Users className="w-3 h-3" />{p._count?.members || 0} members</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="glass rounded-2xl p-6 w-full max-w-md border border-white/10">
            <h2 className="text-lg font-bold mb-5">New Project</h2>
            <form onSubmit={create} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-slate-300 mb-1.5 block">Project Name</label>
                <input value={form.name} onChange={e => setForm(v => ({ ...v, name: e.target.value }))} className="input" placeholder="FlowWork Platform" required />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-300 mb-1.5 block">Key (2-5 letters)</label>
                <input value={form.key} onChange={e => setForm(v => ({ ...v, key: e.target.value.toUpperCase().slice(0, 5) }))} className="input font-mono" placeholder="FW" maxLength={5} required />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-300 mb-1.5 block">Description</label>
                <textarea value={form.description} onChange={e => setForm(v => ({ ...v, description: e.target.value }))} rows={2} className="input resize-none" placeholder="What is this project about?" />
              </div>
              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setModal(false)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" className="btn-primary flex-1">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
