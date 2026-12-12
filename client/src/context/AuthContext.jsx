import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [state, setState] = useState({ loading: true, user: null, error: null, expired: false });

  const refresh = useCallback(async () => {
    setState({ loading: true, user: null, error: null, expired: false });
    try {
      const user = await authService.me();
      setState({ loading: false, user, error: null, expired: false });
    } catch (error) {
      setState({ loading: false, user: null, error: error.response?.status === 401 ? null : error, expired: false });
    }
  }, []);

  useEffect(() => {
    refresh();
    function expire() {
      setState(previous => ({ ...previous, user: null, expired: true }));
    }
    window.addEventListener('applytrack:expired', expire);
    return () => window.removeEventListener('applytrack:expired', expire);
  }, [refresh]);

  async function signIn(data, register) {
    const user = await (register ? authService.register(data) : authService.login(data));
    setState({ loading: false, user, error: null, expired: false });
  }

  async function logout() {
    await authService.logout();
    setState({ loading: false, user: null, error: null, expired: false });
  }

  return <AuthContext.Provider value={{ ...state, refresh, signIn, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
