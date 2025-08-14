import React, { createContext, useState, useEffect } from "react";
import * as SecureStore from "expo-secure-store";
import API from "../utils/api";

interface AuthContextProps {
  user: any;
  accessToken: string | null;
  refreshToken: string | null;
  login: (access: string, refresh: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextProps>({
  user: null,
  accessToken: null,
  refreshToken: null,
  login: async () => {},
  logout: async () => {},
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const storedAccess = await SecureStore.getItemAsync("accessToken");
      const storedRefresh = await SecureStore.getItemAsync("refreshToken");
      if (storedAccess) setAccessToken(storedAccess);
      if (storedRefresh) setRefreshToken(storedRefresh);
    })();
  }, []);

  const login = async (access: string, refresh: string) => {
    await SecureStore.setItemAsync("accessToken", access);
    await SecureStore.setItemAsync("refreshToken", refresh);
    setAccessToken(access);
    setRefreshToken(refresh);
  };

  const logout = async () => {
    try {
      if (refreshToken) {
        await API.post("/auth/logout", { refreshToken });
      }
    } catch (error) {
      if (error instanceof Error) {
        console.error("Logout API error:", error.message);
      } else if (
        typeof error === "object" &&
        error !== null &&
        "response" in error
      ) {
        console.error("Logout API error:", (error as any).response?.data);
      } else {
        console.error("Unknown logout error", error);
      }
    } finally {
      await SecureStore.deleteItemAsync("accessToken");
      await SecureStore.deleteItemAsync("refreshToken");
      setAccessToken(null);
      setRefreshToken(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{ user: null, accessToken, refreshToken, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};
