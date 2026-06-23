import api from './client';

export const engagementApi = {
  // Likes
  likePost: (postId) => api.post(`/api/v1/posts/${postId}/like`).then(res => res.data),
  unlikePost: (postId) => api.delete(`/api/v1/posts/${postId}/like`).then(res => res.data),
  getLikedStatus: (postId) => api.get(`/api/v1/posts/${postId}/liked`).then(res => res.data),
  getLikeCount: (postId) => api.get(`/api/v1/posts/${postId}/likes/count`).then(res => res.data),

  // Comments
  fetchComments: (postId, cursor = null, limit = 10) => 
    api.get(`/api/v1/posts/${postId}/comments`, { params: { cursor, limit } }).then(res => res.data),
  
  createComment: (postId, data) => 
    api.post(`/api/v1/posts/${postId}/comments`, data).then(res => res.data),
  
  updateComment: (commentId, data) => 
    api.patch(`/api/v1/comments/${commentId}`, data).then(res => res.data),
  
  deleteComment: (commentId) => 
    api.delete(`/api/v1/comments/${commentId}`).then(res => res.data),
};
