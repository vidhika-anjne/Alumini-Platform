import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { FiPieChart, FiCalendar, FiCheckCircle, FiGrid, FiUsers, FiFileText } from 'react-icons/fi'

export default function UniversityDashboard() {
  const { user } = useAuth()
  const { theme } = useTheme()
  const isDark = theme === 'dark'

  const stats = [
    { label: 'Total Alumni', value: '5,240', icon: <FiUsers />, color: 'text-indigo-500' },
    { label: 'Employment Rate', value: '92%', icon: <FiPieChart />, color: 'text-emerald-500' },
    { label: 'Pending Verifications', value: '18', icon: <FiCheckCircle />, color: 'text-rose-500' }
  ]

  const actions = [
    { title: 'Alumni Analytics', description: 'Real-time data on career paths and industry trends.', icon: <FiPieChart />, link: '/analytics', color: 'bg-indigo-600' },
    { title: 'Event Management', description: 'Schedule convocations, workshops, and reunions.', icon: <FiCalendar />, link: '/manage-events', color: 'bg-purple-600' },
    { title: 'Verify Alumni', description: 'Approve pending registration requests from graduates.', icon: <FiCheckCircle />, link: '/verify', color: 'bg-emerald-600' },
    { title: 'Department Hub', description: 'Monitor performance and data across all departments.', icon: <FiGrid />, link: '/departments', color: 'bg-blue-600' }
  ]

  return (
    <div className={`min-h-screen p-6 lg:p-12 ${isDark ? 'bg-slate-950 text-white' : 'bg-slate-50 text-slate-900'}`}>
      <div className="max-w-7xl mx-auto">
        <header className="mb-12">
          <h1 className="text-4xl font-black tracking-tight mb-2">{user?.name || 'University'} Portal</h1>
          <p className={isDark ? 'text-slate-400' : 'text-slate-500'}>Manage your institutional legacy and alumni relations with precision.</p>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {stats.map((s, i) => (
            <div key={i} className={`p-8 rounded-[2rem] border-2 shadow-sm ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'}`}>
              <div className={`text-3xl mb-4 ${s.color}`}>{s.icon}</div>
              <p className="text-sm font-bold uppercase tracking-widest text-slate-500 mb-1">{s.label}</p>
              <p className="text-4xl font-black">{s.value}</p>
            </div>
          ))}
        </div>

        {/* Actions Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {actions.map((a, i) => (
            <div key={i} className={`group p-8 rounded-[2.5rem] border-2 transition-all hover:shadow-2xl ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'}`}>
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white mb-6 transform group-hover:rotate-12 transition-transform ${a.color}`}>
                {a.icon}
              </div>
              <h3 className="text-xl font-bold mb-2">{a.title}</h3>
              <p className={`text-sm mb-8 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{a.description}</p>
              <button className="text-sm font-black uppercase tracking-widest text-emerald-500 flex items-center gap-2 group-hover:translate-x-2 transition-transform">
                Take Action →
              </button>
            </div>
          ))}
        </div>

        {/* Verification Queue Mockup */}
        <div className={`mt-12 p-10 rounded-[2.5rem] border-2 ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'}`}>
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-2xl font-bold">Verification Queue</h3>
            <span className="bg-rose-100 text-rose-600 text-xs font-black px-3 py-1 rounded-full">ACTION REQUIRED</span>
          </div>
          <div className="space-y-4">
             {[1, 2].map(i => (
               <div key={i} className={`flex items-center justify-between p-5 rounded-2xl border ${isDark ? 'bg-slate-800 border-white/5' : 'bg-slate-50 border-slate-200/50'}`}>
                  <div className="flex items-center gap-4">
                     <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center"><FiFileText className="text-xl" /></div>
                     <div>
                        <p className="font-bold">Alumni Name {i}</p>
                        <p className="text-xs text-slate-500">Degree: B.Tech Computer Science | Class of {2020 + i}</p>
                     </div>
                  </div>
                  <div className="flex gap-2">
                     <button className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold">Approve</button>
                     <button className={`px-4 py-2 rounded-xl text-xs font-bold ${isDark ? 'bg-white/5' : 'bg-white border border-slate-200'}`}>Review</button>
                  </div>
               </div>
             ))}
          </div>
        </div>
      </div>
    </div>
  )
}
