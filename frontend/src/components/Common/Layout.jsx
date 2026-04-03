/** Layout.jsx — Admin sidebar with Tailwind CSS */
import { Outlet, NavLink } from 'react-router-dom'

const navItems = [
  { to: '/admin', label: '📊 Dashboard', end: true },
  { to: '/',      label: '🏠 Home' }
]

export default function Layout() {
  return (
    <div className="flex min-h-screen">
      <aside className="w-56 flex-shrink-0 bg-[#111620] border-r border-[#2a3448] p-4 flex flex-col gap-2">
        <div className="mb-8 px-2">
          <h2 className="text-base font-bold text-[#4f8cff] tracking-tight">🤖 AI Interview</h2>
          <p className="text-[11px] text-slate-500 mt-1">Admin Panel</p>
        </div>
        {navItems.map(item => (
          <NavLink key={item.to} to={item.to} end={item.end}
            className={({ isActive }) =>
              `block px-3.5 py-2.5 rounded-lg text-sm font-medium no-underline transition-all duration-200 ${
                isActive
                  ? 'text-[#4f8cff] bg-[#4f8cff]/10'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-[#1a2030]'
              }`
            }>
            {item.label}
          </NavLink>
        ))}
      </aside>
      <main className="flex-1 p-8 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  )
}
