import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { get, post, storage, TOKEN_KEY } from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  const logout = useCallback(() => {
    storage.set(TOKEN_KEY, null);
    storage.set('cleancity_token', null);
    setUser(null);
  }, []);

  useEffect(() => {
    const existing = storage.get(TOKEN_KEY) || storage.get('cleancity_token');
    if (!existing) {
      setReady(true);
      return;
    }
    if (!storage.get(TOKEN_KEY) && storage.get('cleancity_token')) {
      storage.set(TOKEN_KEY, storage.get('cleancity_token'));
    }
    get('/auth/me')
      .then(setUser)
      .catch(() => {
        storage.set(TOKEN_KEY, null);
        storage.set('cleancity_token', null);
      })
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    window.addEventListener('nagarswach:logout', logout);
    window.addEventListener('cleancity:logout', logout);
    return () => {
      window.removeEventListener('nagarswach:logout', logout);
      window.removeEventListener('cleancity:logout', logout);
    };
  }, [logout]);

  const login = useCallback(async (email, password, role) => {
    const { token, user } = await post('/auth/login', { email, password, role });
    storage.set(TOKEN_KEY, token);
    setUser(user);
    return user;
  }, []);

  const register = useCallback(async (data) => {
    const { token, user } = await post('/auth/register', data);
    storage.set(TOKEN_KEY, token);
    setUser(user);
    return user;
  }, []);

  const value = useMemo(() => {
    const role = user?.role;
    return {
      user,
      ready,
      login,
      register,
      logout,
      setUser,
      // Master data (wards, plants, landfills, fleet) is managed by admins & supervisors.
      canManage: role === 'admin' || role === 'supervisor',
      // Operational records can be entered by every staff role.
      canRecord: !!role && role !== 'citizen',
      canDeleteRecords: role === 'admin' || role === 'supervisor',
      isAdmin: role === 'admin',
    };
  }, [user, ready, login, register, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
