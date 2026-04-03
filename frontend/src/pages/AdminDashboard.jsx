/** AdminDashboard.jsx — Admin panel with Tailwind CSS */
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  PieChart, Pie, Cell
} from 'recharts'
import { getAdminStats, getScoreDistribution, getCandidates, deleteCandidate } from '../utils/api'
import { StatCard } from '../components/Common/ScoreCard'
import toast from 'react-hot-toast'

const COLORS = ['#ef4444','#f59e0b','#4f8cff','#22c55e','#7c3aed']
const TIP = { contentStyle: { background:'#1a2030', border:'1px solid #2a3448', borderRadius:8, color:'#e2e8f0' } }

export default function AdminDashboard() {
  const navigate = useNavigate()
  const [stats, setStats] = useState(null)
  const [dist, setDist]   = useState(null)
  const [candidates, setCandidates] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)

  const fetchAll = async () => {
    setLoading(true)
    try {
      const [sR, dR, cR] = await Promise.all([
        getAdminStats(), getScoreDistribution(), getCandidates({ search, page, limit:10, sort:'-createdAt' })
      ])
      setStats(sR.data); setDist(dR.data)
      setCandidates(cR.data.candidates); setTotal(cR.data.total)
    } catch { toast.error('Failed to load dashboard') }
    finally { setLoading(false) }
  }

  useEffect(() => { fetchAll() }, [search, page])

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete ${name}?`)) return
    try { await deleteCandidate(id); toast.success('Deleted'); fetchAll() }
    catch { toast.error('Delete failed') }
  }

  if (loading && !stats) return (
    <div className="flex items-center justify-center h-64">
      <p className="text-slate-400">⏳ Loading dashboard...</p>
    </div>
  )

  const radarData = stats ? [
    { subject:'Communication', A: stats.averages.communication },
    { subject:'Confidence',    A: stats.averages.confidence },
    { subject:'Eye Contact',   A: stats.averages.eyeContact },
    { subject:'Technical',     A: stats.averages.technical },
    { subject:'Final',         A: stats.averages.final },
  ] : []

  const distData = dist ? Object.entries(dist.distribution).map(([range,count])=>({range,count})) : []

  const statusMap = {}
  stats?.statusBreakdown?.forEach(s => { statusMap[s._id] = s.count })
  const pieData = [
    { name:'Pending',     value: statusMap['pending']||0 },
    { name:'Interview ✓', value: statusMap['interview_done']||0 },
    { name:'Resume ✓',    value: statusMap['resume_done']||0 },
    { name:'Completed',   value: statusMap['completed']||0 },
  ].filter(d => d.value > 0)

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold">📊 Admin Dashboard</h1>
        <p className="text-slate-400 mt-1 text-sm">AI Interview & Resume Analysis System</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4 mb-6">
        <StatCard label="Total Candidates"  value={stats?.totalCandidates||0}    icon="👥" color="#4f8cff" />
        <StatCard label="Completed"          value={stats?.completedCandidates||0} icon="✅" color="#22c55e" />
        <StatCard label="Avg Interview"      value={`${stats?.averages.interview||0}%`}  icon="🎤" color="#7c3aed" />
        <StatCard label="Avg Resume"         value={`${stats?.averages.resume||0}%`}   icon="📄" color="#f59e0b" />
        <StatCard label="Avg Final Score"    value={`${stats?.averages.final||0}%`}      icon="🏆" color="#ef4444" />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div className="card">
          <h3 className="font-semibold mb-4">📡 Average Skill Scores</h3>
          <ResponsiveContainer width="100%" height={240}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#2a3448" />
              <PolarAngleAxis dataKey="subject" tick={{ fill:'#94a3b8', fontSize:11 }} />
              <PolarRadiusAxis angle={90} domain={[0,100]} tick={{ fill:'#64748b', fontSize:10 }} />
              <Radar dataKey="A" stroke="#4f8cff" fill="#4f8cff" fillOpacity={0.3} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <h3 className="font-semibold mb-4">📊 Score Distribution</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={distData}>
              <XAxis dataKey="range" tick={{ fill:'#94a3b8', fontSize:12 }} />
              <YAxis tick={{ fill:'#94a3b8', fontSize:12 }} />
              <Tooltip {...TIP} />
              <Bar dataKey="count" fill="#4f8cff" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="card">
          <h3 className="font-semibold mb-4">🗂️ Status Breakdown</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80}
                  label={({ name, value }) => `${name}: ${value}`}>
                  {pieData.map((_,i) => <Cell key={i} fill={COLORS[i%COLORS.length]} />)}
                </Pie>
                <Tooltip {...TIP} />
              </PieChart>
            </ResponsiveContainer>
          ) : <p className="text-slate-500 text-center py-12">No data yet</p>}
        </div>
        <div className="card">
          <h3 className="font-semibold mb-4">🥇 Top Candidates</h3>
          {stats?.topCandidates?.length > 0 ? stats.topCandidates.map((c,i) => (
            <div key={c._id} className="flex items-center gap-3 py-2.5 border-b border-[#2a3448] last:border-0 cursor-pointer hover:bg-white/5 -mx-2 px-2 rounded"
              onClick={() => navigate(`/admin/candidate/${c._id}`)}>
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0`}
                style={{ background: i===0?'#f59e0b':i===1?'#94a3b8':'#b45309' }}>
                {i+1}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm truncate">{c.name}</p>
                <p className="text-xs text-slate-500">{c.jobRole}</p>
              </div>
              <div className={`font-bold ${(c.finalScore?.overall||0)>=70?'text-[#22c55e]':'text-[#4f8cff]'}`}>
                {c.finalScore?.overall||0}
              </div>
            </div>
          )) : <p className="text-slate-500 text-center py-12">No completed candidates yet</p>}
        </div>
      </div>

      {/* Candidates table */}
      <div className="card">
        <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
          <h3 className="font-semibold">👥 All Candidates ({total})</h3>
          <input placeholder="🔍 Search by name or email..."
            value={search} onChange={e => { setSearch(e.target.value); setPage(1) }}
            style={{ width: 260 }} />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                {['Name','Email','Role','Interview','Resume','Final','Status','Actions'].map(h=>(
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {candidates.length === 0
                ? <tr><td colSpan={8} className="text-center text-slate-500 py-10">No candidates found</td></tr>
                : candidates.map(c => (
                <tr key={c._id}>
                  <td className="font-semibold">{c.name}</td>
                  <td className="text-slate-400 text-xs">{c.email}</td>
                  <td><span className="badge badge-purple">{c.jobRole}</span></td>
                  <td className="font-semibold text-[#4f8cff]">{c.interviewScore?.overall ?? '—'}</td>
                  <td className="font-semibold text-purple-400">{c.resumeAnalysis?.score?.overall ?? '—'}</td>
                  <td className={`text-lg font-bold ${(c.finalScore?.overall||0)>=60?'text-[#22c55e]':'text-[#f59e0b]'}`}>
                    {c.finalScore?.overall ?? '—'}
                  </td>
                  <td>
                    <span className={`badge ${c.status==='completed'?'badge-green':c.status==='pending'?'badge-yellow':'badge-blue'}`}>
                      {c.status?.replace('_',' ')}
                    </span>
                  </td>
                  <td>
                    <div className="flex gap-2">
                      <button className="btn btn-secondary py-1 px-3 text-xs" onClick={() => navigate(`/admin/candidate/${c._id}`)}>View</button>
                      <button className="btn btn-danger py-1 px-3 text-xs" onClick={() => handleDelete(c._id, c.name)}>Del</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {total > 10 && (
          <div className="flex gap-2 justify-center mt-5">
            <button className="btn btn-secondary" disabled={page===1} onClick={() => setPage(p=>p-1)}>← Prev</button>
            <span className="px-4 py-2.5 text-slate-400 text-sm">Page {page} of {Math.ceil(total/10)}</span>
            <button className="btn btn-secondary" disabled={page>=Math.ceil(total/10)} onClick={() => setPage(p=>p+1)}>Next →</button>
          </div>
        )}
      </div>
    </div>
  )
}
