import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Heart, MessageSquare, Share2, MoreHorizontal } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { engagementApi } from '../api/engagement';
import { useLikePost } from '../hooks/useLikes';
import CommentSection from './engagement/CommentSection';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

const PostCard = ({ post, onDelete }) => {
  const [showComments, setShowComments] = useState(false);
  const { userType, user } = useAuth();
  const { mutate: toggleLike } = useLikePost(post.id);

  // Fetch real-time likes/count (cached by TanStack Query)
  const { data: engagement } = useQuery({
    queryKey: ['post-engagement', post.id],
    queryFn: async () => {
      const [likedData, countData] = await Promise.all([
        engagementApi.getLikedStatus(post.id),
        engagementApi.getLikeCount(post.id)
      ]);
      return { liked: likedData.liked, likeCount: countData };
    },
    initialData: { liked: false, likeCount: post.likeCount || 0 },
    staleTime: 30000,
  });

  const authorName = post.alumni?.fullName || post.alumni?.name || 'Alumni contributor';
  const authorHeadline = post.alumni?.designation || post.alumni?.currentCompany || 'Community mentor';
  const isOwnPost = userType === 'alumni' && post.alumni?.id === user?.id;

  const handleLike = () => {
    toggleLike(engagement.liked);
  };

  return (
    <article className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden transition-all hover:shadow-md">
      {/* Header */}
      <div className="p-4 flex items-start gap-3">
        <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg ring-2 ring-gray-50 dark:ring-gray-800">
           {authorName[0]}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <h3 className="font-bold text-gray-900 dark:text-gray-100 truncate">{authorName}</h3>
            <span className="text-gray-400 text-xs">•</span>
            <span className="text-gray-500 text-xs whitespace-nowrap">
              {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
            </span>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{authorHeadline}</p>
        </div>
        
        {isOwnPost ? (
          <button
            onClick={() => onDelete(post.id)}
            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-all"
          >
            <MoreHorizontal className="w-5 h-5" />
          </button>
        ) : (
          <button className="text-blue-600 dark:text-blue-400 font-bold text-sm hover:bg-blue-50 dark:hover:bg-blue-900/20 px-3 py-1.5 rounded-full transition-all">
            + Follow
          </button>
        )}
      </div>

      {/* Content */}
      <div className="px-4 pb-2">
        <p className="text-slate-800 dark:text-slate-200 text-sm leading-relaxed whitespace-pre-wrap">
          {post.content}
        </p>
      </div>

      {/* Media */}
      {post.mediaUrl && (
        <div className="relative mt-2 bg-gray-100 dark:bg-black overflow-hidden flex items-center justify-center">
          {post.mediaUrl.match(/\.(mp4|webm|ogg)$/i) ? (
            <video src={post.mediaUrl} controls className="max-h-[500px] w-full object-contain" />
          ) : (
            <img src={post.mediaUrl} alt="Post content" className="max-h-[500px] w-full object-contain" />
          )}
        </div>
      )}

      {/* Engagement Stats */}
      <div className="px-4 py-2 border-b border-gray-50 dark:border-gray-800 flex justify-between text-xs text-gray-500">
        <div className="flex items-center gap-1">
          {engagement.likeCount > 0 && (
            <>
              <div className="flex -space-x-1">
                {[...Array(Math.min(3, engagement.likeCount))].map((_, i) => (
                  <div key={i} className={`w-4 h-4 rounded-full border border-white dark:border-slate-900 flex items-center justify-center text-[8px] bg-red-500 text-white`}>
                    <Heart className="w-2 h-2 fill-current" />
                  </div>
                ))}
              </div>
              <span className="ml-1 hover:underline cursor-pointer">{engagement.likeCount} likes</span>
            </>
          )}
        </div>
        <div className="flex gap-3">
          <span className="hover:underline cursor-pointer">{post.commentCount || 0} comments</span>
          <span className="hover:underline cursor-pointer">0 shares</span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center p-1 px-4 justify-between">
        <button
          onClick={handleLike}
          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg transition-all ${
            engagement.liked 
              ? 'text-red-500 bg-red-50/50 dark:bg-red-500/10' 
              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
          }`}
        >
          <Heart className={`w-5 h-5 ${engagement.liked ? 'fill-current' : ''}`} />
          <span className="text-sm font-semibold">Like</span>
        </button>
        
        <button
          onClick={() => setShowComments(!showComments)}
          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg transition-all ${
            showComments 
              ? 'text-blue-500 bg-blue-50/50 dark:bg-blue-500/10' 
              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
          }`}
        >
          <MessageSquare className="w-5 h-5" />
          <span className="text-sm font-semibold">Comment</span>
        </button>

        <button className="flex-1 flex items-center justify-center gap-2 py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-all">
          <Share2 className="w-5 h-5" />
          <span className="text-sm font-semibold">Share</span>
        </button>
      </div>

      {/* Expandable Comment Section */}
      <AnimatePresence>
        {showComments && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <CommentSection 
              postId={post.id} 
              onCommentAdded={() => {}} // Could be used for specific analytics
            />
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
};

export default React.memo(PostCard);
