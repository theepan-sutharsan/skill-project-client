"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { User, isAdmin } from "@/types/user";
import { loginUser, registerUser, RegisterPayload } from "@/services/auth";
import { getMe } from "@/services/user";

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  isAdmin: boolean;
  login: (userEmail: string, password: string) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  setUser: (user: User | null) => void;
}

const AuthContext = React.createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<User | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const router = useRouter();

  const persistUser = (nextUser: User | null) => {
    if (nextUser) {
      localStorage.setItem("user", JSON.stringify(nextUser));
    } else {
      localStorage.removeItem("user");
    }
    setUser(nextUser);
  };

  const refreshUser = async () => {
    const token = localStorage.getItem("access_token");
    if (!token) {
      persistUser(null);
      return;
    }
    const data = await getMe();
    persistUser(data.user);
  };

  React.useEffect(() => {
    const bootstrap = async () => {
      const storedToken = localStorage.getItem("access_token");
      if (!storedToken) {
        setIsLoading(false);
        return;
      }
      try {
        await refreshUser();
      } catch {
        localStorage.removeItem("access_token");
        localStorage.removeItem("user");
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };
    bootstrap();
  }, []);

  const login = async (userEmail: string, password: string) => {
    const data = await loginUser({ user_email: userEmail, password });
    localStorage.setItem("access_token", data.access_token);
    persistUser(data.user);
    router.push("/admin/dashboard");
  };

  const register = async (payload: RegisterPayload) => {
    const data = await registerUser(payload);
    localStorage.setItem("access_token", data.access_token);
    persistUser(data.user);
    router.push("/admin/dashboard");
  };

  const logout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    setUser(null);
    router.push("/auth/login");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAdmin: isAdmin(user),
        login,
        register,
        logout,
        refreshUser,
        setUser: persistUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
