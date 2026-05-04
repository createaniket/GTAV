'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { DndContext, DragEndEvent, DragOverEvent, DragOverlay, DragStartEvent, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Plus, ArrowLeft, MessageSquare } from 'lucide-react'
import { api } from '@/lib/api'
import { useAuth } from '@/store/auth'
import { cn } from '@/lib/utils'
import toast from 'react-hot-toast'

const COLS = ['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'BLOCKED', 'DONE'] as const
type Col = typeof COLS[number]
const COL_LABEL: Record<Col, string> = { TODO: 'To Do', IN_PROGRESS: 'In Progress', IN_REVIEW: 'In Review', BLOCKED: 'Blocked', DONE: 'Done' }
const COL_COLOR: Record<Col, string> = { TODO: 'text-zinc-400', IN_PROGRESS: 'text-amber-400', IN_REVIEW: 'text-violet-400', BLOCKED: 'text-red-400', DONE: 'text-emerald-400' }
const PRI_COLOR: Record<string, string> = { LOW: 'text-emerald-400', MEDIUM: 'text-amber-400', HIGH: 'text-orange-400', CRITICAL: 'text-red-400' }

function TicketCard({ ticket, overlay }: { ticket: any; overlay?: boolean }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: ticket.id })
  return (
    <div ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }}
      {...attributes} {...listeners}
      className={cn('glass rounded-xl p-3 cursor-grab active:cursor-grabbing hover:border-brand-500/30 transition-all',
        isDragging && 'opacity-30', overlay && 'shadow-2xl rotate-1')}>
      <div className="flex items-start justify-between mb-1.5">
        <span className="text-[10px] text-slate-500 font-mono">#{ticket.number}</span>
        <span className={cn('text-[10px] font-bold', PRI_COLOR[ticket.priority])}>{ticket.priority}</span>
      </div>
      <p className="text-sm font-medium leading-snug line-clamp-2 mb-2">{ticket.title}</p>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
          {ticket._count?.comments > 0 && <span className="flex items-center gap-0.5"><MessageSquare className="w-3 h-3" />{ticket._count.comments}</span>}
          {ticket.storyPoints && <span className="px-1.5 py-0.5 rounded bg-white/5 text-[10px]">{ticket.storyPoints}sp</span>}
        </div>
        {ticket.assignee && (
          <div className="w-5 h-5 rounded-full bg-brand-600/30 flex items-center justify-center text-[9px] font-bold" title={ticket.assignee.fullName}>
            {ticket.assignee.fullName[0]}
          </div>
        )}
      </div>
    </div>
  )
}

export default function BoardPage({ params }: { params: { id: string } }) {
  const { user } = useAuth()
  const [project, setProject] = useState<any>(null)
  const [board, setBoard] = useState<Record<Col, any[]>>({ TODO: [], IN_PROGRESS: [], IN_REVIEW: [], BLOCKED: [], DONE: [] })
  const [active, setActive] = useState<any>(null)
  const [modal, setModal] = useState(false)
  const [newCol, setNewCol] = useState<Col>('TODO')
  const [form, setForm] = useState({ title: '', priority: 'MEDIUM', description: '' })
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }))

  const load = () => {
    api.get(`/projects/${params.id}`).then(r => setProject(r.data.data)).catch(() => {})
    api.get(`/projects/${params.id}/board`).then(r => setBoard(r.data.data || {})).catch(() => {})
  }
  useEffect(() => { load() }, [params.id])

  useEffect(() => {
    const h = (e: Event) => {
      const t = (e as CustomEvent).detail
      setBoard(prev => {
        const next: any = { ...prev }
        COLS.forEach(c => { next[c] = next[c].filter((x: any) => x.id !== t.id) })
        next[t.status as Col] = [...(next[t.status] || []), t]
        return next
      })
    }
    window.addEventListener('ticket:created', h)
    window.addEventListener('ticket:updated', h)
    return () => { window.removeEventListener('ticket:created', h); window.removeEventListener('ticket:updated', h) }
  }, [])

  const findTicket = (id: string) => {
    for (const col of COLS) { const t = board[col]?.find(t => t.id === id); if (t) return { ticket: t, col } }
    return null
  }

  const onDragStart = ({ active }: DragStartEvent) => {
    const f = findTicket(String(active.id)); if (f) setActive(f.ticket)
  }

  const onDragOver = ({ active, over }: DragOverEvent) => {
    if (!over) return
    const overId = String(over.id)
    const activeId = String(active.id)
    const found = findTicket(activeId)
    if (!found) return
    if (COLS.includes(overId as Col) && found.col !== overId) {
      setBoard(prev => {
        const next: any = { ...prev }
        next[found.col] = next[found.col].filter((t: any) => t.id !== activeId)
        next[overId as Col] = [...(next[overId as Col] || []), { ...found.ticket, status: overId }]
        return next
      })
    }
  }

  const onDragEnd = async ({ active }: DragEndEvent) => {
    setActive(null)
    const updates = COLS.flatMap(col => (board[col] || []).map((t, i) => ({ id: t.id, status: col, boardOrder: i })))
    try { await api.patch('/tickets/reorder', { updates }) } catch {}
  }

  const createTicket = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await api.post('/tickets', { ...form, projectId: params.id, status: newCol })
      setModal(false); setForm({ title: '', priority: 'MEDIUM', description: '' })
      load()
      toast.success('Ticket created!')
    } catch (err: any) { toast.error(err?.response?.data?.error || 'Failed') }
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="h-14 border-b border-white/8 px-4 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-3">
          <Link href="/projects" className="text-slate-400 hover:text-white transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <h1 className="font-semibold text-sm">{project?.name || 'Loading...'}</h1>
          <span className="text-[10px] font-mono bg-brand-600/20 text-brand-400 px-2 py-0.5 rounded">{project?.key}</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex -space-x-1.5">
            {project?.members?.slice(0, 4).map((m: any) => (
              <div key={m.userId} className="w-6 h-6 rounded-full bg-brand-600/30 border border-[#0a0a0f] flex items-center justify-center text-[9px] font-bold" title={m.user?.fullName}>{m.user?.fullName?.[0]}</div>
            ))}
          </div>
          <button onClick={() => setModal(true)} className="btn-primary text-xs py-1.5 px-3 flex items-center gap-1">
            <Plus className="w-3.5 h-3.5" /> Add Ticket
          </button>
        </div>
      </div>

      <DndContext sensors={sensors} onDragStart={onDragStart} onDragOver={onDragOver} onDragEnd={onDragEnd}>
        <div className="flex-1 overflow-x-auto overflow-y-hidden">
          <div className="flex gap-3 h-full p-4" style={{ minWidth: COLS.length * 288 }}>
            {COLS.map(col => (
              <div key={col} id={col} className="w-68 flex-shrink-0 flex flex-col rounded-xl p-3 bg-white/2 border border-white/6" style={{ width: 272 }}>
                <div className="flex items-center justify-between mb-3 flex-shrink-0">
                  <div className="flex items-center gap-2">
                    <span className={cn('text-xs font-semibold', COL_COLOR[col])}>{COL_LABEL[col]}</span>
                    <span className="text-[10px] text-slate-500 bg-white/5 px-1.5 py-0.5 rounded-full">{board[col]?.length || 0}</span>
                  </div>
                  <button onClick={() => { setNewCol(col); setModal(true) }} className="text-slate-500 hover:text-white transition-colors">
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto space-y-2 min-h-[100px]">
                  <SortableContext items={board[col]?.map(t => t.id) || []} strategy={verticalListSortingStrategy}>
                    {board[col]?.map(ticket => <TicketCard key={ticket.id} ticket={ticket} />)}
                  </SortableContext>
                </div>
              </div>
            ))}
          </div>
        </div>
        <DragOverlay>{active && <TicketCard ticket={active} overlay />}</DragOverlay>
      </DndContext>

      {modal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="glass rounded-2xl p-6 w-full max-w-lg border border-white/10">
            <h2 className="text-lg font-bold mb-5">Create Ticket</h2>
            <form onSubmit={createTicket} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-slate-300 mb-1.5 block">Title *</label>
                <input value={form.title} onChange={e => setForm(v => ({ ...v, title: e.target.value }))} className="input" placeholder="What needs to be done?" required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-slate-300 mb-1.5 block">Status</label>
                  <select value={newCol} onChange={e => setNewCol(e.target.value as Col)} className="input">
                    {COLS.map(c => <option key={c} value={c}>{COL_LABEL[c]}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-300 mb-1.5 block">Priority</label>
                  <select value={form.priority} onChange={e => setForm(v => ({ ...v, priority: e.target.value }))} className="input">
                    {['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-slate-300 mb-1.5 block">Description</label>
                <textarea value={form.description} onChange={e => setForm(v => ({ ...v, description: e.target.value }))} rows={3} className="input resize-none" placeholder="Add details..." />
              </div>
              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setModal(false)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" className="btn-primary flex-1">Create Ticket</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
