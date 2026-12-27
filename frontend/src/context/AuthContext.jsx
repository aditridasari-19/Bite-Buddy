import React, { createContext, useContext, useState } from 'react';
import { loginStudent, registerStudent, updateStudentProfile } from '../services/authService';

const AuthContext = createContext();

// Stores the currently logged-in student in React state and localStorage.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('bitebuddy_user');
    return saved ? JSON.parse(saved) : null;
  });

  function saveUser(userData) {
    setUser(userData);
    localStorage.setItem('bitebuddy_user', JSON.stringify(userData));
  }

  async function login(email, password) {
    const userData = await loginStudent(email, password);
    saveUser(userData);
    return userData;
  }

  async function register(formData) {
    const userData = await registerStudent(formData);
    saveUser(userData);
    return userData;
  }

  async function updateProfile(formData) {
    if (!user) return null;
    const updated = await updateStudentProfile(user.id, formData);
    saveUser(updated);
    return updated;
  }

  function logout() {
    setUser(null);
    localStorage.removeItem('bitebuddy_user');
  }

  return (
    <AuthContext.Provider value={{ user, login, register, updateProfile, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
