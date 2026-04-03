/** Register.jsx — Candidate registration with Tailwind CSS */
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { registerCandidate } from '../utils/api'

const JOB_ROLES = ['Software Engineer','Web Developer','Data Scientist','DevOps Engineer','General']

export default function Register() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', phone: '', jobRole: 'Software Engineer' })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim() || !form.email.trim()) return toast.error('Name and email are required.')
    setLoading(true)
    try {
      const { data } = await registerCandidate(form)
      toast.success(`Welcome, ${data.candidate.name}!`)
      sessionStorage.setItem('candidateId', data.candidate._id)
      navigate(`/interview/${data.candidate._id}`)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  const steps = ['Register','AI Video Interview (7 Questions)','Upload Resume','Get Full Score Report']

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md">
        <button className="btn btn-secondary mb-6" onClick={() => navigate('/')}>← Back</button>

        <div className="card mb-4">
          <h2 className="text-2xl font-bold mb-1">Get Started</h2>
          <p className="text-slate-400 text-sm mb-7">Register to begin your AI-powered interview</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label>Full Name *</label>
              <input type="text" placeholder="John Doe" required
                value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
            </div>
            <div>
              <label>Email Address *</label>
              <input type="email" placeholder="john@example.com" required
                value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
            </div>
            <div>
              <label>Phone Number</label>
              <input type="tel" placeholder="+91 99999 00000"
                value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
            </div>
            <div>
              <label>Target Job Role</label>
              <select value={form.jobRole} onChange={e => setForm({...form, jobRole: e.target.value})}>
                {JOB_ROLES.map(r => <option key={r}>{r}</option>)}
              </select>
            </div>
            <button type="submit" className="btn btn-primary w-full justify-center text-base py-3.5 mt-2" disabled={loading}>
              {loading ? '⏳ Registering...' : '🚀 Start Interview'}
            </button>
          </form>
        </div>

        {/* Journey steps */}
        <div className="card">
          <p className="text-xs text-slate-500 font-semibold uppercase tracking-widest mb-3">Your Journey</p>
          {steps.map((s, i) => (
            <div key={i} className={`flex items-center gap-3 py-2.5 ${i < steps.length-1 ? 'border-b border-[#2a3448]' : ''}`}>
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                i === 0 ? 'bg-[#4f8cff] text-white' : 'bg-[#1a2030] text-slate-500'}`}>
                {i + 1}
              </div>
              <span className={`text-sm ${i === 0 ? 'text-slate-200' : 'text-slate-400'}`}>{s}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
