import { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiRequest } from '../config/api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

const TOKEN_KEY = 'elegance_token';
const USER_KEY = 'elegance_user';

export function AuthProvider({ children }) {
  const [token, setToken] = useState('');
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    // Always start unauthenticated so Sign In / Sign Up is shown first on app launch
    (async () => {
      try {
        await Promise.all([
          AsyncStorage.removeItem(TOKEN_KEY),
          AsyncStorage.removeItem(USER_KEY),
        ]);
      } catch (err) {
        console.warn('Session reset warning:', err);
      } finally {
        setAuthLoading(false);
      }
    })();
  }, []);

  const saveSession = async (newToken, newUser) => {
    setToken(newToken);
    setUser(newUser);
    await Promise.all([
      AsyncStorage.setItem(TOKEN_KEY, newToken),
      AsyncStorage.setItem(USER_KEY, JSON.stringify(newUser)),
    ]);
  };

  const login = async (email, password) => {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: email.trim(), password }),
    });

    const receivedUser = data.user || {
      name: data.name || email.split('@')[0],
      email: data.email || email,
      role: data.role || 'client',
    };

    await saveSession(data.token, receivedUser);
    return receivedUser;
  };

  const register = async (name, email, password, role = 'client') => {
    const data = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
      }),
    });

    const receivedUser = data.user || {
      name: data.name || name,
      email: data.email || email,
      role: data.role || role,
    };

    await saveSession(data.token, receivedUser);
    return receivedUser;
  };

  const logout = async () => {
    setToken('');
    setUser(null);
    await Promise.all([
      AsyncStorage.removeItem(TOKEN_KEY),
      AsyncStorage.removeItem(USER_KEY),
    ]);
  };

  const isSeller = Boolean(user && (user.role === 'seller' || user.role === 'admin'));
  const isClient = Boolean(user && user.role === 'client');

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        authLoading,
        isSeller,
        isClient,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
