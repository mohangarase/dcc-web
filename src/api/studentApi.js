import apiClient from './client';

export const studentApi = {
  // Auth
  register: (payload) => apiClient.post('/auth/register', payload).then((r) => r.data),
  login: (payload) => apiClient.post('/auth/login', payload).then((r) => r.data),
  refreshSession: () => apiClient.post('/auth/refresh').then((r) => r.data),
  forgotPassword: (payload) => apiClient.post('/auth/forgot-password', payload).then((r) => r.data),
  resetPassword: (payload) => apiClient.post('/auth/reset-password', payload).then((r) => r.data),

  // Student Profile
  getProfile: () => apiClient.get('/students/profile').then((r) => r.data.data),
  updateProfile: (formData) =>
    apiClient
      .put('/students/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data),
  changePassword: (payload) =>
    apiClient.put('/students/change-password', payload).then((r) => r.data),
  deleteAccount: (password) =>
    apiClient.delete('/students/account', { data: { password } }).then((r) => r.data),

  // Dashboard & Results
  getDashboard: () => apiClient.get('/results/dashboard').then((r) => r.data.data),
  getResults: () => apiClient.get('/results').then((r) => r.data.data),
  getResultById: (id) => apiClient.get(`/results/${id}`).then((r) => r.data.data),

  // Categories & Quizzes
  getCategories: () => apiClient.get('/categories').then((r) => r.data.data),
  getQuizzes: (params) => apiClient.get('/quizzes', { params }).then((r) => r.data.data),
  getQuizById: (id) => apiClient.get(`/quizzes/${id}`).then((r) => r.data.data),
  startQuiz: (id) => apiClient.post(`/quizzes/${id}/start`).then((r) => r.data.data),
  submitQuiz: (id, payload) => apiClient.post(`/quizzes/${id}/submit`, payload).then((r) => r.data),
  getQuizLeaderboard: (id) => apiClient.get(`/quizzes/${id}/leaderboard`).then((r) => r.data.data),
  getGlobalLeaderboard: () => apiClient.get('/leaderboard').then((r) => r.data.data),

  // Materials, Videos, Announcements, Notifications
  getStudyMaterials: (params) =>
    apiClient.get('/study-materials', { params }).then((r) => r.data.data),
  getVideos: (params) =>
    apiClient.get('/videos', { params }).then((r) => r.data.data),
  getSettings: () => apiClient.get('/settings').then((r) => r.data.data),
  getAnnouncements: () => apiClient.get('/announcements').then((r) => r.data.data),
  getNotifications: () => apiClient.get('/notifications').then((r) => r.data.data),
  markNotificationRead: (id) =>
    apiClient.patch(`/notifications/${id}/read`).then((r) => r.data),
  markAllNotificationsRead: () =>
    apiClient.patch('/notifications/read-all').then((r) => r.data),

  // Public Computer Institute Website APIs
  getPublicHome: () => apiClient.get('/public/home').then((r) => r.data.data),
  getPublicCourses: () => apiClient.get('/public/courses').then((r) => r.data.data),
  getPublicCourseDetail: (slugOrId) =>
    apiClient.get(`/public/courses/${slugOrId}`).then((r) => r.data.data),
  getPublicBatches: (params) =>
    apiClient.get('/public/batches', { params }).then((r) => r.data.data),
  submitOnlineAdmission: (formData) =>
    apiClient
      .post('/public/admissions', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data),
  trackAdmission: (params) =>
    apiClient.get('/public/admissions/track', { params }).then((r) => r.data.data),
  getMyAcademics: () => apiClient.get('/students/my-academics').then((r) => r.data.data),

  // Typing Practice (Web Only)
  getTypingParagraphs: (params) =>
    apiClient.get('/typing/paragraphs', { params }).then((r) => r.data.data),
  submitTypingTest: (payload) =>
    apiClient.post('/typing/submit', payload).then((r) => r.data.data),
  getMyTypingResults: () =>
    apiClient.get('/typing/results').then((r) => r.data.data),

  // Live Classroom (WebRTC View-Only)
  getActiveLiveSessions: () =>
    apiClient.get('/live-sessions/active').then((r) => r.data.data),
  getLiveSession: (id) =>
    apiClient.get(`/live-sessions/${id}`).then((r) => r.data.data),
  joinLiveSession: (id, payload = {}) =>
    apiClient.post(`/live-sessions/${id}/join`, payload).then((r) => r.data.data),
  leaveLiveSession: (id, payload = {}) =>
    apiClient.post(`/live-sessions/${id}/leave`, payload).then((r) => r.data),
  sendLiveSignal: (id, payload) =>
    apiClient.post(`/live-sessions/${id}/signal`, payload).then((r) => r.data.data),
  pollLiveSignals: (id, peerId) =>
    apiClient
      .get(`/live-sessions/${id}/signals`, { params: { peerId } })
      .then((r) => r.data.data),
};
