import api from '../api/client';

export interface ConnectionSuggestion {
  userId: string;
  name: string;
  profilePhoto?: string;
  branch: string;
  graduationYear: number;
  mutualConnections: number;
}

export const suggestionService = {
  getSuggestions: async (page = 0, size = 10): Promise<ConnectionSuggestion[]> => {
    const response = await api.get<ConnectionSuggestion[]>('/api/v1/connections/suggestions', {
      params: { page, size }
    });
    return response.data;
  },

  connect: async (receiverId: string): Promise<any> => {
    const response = await api.post(`/api/v1/connections/request/${receiverId}`);
    return response.data;
  },

  dismiss: async (suggestedUserId: string): Promise<any> => {
    const response = await api.post(`/api/v1/connections/dismiss/${suggestedUserId}`);
    return response.data;
  }
};
