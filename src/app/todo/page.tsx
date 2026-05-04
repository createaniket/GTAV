'use client'
import { useEffect, useState } from 'react'
import { Plus, Check, Trash2, Circle, Clock } from 'lucide-react'
import { api } from '@/lib/api'
import { cn } from '@/lib/utils'
import toast from 'react-hot-toast'

const PRI_COLOR: Record<string, string> = { LOW: 'text-emerald-400', MEDIUM: 'text-amber-400', HIGH: 'text-orange-400', CRITICAL: 'text-red-400' }

export default function TodoPage() {
  const [todos, setTodos] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [addOpen, setAddOpen] = useState(false)
  const [newTodo, setNewTodo] = useState({ title: '', priority: 'MEDIUM' })

  const today = new Date(); today.setHours(0, 0, 0, 0)

  const load = () => {
    api.get(`/todo?date=${today.toISOString()}`).then(r => setTodos(r.data.data || [])).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])

  const add = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const { data } = await api.post('/todo', { ...newTodo, plannedFor: today.toISOString() })
      setTodos(v => [...v, data.data]); setAddOpen(false); setNewTodo({ title: '', priority: 'MEDIUM' })
    } catch { toast.error('Failed to add task') }
  }

  const toggle = async (todo: any) => {
    const next = todo.status === 'DONE' ? 'PENDING' : 'DONE'
    await api.patch(`/todo/${todo.id}`, { status: next })
    setTodos(v => v.map(t => t.id === todo.id ? { ...t, status: next } : t))
  }

  const del = async (id: string) => {
    await api.delete(`/todo/${id}`)
    setTodos(v => v.filter(t => t.id !== id))
  }

  const pending = todos.filter(t => t.status !== 'DONE')
  const done = todos.filter(t => t.status === 'DONE')
  const pct = todos.length ? Math.round(done.length / todos.length * 100) : 0

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="h-14 border-b border-white/8 px-6 flex items-center justify-between flex-shrink-0">
        <div>
          <h1 className="font-semibold">My Tasks</h1>
          <p className="text-[11px] text-slate-500">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
        </div>
        <button onClick={() => setAddOpen(true)} className="btn-primary text-xs py-1.5 px-3 flex items-center gap-1">
          <Plus className="w-3.5 h-3.5" /> Add Task
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-xl mx-auto">
          <div className="glass rounded-xl p-4 mb-5">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="text-slate-400">Daily Progress</span>
              <span className="font-semibold">{done.length}/{todos.length} complete</span>
            </div>
            <div className="h-2 rounded-full bg-white/5 overflow-hidden">
              <div className="h-full rounded-full bg-gradient-to-r from-brand-600 to-brand-400 transition-all duration-500" style={{ width: `${pct}%` }} />
            </div>
          </div>

          {addOpen && (
            <form onSubmit={add} className="glass rounded-xl p-4 mb-4 border border-brand-500/20">
              <div className="flex gap-2 mb-3">
                <input autoFocus value={newTodo.title} onChange={e => setNewTodo(v => ({ ...v, title: e.target.value }))} placeholder="What needs to be done?" className="flex-1 bg-transparent text-sm focus:outline-none placeholder:text-slate-500" required />
                <select value={newTodo.priority} onChange={e => setNewTodo(v => ({ ...v, priority: e.target.value }))} className="bg-white/5 border border-white/10 rounded-lg px-2 text-xs focus:outline-none">
                  {['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => setAddOpen(false)} className="btn-secondary flex-1 text-xs py-1.5">Cancel</button>
                <button type="submit" className="btn-primary flex-1 text-xs py-1.5">Add</button>
              </div>
            </form>
          )}

          {loading ? (
            <div className="space-y-2">{[...Array(4)].map((_, i) => <div key={i} className="h-12 rounded-xl bg-white/3 animate-pulse" />)}</div>
          ) : (
            <>
              <div className="space-y-2">
                {pending.map(todo => (
                  <div key={todo.id} className="flex items-center gap-3 p-3 rounded-xl glass hover:border-brand-500/20 transition-all group">
                    <button onClick={() => toggle(todo)} className="flex-shrink-0">
                      <Circle className="w-5 h-5 text-slate-500 hover:text-brand-400 transition-colors" />
                    </button>
                    <span className="flex-1 text-sm">{todo.title}</span>
                    <span className={cn('text-[10px] font-bold flex-shrink-0', PRI_COLOR[todo.priority])}>{todo.priority}</span>
                    <button onClick={() => del(todo.id)} className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-500 hover:text-red-400 flex-shrink-0">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {done.length > 0 && (
                <div className="mt-5">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Check className="w-3 h-3 text-emerald-400" /> Completed ({done.length})
                  </p>
                  <div className="space-y-1.5">
                    {done.map(todo => (
                      <div key={todo.id} className="flex items-center gap-3 p-3 rounded-xl opacity-40 group hover:opacity-60 transition-opacity">
                        <button onClick={() => toggle(todo)}>
                          <Check className="w-5 h-5 text-emerald-400" />
                        </button>
                        <span className="flex-1 text-sm line-through text-slate-400">{todo.title}</span>
                        <button onClick={() => del(todo.id)} className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400 transition-opacity">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {todos.length === 0 && !addOpen && (
                <div className="text-center py-16 text-slate-500">
                  <Clock className="w-10 h-10 mx-auto mb-3 opacity-20" />
                  <p>No tasks for today</p>
                  <button onClick={() => setAddOpen(true)} className="text-brand-400 text-sm hover:underline mt-1">Add your first task</button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
