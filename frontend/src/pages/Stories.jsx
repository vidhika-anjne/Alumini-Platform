import React, { useState } from 'react';
import { FiPlus, FiBookOpen, FiArrowLeft, FiAward, FiStar } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';

const SAMPLE_STORIES = [
  {
    id: 1,
    name: "Arjun Mehta",
    role: "SDE-2 @ Google",
    year: "Batch of 2020",
    title: "From College Projects to Silicon Valley",
    content: "My journey started in the college labs. The mentorship I received here was instrumental in cracking my interviews...",
    impact: "Placed at Google",
    upvotes: 245
  },
  {
    id: 2,
    name: "Priya Sharma",
    role: "Product Manager @ Amazon",
    year: "Batch of 2018",
    title: "Navigating Career Pivots",
    content: "I started in QA and moved to PM roles. It's all about continuous learning and staying connected with your network.",
    impact: "Shifted from Tech to Management",
    upvotes: 189
  }
];

export default function Stories() {
  const navigate = useNavigate();
  const [showForm, setShowForm] = useState(false);
  const [selectedStory, setSelectedStory] = useState(null);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <button 
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 transition-colors bg-white dark:bg-slate-900 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800"
          >
            <FiArrowLeft /> Back to Dashboard
          </button>
          <button 
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-xl font-bold shadow-lg shadow-indigo-600/20 transition-all active:scale-95"
          >
            <FiPlus /> Share Your Story
          </button>
        </div>

        <div className="space-y-2">
          <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">Success Stories</h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium">Inspiration from our global alumni network.</p>
        </div>

        {/* Full Story Modal */}
        {selectedStory && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-300">
            <div 
              className="bg-white dark:bg-slate-900 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-8 relative animate-in zoom-in-95 duration-300"
              onClick={(e) => e.stopPropagation()}
            >
              <button 
                onClick={() => setSelectedStory(null)}
                className="absolute top-6 right-6 h-10 w-10 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 transition-colors"
                aria-label="Close"
              >
                ✕
              </button>
              
              <div className="flex items-center gap-4 mb-8">
                <div className="h-16 w-16 rounded-2xl bg-indigo-600 flex items-center justify-center text-3xl shadow-lg shadow-indigo-600/20 text-white">
                  👤
                </div>
                <div>
                  <h2 className="text-2xl font-black text-slate-900 dark:text-white">{selectedStory.name}</h2>
                  <p className="text-indigo-600 dark:text-indigo-400 font-bold text-sm">{selectedStory.role}</p>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">{selectedStory.year}</p>
                </div>
              </div>

              <div className="inline-flex items-center gap-2 bg-emerald-50 dark:bg-emerald-500/10 px-4 py-1.5 rounded-full mb-6">
                <FiAward className="text-emerald-500" />
                <span className="text-xs font-black text-emerald-600 uppercase tracking-widest">{selectedStory.impact}</span>
              </div>

              <h3 className="text-3xl font-bold text-slate-900 dark:text-white mb-6 leading-tight">{selectedStory.title}</h3>
              
              <div className="prose dark:prose-invert max-w-none">
                <p className="text-slate-700 dark:text-slate-300 text-lg leading-relaxed whitespace-pre-wrap font-medium font-serif">
                  {selectedStory.content}
                </p>
              </div>

              <div className="mt-10 pt-8 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                 <div className="flex items-center gap-4">
                    <button className="flex items-center gap-2 bg-rose-50 dark:bg-rose-500/10 text-rose-600 px-5 py-2.5 rounded-2xl font-bold hover:bg-rose-100 transition-colors">
                      <FiStar /> {selectedStory.upvotes} Inspiration
                    </button>
                 </div>
                 <button 
                   onClick={() => setSelectedStory(null)}
                   className="text-slate-500 font-bold hover:text-indigo-600 transition-colors"
                 >
                   Close Story
                 </button>
              </div>
            </div>
          </div>
        )}

        {showForm && (
          <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-indigo-100 dark:border-slate-800 shadow-xl animate-in slide-in-from-top-4 duration-300">
            <h3 className="text-xl font-bold mb-6">Tell us your journey</h3>
            <div className="space-y-4">
              <input 
                type="text" 
                placeholder="Title of your story" 
                className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border-none focus:ring-2 focus:ring-indigo-500 outline-none"
              />
              <textarea 
                placeholder="Describe your journey, challenges, and success..." 
                rows="4"
                className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border-none focus:ring-2 focus:ring-indigo-500 outline-none"
              ></textarea>
              <div className="flex justify-end gap-3">
                <button onClick={() => setShowForm(false)} className="px-6 py-2 font-bold text-slate-500">Cancel</button>
                <button className="px-8 py-2 bg-indigo-600 text-white rounded-xl font-bold">Publish Story</button>
              </div>
            </div>
          </div>
        )}

        {/* Stories Grid */}
        <div className="grid md:grid-cols-2 gap-6">
          {SAMPLE_STORIES.map(story => (
            <div key={story.id} className="group bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 hover:border-indigo-500 transition-all hover:shadow-2xl hover:shadow-indigo-500/10">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-2xl bg-indigo-100 dark:bg-indigo-500/10 flex items-center justify-center text-xl">
                    👤
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white">{story.name}</h4>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">{story.year} • {story.role}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-500/10 px-3 py-1 rounded-full">
                  <FiAward className="text-emerald-500 text-xs" />
                  <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">{story.impact}</span>
                </div>
              </div>
              
              <h3 className="text-lg font-bold mb-2 group-hover:text-indigo-600 transition-colors">{story.title}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-3 mb-6 font-medium leading-relaxed">
                {story.content}
              </p>

              <div className="flex items-center justify-between pt-4 border-t border-slate-50 dark:border-slate-800">
                <button className="flex items-center gap-2 text-slate-400 hover:text-rose-500 transition-colors text-xs font-bold">
                  <FiStar /> {story.upvotes} Inspiration
                </button>
                <button 
                  onClick={() => setSelectedStory(story)}
                  className="text-indigo-600 text-xs font-black uppercase tracking-widest hover:underline active:scale-95 transition-all"
                >
                  Read Full Story
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
