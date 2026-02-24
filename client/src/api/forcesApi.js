import axios from 'axios';

// Create an instance with base configuration
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const forcesApi = {
  /**
   * Fetches forces by parent ID.
   * Requirement: Incremental loading.
   */
  getForces: async (parentId = null) => {
    const response = await apiClient.get('/forces', {
      params: { parentId: parentId === null ? 'null' : parentId }
    });
    return response.data;
  },

  /**
   * Performs text-based search.
   * Requirement: Return full path.
   */
  search: async (query, limit = 5, offset = 0) => {
    const response = await apiClient.get('/search', {
      params: { q: query, limit, offset }
    });
    return response.data;
  }
};