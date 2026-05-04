'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/store/auth'
import { Zap } from 'lucide-react'

export default function RegisterPage() {
  const router = useRouter()
  const { register, loading } = useAuth()
  const [form, setForm] = useState({ email: '', username: '', fullName: '', password: '' })
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(v => ({ ...v, [k]: e.target.value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try { await register(form); router.push('/auth/login') } catch {}
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="flex items-center justify-center gap-2.5 mb-8">
          <div className="w-10 h-10 rounded-xl bg-brand-600 flex items-center justify-center"><Zap className="w-5 h-5 text-white" /></div>
          <span className="text-2xl font-bold">FlowWork</span>
        </div>
        <div className="glass rounded-2xl p-7">
          <h1 className="text-xl font-bold mb-1">Create account</h1>
          <p className="text-slate-400 text-sm mb-6">Start your workspace today</p>
          <form onSubmit={handleSubmit} className="space-y-4">
            {[
              { k: 'fullName', label: 'Full Name', type: 'text', ph: 'Alex Johnson' },
              { k: 'username', label: 'Username', type: 'text', ph: 'alex_j' },
              { k: 'email', label: 'Email', type: 'email', ph: 'alex@company.com' },
              { k: 'password', label: 'Password', type: 'password', ph: '8+ chars, 1 uppercase, 1 number' },
            ].map(f => (
              <div key={f.k}>
                <label className="text-xs font-medium text-slate-300 mb-1.5 block">{f.label}</label>
                <input type={f.type} value={(form as any)[f.k]} onChange={set(f.k)} placeholder={f.ph} className="input" required />
              </div>
            ))}
            <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
              {loading ? 'Creating...' : 'Create account'}
            </button>
          </form>
          <p className="text-center text-xs text-slate-500 mt-5">
            Have an account? <Link href="/auth/login" className="text-brand-400 hover:text-brand-300">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
