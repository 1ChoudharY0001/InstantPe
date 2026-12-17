
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import { authAPI } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Existing sensitive-data protection
  const [unlockedItems, setUnlockedItems] = useState([]);

  // Backend authentication
  const [token, setToken] = useState(
    () => localStorage.getItem("authToken")
  );

  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  function isUnlocked(itemId) {
    return unlockedItems.includes(itemId);
  }

  function unlock(itemId) {
    setUnlockedItems((previous) =>
      previous.includes(itemId)
        ? previous
        : [...previous, itemId]
    );
  }

  function lock(itemId) {
    setUnlockedItems((previous) =>
      previous.filter((id) => id !== itemId)
    );
  }

  function lockAll() {
    setUnlockedItems([]);
  }

  // Verify an existing token when the application loads
  useEffect(() => {
    let active = true;

    async function loadCurrentUser() {
      if (!token) {
        setAuthLoading(false);
        return;
      }

      try {
        const currentUser = await authAPI.getCurrentUser();

        if (active) {
          setUser(currentUser);
        }
      } catch (error) {
        localStorage.removeItem("authToken");

        if (active) {
          setToken(null);
          setUser(null);
        }
      } finally {
        if (active) {
          setAuthLoading(false);
        }
      }
    }

    loadCurrentUser();

    return () => {
      active = false;
    };
  }, [token]);

  async function login(credentials) {
    const response = await authAPI.login(credentials);

    localStorage.setItem("authToken", response.token);

    setUser({
      id: response.id,
      fullName: response.fullName,
      mobileNumber: response.mobileNumber,
    });

    setToken(response.token);
    lockAll();

    return response;
  }

  async function register(userData) {
    return await authAPI.register(userData);
  }

  async function logout() {
    try {
      if (token) {
        await authAPI.logout();
      }
    } finally {
      localStorage.removeItem("authToken");
      setToken(null);
      setUser(null);
      lockAll();
    }
  }

  function updateUser(updatedUser) {
  setUser((previous) => ({
    ...previous,
    ...updatedUser,
  }));
}
  return (
    <AuthContext.Provider
      value={{
  isUnlocked,
  unlock,
  lock,
  lockAll,

  user,
  token,
  isAuthenticated: Boolean(token && user),
  authLoading,
  login,
  register,
  logout,
  updateUser,
}}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
