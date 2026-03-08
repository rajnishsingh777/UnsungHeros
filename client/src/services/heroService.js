import API from './api';

export const authService = {
  register: (data) => API.post('/auth/register', data),
  login: (data) => API.post('/auth/login', data),
  logout: () => API.post('/auth/logout'),
  refreshToken: () => API.post('/auth/refresh-token'),
  getMe: () => API.get('/auth/me'),
};

export const heroService = {
  getAll: (params) => API.get('/heroes', { params }),
  getFeatured: () => API.get('/heroes/featured'),
  getToday: () => API.get('/heroes/today'),
  search: (q) => API.get(`/heroes/search?q=${q}`),
  getBySlug: (slug) => API.get(`/heroes/${slug}`),
  getByEra: (era) => API.get(`/heroes/era/${era}`),
  getByField: (field) => API.get(`/heroes/field/${field}`),
  getRelated: (id) => API.get(`/heroes/${id}/related`),
  incrementView: (id) => API.patch(`/heroes/${id}/view`),
  create: (data) => API.post('/heroes', data),
};

export const nominationService = {
  getAll: (params) => API.get('/nominations', { params }),
  getMy: () => API.get('/nominations/my'),
  getTrending: () => API.get('/nominations/trending'),
  getById: (id) => API.get(`/nominations/${id}`),
  create: (data) => API.post('/nominations', data),
  upvote: (id) => API.post(`/nominations/${id}/upvote`),
  downvote: (id) => API.post(`/nominations/${id}/downvote`),
  updateStatus: (id, data) => API.patch(`/nominations/${id}/status`, data),
};

export const voteService = {
  react: (heroId, data) => API.post(`/votes/${heroId}/react`, data),
  getReactions: (heroId) => API.get(`/votes/${heroId}/reactions`),
  getMyReactions: (heroId) => API.get(`/votes/${heroId}/my-reactions`),
};

export const commentService = {
  getAll: (heroId, params) => API.get(`/comments/hero/${heroId}`, { params }),
  create: (heroId, data) => API.post(`/comments/hero/${heroId}`, data),
  reply: (heroId, commentId, data) => API.post(`/comments/hero/${heroId}/reply/${commentId}`, data),
  like: (commentId) => API.post(`/comments/${commentId}/like`),
  delete: (commentId) => API.delete(`/comments/${commentId}`),
};

export const userService = {
  getProfile: (username) => API.get(`/users/profile/${username}`),
  updateProfile: (data) => API.put('/users/profile', data),
  addBookmark: (heroId) => API.post(`/users/bookmarks/${heroId}`),
  removeBookmark: (heroId) => API.delete(`/users/bookmarks/${heroId}`),
  getBookmarks: () => API.get('/users/bookmarks'),
  getLeaderboard: () => API.get('/users/leaderboard'),
};

export const statsService = {
  getOverview: () => API.get('/stats/overview'),
  getByField: () => API.get('/stats/by-field'),
  getByEra: () => API.get('/stats/by-era'),
  getByCountry: () => API.get('/stats/by-country'),
  getTrending: () => API.get('/stats/trending'),
};

export const adminService = {
  getDashboardStats: () => API.get('/admin/stats'),
  getAllUsers: () => API.get('/admin/users'),
  changeUserRole: (id, role) => API.patch(`/admin/users/${id}/role`, { role }),
  toggleBanUser: (id) => API.patch(`/admin/users/${id}/ban`),
  moderateComment: (id, action) => API.patch(`/admin/comments/${id}`, { action }),
};
