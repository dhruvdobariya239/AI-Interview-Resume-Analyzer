/** Results.jsx — Full score breakdown with Tailwind CSS */
import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getCandidate } from '../utils/api'
import { ScoreRing, ProgressBar } from '../components/Common/ScoreCard'

export default function Results() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [candidate, setCandidate] = useState(null)

  useEffect(() => {
    getCandidate(id).then(r => setCandidate(r.data)).catch(() => navigate('/'))
  }, [id])

  if (!candidate) return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-slate-400">Loading results...</p>
    </div>
  )

  const rank = candidate.finalScore?.overall >= 80 ? { label: 'Excellent',     color: '#22c55e' }
             : candidate.finalScore?.overall >= 60 ? { label: 'Good',          color: '#4f8cff' }
             : candidate.finalScore?.overall >= 40 ? { label: 'Average',       color: '#f59e0b' }
             : { label: 'Below Average', color: '#ef4444' }

  const is = candidate.interviewScore || {}
  const rs = candidate.resumeAnalysis?.score || {}

  return (
    <div className="min-h-screen px-6 py-10 max-w-3xl mx-auto">
      {/* Hero card */}
      <div className="card mb-6" style={{ background: 'linear-gradient(135deg,rgba(79,140,255,.08),rgba(124,58,237,.08))' }}>
        <div className="flex flex-wrap justify-between items-center gap-6">
          <div>
            <h1 className="text-3xl font-bold mb-1">📊 Your Results</h1>
            <p className="text-slate-400 text-sm">{candidate.name} — {candidate.jobRole}</p>
            <span className="inline-block mt-3 px-4 py-1 rounded-full text-sm font-bold"
              style={{ background: `${rank.color}22`, color: rank.color }}>{rank.label}</span>
          </div>
          <ScoreRing score={candidate.finalScore?.overall || 0} size={120} label="Final Score" />
        </div>
      </div>

      {/* Formula row */}
      <div className="card mb-4">
        <h3 className="font-semibold mb-5">🏆 Score Breakdown</h3>
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-4 bg-[#1a2030] rounded-xl">
            <div className="text-4xl font-bold text-[#4f8cff]">{candidate.finalScore?.interviewWeighted||0}</div>
            <div className="text-xs text-slate-400 mt-1">Interview × 70%</div>
          </div>
          <div className="text-center p-4 bg-[#1a2030] rounded-xl">
            <div className="text-4xl font-bold text-purple-400">{candidate.finalScore?.resumeWeighted||0}</div>
            <div className="text-xs text-slate-400 mt-1">Resume × 30%</div>
          </div>
          <div className="text-center p-4 rounded-xl" style={{ background: 'rgba(34,197,94,.08)', border: '1px solid rgba(34,197,94,.2)' }}>
            <div className="text-5xl font-bold text-[#22c55e]">{candidate.finalScore?.overall||0}</div>
            <div className="text-xs text-slate-400 mt-1">Final / 100</div>
          </div>
        </div>
      </div>

      {/* Interview scores */}
      {candidate.interviewCompleted && (
        <div className="card mb-4 space-y-4">
          <h3 className="font-semibold">🎤 Interview Analysis</h3>
          <ProgressBar value={is.communication||0} label="Communication Skills" />
          <ProgressBar value={is.confidence||0}    label="Confidence" />
          <ProgressBar value={is.eyeContact||0}    label="Eye Contact" />
          <ProgressBar value={is.technical||0}     label="Technical Knowledge" />
          <ProgressBar value={is.emotion||0}       label="Positive Emotion / Enthusiasm" />
          <div className="flex justify-between items-center pt-2 border-t border-[#2a3448]">
            <span className="text-sm text-slate-400">Interview Overall</span>
            <span className="text-xl font-bold text-[#4f8cff]">{is.overall||0} / 100</span>
          </div>
        </div>
      )}

      {/* Resume scores */}
      {candidate.resumeCompleted && (
        <div className="card mb-4 space-y-4">
          <h3 className="font-semibold">📄 Resume Analysis</h3>
          <ProgressBar value={rs.skillsMatch||0}     label="Skills Match" />
          <ProgressBar value={rs.educationScore||0}  label="Education" />
          <ProgressBar value={rs.experienceScore||0} label="Experience" />
          <ProgressBar value={rs.completeness||0}    label="Completeness" />
          {candidate.resumeAnalysis?.skills?.length > 0 && (
            <div className="pt-2 border-t border-[#2a3448]">
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-widest mb-2">Detected Skills</p>
              <div className="flex flex-wrap gap-2">
                {candidate.resumeAnalysis.skills.slice(0,20).map(s => <span key={s} className="badge badge-blue">{s}</span>)}
              </div>
            </div>
          )}
          {candidate.resumeAnalysis?.suggestions?.length > 0 && (
            <div className="pt-2 border-t border-[#2a3448]">
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-widest mb-3">💡 Suggestions</p>
              {candidate.resumeAnalysis.suggestions.map((s,i) => (
                <div key={i} className="flex gap-3 py-2 border-b border-[#2a3448] last:border-0">
                  <span className="text-[#f59e0b] flex-shrink-0">→</span>
                  <span className="text-sm text-slate-400">{s}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Transcript preview */}
      {candidate.transcript?.length > 0 && (
        <div className="card mb-8">
          <h3 className="font-semibold mb-5">📝 Interview Transcript</h3>
          {candidate.transcript.slice(0,3).map((entry, i) => (
            <div key={i} className={`mb-5 pb-5 ${i < 2 ? 'border-b border-[#2a3448]' : ''}`}>
              <p className="font-semibold text-sm mb-2">
                <span className="badge badge-blue mr-2">Q{i+1}</span>{entry.question}
              </p>
              <p className="text-slate-400 text-sm leading-relaxed pl-2">
                {entry.answer || <em className="text-slate-500">No answer provided</em>}
              </p>
            </div>
          ))}
        </div>
      )}

      <div className="flex gap-3 flex-wrap">
        <button className="btn btn-primary" onClick={() => navigate('/')}>🏠 Home</button>
        <button className="btn btn-secondary" onClick={() => navigate('/register')}>🔄 New Interview</button>
      </div>
    </div>
  )
}
