import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const ADMIN_EMAIL = "admin@example.com";
const ADMIN_PASSWORD = "123456";
const AUTH_STORAGE_KEY = "hanux_crm_auth_session";

type AuthSession = {
  email: string;
  displayName: string;
  agentId: string;
  role: "admin" | "agent";
  isAuthenticated: boolean;
};

type AuthContextValue = {
  isReady: boolean;
  session: AuthSession | null;
  signIn: (email: string, password: string) => Promise<boolean>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isReady, setIsReady] = useState(false);
  const [session, setSession] = useState<AuthSession | null>(null);

  useEffect(() => {
    async function loadSession() {
      try {
        const storedSession = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
        if (storedSession) {
          const parsedSession = JSON.parse(storedSession) as Partial<AuthSession>;
          const email = (parsedSession.email || "").trim().toLowerCase();
          if (!email || !parsedSession.isAuthenticated) {
            return;
          }

          setSession({
            email,
            displayName:
              parsedSession.displayName ||
              email.split("@")[0].replace(/[._-]+/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase()),
            agentId: parsedSession.agentId || email,
            role: parsedSession.role === "admin" ? "admin" : "agent",
            isAuthenticated: true,
          });
        }
      } catch {
        await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
      } finally {
        setIsReady(true);
      }
    }

    loadSession();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      isReady,
      session,
      signIn: async (email: string, password: string) => {
        const normalizedEmail = email.trim().toLowerCase();
        const trimmedPassword = password.trim();
        const isValidLogin = Boolean(normalizedEmail) && Boolean(trimmedPassword);

        if (!isValidLogin) {
          return false;
        }

        const isAdmin = normalizedEmail === ADMIN_EMAIL && trimmedPassword === ADMIN_PASSWORD;
        const displayName = normalizedEmail
          .split("@")[0]
          .replace(/[._-]+/g, " ")
          .replace(/\b\w/g, (letter) => letter.toUpperCase())
          .trim() || (isAdmin ? "Admin" : "Agent");
        const nextSession = {
          email: normalizedEmail,
          displayName,
          agentId: normalizedEmail,
          role: isAdmin ? ("admin" as const) : ("agent" as const),
          isAuthenticated: true,
        };

        await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextSession));
        setSession(nextSession);
        return true;
      },
      signOut: async () => {
        await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
        setSession(null);
      },
    }),
    [isReady, session]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
}
