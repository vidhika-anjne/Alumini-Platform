import React, { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { MoreHorizontal, Trash2, Edit2, Check, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const CommentItem = ({ comment, onDelete, onUpdate }) => {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(comment.content);
  const [showOptions, setShowOptions] = useState(false);

  const isOwner = user?.enrollmentNumber === comment.userId;

  const handleUpdate = () => {
    if (!editedContent.trim() || editedContent === comment.content) {
      setIsEditing(false);
      return;
    }
    onUpdate(comment.id, editedContent);
    setIsEditing(false);
  };

  return (
    <div className="flex gap-3 px-4 py-3 group hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-colors">
      <div className="flex-shrink-0">
        <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 text-xs font-bold ring-1 ring-gray-200 dark:ring-gray-700 overflow-hidden">
          {comment.userAvatar ? (
            <img src={comment.userAvatar} alt={comment.userName} className="w-full h-full object-cover" />
          ) : (
            comment.userName?.[0] || '?'
          )}
        </div>
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl px-4 py-2 relative">
          <div className="flex justify-between items-start gap-2">
            <div className="flex flex-col">
              <span className="text-sm font-bold text-gray-900 dark:text-gray-100 leading-tight">
                {comment.userName}
              </span>
              <span className="text-[10px] text-gray-500 dark:text-gray-400">
                {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
              </span>
            </div>
            
            {isOwner && !isEditing && (
              <div className="relative">
                <button 
                  onClick={() => setShowOptions(!showOptions)}
                  className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full transition-colors opacity-0 group-hover:opacity-100"
                >
                  <MoreHorizontal className="w-4 h-4 text-gray-500" />
                </button>
                
                {showOptions && (
                  <div className="absolute right-0 top-full mt-1 w-32 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl z-20 py-1 overflow-hidden">
                    <button 
                      onClick={() => { setIsEditing(true); setShowOptions(false); }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs text-gray-700 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-600 transition-colors"
                    >
                      <Edit2 className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button 
                      onClick={() => { onDelete(comment.id); setShowOptions(false); }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="mt-1">
            {isEditing ? (
              <div className="mt-2 flex flex-col gap-2">
                <textarea
                  value={editedContent}
                  onChange={(e) => setEditedContent(e.target.value)}
                  className="w-full bg-white dark:bg-gray-900 border border-blue-400 dark:border-blue-500 rounded-lg p-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                  rows={2}
                  autoFocus
                />
                <div className="flex justify-end gap-2">
                  <button onClick={() => setIsEditing(false)} className="p-1 text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full">
                    <X className="w-4 h-4" />
                  </button>
                  <button onClick={handleUpdate} className="p-1 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-full">
                    <Check className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-sm text-gray-800 dark:text-gray-200 whitespace-pre-wrap break-words">
                {comment.content}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default React.memo(CommentItem);
