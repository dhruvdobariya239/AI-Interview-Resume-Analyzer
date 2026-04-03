/** ResumePage.jsx — Resume upload with Tailwind CSS */
import { useState, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useDropzone } from 'react-dropzone'
import toast from 'react-hot-toast'
import { uploadResume } from '../utils/api'
import { ProgressBar } from '../components/Common/ScoreCard'

export default function ResumePage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)

  const onDrop = useCallback(accepted => { if (accepted[0]) setFile(accepted[0]) }, [])
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'], 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'] },
    maxFiles: 1
  })

  const handleUpload = async () => {
    if (!file) return toast.error('Please select a file first')
    setLoading(true)
    try {
      const formData = new FormData()
      formData.append('resume', file)
      const { data } = await uploadResume(id, formData)
      setResult(data)
      toast.success('Resume analyzed! 🎉')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Upload failed')
    } finally { setLoading(false) }
  }

  if (result) {
    const { analysis, finalScore } = result
    return (
      <div className="min-h-screen px-6 py-10 max-w-3xl mx-auto">
        <div className="card mb-6 border-[#22c55e]/40">
          <h2 className="text-xl font-bold text-[#22c55e] mb-1">✅ Resume Analyzed!</h2>
          <p className="text-slate-400 text-sm">Here's what our AI found in your resume</p>
        </div>

        {/* Score cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Skills Match',  val: analysis.score.skillsMatch },
            { label: 'Education',     val: analysis.score.educationScore },
            { label: 'Experience',    val: analysis.score.experienceScore },
            { label: 'Completeness',  val: analysis.score.completeness },
          ].map(s => (
            <div key={s.label} className="card text-center py-5">
              <div className={`text-3xl font-bold ${s.val>=70?'text-[#22c55e]':s.val>=50?'text-[#4f8cff]':'text-[#f59e0b]'}`}>{s.val}</div>
              <div className="text-xs text-slate-400 mt-1">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Progress bars */}
        <div className="card mb-4 space-y-4">
          <h3 className="font-semibold">📊 Resume Score Breakdown</h3>
          <ProgressBar value={analysis.score.skillsMatch}     label="Skills Match" />
          <ProgressBar value={analysis.score.educationScore}  label="Education" />
          <ProgressBar value={analysis.score.experienceScore} label="Experience" />
          <ProgressBar value={analysis.score.completeness}    label="Completeness" />
        </div>

        {/* Final score */}
        <div className="card mb-4" style={{ background: 'linear-gradient(135deg, rgba(79,140,255,.08), rgba(124,58,237,.08))' }}>
          <h3 className="font-semibold mb-4">🏆 Overall Final Score</h3>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div><div className="text-3xl font-bold text-[#4f8cff]">{finalScore.interviewWeighted}</div><div className="text-xs text-slate-400 mt-1">Interview (70%)</div></div>
            <div><div className="text-3xl font-bold text-purple-400">{finalScore.resumeWeighted}</div><div className="text-xs text-slate-400 mt-1">Resume (30%)</div></div>
            <div><div className="text-4xl font-bold text-[#22c55e]">{finalScore.overall}</div><div className="text-xs text-slate-400 mt-1">Final / 100</div></div>
          </div>
        </div>

        {/* Skills */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div className="card">
            <h4 className="font-semibold mb-3">✅ Skills Found ({analysis.skills.length})</h4>
            <div className="flex flex-wrap gap-2">
              {analysis.skills.slice(0,20).map(s => <span key={s} className="badge badge-green">{s}</span>)}
            </div>
          </div>
          <div className="card">
            <h4 className="font-semibold mb-3">❌ Missing Keywords</h4>
            <div className="flex flex-wrap gap-2">
              {analysis.missingKeywords.map(s => <span key={s} className="badge badge-red">{s}</span>)}
            </div>
          </div>
        </div>

        {/* Suggestions */}
        <div className="card mb-8">
          <h4 className="font-semibold mb-4">💡 Improvement Suggestions</h4>
          {analysis.suggestions.map((s, i) => (
            <div key={i} className={`flex gap-3 py-2.5 ${i < analysis.suggestions.length-1 ? 'border-b border-[#2a3448]' : ''}`}>
              <span className="text-[#f59e0b] flex-shrink-0">→</span>
              <span className="text-sm text-slate-400">{s}</span>
            </div>
          ))}
        </div>

        <button className="btn btn-primary text-base px-8 py-3.5" onClick={() => navigate(`/results/${id}`)}>
          📊 View Full Report →
        </button>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="w-full max-w-lg">
        <div className="mb-7">
          <h1 className="text-3xl font-bold mb-2">📄 Upload Your Resume</h1>
          <p className="text-slate-400">Upload PDF or DOCX — our AI will extract and analyze your skills</p>
        </div>

        {/* Dropzone */}
        <div {...getRootProps()} className={`border-2 border-dashed rounded-xl p-14 text-center cursor-pointer transition-all duration-200 mb-6 ${
          isDragActive ? 'border-[#4f8cff] bg-[#4f8cff]/5' : 'border-[#2a3448] bg-[#111620] hover:border-slate-500'}`}>
          <input {...getInputProps()} />
          <div className="text-5xl mb-4">📁</div>
          {file ? (
            <>
              <p className="font-semibold text-[#22c55e]">{file.name}</p>
              <p className="text-xs text-slate-500 mt-1">{(file.size/1024).toFixed(1)} KB</p>
            </>
          ) : (
            <>
              <p className="font-semibold mb-2">{isDragActive ? 'Drop it here!' : 'Drag & drop your resume'}</p>
              <p className="text-slate-400 text-sm">or click to browse — PDF or DOCX, max 10MB</p>
            </>
          )}
        </div>

        <div className="flex gap-3">
          <button className="btn btn-primary flex-1 justify-center text-base py-3.5" onClick={handleUpload} disabled={!file || loading}>
            {loading ? '🧠 Analyzing...' : '🚀 Analyze Resume'}
          </button>
          <button className="btn btn-secondary" onClick={() => navigate(`/results/${id}`)}>Skip →</button>
        </div>

        <div className="card mt-6">
          <p className="text-sm text-slate-400 leading-relaxed">
            <span className="text-slate-200 font-semibold">What we analyze:</span> Skills & technologies • Education • Work experience • Projects • Job role keyword match
          </p>
        </div>
      </div>
    </div>
  )
}
