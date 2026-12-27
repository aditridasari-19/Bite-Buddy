import axios from 'axios';

// Single shared Axios instance so every service file uses the same backend URL.
const api = axios.create({
  baseURL: 'http://localhost:8080/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;
