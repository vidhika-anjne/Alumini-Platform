import { useEffect, useState } from 'react'
import api from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import PostForm from '../components/PostForm'

const promptSuggestions = [
  {
    title: 'Career Advice',
    description: 'Interview prep, resumes, first jobs',
    icon: '💼',
    accent: 'from-blue-500 to-indigo-500',
    prompt: 'Share the most practical career advice you received entering your industry. Mention interview prep, resume tweaks, or early-role lessons.'
  },
  {
    title: 'Industry Insights',
    description: 'Trends, tools, skill gaps',
    icon: '📊',
    accent: 'from-orange-500 to-pink-500',
    prompt: 'What current industry trend should juniors watch? Highlight emerging tools, in-demand skills, and how to stay relevant.'
  },
  {
    title: 'Learning Resources',
    description: 'Books, courses, labs',
    icon: '🎓',
    accent: 'from-emerald-500 to-teal-500',
    prompt: 'Recommend a learning resource that accelerated your growth. Explain why it stands out and who should try it.'
  },
  {
    title: 'Networking Wins',
    description: 'Events, cold reach-outs, alumni clubs',
    icon: '🤝',
    accent: 'from-violet-500 to-purple-500',
    prompt: 'Share a networking strategy that consistently works for you. Include specific steps or templates students can copy.'
  },
  {
    title: 'Personal Story',
    description: 'Challenges, pivots, comebacks',
    icon: '🌟',
    accent: 'from-rose-500 to-red-500',
    prompt: 'Tell a short story about a challenge you faced and how you bounced back. Focus on decisions, mindset, and key takeaways.'
  },
  {
    title: 'Mentor Office Hours',
    description: 'Offer Q&A slots',
    icon: '🗓️',
    accent: 'from-sky-500 to-cyan-500',
    prompt: 'Offer mentorship time this month. Share topics you can guide on and how mentees should prepare or reach you.'
  }
]

const feedFilters = ['Top', 'Latest', 'Mentorship', 'Opportunities', 'Resources']

const formatRelativeTime = (value) => {
  if (!value) return 'Just now'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Recently'
  const diff = Date.now() - date.getTime()
  const hours = Math.max(1, Math.round(diff / 3600000))
  if (hours < 24) return `${hours}h`
  const days = Math.round(hours / 24)
  if (days < 7) return `${days}d`
  const weeks = Math.round(days / 7)
  if (weeks < 4) return `${weeks}w`
  return date.toLocaleDateString()
}

const getInitials = (name) => {
  if (!name) return 'AL'
  const parts = name.trim().split(' ')
  if (!parts.length) return 'AL'
  return parts.slice(0, 2).map((chunk) => chunk[0]?.toUpperCase() || '').join('')
}

const getTimestamp = (value) => {
  const time = value ? new Date(value).getTime() : NaN
  return Number.isFinite(time) ? time : 0
}

const sortPostsByDate = (list) => [...list].sort((a, b) => getTimestamp(b.createdAt) - getTimestamp(a.createdAt))

export default function Feed() {
  const [posts, setPosts] = useState([])
  const [postPrompt, setPostPrompt] = useState('')
  const [activeFilter, setActiveFilter] = useState(feedFilters[0])
  const [isPostModalOpen, setIsPostModalOpen] = useState(false)
  const { token, userType, user, updateUser } = useAuth()
  const { theme } = useTheme()

  const load = async () => {
    try {
      const { data } = await api.get('/api/v1/posts')
      const items = Array.isArray(data)
        ? data
        : Array.isArray(data?.content)
          ? data.content
          : []
      setPosts(sortPostsByDate(items))
    } catch (error) {
      console.error('Unable to load posts', error)
      setPosts([])
    }
  }

  const handleDeletePost = async (postId) => {
    if (!window.confirm('Delete this post permanently?')) return
    try {
      await api.delete(`/api/v1/posts/${postId}`)
      setPosts(prev => prev.filter(p => p.id !== postId))
    } catch (error) {
      console.error('Failed to delete post', error)
      alert('Could not delete post')
    }
  }

  const handleSuggestionClick = (suggestion) => {
    setPostPrompt(suggestion.prompt)
    setIsPostModalOpen(true)
  }

  const handleLikePost = (postId) => {
    setPosts(prev => prev.map(post => {
      if (post.id === postId) {
        const isLiked = post.likedByMe;
        return {
          ...post,
          likedByMe: !isLiked,
          reactionsCount: (post.reactionsCount || 0) + (isLiked ? -1 : 1)
        }
      }
      return post;
    }));
  };

  const handleFollowUser = (alumniId) => {
    // Local optimistic update for "Dynamic" feel
    setPosts(prev => prev.map(post => {
      if (post.alumni?.id === alumniId) {
        return { ...post, isFollowed: !post.isFollowed }
      }
      return post;
    }));
  };

  useEffect(() => { load() }, [])

  const surface = theme === 'dark'
    ? 'bg-slate-900/60 border border-slate-800 shadow-[0_0_0_1px_rgba(15,23,42,0.65)]'
    : 'bg-sky-50/90 border border-sky-100 shadow-sm'
  const subtleText = theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
  const heroAccent = theme === 'dark'
    ? 'bg-gradient-to-r from-slate-800 to-slate-900'
    : 'bg-gradient-to-r from-sky-100 via-indigo-100 to-purple-100'
  const postsList = Array.isArray(posts) ? posts : []
  const initials = getInitials(user?.fullName || user?.name)
  const isAuthenticated = !!token

  return (
    <div
      className={`min-h-screen w-full ${
        theme === 'dark'
          ? 'bg-slate-950 text-slate-100'
          : 'bg-sky-50 text-slate-900'
      } py-8 px-4 sm:px-6`}
    >
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 lg:flex-row">
        <main className="flex-1 space-y-6 px-25 ">
          <header className="relative overflow-hidden rounded-3xl bg-emerald-600 p-8 shadow-xl shadow-emerald-500/20 dark:bg-emerald-700">
            <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div>
                <h1 className="text-3xl font-extrabold text-white">Community Feed</h1>
                <p className="mt-2 text-emerald-100 opacity-90">
                  Stay close to alumni moves, mentoring moments, and curated opportunities.
                </p>
              </div>
              <div className="flex -space-x-3 overflow-hidden">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="inline-block h-10 w-10 rounded-full border-2 border-emerald-600 bg-emerald-200 ring-2 ring-white dark:border-emerald-700 dark:ring-slate-900">
                    <div className="flex h-full w-full items-center justify-center text-[10px] font-bold text-emerald-600">
                      U{i}
                    </div>
                  </div>
                ))}
                <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-emerald-600 bg-emerald-500 text-[10px] font-bold text-white ring-2 ring-white dark:border-emerald-700 dark:ring-slate-900">
                  +12
                </div>
              </div>
            </div>
            
            <div className="mt-8 flex flex-wrap gap-2">
              {feedFilters.map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setActiveFilter(filter)}
                  className={`rounded-full px-5 py-2 text-sm font-semibold transition-all duration-200 ${
                    activeFilter === filter
                      ? 'bg-white text-emerald-600 shadow-lg'
                      : 'bg-emerald-500/30 text-emerald-50 hover:bg-emerald-500/50'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>

            {/* Decorative circles */}
            <div className="absolute -right-4 -top-4 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
            <div className="absolute -bottom-8 left-1/2 h-40 w-40 -translate-x-1/2 rounded-full bg-teal-500/20 blur-3xl" />
          </header>

          {userType === 'alumni' && (
            <section className={`${surface} rounded-2xl p-6`}>
              <PostForm
                minimal
                onExpand={() => setIsPostModalOpen(true)}
                initialPrompt={postPrompt}
              />
            </section>
          )}

          <section className="space-y-4">
            {postsList.length === 0 && (
              <div className={`${surface} rounded-2xl p-10 text-center`}>
                <p className="text-lg font-semibold">Your network is quiet</p>
                <p className={`mt-2 text-sm ${subtleText}`}>
                  Once alumni start sharing, fresh updates will appear here. Meanwhile, spark the first conversation.
                </p>
              </div>
            )}

            {postsList.map((post) => {
              const authorName = post.alumni?.fullName || post.alumni?.name || 'Alumni'
              const authorHeadline = post.alumni?.designation || post.alumni?.currentCompany || 'Community mentor'
              const authorInitials = getInitials(authorName)
              const isOwnPost = userType === 'alumni' && post.alumni?.id === user?.id

              return (
                <article key={post.id} className={`${surface} rounded-2xl p-6 space-y-4`}>
                  <div className="flex items-start gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 text-base font-semibold text-white">
                      {authorInitials}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold leading-tight">{authorName}</p>
                        <span className={`text-xs ${subtleText}`}>• {formatRelativeTime(post.createdAt)}</span>
                      </div>
                      <p className={`text-sm ${subtleText}`}>{authorHeadline}</p>
                      <p className={`text-xs ${subtleText} mt-0.5`}>
                        {post.alumni?.location || 'Global'}
                      </p>
                    </div>
                    {isOwnPost ? (
                      <button
                        onClick={() => handleDeletePost(post.id)}
                        className="rounded-full border border-rose-200 px-4 py-1 text-xs font-semibold text-rose-500 transition hover:bg-rose-50 dark:border-rose-900/50 dark:hover:bg-rose-500/10"
                      >
                        Delete
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="rounded-full border border-slate-200 px-4 py-1 text-xs font-semibold text-slate-500 transition hover:border-indigo-200 hover:text-indigo-600 dark:border-slate-700"
                      >
                        Follow
                      </button>
                    )}
                  </div>

                  {post.content && (
                    <p className="text-sm leading-relaxed text-black-900 dark:text-slate-200">
                      {post.content}
                    </p>
                  )}

                  {post.mediaUrl && (
                    post.mediaUrl.match(/\.mp4|\.webm$/i)
                      ? (
                        <video
                          src={post.mediaUrl}
                          controls
                          className="w-full h-[400px] rounded-2xl border border-slate-200/50 object-cover"
                        />
                      ) : (
                        <img
                          src={post.mediaUrl}
                          alt="Shared media"
                          className="w-full h-[400px] rounded-2xl border border-slate-200/50 object-cover"
                        />
                      )
                  )}

                  <div className="flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-slate-800">
                    <div className="flex items-center gap-4">
                      <button type="button" className="flex items-center gap-1 font-medium transition hover:text-indigo-600">
                        <span aria-hidden>👍</span> React
                      </button>
                      <button type="button" className="flex items-center gap-1 font-medium transition hover:text-indigo-600">
                        <span aria-hidden>💬</span> Comment ({(post.commentsCount || 0)})
                      </button>
                    </div>
                    <button type="button" className="flex items-center gap-1 font-medium transition hover:text-indigo-600">
                      <span aria-hidden>🔗</span> Share
                    </button>
                  </div>
                </article>
              )
            })}
          </section>
        </main>

        <aside className="hidden lg:flex w-[280px] flex-col gap-6">
          {isAuthenticated ? (
            <>
              {/* XP & Level Section */}
              <section className={`${surface} rounded-2xl p-5 space-y-4`}>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-orange-500">Your Progress</span>
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-orange-100 text-[10px] font-bold text-orange-600 dark:bg-orange-500/20 dark:text-orange-400">
                    L5
                  </span>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">Experience Points</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">{user?.xp || 0} XP</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div 
                      className="h-full bg-gradient-to-r from-emerald-400 to-emerald-600 transition-all duration-1000" 
                      style={{ width: `${Math.min((user?.xp || 0) / 20, 100)}%` }}
                    />
                  </div>
                  <p className="text-[10px] text-slate-400">
                    Next level at {(Math.floor((user?.xp || 0) / 1000) + 1) * 1000} XP
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2">
                  <div className="rounded-xl bg-emerald-50/50 p-2 text-center dark:bg-emerald-500/5">
                    <p className="text-xs text-slate-400 font-medium">Streak</p>
                    <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">🔥 {user?.streak || 0}</p>
                  </div>
                  <div className="rounded-xl bg-teal-50/50 p-2 text-center dark:bg-teal-500/5">
                    <p className="text-xs text-slate-400 font-medium">Solved</p>
                    <p className="text-sm font-bold text-teal-600 dark:text-teal-400">✅ {user?.problemsSolved || 0}</p>
                  </div>
                </div>

                <button 
                  onClick={async () => {
                    const endpoint = userType === 'alumni' ? 'alumni' : 'students';
                    try {
                      const { data } = await api.post(`/api/v1/${endpoint}/${user?.enrollmentNumber}/solve-problem`);
                      if (data.success) {
                        const updatedUser = userType === 'alumni' ? data.alumni : data.student;
                        updateUser({ 
                           ...user, 
                           xp: updatedUser.xp, 
                           streak: updatedUser.streak,
                           problemsSolved: updatedUser.problemsSolved 
                        });
                      }
                    } catch (err) {
                      console.error("XP update failed", err);
                    }
                  }}
                  className="w-full mt-2 rounded-xl bg-slate-900 py-2.5 text-xs font-bold text-white transition hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-700 shadow-md hover:shadow-lg active:scale-95"
                >
                  Solve a Problem (+50 XP)
                </button>
              </section>

              <section className={`${surface} overflow-hidden rounded-2xl`}>
                <div className={`${heroAccent} h-20 w-full`} />
                <div className="space-y-4 px-5 pb-6 pt-0">
                  <div className="-mt-8 flex items-center gap-4">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-lg font-semibold text-emerald-600 shadow-lg dark:bg-slate-800 dark:text-emerald-400">
                      {initials}
                    </div>
                    <div>
                      <p className="text-lg font-semibold leading-tight">
                        {user?.fullName || user?.name || 'Welcome back'}
                      </p>
                      <p className={`text-sm ${subtleText}`}>
                        {user?.designation || user?.currentCompany || 'Alumni'}
                      </p>
                    </div>
                  </div>
                  <div className="rounded-xl p-4 text-sm bg-slate-50/50 dark:bg-slate-900/40">
                    <dl className="space-y-2">
                      <div className="flex items-center justify-between">
                        <dt className={`${subtleText}`}>Weekly reach</dt>
                        <dd className="font-semibold text-emerald-500">+24%</dd>
                      </div>
                      <div className="flex items-center justify-between">
                        <dt className={`${subtleText}`}>Mentorship pings</dt>
                        <dd className="font-semibold">9</dd>
                      </div>
                      <div className="flex items-center justify-between">
                        <dt className={`${subtleText}`}>Profile views</dt>
                        <dd className="font-semibold">312</dd>
                      </div>
                    </dl>
                  </div>
                </div>
              </section>
            </>
          ) : (
            <section className={`${surface} overflow-hidden rounded-2xl`}>
              <div className="bg-gradient-to-br from-indigo-500 to-purple-600 h-20 w-full" />
              <div className="space-y-4 px-5 pb-6 pt-4">
                <p className="text-lg font-semibold leading-tight">Join the community</p>
                <p className={`text-sm ${subtleText}`}>
                  Connect with alumni, find mentors, and get career insights.
                </p>
                <div className="flex flex-col gap-2">
                  <a
                    href="/register"
                    className="block rounded-full bg-indigo-600 px-4 py-2 text-center text-sm font-semibold text-white transition hover:bg-indigo-700"
                  >
                    Create account
                  </a>
                  <a
                    href="/login"
                    className="block rounded-full border border-slate-200 px-4 py-2 text-center text-sm font-medium transition hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-700"
                  >
                    Sign in
                  </a>
                </div>
              </div>
            </section>
          )}


          {userType === 'alumni' && (
            <section className={`${surface} rounded-2xl p-6 space-y-4`}>
              <div>
                <p className="text-sm font-semibold">Need a spark?</p>
                <p className={`text-xs ${subtleText}`}>Tap a card to auto-fill your post prompt</p>
              </div>
              <div className="space-y-3">
                {promptSuggestions.map((suggestion) => (
                  <button
                    key={suggestion.title}
                    type="button"
                    onClick={() => handleSuggestionClick(suggestion)}
                    className={`w-full rounded-2xl bg-gradient-to-r ${suggestion.accent} p-4 text-left text-sm font-semibold text-white shadow-sm transition hover:scale-[1.01]`}
                  >
                    <div className="flex items-center justify-between">
                      <span>{suggestion.icon} {suggestion.title}</span>
                      <span className="text-xs font-normal opacity-80">Write</span>
                    </div>
                    <p className="mt-1 text-xs font-normal opacity-80">{suggestion.description}</p>
                  </button>
                ))}
              </div>
            </section>
          )}

          <section className={`${surface} rounded-2xl p-6 space-y-4`}>
            <p className="text-sm font-semibold">Coming up</p>
            <div className="space-y-3 text-sm">
              <div className="rounded-xl border border-dashed border-slate-300/70 p-4 dark:border-slate-700/70">
                <p className="font-semibold">Product AMA • Feb 20</p>
                <p className={`text-xs ${subtleText}`}>Hosted by alumni product leads</p>
              </div>
              <div className="rounded-xl border border-dashed border-slate-300/70 p-4 dark:border-slate-700/70">
                <p className="font-semibold">Mentor office hours</p>
                <p className={`text-xs ${subtleText}`}>Drop-in slots every Friday</p>
              </div>
            </div>
          </section>
        </aside>
      </div>

      {isPostModalOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-in fade-in duration-200"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsPostModalOpen(false)
          }}
        >
          <div className={`${surface} w-full max-w-xl rounded-2xl p-6 shadow-2xl animate-in zoom-in-95 duration-200`}>
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold">Create community post</h3>
                <p className={`text-sm ${subtleText}`}>Share insights, ask for advice, or post opportunities</p>
              </div>
              <button
                onClick={() => setIsPostModalOpen(false)}
                className="rounded-full p-2 h-10 w-10 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                aria-label="Close modal"
              >
                <span className="text-xl">✕</span>
              </button>
            </div>
            
            <PostForm
              onCreated={(newPost) => {
                load()
                setIsPostModalOpen(false)
                setPostPrompt('')
              }}
              initialPrompt={postPrompt}
            />
          </div>
        </div>
      )}
    </div>
  )
}
