import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { FiPlusCircle, FiSearch, FiBriefcase, FiCalendar, FiUsers, FiTrendingUp } from 'react-icons/fi'

export default function OrganizationDashboard() {
  const { user } = useAuth()
  const { theme } = useTheme()
  const isDark = theme === 'dark'

  const stats = [
    { label: 'Active Job Postings', value: '12', icon: <FiBriefcase />, color: 'text-blue-500' },
    { label: 'Applicants This Month', value: '450', icon: <FiUsers />, color: 'text-emerald-500' },
    { label: 'Talent Match Rate', value: '88%', icon: <FiTrendingUp />, color: 'text-purple-500' }
  ]

  const actions = [
    { title: 'Post a New Job', description: 'Find the best talent from our alumni network.', icon: <FiPlusCircle />, link: '/post-job', btnClass: 'bg-blue-600' },
    { title: 'Search Alumni', description: 'Browse profiles and filtered candidate lists.', icon: <FiSearch />, link: '/search-alumni', btnClass: 'bg-emerald-600' },
    { title: 'Hiring Dashboard', description: 'Manage your active job listings and interviews.', icon: <FiTrendingUp />, link: '/hiring', btnClass: 'bg-indigo-600' },
    { title: 'Sponsored Events', description: 'Organize webinars or campus hiring events.', icon: <FiCalendar />, link: '/events', btnClass: 'bg-purple-600' }
  ]

  return (
    <div className={`min-h-screen p-6 lg:p-12 ${isDark ? 'bg-slate-950 text-white' : 'bg-slate-50 text-slate-900'}`}>
      <div className="max-w-7xl mx-auto">
        <header className="mb-12">
          <h1 className="text-4xl font-black tracking-tight mb-2">Welcome, {user?.name || 'Organization'}!</h1>
          <p className={isDark ? 'text-slate-400' : 'text-slate-500'}>Empower your workforce with top-tier graduates and professionals.</p>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {stats.map((s, i) => (
            <div key={i} className={`p-8 rounded-[2rem] border-2 ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'}`}>
              <div className={`text-3xl mb-4 ${s.color}`}>{s.icon}</div>
              <p className="text-sm font-bold uppercase tracking-widest text-slate-500 mb-1">{s.label}</p>
              <p className="text-4xl font-black">{s.value}</p>
            </div>
          ))}
        </div>

        {/* Actions Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {actions.map((a, i) => (
            <div key={i} className={`p-8 rounded-[2.5rem] flex flex-col justify-between border-2 transition-transform hover:scale-[1.02] ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100 shadow-xl shadow-slate-200/50'}`}>
              <div>
                <div className="text-2xl mb-4 text-emerald-500">{a.icon}</div>
                <h3 className="text-xl font-bold mb-2">{a.title}</h3>
                <p className={`text-sm mb-8 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{a.description}</p>
              </div>
              <button className={`w-full py-3 rounded-2xl text-white font-bold text-sm shadow-lg ${a.btnClass}`}>
                Go to {a.title.split(' ')[0]}
              </button>
            </div>
          ))}
        </div>

        {/* Recent Activity Mockup */}
        <div className={`mt-12 p-10 rounded-[2.5rem] border-2 ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'}`}>
          <h3 className="text-2xl font-bold mb-6">Recent Applications</h3>
          <div className="space-y-4">
             {[1, 2, 3].map(i => (
               <div key={i} className={`flex items-center justify-between p-4 rounded-2xl ${isDark ? 'bg-slate-800' : 'bg-slate-50'}`}>
                 <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center text-white font-bold">A</div>
                    <div>
                      <p className="font-bold">Applicant Name {i}</p>
                      <p className="text-xs text-slate-500">Applied for Junior Dev Role</p>
                    </div>
                 </div>
                 <button className="text-xs font-bold text-emerald-600 bg-emerald-100 px-4 py-2 rounded-full">View Resume</button>
               </div>
             ))}
          </div>
        </div>
      </div>
    </div>
  )
}
