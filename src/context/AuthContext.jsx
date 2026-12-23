import { createContext, useContext, useState } from 'react';
import { studentApi } from '../api/studentApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('dcc_student_user');
      if (!saved) return null;
      const parsed = JSON.parse(saved);
      if (parsed?.role && parsed.role !== 'student') {
        localStorage.removeItem('dcc_student_token');
        localStorage.removeItem('dcc_student_user');
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => {
    const savedUser = localStorage.getItem('dcc_student_user');
    if (!savedUser) return null;
    return localStorage.getItem('dcc_student_token');
  });

  function persistSession(jwtToken, userData) {
    localStorage.setItem('dcc_student_token', jwtToken);
    localStorage.setItem('dcc_student_user', JSON.stringify(userData));
    setToken(jwtToken);
    setUser(userData);
  }

  async function login(mobile, password) {
    const res = await studentApi.login({ mobile, password });
    const loggedInUser = res.data.user;
    if (loggedInUser.role !== 'student') {
      throw new Error('Only student accounts can log in here. Use the Admin Panel for admin login.');
    }
    persistSession(res.data.token, loggedInUser);
    return loggedInUser;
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
