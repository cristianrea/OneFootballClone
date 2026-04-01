import api from './api';

export const authService = {
  register: async (name, email, password) => {
    const response = await api.post('/auth/register', { name, email, password });
    return response.data;
  },

  login: async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },

  getProfile: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },
};

export const itemService = {
  getAll: async (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.category) params.append('category', filters.category);
    if (filters.status) params.append('status', filters.status);
    if (filters.sort) params.append('sort', filters.sort);

    const response = await api.get(`/items?${params.toString()}`);
    return response.data;
  },

  getStats: async () => {
    const response = await api.get('/items/stats');
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/items/${id}`);
    return response.data;
  },

  create: async (itemData) => {
    const response = await api.post('/items', itemData);
    return response.data;
  },

  update: async (id, itemData) => {
    const response = await api.put(`/items/${id}`, itemData);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/items/${id}`);
    return response.data;
  },
};

export const sportsService = {
  getMatches: async () => {
    const response = await api.get('/sports/matches');
    return response.data;
  },

  getMatchById: async (id) => {
    const response = await api.get(`/sports/matches/${id}`);
    return response.data;
  },

  getNews: async () => {
    const response = await api.get('/sports/news');
    return response.data;
  },

  toggleFavorite: async (matchId) => {
    const response = await api.post('/sports/favorites', { matchId });
    return response.data;
  },

  toggleFavoriteLeague: async (leagueId) => {
    const response = await api.post('/sports/favorite-leagues', { leagueId });
    return response.data;
  },

  toggleFavoriteTeam: async (teamName) => {
    const response = await api.post('/sports/favorite-teams', { teamName });
    return response.data;
  },
};
