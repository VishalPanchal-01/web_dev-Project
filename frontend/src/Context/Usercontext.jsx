import { createContext, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../api';

export const dataContext = createContext(null);
export const useUser = () => useContext(dataContext);

export default function Usercontext({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ppr_user'));
    } catch {
      return null;
    }
  });
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    if (localStorage.getItem('ppr_token')) {
      apiRequest('/auth/me')
        .then(({ user: freshUser }) => {
          setUser(freshUser);
          localStorage.setItem('ppr_user', JSON.stringify(freshUser));
        })
        .catch(() => {
          localStorage.removeItem('ppr_token');
          localStorage.removeItem('ppr_user');
          setUser(null);
        })
        .finally(() => setAuthLoading(false));
    } else {
      setAuthLoading(false);
    }
  }, []);

  const saveSession = ({ token, user: nextUser }) => {
    localStorage.setItem('ppr_token', token);
    localStorage.setItem('ppr_user', JSON.stringify(nextUser));
    setUser(nextUser);
  };

  const updateUser = nextUser => {
    localStorage.setItem('ppr_user', JSON.stringify(nextUser));
    setUser(nextUser);
  };

  const toggleFavorite = async listingId => {
    const data = await apiRequest(`/auth/favorites/${listingId}`, { method: 'POST' });
    setUser(prev => {
      if (!prev) return prev;
      const updated = { ...prev, favorites: data.favorites };
      localStorage.setItem('ppr_user', JSON.stringify(updated));
      return updated;
    });
    return data;
  };

  const logout = () => {
    localStorage.removeItem('ppr_token');
    localStorage.removeItem('ppr_user');
    setUser(null);
  };

  return (
    <dataContext.Provider
      value={{ user, setUser, saveSession, updateUser, toggleFavorite, logout, authLoading }}
    >
      {children}
    </dataContext.Provider>
  );
}
