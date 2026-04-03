/**
 * API Service
 * Centralized axios calls to backend
 */

import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 30000
});

// ─── Candidates ───────────────────────────────────────────────────────────────
export const registerCandidate = (data) => api.post('/candidates', data);
export const getCandidates     = (params) => api.get('/candidates', { params });
export const getCandidate      = (id) => api.get(`/candidates/${id}`);
export const deleteCandidate   = (id) => api.delete(`/candidates/${id}`);

// ─── Interview ────────────────────────────────────────────────────────────────
export const getQuestions      = (jobRole) => api.get(`/interview/questions/${jobRole}`);
export const submitInterview   = (id, data) => api.post(`/interview/${id}/submit`, data);
export const getInterviewScore = (id) => api.get(`/interview/${id}/score`);

// ─── Resume ───────────────────────────────────────────────────────────────────
export const uploadResume      = (id, formData) =>
  api.post(`/resume/${id}/upload`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
export const getResumeAnalysis = (id) => api.get(`/resume/${id}`);

// ─── Admin ────────────────────────────────────────────────────────────────────
export const getAdminStats       = () => api.get('/admin/stats');
export const getScoreDistribution= () => api.get('/admin/score-distribution');
export const getRecentCandidates = () => api.get('/admin/recent');

export default api;
