import { createContext, useContext, useState } from 'react';
import { studentApi } from '../api/studentApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('dcc_student_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => localStorage.getItem('dcc_student_token'));

  function persistSession(jwtToken, userData) {
    localStorage.setItem('dcc_student_token', jwtToken);
    localStorage.setItem('dcc_student_user', JSON.stringify(userData));
    setToken(jwtToken);
    setUser(userData);
  }

  async function login(mobile, password) {
    const res = await studentApi.login({ mobile, password });
    persistSession(res.data.token, res.data.user);
    return res.data.user;
  }

  async function register(payload) {
    const res = await studentApi.register(payload);
    persistSession(res.data.token, res.data.user);
    return res.data.user;
  }

  function updateUserLocal(updated) {
    localStorage.setItem('dcc_student_user', JSON.stringify(updated));
    setUser(updated);
  }

  function logout() {
    localStorage.removeItem('dcc_student_token');
    localStorage.removeItem('dcc_student_user');
    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token && user),
        login,
        register,
        updateUserLocal,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
