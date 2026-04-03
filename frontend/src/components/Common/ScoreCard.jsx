/** ScoreCard.jsx — Reusable score UI with Tailwind CSS */

export function ScoreRing({ score, size = 100, label }) {
  const color =
    score >= 75 ? '#22c55e' :
    score >= 50 ? '#4f8cff' :
    score >= 30 ? '#f59e0b' : '#ef4444'
  const circumference = 2 * Math.PI * 40
  const offset = circumference - (score / 100) * circumference
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox="0 0 100 100" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx="50" cy="50" r="40" fill="none" stroke="#2a3448" strokeWidth="8" />
          <circle cx="50" cy="50" r="40" fill="none" stroke={color} strokeWidth="8"
            strokeDasharray={circumference} strokeDashoffset={offset}
            strokeLinecap="round" style={{ transition: 'stroke-dashoffset 1s ease' }} />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span style={{ fontSize: size * 0.22, fontWeight: 700, color }}>{score}</span>
        </div>
      </div>
      {label && <span className="text-xs text-slate-400 text-center">{label}</span>}
    </div>
  )
}

export function StatCard({ label, value, icon, color = '#4f8cff' }) {
  return (
    <div className="card flex items-center gap-4">
      <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
        style={{ background: `${color}22` }}>{icon}</div>
      <div>
        <div className="text-2xl font-bold" style={{ color }}>{value}</div>
        <div className="text-sm text-slate-400 mt-0.5">{label}</div>
      </div>
    </div>
  )
}

export function ProgressBar({ value, max = 100, label }) {
  const pct = Math.min(100, Math.round((value / max) * 100))
  const color = pct >= 75 ? '#22c55e' : pct >= 50 ? '#4f8cff' : pct >= 30 ? '#f59e0b' : '#ef4444'
  return (
    <div>
      {label && (
        <div className="flex justify-between mb-1.5">
          <span className="text-sm text-slate-400">{label}</span>
          <span className="text-sm font-semibold" style={{ color }}>{pct}%</span>
        </div>
      )}
      <div className="h-2 bg-[#1a2030] rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  )
}
