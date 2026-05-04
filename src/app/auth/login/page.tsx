'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/store/auth'
import { Zap } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()
  const { login, loading } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try { await login(email, password); router.push('/dashboard') } catch {}
  }

  const fillDemo = (e: string) => { setEmail(e); setPassword('Password123!') }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="flex items-center justify-center gap-2.5 mb-8">
          <div className="w-10 h-10 rounded-xl bg-brand-600 flex items-center justify-center"><Zap className="w-5 h-5 text-white" /></div>
          <span className="text-2xl font-bold">FlowWork</span>
        </div>

        <div className="glass rounded-2xl p-7">
          <h1 className="text-xl font-bold mb-1">Welcome back</h1>
          <p className="text-slate-400 text-sm mb-6">Sign in to your workspace</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-slate-300 mb-1.5 block">Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@company.com" className="input" required />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-300 mb-1.5 block">Password</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" className="input" required />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <div className="mt-5 pt-5 border-t border-white/8">
            <p className="text-[11px] text-slate-500 text-center mb-2">Demo accounts — click to fill</p>
            <div className="grid grid-cols-2 gap-1.5">
              {[['admin@acme.com', 'Admin'], ['sarah@acme.com', 'Manager'], ['alice@acme.com', 'Dev'], ['bob@acme.com', 'Dev']].map(([e, l]) => (
                <button key={e} type="button" onClick={() => fillDemo(e)} className="text-left text-[11px] px-2.5 py-2 rounded-lg bg-white/5 hover:bg-white/8 border border-white/8 transition-colors">
                  <span className="font-medium text-slate-300">{l}</span><br />
                  <span className="text-slate-500 truncate">{e}</span>
                </button>
              ))}
            </div>
          </div>

          <p className="text-center text-xs text-slate-500 mt-5">
            No account? <Link href="/auth/register" className="text-brand-400 hover:text-brand-300">Sign up</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
