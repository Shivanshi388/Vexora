import { createContext, useContext, useState, useEffect } from 'react';
import { DEMO_USERS } from '../data/demoData';
import { checkBackendHealth } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('vexora_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [apiMode, setApiMode] = useState('demo');

  useEffect(() => {
    checkBackendHealth().then((online) => {
      setApiMode(online ? 'live' : 'demo');
    });
  }, []);

  const loginUser = (userObj, mode = 'demo') => {
    setUser(userObj);
    setApiMode(mode);
    localStorage.setItem('vexora_user', JSON.stringify(userObj));
  };

  const quickSwitchRole = (role) => {
    const demoUser = DEMO_USERS[role] || DEMO_USERS.business;
    loginUser(demoUser, apiMode);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('vexora_user');
    localStorage.removeItem('vexora_token');
  };

  return (
    <AuthContext.Provider
      value={{ user, apiMode, setApiMode, loginUser, quickSwitchRole, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

