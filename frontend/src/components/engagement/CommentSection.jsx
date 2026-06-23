import React, { useEffect } from 'react';
import CommentInput from './CommentInput';
import CommentItem from './CommentItem';
import { useComments } from '../../hooks/useComments';
import { Loader2, MessageSquare } from 'lucide-react';

const CommentSection = ({ postId, onCommentAdded }) => {
  const {
    comments,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    addComment,
    deleteComment,
    editComment
  } = useComments(postId);

  // Auto load first page on mount
  useEffect(() => {
    fetchNextPage();
  }, [fetchNextPage]);

  const handleAddComment = async (content) => {
    await addComment.mutateAsync(content);
    if (onCommentAdded) onCommentAdded();
  };

  const handleUpdateComment = (commentId, content) => {
    editComment.mutate({ commentId, content });
  };

  const handleDeleteComment = (commentId) => {
    if (window.confirm('Delete this comment?')) {
      deleteComment.mutate(commentId);
    }
  };

  return (
    <div className="flex flex-col border-t border-gray-100 dark:border-gray-800 bg-gray-50/30 dark:bg-gray-900/10">
      {/* Comment List */}
      <div className="flex flex-col max-h-[500px] overflow-y-auto">
        {isLoading && !comments.length ? (
          <div className="flex justify-center p-8">
            <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
          </div>
        ) : comments.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-8 text-gray-500 dark:text-gray-400">
            <MessageSquare className="w-10 h-10 mb-2 opacity-20" />
            <p className="text-sm italic">Be the first to comment!</p>
          </div>
        ) : (
          <div className="flex flex-col py-2">
            {comments.map((comment) => (
              <CommentItem 
                key={comment.id} 
                comment={comment}
                onDelete={handleDeleteComment}
                onUpdate={handleUpdateComment}
              />
            ))}
            
            {hasNextPage && (
              <button
                onClick={() => fetchNextPage()}
                disabled={isFetchingNextPage}
                className="mt-2 text-xs font-semibold text-blue-500 hover:text-blue-600 dark:text-blue-400 dark:hover:text-blue-300 p-2 transition-colors disabled:opacity-50"
              >
                {isFetchingNextPage ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="w-3 h-3 animate-spin" /> Loading more...
                  </span>
                ) : (
                  'Load more comments'
                )}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Input */}
      <CommentInput 
        onSubmit={handleAddComment} 
        isLoading={addComment.isLoading} 
      />
    </div>
  );
};

export default React.memo(CommentSection);
