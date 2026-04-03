/** CandidateDetail.jsx — Admin candidate detail with Tailwind CSS */
import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getCandidate } from '../utils/api'
import { ScoreRing, ProgressBar } from '../components/Common/ScoreCard'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

const TABS = ['overview','transcript','emotions','resume']

export default function CandidateDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [candidate, setCandidate] = useState(null)
  const [tab, setTab] = useState('overview')

  useEffect(() => {
    getCandidate(id).then(r => setCandidate(r.data)).catch(() => navigate('/admin'))
  }, [id])

  if (!candidate) return (
    <div className="flex items-center justify-center h-64">
      <p className="text-slate-400">Loading...</p>
    </div>
  )

  const is = candidate.interviewScore || {}
  const rs = candidate.resumeAnalysis?.score || {}
  const emotionTimeline = candidate.emotionData?.slice(0,50).map(e => ({
    t: e.timestamp,
    happy:   Math.round((e.emotion?.happy  ||0)*100),
    neutral: Math.round((e.emotion?.neutral||0)*100),
    fearful: Math.round((e.emotion?.fearful||0)*100),
    angry:   Math.round((e.emotion?.angry  ||0)*100),
    sad:     Math.round((e.emotion?.sad    ||0)*100),
  })) || []

  const TIP = { contentStyle: { background:'#1a2030', border:'1px solid #2a3448', borderRadius:8, color:'#e2e8f0' } }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <button className="btn btn-secondary" onClick={() => navigate('/admin')}>← Back</button>
        <div>
          <h1 className="text-2xl font-bold">{candidate.name}</h1>
          <p className="text-slate-400 text-sm">{candidate.email} • {candidate.jobRole}</p>
        </div>
      </div>

      {/* Score summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="card text-center py-5">
          <div className="text-4xl font-bold text-[#22c55e]">{candidate.finalScore?.overall||0}</div>
          <div className="text-xs text-slate-400 mt-1">Final Score</div>
        </div>
        <div className="card text-center py-5">
          <div className="text-4xl font-bold text-[#4f8cff]">{is.overall||0}</div>
          <div className="text-xs text-slate-400 mt-1">Interview</div>
        </div>
        <div className="card text-center py-5">
          <div className="text-4xl font-bold text-purple-400">{rs.overall||0}</div>
          <div className="text-xs text-slate-400 mt-1">Resume</div>
        </div>
        <div className="card flex items-center justify-center py-5">
          <div className="text-center">
            <span className={`badge text-sm py-1.5 px-4 ${candidate.status==='completed'?'badge-green':'badge-yellow'}`}>
              {candidate.status?.replace('_',' ')}
            </span>
            <div className="text-xs text-slate-400 mt-2">Status</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-[#111620] border border-[#2a3448] p-1 rounded-xl">
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all duration-200 capitalize cursor-pointer border-0 font-sans ${
              tab===t ? 'bg-[#1a2030] text-slate-200' : 'text-slate-500 hover:text-slate-300 bg-transparent'
            }`}>
            {t}
          </button>
        ))}
      </div>

      {/* Overview */}
      {tab==='overview' && (
        <div className="space-y-4">
          {candidate.interviewCompleted && (
            <div className="card space-y-4">
              <h3 className="font-semibold">🎤 Interview Scores</h3>
              <ProgressBar value={is.communication||0} label="Communication" />
              <ProgressBar value={is.confidence||0}    label="Confidence" />
              <ProgressBar value={is.eyeContact||0}    label="Eye Contact" />
              <ProgressBar value={is.technical||0}     label="Technical Knowledge" />
              <ProgressBar value={is.emotion||0}       label="Emotional Positivity" />
            </div>
          )}
          {candidate.resumeCompleted && (
            <div className="card space-y-4">
              <h3 className="font-semibold">📄 Resume Scores</h3>
              <ProgressBar value={rs.skillsMatch||0}     label="Skills Match" />
              <ProgressBar value={rs.educationScore||0}  label="Education" />
              <ProgressBar value={rs.experienceScore||0} label="Experience" />
              <ProgressBar value={rs.completeness||0}    label="Completeness" />
            </div>
          )}
        </div>
      )}

      {/* Transcript */}
      {tab==='transcript' && (
        <div className="space-y-4">
          {candidate.transcript?.length > 0 ? candidate.transcript.map((entry,i) => (
            <div key={i} className="card">
              <div className="flex gap-2 mb-3">
                <span className="badge badge-blue">Q{i+1}</span>
                <span className="text-xs text-slate-500">{entry.duration}s</span>
              </div>
              <p className="font-semibold text-sm mb-3">{entry.question}</p>
              <div className="bg-[#1a2030] rounded-lg p-4 text-sm text-slate-400 leading-relaxed">
                {entry.answer || <em className="text-slate-500">No answer recorded</em>}
              </div>
            </div>
          )) : <div className="card text-center py-16 text-slate-500">No transcript available</div>}
        </div>
      )}

      {/* Emotions */}
      {tab==='emotions' && (
        <div className="space-y-4">
          {emotionTimeline.length > 0 ? (
            <div className="card">
              <h3 className="font-semibold mb-5">😊 Emotion Timeline</h3>
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={emotionTimeline}>
                  <XAxis dataKey="t" tick={{ fill:'#94a3b8',fontSize:11 }} />
                  <YAxis domain={[0,100]} tick={{ fill:'#94a3b8',fontSize:11 }} />
                  <Tooltip {...TIP} />
                  <Line type="monotone" dataKey="happy"   stroke="#22c55e" dot={false} strokeWidth={2} name="Happy" />
                  <Line type="monotone" dataKey="neutral" stroke="#4f8cff" dot={false} strokeWidth={2} name="Neutral" />
                  <Line type="monotone" dataKey="fearful" stroke="#ef4444" dot={false} strokeWidth={2} name="Fearful" />
                  <Line type="monotone" dataKey="angry"   stroke="#f59e0b" dot={false} strokeWidth={2} name="Angry" />
                  <Line type="monotone" dataKey="sad"     stroke="#8b5cf6" dot={false} strokeWidth={2} name="Sad" />
                </LineChart>
              </ResponsiveContainer>
              <div className="flex gap-5 mt-4 flex-wrap">
                {[
                  ['#22c55e','Happy'],['#4f8cff','Neutral'],['#ef4444','Fearful'],
                  ['#f59e0b','Angry'],['#8b5cf6','Sad']
                ].map(([c,l]) => (
                  <span key={l} className="flex items-center gap-2 text-sm text-slate-400">
                    <span className="inline-block w-5 h-0.5 rounded" style={{ background:c }} />{l}
                  </span>
                ))}
              </div>
            </div>
          ) : <div className="card text-center py-16 text-slate-500">No emotion data available</div>}

          {emotionTimeline.length > 0 && (
            <div className="card">
              <h3 className="font-semibold mb-4">📊 Emotion Data Table</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[#2a3448]">
                      <th className="text-left py-2">Time (s)</th>
                      <th className="text-left py-2">Dominant</th>
                      <th className="text-left py-2">Eye Contact</th>
                      <th className="text-left py-2">Happy</th>
                      <th className="text-left py-2">Neutral</th>
                      <th className="text-left py-2">Fearful</th>
                      <th className="text-left py-2">Angry</th>
                      <th className="text-left py-2">Sad</th>
                    </tr>
                  </thead>
                  <tbody>
                    {candidate.emotionData?.slice(0,20).map((e, i) => (
                      <tr key={i} className="border-b border-[#1a2030]">
                        <td className="py-2">{e.timestamp}s</td>
                        <td className="py-2">
                          <span className={`badge ${
                            e.dominantEmotion === 'happy' ? 'badge-green' :
                            e.dominantEmotion === 'neutral' ? 'badge-blue' :
                            e.dominantEmotion === 'fearful' ? 'badge-red' :
                            e.dominantEmotion === 'angry' ? 'badge-yellow' :
                            e.dominantEmotion === 'sad' ? 'badge-purple' : 'badge-gray'
                          }`}>
                            {e.dominantEmotion}
                          </span>
                        </td>
                        <td className="py-2">
                          <span className={`text-sm ${e.eyeContact ? 'text-green-400' : 'text-red-400'}`}>
                            {e.eyeContact ? '✓' : '✗'}
                          </span>
                        </td>
                        <td className="py-2">{Math.round((e.emotion?.happy || 0) * 100)}%</td>
                        <td className="py-2">{Math.round((e.emotion?.neutral || 0) * 100)}%</td>
                        <td className="py-2">{Math.round((e.emotion?.fearful || 0) * 100)}%</td>
                        <td className="py-2">{Math.round((e.emotion?.angry || 0) * 100)}%</td>
                        <td className="py-2">{Math.round((e.emotion?.sad || 0) * 100)}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="card flex items-center gap-6">
            <ScoreRing score={is.eyeContact||0} size={90} />
            <p className="text-sm text-slate-400 leading-relaxed">
              {(is.eyeContact||0) >= 70 ? '✅ Good eye contact maintained throughout.'
               : (is.eyeContact||0) >= 40 ? '⚠️ Eye contact was inconsistent. Practice looking at the camera.'
               : '❌ Poor eye contact. Try to look directly at the camera lens.'}
            </p>
          </div>
        </div>
      )}

      {/* Resume */}
      {tab==='resume' && (
        <div className="space-y-4">
          {candidate.resumeCompleted ? (
            <>
              <div className="card">
                <h3 className="font-semibold mb-3">🛠️ Detected Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {candidate.resumeAnalysis?.skills?.map(s => <span key={s} className="badge badge-blue">{s}</span>)}
                </div>
              </div>
              <div className="card">
                <h3 className="font-semibold mb-3">❌ Missing Keywords</h3>
                <div className="flex flex-wrap gap-2">
                  {candidate.resumeAnalysis?.missingKeywords?.map(s => <span key={s} className="badge badge-red">{s}</span>)}
                </div>
              </div>
              <div className="card">
                <h3 className="font-semibold mb-3">💡 Suggestions</h3>
                {candidate.resumeAnalysis?.suggestions?.map((s,i) => (
                  <div key={i} className="flex gap-3 py-2.5 border-b border-[#2a3448] last:border-0">
                    <span className="text-[#f59e0b] flex-shrink-0">→</span>
                    <span className="text-sm text-slate-400">{s}</span>
                  </div>
                ))}
              </div>
            </>
          ) : <div className="card text-center py-16 text-slate-500">No resume uploaded yet</div>}
        </div>
      )}
    </div>
  )
}
