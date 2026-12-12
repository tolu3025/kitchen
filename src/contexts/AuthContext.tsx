import React, { createContext, useContext, useEffect, useState } from "react";
import { isSupabaseConfigured, supabase } from "@/integrations/supabase/client";
import { SEED_USERS } from "@/data/seedData";
import type { AppRole } from "@/types";

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  roles: AppRole[];
  loading: boolean;
  isDemoMode: boolean;
  isAdmin: boolean;
  isDriver: boolean;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signUp: (
    email: string,
    password: string,
    fullName: string
  ) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  switchDemoRole: (role: AppRole) => void;
}

const DEMO_USER_KEY = "batife_demo_user";
const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [roles, setRoles] = useState<AppRole[]>([]);
  const [loading, setLoading] = useState(true);
  const isDemoMode = !isSupabaseConfigured;

  const loadSupabaseRoles = async (userId: string) => {
    if (!supabase) return;
    const { data } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId);
    const list = (data ?? []).map((r: { role: AppRole }) => r.role);
    setRoles(list.length > 0 ? list : ["customer"]);
  };

  useEffect(() => {
    if (isDemoMode) {
      const saved = localStorage.getItem(DEMO_USER_KEY);
      if (saved) {
        try {
          const parsed = JSON.parse(saved) as {
            user: AuthUser;
            roles: AppRole[];
          };
          setUser(parsed.user);
          setRoles(parsed.roles);
        } catch {
          localStorage.removeItem(DEMO_USER_KEY);
        }
      }
      setLoading(false);
      return;
    }

    let mounted = true;
    supabase!.auth.getSession().then(async ({ data: { session } }) => {
      if (!mounted) return;
      if (session?.user) {
        setUser({
          id: session.user.id,
          email: session.user.email ?? "",
          fullName:
            (session.user.user_metadata?.full_name as string) ??
            session.user.email?.split("@")[0] ??
            "Guest",
        });
        await loadSupabaseRoles(session.user.id);
      }
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase!.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        setUser({
          id: session.user.id,
          email: session.user.email ?? "",
          fullName:
            (session.user.user_metadata?.full_name as string) ??
            session.user.email?.split("@")[0] ??
            "Guest",
        });
        await loadSupabaseRoles(session.user.id);
      } else {
        setUser(null);
        setRoles([]);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [isDemoMode]);

  const setDemoSession = (nextUser: AuthUser, nextRoles: AppRole[]) => {
    setUser(nextUser);
    setRoles(nextRoles);
    localStorage.setItem(
      DEMO_USER_KEY,
      JSON.stringify({ user: nextUser, roles: nextRoles })
    );
  };

  const switchDemoRole = (role: AppRole) => {
    const match =
      SEED_USERS.find((u) =>
        role === "customer"
          ? u.roles.length === 1 && u.roles[0] === "customer"
          : u.roles.includes(role)
      ) ?? SEED_USERS[2];
    setDemoSession(
      {
        id: match.user_id,
        email: match.email ?? `${role}@batifekitchen.com`,
        fullName: match.full_name,
        phone: match.phone,
      },
      match.roles
    );
  };

  const signIn = async (email: string, password: string) => {
    if (isDemoMode) {
      if (!email.trim() || !password.trim()) {
        return { error: "Please enter your email and password." };
      }
      const lower = email.toLowerCase();
      const matched = SEED_USERS.find((u) => u.email?.toLowerCase() === lower);
      if (matched) {
        setDemoSession(
          {
            id: matched.user_id,
            email: matched.email!,
            fullName: matched.full_name,
            phone: matched.phone,
          },
          matched.roles
        );
        return {};
      }
      const inferredRoles: AppRole[] = lower.includes("admin")
        ? ["admin", "customer"]
        : lower.includes("driver")
        ? ["driver", "customer"]
        : ["customer"];
      setDemoSession(
        {
          id: `demo-${Date.now()}`,
          email,
          fullName: email.split("@")[0],
        },
        inferredRoles
      );
      return {};
    }

    const { error } = await supabase!.auth.signInWithPassword({
      email,
      password,
    });
    return error ? { error: error.message } : {};
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    if (isDemoMode) {
      if (!email.trim() || !password.trim() || !fullName.trim()) {
        return { error: "Please fill in all fields." };
      }
      setDemoSession(
        {
          id: `demo-${Date.now()}`,
          email,
          fullName: fullName.trim(),
        },
        ["customer"]
      );
      return {};
    }

    const { error } = await supabase!.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    return error ? { error: error.message } : {};
  };

  const signOut = async () => {
    if (isDemoMode) {
      localStorage.removeItem(DEMO_USER_KEY);
      setUser(null);
      setRoles([]);
      return;
    }
    await supabase!.auth.signOut();
    setUser(null);
    setRoles([]);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        roles,
        loading,
        isDemoMode,
        isAdmin: roles.includes("admin"),
        isDriver: roles.includes("driver"),
        signIn,
        signUp,
        signOut,
        switchDemoRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
