'use client'
import { useEffect, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { TrendingUp, CheckCircle2, AlertTriangle, Star } from 'lucide-react'
import { api } from '@/lib/api'

export default function AnalyticsPage() {
  const [data, setData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => { api.get('/reports/analytics').then(r => setData(r.data.data || [])).finally(() => setLoading(false)) }, [])

  const totalReports = data.reduce((a, u) => a + u.reportCount, 0)
  const avgScore = data.length ? (data.reduce((a, u) => a + u.avgScore, 0) / data.length).toFixed(1) : 0
  const totalTickets = data.reduce((a, u) => a + u.ticketsCompleted, 0)
  const blocked = data.filter(u => u.hasBlockers).length

  const chartData = data.map(u => ({ name: u.user.fullName.split(' ')[0], reports: u.reportCount, score: u.avgScore, tickets: u.ticketsCompleted }))

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="h-14 border-b border-white/8 px-6 flex items-center flex-shrink-0">
        <div><h1 className="font-semibold">Team Analytics</h1><p className="text-[11px] text-slate-500">Last 30 days</p></div>
      </div>
      <div className="flex-1 overflow-y-auto p-6">
        {loading ? <div className="flex items-center justify-center h-32"><div className="spinner" /></div> : (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
              {[
                { label: 'Total Reports', value: totalReports, icon: CheckCircle2, c: 'text-emerald-400', bg: 'bg-emerald-500/10' },
                { label: 'Avg Score', value: `${avgScore}/10`, icon: Star, c: 'text-amber-400', bg: 'bg-amber-500/10' },
                { label: 'Tickets Done', value: totalTickets, icon: TrendingUp, c: 'text-brand-400', bg: 'bg-brand-500/10' },
                { label: 'Have Blockers', value: blocked, icon: AlertTriangle, c: 'text-red-400', bg: 'bg-red-500/10' },
              ].map(s => (
                <div key={s.label} className="glass rounded-xl p-4">
                  <div className="flex items-start justify-between">
                    <div><p className="text-2xl font-bold">{s.value}</p><p className="text-xs text-slate-400 mt-0.5">{s.label}</p></div>
                    <div className={`p-2 rounded-lg ${s.bg}`}><s.icon className={`w-4 h-4 ${s.c}`} /></div>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
              <div className="glass rounded-xl p-5">
                <h3 className="text-sm font-semibold mb-4">Reports Submitted</h3>
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                    <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }} />
                    <Bar dataKey="reports" fill="#6366f1" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="glass rounded-xl p-5">
                <h3 className="text-sm font-semibold mb-4">Avg Productivity Score</h3>
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
                    <YAxis domain={[0, 10]} tick={{ fontSize: 11, fill: '#64748b' }} />
                    <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }} />
                    <Bar dataKey="score" fill="#10b981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass rounded-xl overflow-hidden">
              <div className="px-5 py-3 border-b border-white/8"><h3 className="text-sm font-semibold">Member Breakdown</h3></div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="border-b border-white/8 text-[10px] text-slate-500 uppercase tracking-wider">
                    <th className="text-left px-5 py-3">Member</th>
                    <th className="text-right px-5 py-3">Reports</th>
                    <th className="text-right px-5 py-3">Avg Score</th>
                    <th className="text-right px-5 py-3">Tickets</th>
                    <th className="text-right px-5 py-3">Rate</th>
                    <th className="text-right px-5 py-3">Blockers</th>
                  </tr></thead>
                  <tbody>
                    {data.map(u => (
                      <tr key={u.user.id} className="border-b border-white/5 hover:bg-white/3 transition-colors">
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-full bg-brand-600/30 flex items-center justify-center text-xs font-semibold">{u.user.fullName[0]}</div>
                            <div><p className="font-medium text-sm">{u.user.fullName}</p><p className="text-[10px] text-slate-500">@{u.user.username}</p></div>
                          </div>
                        </td>
                        <td className="text-right px-5 py-3 font-mono text-sm">{u.reportCount}</td>
                        <td className="text-right px-5 py-3">
                          <span className={u.avgScore >= 8 ? 'text-emerald-400' : u.avgScore >= 6 ? 'text-amber-400' : 'text-red-400'}>{u.avgScore}</span>
                        </td>
                        <td className="text-right px-5 py-3 text-brand-400 font-mono">{u.ticketsCompleted}</td>
                        <td className="text-right px-5 py-3">
                          <div className="flex items-center justify-end gap-2">
                            <div className="w-14 h-1.5 rounded-full bg-white/5 overflow-hidden"><div className="h-full rounded-full bg-brand-500" style={{ width: `${u.reportingRate}%` }} /></div>
                            <span className="text-[11px] text-slate-400 w-8">{u.reportingRate}%</span>
                          </div>
                        </td>
                        <td className="text-right px-5 py-3">
                          {u.hasBlockers ? <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300">⚠ Yes</span> : <span className="text-[11px] text-slate-600">—</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
