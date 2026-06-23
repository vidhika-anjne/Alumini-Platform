import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { engagementApi } from '../api/engagement';

export const useComments = (postId) => {
  const queryClient = useQueryClient();

  // Fetch comments with cursor pagination
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading
  } = useInfiniteQuery({
    queryKey: ['comments', postId],
    queryFn: ({ pageParam = null }) => engagementApi.fetchComments(postId, pageParam),
    getNextPageParam: (lastPage) => lastPage.hasMore ? lastPage.nextCursor : undefined,
    enabled: false, // Don't fetch until expanded
  });

  // Add Comment
  const addComment = useMutation({
    mutationFn: (content) => engagementApi.createComment(postId, { content }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', postId] });
      queryClient.invalidateQueries({ queryKey: ['post-engagement', postId] });
    }
  });

  // Delete Comment
  const deleteComment = useMutation({
    mutationFn: (commentId) => engagementApi.deleteComment(commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', postId] });
      queryClient.invalidateQueries({ queryKey: ['post-engagement', postId] });
    }
  });

  // Edit Comment
  const editComment = useMutation({
    mutationFn: ({ commentId, content }) => engagementApi.updateComment(commentId, { content }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', postId] });
    }
  });

  return {
    comments: data?.pages.flatMap(page => page.comments) || [],
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    addComment,
    deleteComment,
    editComment
  };
};
