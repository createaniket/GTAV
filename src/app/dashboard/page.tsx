'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useAuth } from '@/store/auth'
import { api } from '@/lib/api'
import { CheckCircle2, Clock, AlertTriangle, TrendingUp, FolderKanban, FileText } from 'lucide-react'

function TopBar({ title }: { title: string }) {
  return (
    <div className="h-14 border-b border-white/8 px-6 flex items-center flex-shrink-0">
      <h1 className="font-semibold">{title}</h1>
    </div>
  )
}

export default function DashboardPage() {
  const { user } = useAuth()
  const [projects, setProjects] = useState<any[]>([])
  const [reports, setReports] = useState<any[]>([])
  const [stats, setStats] = useState<any>({})

  useEffect(() => {
    api.get('/projects').then(r => {
      const projs = r.data.data || []
      setProjects(projs.slice(0, 4))
      if (projs[0]) api.get(`/projects/${projs[0].id}/stats`).then(s => setStats(s.data.data || {})).catch(() => {})
    }).catch(() => {})
    api.get('/reports/my').then(r => setReports(r.data.data?.slice(0, 3) || [])).catch(() => {})
  }, [])

  const statCards = [
    { label: 'Done', value: stats.DONE || 0, icon: CheckCircle2, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { label: 'In Progress', value: stats.IN_PROGRESS || 0, icon: Clock, color: 'text-amber-400', bg: 'bg-amber-500/10' },
    { label: 'Blocked', value: stats.BLOCKED || 0, icon: AlertTriangle, color: 'text-red-400', bg: 'bg-red-500/10' },
    { label: 'Total', value: Object.values(stats).reduce((a: number, b) => a + (b as number), 0), icon: TrendingUp, color: 'text-brand-400', bg: 'bg-brand-500/10' },
  ]

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <TopBar title="Dashboard" />
      <div className="flex-1 overflow-y-auto p-6">
        <div className="mb-6">
          <h2 className="text-xl font-bold">{greeting}, {user?.fullName?.split(' ')[0]} 👋</h2>
          <p className="text-slate-400 text-sm mt-1">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
          {statCards.map((s, i) => (
            <div key={i} className="glass rounded-xl p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-2xl font-bold">{s.value}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{s.label}</p>
                </div>
                <div className={`p-2 rounded-lg ${s.bg}`}><s.icon className={`w-4 h-4 ${s.color}`} /></div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="glass rounded-xl p-5">
            <h3 className="text-sm font-semibold mb-4 flex items-center gap-2"><FolderKanban className="w-4 h-4 text-brand-400" /> Projects</h3>
            {projects.length === 0 ? (
              <div className="text-center py-6">
                <p className="text-slate-400 text-sm">No projects yet</p>
                <Link href="/projects" className="text-brand-400 text-xs hover:underline mt-1 block">Create one →</Link>
              </div>
            ) : (
              <div className="space-y-2">
                {projects.map(p => (
                  <Link key={p.id} href={`/projects/${p.id}`} className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/5 transition-colors group">
                    <div className="w-8 h-8 rounded-lg bg-brand-600/20 flex items-center justify-center text-xs font-bold text-brand-400">{p.key}</div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate group-hover:text-brand-400 transition-colors">{p.name}</p>
                      <p className="text-xs text-slate-500">{p._count?.tickets || 0} tickets · {p._count?.members || 0} members</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="glass rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold flex items-center gap-2"><FileText className="w-4 h-4 text-brand-400" /> Recent Reports</h3>
              <Link href="/reports" className="text-xs text-brand-400 hover:text-brand-300">Submit today →</Link>
            </div>
            {reports.length === 0 ? (
              <div className="text-center py-6">
                <p className="text-slate-400 text-sm">No reports yet</p>
                <Link href="/reports" className="text-brand-400 text-xs hover:underline mt-1 block">Submit your first →</Link>
              </div>
            ) : (
              <div className="space-y-2">
                {reports.map(r => (
                  <div key={r.id} className="p-3 rounded-lg bg-white/3 border border-white/5">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-xs font-medium text-brand-400">{new Date(r.reportDate).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</p>
                      {r.productivityScore && <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">{r.productivityScore}/10</span>}
                    </div>
                    <p className="text-xs text-slate-400 line-clamp-2">{r.doneToday}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
