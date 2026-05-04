'use client'
import { useEffect, useState } from 'react'
import { CheckCircle2, ClipboardList, AlertTriangle } from 'lucide-react'
import { api } from '@/lib/api'
import toast from 'react-hot-toast'

export default function ReportsPage() {
  const [form, setForm] = useState({ doneToday: '', pendingTomorrow: '', blockers: '' })
  const [saving, setSaving] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [history, setHistory] = useState<any[]>([])

  useEffect(() => {
    api.get('/reports/my').then(r => {
      const data: any[] = r.data.data || []
      setHistory(data)
      const today = new Date(); today.setHours(0, 0, 0, 0)
      const todayReport = data.find(rep => {
        const d = new Date(rep.reportDate); d.setHours(0, 0, 0, 0)
        return d.getTime() === today.getTime()
      })
      if (todayReport) {
        setForm({ doneToday: todayReport.doneToday, pendingTomorrow: todayReport.pendingTomorrow, blockers: todayReport.blockers || '' })
        setSubmitted(true)
      }
    }).catch(() => {})
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      await api.post('/reports', form)
      setSubmitted(true)
      toast.success('Report submitted! Great work today 🎉')
      api.get('/reports/my').then(r => setHistory(r.data.data || [])).catch(() => {})
    } catch { toast.error('Failed to submit') }
    finally { setSaving(false) }
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="h-14 border-b border-white/8 px-6 flex items-center flex-shrink-0">
        <div>
          <h1 className="font-semibold">Daily Report</h1>
          <p className="text-[11px] text-slate-500">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-2xl mx-auto">
          {submitted && (
            <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-sm mb-4">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              Report submitted for today. You can update it until midnight.
            </div>
          )}

          <form onSubmit={handleSubmit} className="glass rounded-2xl p-6 space-y-5 mb-6">
            <div>
              <label className="text-sm font-semibold mb-2 flex items-center gap-2 block">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> What did you accomplish today? *
              </label>
              <textarea value={form.doneToday} onChange={e => setForm(v => ({ ...v, doneToday: e.target.value }))}
                rows={4} required placeholder={"- Completed auth module\n- Reviewed 2 PRs\n- Fixed login bug"}
                className="input resize-none leading-relaxed" />
            </div>
            <div>
              <label className="text-sm font-semibold mb-2 flex items-center gap-2 block">
                <ClipboardList className="w-4 h-4 text-brand-400" /> What are you working on tomorrow? *
              </label>
              <textarea value={form.pendingTomorrow} onChange={e => setForm(v => ({ ...v, pendingTomorrow: e.target.value }))}
                rows={4} required placeholder={"- Continue Kanban board\n- Write unit tests\n- 10am standup"}
                className="input resize-none leading-relaxed" />
            </div>
            <div>
              <label className="text-sm font-semibold mb-2 flex items-center gap-2 block">
                <AlertTriangle className="w-4 h-4 text-amber-400" /> Any blockers? <span className="text-slate-500 font-normal text-xs">(optional)</span>
              </label>
              <textarea value={form.blockers} onChange={e => setForm(v => ({ ...v, blockers: e.target.value }))}
                rows={2} placeholder="Waiting for credentials, need design review..."
                className="input resize-none" />
            </div>
            <button type="submit" disabled={saving} className="btn-primary w-full py-3">
              {saving ? 'Submitting...' : submitted ? 'Update Report' : 'Submit Report'}
            </button>
          </form>

          {history.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Past Reports</h3>
              <div className="space-y-3">
                {history.slice(0, 5).map(r => (
                  <div key={r.id} className="glass rounded-xl p-4">
                    <div className="flex items-center justify-between mb-1.5">
                      <p className="text-xs font-semibold text-brand-400">
                        {new Date(r.reportDate).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                      </p>
                      {r.productivityScore && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/20">
                          Score: {r.productivityScore}/10
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 line-clamp-2">{r.doneToday}</p>
                    {r.blockers && <p className="text-xs text-amber-400/70 mt-1">⚠ {r.blockers}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
