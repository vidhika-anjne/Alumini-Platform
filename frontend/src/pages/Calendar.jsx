import { useState, useEffect } from 'react';
import { FiCalendar, FiClock, FiPlus, FiMapPin, FiUser, FiInfo, FiMonitor, FiActivity, FiYoutube, FiExternalLink } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import api from '../api/client';

export default function Calendar() {
  const { user } = useAuth();
  const { theme } = useTheme();
  const [meetings, setMeetings] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newMeeting, setNewMeeting] = useState({
    title: '',
    description: '',
    location: '',
    meetingLink: '',
    meetingDate: '',
    startTime: '',
    endTime: '',
    mentorEnrollment: '',
    menteeEnrollment: user?.enrollmentNumber || ''
  });

  const surface = theme === 'dark' 
    ? 'bg-slate-900/60 border border-slate-800' 
    : 'bg-white border border-slate-200 shadow-sm';

  const isMeetingLive = (meeting) => {
    // If the backend says its live, it is live
    if (meeting.isLive) return true;

    const now = new Date();
    const mDate = new Date(meeting.meetingDate);
    
    // Simple check: Is it today? 
    const isToday = now.toDateString() === mDate.toDateString();
    
    if (!isToday) return false;

    // Check if current time is within meeting window
    const [startH, startM] = meeting.startTime.split(':').map(Number);
    const [endH, endM] = meeting.endTime.split(':').map(Number);
    
    const startTime = new Date();
    startTime.setHours(startH, startM, 0);
    
    const endTime = new Date();
    endTime.setHours(endH, endM, 0);

    return now >= startTime && now <= endTime;
  };

  const loadMeetings = async () => {
    try {
      const { data } = await api.get(`/api/v1/meetings/user/${user?.enrollmentNumber}`);
      setMeetings(data || []);
    } catch (error) {
      console.error('Failed to load meetings', error);
    }
  };

  useEffect(() => {
    if (user?.enrollmentNumber) {
      loadMeetings();
      setNewMeeting(prev => ({ ...prev, menteeEnrollment: user.enrollmentNumber }));
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newMeeting.menteeEnrollment) {
      alert("Please log in to schedule a meeting.");
      return;
    }
    try {
      await api.post('/api/v1/meetings', newMeeting);
      setIsModalOpen(false);
      loadMeetings();
      setNewMeeting({
        title: '',
        description: '',
        location: '',
        meetingDate: '',
        startTime: '',
        endTime: '',
        mentorEnrollment: '',
        menteeEnrollment: user?.enrollmentNumber || ''
      });
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to schedule meeting. Please try again.';
      alert(msg);
    }
  };

  return (
    <div className={`min-h-screen w-full ${theme === 'dark' ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'} py-8 px-4 sm:px-6`}>
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-extrabold flex items-center gap-3">
              <FiCalendar className="text-emerald-500" /> Meeting Calendar
            </h1>
            <p className="mt-1 text-slate-500 dark:text-slate-400">Schedule and manage your mentorship sessions</p>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center justify-center gap-2 rounded-full bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-emerald-500/30 transition hover:bg-emerald-700"
          >
            <FiPlus /> New Meeting
          </button>
        </header>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Calendar Stats/Quick Info */}
          <aside className="space-y-6">
            <div className={`${surface} rounded-3xl p-6`}>
              <h3 className="text-lg font-bold mb-4">Quick Stats</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10">
                  <span className="text-sm font-medium text-emerald-700 dark:text-emerald-400">Total Meetings</span>
                  <span className="text-xl font-bold text-emerald-700 dark:text-emerald-400">{meetings.length}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-2xl bg-amber-50 dark:bg-amber-500/10">
                  <span className="text-sm font-medium text-amber-700 dark:text-amber-400">Upcoming</span>
                  <span className="text-xl font-bold text-amber-700 dark:text-amber-400">
                    {meetings.filter(m => new Date(m.meetingDate) >= new Date()).length}
                  </span>
                </div>
              </div>
            </div>

            <div className={`${surface} rounded-3xl p-6`}>
              <h3 className="text-lg font-bold mb-4">Instructions</h3>
              <ul className="space-y-3 text-sm text-slate-500 dark:text-slate-400">
                <li className="flex gap-3">
                  <FiInfo className="flex-shrink-0 text-emerald-500 mt-1" />
                  <span>Only approved alumni can be selected as mentors.</span>
                </li>
                <li className="flex gap-3">
                  <FiInfo className="flex-shrink-0 text-emerald-500 mt-1" />
                  <span>Make sure to provide a valid meeting link in the location field.</span>
                </li>
              </ul>
            </div>
          </aside>

          {/* Meetings List */}
          <main className="lg:col-span-2 space-y-4">
            {meetings.length === 0 ? (
              <div className={`${surface} rounded-3xl p-12 text-center`}>
                <div className="mx-auto w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4">
                  <FiCalendar className="text-2xl text-slate-400" />
                </div>
                <h3 className="text-lg font-semibold">No scheduled meetings</h3>
                <p className="text-slate-500 mt-2">Start scheduling sessions with your mentors today!</p>
              </div>
            ) : (
              meetings.sort((a, b) => new Date(a.meetingDate) - new Date(b.meetingDate)).map((meeting) => {
                const live = isMeetingLive(meeting);
                const isZoom = meeting.location?.toLowerCase().includes('zoom.us') || meeting.location?.toLowerCase().includes('meet.google');

                return (
                  <div key={meeting.id} className={`${surface} relative overflow-hidden rounded-3xl p-6 transition-all hover:scale-[1.01] hover:shadow-md`}>
                    {live && (
                      <div className="absolute top-0 right-0 px-4 py-1 bg-rose-500 text-white text-[10px] font-black uppercase tracking-widest animate-pulse">
                        LIVE SCREENING
                      </div>
                    )}
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <div className={`inline-block px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${live ? 'bg-rose-100 text-rose-600 dark:bg-rose-500/20' : 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20'}`}>
                            {live ? 'LIVE NOW' : meeting.status}
                          </div>
                          {isZoom && (
                            <div className="inline-block px-3 py-1 rounded-full bg-blue-100 text-blue-600 dark:bg-blue-500/20 text-[10px] font-bold uppercase tracking-widest">
                              Online Session
                            </div>
                          )}
                        </div>
                        
                        <h3 className="text-xl font-bold">{meeting.title}</h3>
                        <div className="flex flex-wrap gap-4 text-sm text-slate-500">
                          <span className="flex items-center gap-1.5"><FiCalendar /> {meeting.meetingDate}</span>
                          <span className="flex items-center gap-1.5"><FiClock /> {meeting.startTime} - {meeting.endTime}</span>
                          {meeting.location && (
                            <div className="flex items-center gap-3">
                              <span className="flex items-center gap-1.5"><FiMapPin /> {meeting.location}</span>
                            </div>
                          )}
                          <span className="flex items-center gap-1.5"><FiUser /> Mentor: {meeting.mentorEnrollment}</span>
                        </div>
                        <p className="text-sm mt-3 opacity-80">{meeting.description}</p>
                        
                        <div className="flex flex-wrap gap-3 pt-4">
                          {(isZoom || meeting.meetingLink) && (
                            <a 
                              href={meeting.meetingLink || (meeting.location.startsWith('http') ? meeting.location : `https://${meeting.location}`)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white transition hover:bg-emerald-700 hover:shadow-lg"
                            >
                              <FiExternalLink /> Open Meeting
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </main>
        </div>
      </div>

      {/* Schedule Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className={`${surface} w-full max-w-lg rounded-3xl p-8 shadow-2xl animate-in zoom-in-95 duration-200`}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">Schedule Session</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition">✕</button>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-1">Meeting Title</label>
                <input 
                  required
                  type="text" 
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800/50"
                  value={newMeeting.title}
                  onChange={(e) => setNewMeeting({...newMeeting, title: e.target.value})}
                  placeholder="e.g., Career Guidance Session"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-1">Date</label>
                  <input 
                    required
                    type="date" 
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800/50"
                    value={newMeeting.meetingDate}
                    onChange={(e) => setNewMeeting({...newMeeting, meetingDate: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">Mentor Enrollment</label>
                  <input 
                    required
                    type="text" 
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800/50"
                    value={newMeeting.mentorEnrollment}
                    onChange={(e) => setNewMeeting({...newMeeting, mentorEnrollment: e.target.value})}
                    placeholder="AL-202X-XXX"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-1">Start Time</label>
                  <input 
                    required
                    type="time" 
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800/50"
                    value={newMeeting.startTime}
                    onChange={(e) => setNewMeeting({...newMeeting, startTime: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">End Time</label>
                  <input 
                    required
                    type="time" 
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800/50"
                    value={newMeeting.endTime}
                    onChange={(e) => setNewMeeting({...newMeeting, endTime: e.target.value})}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1">Meeting Link / Location</label>
                <input 
                  type="text" 
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800/50"
                  value={newMeeting.location}
                  onChange={(e) => setNewMeeting({...newMeeting, location: e.target.value})}
                  placeholder="Paste Zoom/Google Meet link here"
                />
                <p className="mt-1 text-[10px] text-slate-400">
                  Tip: Use a Zoom link to enable the "Join" button in your calendar.
                </p>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1">Meeting Link (Direct URL)</label>
                <input 
                  type="text" 
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800/50"
                  value={newMeeting.meetingLink}
                  onChange={(e) => setNewMeeting({...newMeeting, meetingLink: e.target.value})}
                  placeholder="https://zoom.us/j/..."
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1">Topic / Notes</label>
                <textarea 
                  rows="3"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800/50 resize-none"
                  value={newMeeting.description}
                  onChange={(e) => setNewMeeting({...newMeeting, description: e.target.value})}
                  placeholder="What would you like to discuss?"
                ></textarea>
              </div>

              <button 
                type="submit"
                className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-500/30 transition hover:bg-emerald-700"
              >
                Schedule Now
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
