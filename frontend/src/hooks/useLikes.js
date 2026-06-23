import { useMutation, useQueryClient } from '@tanstack/react-query';
import { engagementApi } from '../api/engagement';

export const useLikePost = (postId) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (liked) => liked ? engagementApi.unlikePost(postId) : engagementApi.likePost(postId),
    // Optimistic Update
    onMutate: async (currentlyLiked) => {
      // Cancel refetches so they don't overwrite optimistic update
      await queryClient.cancelQueries({ queryKey: ['post-engagement', postId] });
      await queryClient.cancelQueries({ queryKey: ['posts'] });

      // Snapshot previous value
      const previousEngagement = queryClient.getQueryData(['post-engagement', postId]);

      // Optimistically update the engagement status
      queryClient.setQueryData(['post-engagement', postId], (old) => ({
        ...old,
        liked: !currentlyLiked,
        likeCount: currentlyLiked ? (old?.likeCount || 1) - 1 : (old?.likeCount || 0) + 1
      }));

      return { previousEngagement };
    },
    onError: (err, variables, context) => {
      // Rollback to previous state
      if (context?.previousEngagement) {
        queryClient.setQueryData(['post-engagement', postId], context.previousEngagement);
      }
    },
    onSettled: () => {
      // Sync with server
      queryClient.invalidateQueries({ queryKey: ['post-engagement', postId] });
    }
  });
};
