import axios from 'axios';

const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL}/api/`,
});

// Add a request interceptor to include the auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Add a response interceptor to handle token expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Force logout if token is invalid/expired
      localStorage.removeItem('user');
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');

      // We use window.location because api.js is not a React component
      if (!window.location.pathname.includes('/login') && window.location.pathname !== '/') {
        window.location.href = '/login?expired=true';
      }
    }
    return Promise.reject(error);
  }
);

// Auth Endpoints
export const register = (data) => api.post('auth/register/', data);
export const verifyOtp = (data) => api.post('auth/verify-otp/', data);
export const forgotPassword = (data) => api.post('auth/forgot-password/', data);
export const verifyResetOtp = (data) => api.post('auth/verify-reset-otp/', data);
export const resetPassword = (data) => api.post('auth/reset-password/', data);
export const login = (data) => api.post('auth/login/', data);
export const googleLogin = (data) => api.post('auth/google-login/', data);
export const logout = (data) => api.post('auth/logout/', data);

// Profile Endpoints
export const getProfile = () => api.get('profile/');
export const updateProfile = (data) => {
  const isFormData = data instanceof FormData;
  return api({
    method: 'put',
    url: 'profile/',
    data: data,
    headers: isFormData ? {} : { 'Content-Type': 'application/json' }
  });
};

// Autocomplete Endpoints
export const searchSkills = (query) => api.get(`skills/?search=${query}`);
export const searchStacks = (query) => api.get(`stacks/?search=${query}`);

// Platforms & Reviews Endpoints
export const getPlatforms = () => api.get('platforms/');
export const getPlatformDetail = (id) => api.get(`platforms/${id}/`);
export const createReview = (data) => api.post('platforms/review/', data);
export const deleteReview = (id) => api.delete(`platforms/review/${id}/delete/`);
export const updateReview = (id, data) => api.put(`platforms/review/${id}/update/`, data);
export const postPlatformReaction = (data) => api.post('platforms/platform-reaction/', data);

// Resume Tools Endpoints
export const getResumeTools = () => api.get('resume-tools/');
export const getResumeToolDetail = (id) => api.get(`resume-tools/${id}/`);
export const createResumeToolReview = (data) => api.post('resume-tools/review/', data);
export const deleteResumeToolReview = (id) => api.delete(`resume-tools/review/${id}/delete/`);
export const updateResumeToolReview = (id, data) => api.put(`resume-tools/review/${id}/update/`, data);
export const postResumeToolReaction = (data) => api.post('resume-tools/reaction/', data);

// Dashboard & Activity Endpoints
export const getUserDashboard = () => api.get('user/dashboard/');
export const logActivity = (data) => api.post('activities/log/', data);

// Notification Endpoints
export const getNotifications = () => api.get('community/user-notifications/');
export const markNotificationSeen = (id) => api.post(`community/user-notifications/${id}/seen/`, {});
export const searchRAG = (query, type = '') => {
  const url = type ? `search/?q=${query}&type=${type}` : `search/?q=${query}`;
  return api.get(url);
};

export default api;
