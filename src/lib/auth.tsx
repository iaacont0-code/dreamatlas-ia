import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase, type Profile } from './supabase';

export type OAuthProvider = 'google';

type PendingAction = {
  message?: string;
  resolve: (authenticated: boolean) => void;
};

type AuthState = {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  authModalOpen: boolean;
  authModalMessage: string | null;
  pendingActionLabel: string | null;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (email: string, password: string, displayName: string) => Promise<{ error: string | null }>;
  signInWithProvider: (provider: OAuthProvider) => Promise<{ error: string | null }>;
  resetPassword: (email: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  requireAuth: (options?: { message?: string; label?: string }) => Promise<boolean>;
  openAuthModal: (options?: { message?: string; label?: string }) => void;
  closeAuthModal: () => void;
  resolvePendingAction: (authenticated: boolean) => void;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMessage, setAuthModalMessage] = useState<string | null>(null);
  const [pendingActionLabel, setPendingActionLabel] = useState<string | null>(null);
  const pendingActionRef = useRef<PendingAction | null>(null);

  const loadProfile = useCallback(async (uid: string) => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', uid)
      .maybeSingle();
    if (data) setProfile(data as Profile);
    else {
      const { data: newProfile } = await supabase
        .from('profiles')
        .insert({ user_id: uid, display_name: '' })
        .select('*')
        .single();
      if (newProfile) setProfile(newProfile as Profile);
    }
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        loadProfile(session.user.id).finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (event === 'SIGNED_OUT') {
        setProfile(null);
      }
      if (event === 'SIGNED_IN' && session?.user) {
        (async () => {
          await loadProfile(session.user.id);
          const pending = pendingActionRef.current;
          if (pending) {
            pendingActionRef.current = null;
            setPendingActionLabel(null);
            setAuthModalOpen(false);
            setAuthModalMessage(null);
            pending.resolve(true);
          }
        })();
      }
    });

    return () => subscription.unsubscribe();
  }, [loadProfile]);

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (!error && pendingActionRef.current) {
      const pending = pendingActionRef.current;
      pendingActionRef.current = null;
      setPendingActionLabel(null);
      setAuthModalOpen(false);
      setAuthModalMessage(null);
      pending.resolve(true);
    }
    return { error: error?.message ?? null };
  }, []);

  const signUp = useCallback(async (email: string, password: string, displayName: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { display_name: displayName } },
    });
    if (error) return { error: error.message };
    if (data.user) {
      await supabase.from('profiles').insert({
        user_id: data.user.id,
        display_name: displayName,
      });
    }
    return { error: null };
  }, []);

  const signInWithProvider = useCallback(async (provider: OAuthProvider) => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: window.location.origin },
    });
    return { error: error?.message ?? null };
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin,
    });
    return { error: error?.message ?? null };
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setProfile(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (user) await loadProfile(user.id);
  }, [user, loadProfile]);

  const resolvePendingAction = useCallback((authenticated: boolean) => {
    const pending = pendingActionRef.current;
    pendingActionRef.current = null;
    setPendingActionLabel(null);
    setAuthModalOpen(false);
    setAuthModalMessage(null);
    if (pending) pending.resolve(authenticated);
  }, []);

  const openAuthModal = useCallback((options?: { message?: string; label?: string }) => {
    setAuthModalMessage(options?.message ?? 'Crie uma conta gratuita para continuar.');
    setPendingActionLabel(options?.label ?? null);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    resolvePendingAction(false);
  }, [resolvePendingAction]);

  const requireAuth = useCallback(async (options?: { message?: string; label?: string }) => {
    if (user) return true;
    return new Promise<boolean>((resolve) => {
      pendingActionRef.current = { resolve, message: options?.message };
      setAuthModalMessage(options?.message ?? 'Crie uma conta gratuita para continuar.');
      setPendingActionLabel(options?.label ?? null);
      setAuthModalOpen(true);
    });
  }, [user]);

  const value = useMemo<AuthState>(() => ({
    session,
    user,
    profile,
    loading,
    authModalOpen,
    authModalMessage,
    pendingActionLabel,
    signIn,
    signUp,
    signInWithProvider,
    resetPassword,
    signOut,
    refreshProfile,
    requireAuth,
    openAuthModal,
    closeAuthModal,
    resolvePendingAction,
  }), [
    session, user, profile, loading, authModalOpen, authModalMessage, pendingActionLabel,
    signIn, signUp, signInWithProvider, resetPassword, signOut,
    refreshProfile, requireAuth, openAuthModal, closeAuthModal, resolvePendingAction,
  ]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
