import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { sendOtp, verifyOtp } from '../api/otp'
import registerVisual from '../images/aitrbanner.jpg'
import { FiUser, FiBriefcase, FiBookOpen, FiPlus, FiArrowRight, FiCheckCircle } from 'react-icons/fi'

export default function Register() {
  const [step, setStep] = useState(0) // 0: Role Selection, 1: Form
  const [role, setRole] = useState('ALUMNI')
  
  // Common Fields
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [otp, setOtp] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [otpVerified, setOtpVerified] = useState(false)
  const [otpMessage, setOtpMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [verifying, setVerifying] = useState(false)

  // Role Specific Fields
  const [enrollmentNumber, setEnrollmentNumber] = useState('')
  const [passingYear, setPassingYear] = useState('')
  const [department, setDepartment] = useState('')
  const [currentCompany, setCurrentCompany] = useState('') // Alumni only
  
  const [industry, setIndustry] = useState('') // Organization only
  const [website, setWebsite] = useState('') // Organization only
  
  const [adminName, setAdminName] = useState('') // University only
  const [universityCode, setUniversityCode] = useState('') // University only

  const { register } = useAuth()
  const { theme } = useTheme()
  const nav = useNavigate()
  const isDark = theme === 'dark'

  const roles = [
    {
      id: 'ALUMNI',
      title: 'Alumni',
      description: 'Join the professional network of graduates.',
      icon: <FiUser className="text-3xl" />,
      accent: 'from-emerald-500 to-teal-500'
    },
    {
      id: 'ORGANIZATION',
      title: 'Organization',
      description: 'Post jobs and hire top talent from our talent pool.',
      icon: <FiBriefcase className="text-3xl" />,
      accent: 'from-blue-500 to-indigo-500'
    },
    {
      id: 'UNIVERSITY',
      title: 'University',
      description: 'Manage alumni and students of your institution.',
      icon: <FiBookOpen className="text-3xl" />,
      accent: 'from-purple-500 to-pink-500'
    }
  ]

  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!otpVerified) {
      setError('Please verify your email via OTP before registering.')
      return
    }
    try {
      let payload = { name, email, password, role, otp: otp.trim() }
      
      if (role === 'ALUMNI') {
        payload = { ...payload, enrollmentNumber, passingYear, department, currentCompany }
      } else if (role === 'ORGANIZATION') {
        payload = { ...payload, industry, website }
      } else if (role === 'UNIVERSITY') {
        payload = { ...payload, adminName, universityCode }
      }

      const res = await register(role.toLowerCase(), payload)
      if (res.success) nav('/login')
      else setError(res.message || 'Registration failed')
    } catch (err) {
      setError(err?.response?.data?.message || 'Registration failed')
    }
  }

  // Styles
  const sectionClasses = `min-h-screen px-4 py-12 transition-colors duration-500 ${isDark ? 'bg-slate-950 text-white' : 'bg-slate-50 text-slate-900'}`
  const shellClasses = `mx-auto flex w-full max-w-6xl flex-col overflow-hidden rounded-[2.5rem] shadow-2xl ring-1 backdrop-blur-xl transition-colors duration-500 ${isDark ? 'bg-slate-900/80 text-white ring-white/10' : 'bg-white text-slate-900 ring-slate-100'}`
  const labelClasses = `flex flex-col gap-2 text-sm font-semibold ${isDark ? 'text-slate-300' : 'text-slate-700'}`
  const fieldClasses = `rounded-2xl border px-4 py-3.5 text-base transition-all focus:outline-none focus:ring-4 ${isDark ? 'border-white/10 bg-white/5 text-white placeholder:text-white/20 focus:border-emerald-400 focus:ring-emerald-400/10' : 'border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-emerald-500/10'}`
  const errorTextClasses = isDark ? 'text-rose-400' : 'text-rose-600'
  const successTextClasses = isDark ? 'text-emerald-400' : 'text-emerald-600'
  const accentBtnClasses = `rounded-2xl px-6 py-4 text-sm font-bold text-white transition transform hover:scale-[1.02] active:scale-95 shadow-lg`

  const RoleSelection = () => (
    <div className="flex flex-col gap-12 py-12">
      <div className="text-center">
        <h2 className="text-4xl font-black tracking-tight">Select Account Type</h2>
        <p className={`mt-4 text-lg ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Tell us who you are so we can tailor your experience.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 px-4">
        {roles.map((r) => (
          <button
            key={r.id}
            onClick={() => { setRole(r.id); setStep(1); }}
            className={`group relative flex flex-col items-start p-8 rounded-[2rem] border-2 transition-all duration-300 text-left hover:shadow-2xl overflow-hidden ${
              role === r.id 
                ? 'border-emerald-500 bg-emerald-500/5' 
                : isDark ? 'border-slate-800 bg-slate-800/50 hover:border-slate-700' : 'border-slate-100 bg-white hover:border-emerald-200'
            }`}
          >
            <div className={`p-4 rounded-2xl bg-gradient-to-br ${r.accent} text-white mb-6 group-hover:scale-110 transition-transform`}>
              {r.icon}
            </div>
            <h3 className="text-2xl font-bold mb-2">{r.title}</h3>
            <p className={`text-sm leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{r.description}</p>
            <div className="mt-8 flex items-center gap-2 text-sm font-bold text-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity">
              Select Role <FiArrowRight />
            </div>
            {role === r.id && (
              <div className="absolute top-4 right-4 text-emerald-500">
                <FiCheckCircle className="text-2xl" />
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  )

  const onSendOtp = async () => {
    setOtpMessage('')
    setError('')
    setOtpVerified(false)
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Enter a valid email to receive OTP.')
      return
    }
    try {
      setSending(true)
      const res = await sendOtp(email)
      setOtpSent(true)
      setOtpMessage(res?.message || 'OTP sent. Check your email.')
    } catch (err) {
      const msg = err?.response?.data?.message || err?.response?.data?.error || 'Failed to send OTP';
      setError(typeof msg === 'string' ? msg : 'Failed to send OTP')
    } finally {
      setSending(false)
    }
  }

  const onVerifyOtp = async () => {
    setOtpMessage('')
    setError('')
    if (!otp || otp.trim().length !== 6) {
      setError('Enter the OTP received in email.')
      return
    }
    try {
      setVerifying(true)
      const res = await verifyOtp(email, otp.trim())
      if (res.success) {
        setOtpVerified(true)
        setOtpMessage('Email verified successfully!')
      } else {
        setOtpVerified(false)
        const msg = res?.message || 'Invalid OTP';
        setError(typeof msg === 'string' ? msg : 'Invalid OTP')
      }
    } catch (err) {
      setOtpVerified(false)
      const msg = err?.response?.data?.message || err?.response?.data?.error || 'Failed to verify OTP';
      setError(typeof msg === 'string' ? msg : 'Failed to verify OTP')
    } finally {
      setVerifying(false)
    }
  }

  return (
    <section className={sectionClasses}>
      <div className={shellClasses}>
        {step === 0 ? <RoleSelection /> : (
          <div className="flex w-full flex-col lg:flex-row">
            {/* Form Sidebar */}
            <aside className={`w-full lg:w-[40%] p-10 lg:p-16 flex flex-col justify-between relative overflow-hidden ${isDark ? 'bg-slate-800/50' : 'bg-emerald-50'}`}>
               <div className="relative z-10">
                 <button onClick={() => setStep(0)} className="mb-8 text-sm font-bold text-emerald-600 flex items-center gap-2 hover:translate-x-[-4px] transition-transform">
                   ← Change Role
                 </button>
                 <div className="p-4 w-fit rounded-2xl bg-emerald-600 text-white mb-6">
                   {roles.find(r => r.id === role)?.icon}
                 </div>
                 <h2 className="text-4xl font-black mb-4 tracking-tight">{role.charAt(0) + role.slice(1).toLowerCase()} Signup</h2>
                 <p className={isDark ? 'text-slate-400 leading-relaxed' : 'text-slate-600 leading-relaxed'}>
                   Fill in your professional details to join the platform as a {role.toLowerCase()}.
                 </p>
               </div>
               
               <div className="mt-12 space-y-4 relative z-10">
                  <div className="flex items-center gap-3 text-sm font-medium">
                    <FiCheckCircle className="text-emerald-500" /> Professional Networking
                  </div>
                  <div className="flex items-center gap-3 text-sm font-medium">
                    <FiCheckCircle className="text-emerald-500" /> Exclusive Opportunities
                  </div>
               </div>

               <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl" />
            </aside>

            {/* Actual Form */}
            <div className="flex-1 p-10 lg:p-16">
              <form onSubmit={onSubmit} className="flex flex-col gap-6 max-w-xl">
                {error && (
                  <div className={`p-4 rounded-xl border ${isDark ? 'bg-rose-500/10 border-rose-500/20' : 'bg-rose-50 border-rose-100'} ${errorTextClasses} text-sm font-bold`}>
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <label className={labelClasses}>
                    Full Name
                    <input className={fieldClasses} value={name} onChange={(e) => setName(e.target.value)} required placeholder="e.g. John Doe" />
                  </label>
                  <label className={labelClasses}>
                    Email Address
                    <input className={fieldClasses} type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="john@example.com" />
                  </label>
                </div>

                <div className="flex flex-col gap-4">
                  <button
                    type="button"
                    className={`rounded-xl px-4 py-3 text-xs font-black uppercase tracking-widest text-white transition disabled:opacity-50 ${isDark ? 'bg-indigo-600' : 'bg-indigo-600 shadow-md shadow-indigo-200'}`}
                    onClick={onSendOtp}
                    disabled={sending || otpVerified}
                  >
                    {sending ? 'Sending...' : (otpSent ? 'Resend Verification Code' : 'Verify Email Address')}
                  </button>

                  {otpSent && !otpVerified && (
                    <div className="flex gap-2">
                       <input
                        className={`flex-1 ${fieldClasses}`}
                        type="text"
                        maxLength={6}
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                        placeholder="6-digit code"
                      />
                      <button
                        type="button"
                        className="rounded-xl bg-emerald-600 px-6 font-bold text-white"
                        onClick={onVerifyOtp}
                        disabled={verifying}
                      >
                        {verifying ? '...' : 'Verify'}
                      </button>
                    </div>
                  )}
                  {otpMessage && <p className={`text-xs font-bold ${successTextClasses}`}>{otpMessage}</p>}
                </div>

                <label className={labelClasses}>
                  Password
                  <div className="relative">
                    <input
                      className={`w-full ${fieldClasses}`}
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      placeholder="Min 8 characters"
                    />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400">
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </label>

                {/* Role Specific Fields */}
                {role === 'ALUMNI' && (
                  <>
                    <div className="grid grid-cols-2 gap-6">
                      <label className={labelClasses}>
                        Enrollment #
                        <input className={fieldClasses} value={enrollmentNumber} onChange={(e) => setEnrollmentNumber(e.target.value)} required placeholder="AL-20XX-XXX" />
                      </label>
                      <label className={labelClasses}>
                        Graduation Year
                        <input className={fieldClasses} value={passingYear} onChange={(e) => setPassingYear(e.target.value)} required placeholder="2020" />
                      </label>
                    </div>
                    <label className={labelClasses}>
                      Current Company
                      <input className={fieldClasses} value={currentCompany} onChange={(e) => setCurrentCompany(e.target.value)} placeholder="Google, Microsoft, etc." />
                    </label>
                  </>
                )}

                {role === 'ORGANIZATION' && (
                  <>
                    <label className={labelClasses}>
                      Industry
                      <input className={fieldClasses} value={industry} onChange={(e) => setIndustry(e.target.value)} required placeholder="e.g. Software, Healthcare" />
                    </label>
                    <label className={labelClasses}>
                      Official Website
                      <input className={fieldClasses} value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://organization.com" />
                    </label>
                  </>
                )}

                {role === 'UNIVERSITY' && (
                  <>
                    <label className={labelClasses}>
                      University Code
                      <input className={fieldClasses} value={universityCode} onChange={(e) => setUniversityCode(e.target.value)} required placeholder="UNI-XXX" />
                    </label>
                    <label className={labelClasses}>
                      Admin Official Name
                      <input className={fieldClasses} value={adminName} onChange={(e) => setAdminName(e.target.value)} required placeholder="Prof. James Wilson" />
                    </label>
                  </>
                )}

                <button type="submit" disabled={!otpVerified} className={`${accentBtnClasses} bg-emerald-600 mt-4 disabled:grayscale disabled:opacity-50`}>
                  Complete Registration
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

