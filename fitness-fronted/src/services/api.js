import axios from 'axios';

const API_URL = 'http://localhost:8080/api'; 
const AI_SERVICE_URL = 'http://localhost:8083/api/recommendations/activity'; 

const api = axios.create({ baseURL: API_URL });

// टोकनसाठी इंटरसेप्टर
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers['Authorization'] = `Bearer ${token}`;
    return config;
});

export const getActivities = () => api.get('/activities');
export const addActivity = (data) => api.post('/activities', data);
export const getActivityById = (id) => api.get(`/activities/${id}`);

// AI Service Call - थेट पोर्ट 8083 वर
export const getActivitiesDetail = (id) => axios.get(`${AI_SERVICE_URL}/${id}`, {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
});