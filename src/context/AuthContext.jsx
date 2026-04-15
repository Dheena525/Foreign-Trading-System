import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('easyfx_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [kycStatus, setKycStatus] = useState(() => {
    return localStorage.getItem('easyfx_kyc') || 'not_started';
  });

  useEffect(() => {
    if (user) localStorage.setItem('easyfx_user', JSON.stringify(user));
    else localStorage.removeItem('easyfx_user');
  }, [user]);

  useEffect(() => {
    localStorage.setItem('easyfx_kyc', kycStatus);
  }, [kycStatus]);

  const register = useCallback((userData) => {
    const newUser = {
      id: Date.now().toString(),
      name: userData.name,
      email: userData.email,
      country: userData.country,
      createdAt: new Date().toISOString(),
      token: 'mock-jwt-' + Math.random().toString(36).substr(2, 16)
    };
    setUser(newUser);
    return newUser;
  }, []);

  const login = useCallback((email, password) => {
    const saved = localStorage.getItem('easyfx_user');
    if (saved) {
      const u = JSON.parse(saved);
      if (u.email === email) {
        setUser(u);
        return u;
      }
    }
    // Mock login: any credentials work
    const mockUser = {
      id: Date.now().toString(),
      name: email.split('@')[0],
      email,
      country: 'US',
      createdAt: new Date().toISOString(),
      token: 'mock-jwt-' + Math.random().toString(36).substr(2, 16)
    };
    setUser(mockUser);
    return mockUser;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setKycStatus('not_started');
    localStorage.removeItem('easyfx_user');
    localStorage.removeItem('easyfx_kyc');
  }, []);

  const startKyc = useCallback(() => {
    setKycStatus('pending');
    // Simulate approval after 3 seconds
    setTimeout(() => {
      setKycStatus('approved');
    }, 3000);
  }, []);

  return (
    <AuthContext.Provider value={{ user, kycStatus, register, login, logout, startKyc }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
