'use client'
import { useState } from 'react'
import { User, Bell, Lock } from 'lucide-react'
import { useAuth } from '@/store/auth'
import { api } from '@/lib/api'
import toast from 'react-hot-toast'

const TABS = [{ id: 'profile', label: 'Profile', icon: User }, { id: 'notifications', label: 'Notifications', icon: Bell }, { id: 'security', label: 'Security', icon: Lock }]

export default function SettingsPage() {
  const { user, setUser } = useAuth()
  const [tab, setTab] = useState('profile')
  const [form, setForm] = useState({ fullName: user?.fullName || '', bio: user?.bio || '', timezone: 'UTC' })
  const [saving, setSaving] = useState(false)

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const { data } = await api.patch(`/users/${user?.id}`, form)
      setUser(data.data)
      toast.success('Profile updated!')
    } catch { toast.error('Failed') }
    finally { setSaving(false) }
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="h-14 border-b border-white/8 px-6 flex items-center flex-shrink-0">
        <h1 className="font-semibold">Settings</h1>
      </div>
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-xl mx-auto">
          <div className="flex gap-1 mb-6 glass rounded-xl p-1">
            {TABS.map(t => (
              <button key={t.id} onClick={() => setTab(t.id)}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-colors ${tab === t.id ? 'bg-brand-600 text-white' : 'text-slate-400 hover:text-white'}`}>
                <t.icon className="w-4 h-4" />{t.label}
              </button>
            ))}
          </div>

          {tab === 'profile' && (
            <div className="glass rounded-2xl p-6">
              <div className="flex items-center gap-4 mb-6 pb-6 border-b border-white/8">
                <div className="w-14 h-14 rounded-2xl bg-brand-600/30 flex items-center justify-center text-2xl font-bold">{user?.fullName?.[0]}</div>
                <div>
                  <p className="font-semibold">{user?.fullName}</p>
                  <p className="text-sm text-slate-400">@{user?.username} · {user?.role}</p>
                </div>
              </div>
              <form onSubmit={saveProfile} className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-slate-300 mb-1.5 block">Full Name</label>
                  <input value={form.fullName} onChange={e => setForm(v => ({ ...v, fullName: e.target.value }))} className="input" />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-300 mb-1.5 block">Bio</label>
                  <input value={form.bio} onChange={e => setForm(v => ({ ...v, bio: e.target.value }))} className="input" placeholder="Tell the team about yourself" />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-300 mb-1.5 block">Email</label>
                  <input value={user?.email} disabled className="input opacity-50 cursor-not-allowed" />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-300 mb-1.5 block">Timezone</label>
                  <select value={form.timezone} onChange={e => setForm(v => ({ ...v, timezone: e.target.value }))} className="input">
                    {['UTC', 'America/New_York', 'America/Los_Angeles', 'Europe/London', 'Asia/Kolkata', 'Asia/Tokyo', 'Australia/Sydney'].map(tz => (
                      <option key={tz} value={tz}>{tz}</option>
                    ))}
                  </select>
                </div>
                <button type="submit" disabled={saving} className="btn-primary w-full py-2.5">{saving ? 'Saving...' : 'Save Changes'}</button>
              </form>
            </div>
          )}

          {tab === 'notifications' && (
            <div className="glass rounded-2xl p-6 space-y-4">
              {[
                { label: 'Mentions', desc: 'When someone @mentions you in chat' },
                { label: 'Ticket Assignments', desc: 'When a ticket is assigned to you' },
                { label: 'Ticket Updates', desc: 'Status changes on your tickets' },
                { label: 'Daily Reminder', desc: 'Reminder to submit your report at 5pm' },
                { label: 'Email Notifications', desc: 'Receive email for important events' },
              ].map((item, i) => (
                <div key={i} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                  <div><p className="text-sm font-medium">{item.label}</p><p className="text-xs text-slate-500">{item.desc}</p></div>
                  <div className="w-9 h-5 rounded-full bg-brand-600 relative cursor-pointer">
                    <span className="absolute right-0.5 top-0.5 w-4 h-4 rounded-full bg-white shadow" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'security' && (
            <div className="glass rounded-2xl p-6">
              <h3 className="font-semibold mb-4">Change Password</h3>
              <div className="space-y-4">
                {['Current Password', 'New Password', 'Confirm New Password'].map(label => (
                  <div key={label}>
                    <label className="text-xs font-medium text-slate-300 mb-1.5 block">{label}</label>
                    <input type="password" className="input" placeholder="••••••••" />
                  </div>
                ))}
                <button className="btn-primary w-full py-2.5">Update Password</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
