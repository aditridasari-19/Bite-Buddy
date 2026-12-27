import axios from 'axios';

// Uses VITE_API_URL in production (e.g., https://bitebuddy-api.onrender.com/api)
// and falls back to http://localhost:8080/api during local development.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;
