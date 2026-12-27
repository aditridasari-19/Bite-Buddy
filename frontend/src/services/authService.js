import api from './api';

export async function registerStudent(data) {
  const response = await api.post('/auth/register', data);
  return response.data;
}

export async function loginStudent(email, password) {
  const response = await api.post('/auth/login', { email, password });
  return response.data;
}

export async function updateStudentProfile(userId, data) {
  const response = await api.put(`/users/${userId}`, data);
  return response.data;
}
