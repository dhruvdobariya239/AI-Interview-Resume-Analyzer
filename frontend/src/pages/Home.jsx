/** Home.jsx — Landing page with Tailwind CSS */
import { useNavigate } from 'react-router-dom'

const features = [
  { icon: '🎥', title: 'AI Video Interview', desc: 'Real-time emotion detection and eye contact tracking during your interview' },
  { icon: '🗣️', title: 'Speech Analysis', desc: 'Your spoken answers are transcribed and analyzed for relevance and clarity' },
  { icon: '📄', title: 'Resume Scoring', desc: 'Upload your resume for AI-powered skill matching against your target role' },
  { icon: '📊', title: 'Detailed Report', desc: 'Get a comprehensive breakdown of your interview and resume performance' }
]

export default function Home() {
  const navigate = useNavigate()
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 py-16">
      {/* Hero */}
      <div className="text-center max-w-2xl mb-16">
        <div className="text-5xl mb-5">🤖</div>
        <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-5"
          style={{ background: 'linear-gradient(135deg, #4f8cff, #7c3aed)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          AI Interview &amp; Resume Analysis
        </h1>
        <p className="text-lg text-slate-400 mb-9 leading-relaxed">
          Practice your interview skills with AI-powered analysis. Get scored on communication,
          confidence, eye contact, and technical knowledge — completely free.
        </p>
        <div className="flex gap-4 justify-center flex-wrap">
          <button className="btn btn-primary text-base px-8 py-3.5" onClick={() => navigate('/register')}>
            🚀 Start Your Interview
          </button>
          <button className="btn btn-secondary text-base px-8 py-3.5" onClick={() => navigate('/admin')}>
            📊 Admin Dashboard
          </button>
        </div>
      </div>

      {/* Features */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl w-full mb-10">
        {features.map((f, i) => (
          <div key={i} className="card hover:-translate-y-1 transition-transform duration-200">
            <div className="text-3xl mb-3">{f.icon}</div>
            <h3 className="font-semibold mb-2">{f.title}</h3>
            <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
          </div>
        ))}
      </div>

      {/* Scoring formula */}
      <div className="card max-w-md w-full text-center">
        <p className="text-xs text-slate-500 font-semibold uppercase tracking-widest mb-4">Scoring Formula</p>
        <div className="flex justify-center items-center gap-6">
          <div>
            <div className="text-3xl font-bold text-[#4f8cff]">70%</div>
            <div className="text-xs text-slate-400 mt-1">Interview</div>
          </div>
          <div className="text-2xl text-slate-600">+</div>
          <div>
            <div className="text-3xl font-bold text-purple-400">30%</div>
            <div className="text-xs text-slate-400 mt-1">Resume</div>
          </div>
          <div className="text-2xl text-slate-600">=</div>
          <div>
            <div className="text-3xl font-bold text-[#22c55e]">100</div>
            <div className="text-xs text-slate-400 mt-1">Final</div>
          </div>
        </div>
      </div>
    </div>
  )
}
