import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Dream } from './supabase';
import {
  getGuestDreams, saveGuestDream, deleteGuestDream,
  getGuestAiUsed, incrementGuestAiUsed,
  GUEST_DREAM_LIMIT, GUEST_AI_LIMIT, genLocalId,
} from './guestStorage';

type GuestState = {
  isGuest: boolean;
  guestDreams: Dream[];
  guestDreamCount: number;
  guestDreamLimit: number;
  guestAiLimit: number;
  guestAiUsed: number;
  canCreateDream: boolean;
  canUseAi: boolean;
  addGuestDream: (dream: Omit<Dream, 'id' | 'created_at' | 'updated_at'>) => Dream;
  removeGuestDream: (id: string) => void;
  incrementAiUsage: () => boolean;
  refreshGuestDreams: () => void;
};

const GuestContext = createContext<GuestState | null>(null);

export function GuestProvider({ children }: { children: ReactNode }) {
  const [guestDreams, setGuestDreams] = useState<Dream[]>([]);
  const [guestAiUsed, setGuestAiUsed] = useState(0);

  useEffect(() => {
    setGuestDreams(getGuestDreams());
    setGuestAiUsed(getGuestAiUsed());
  }, []);

  const refreshGuestDreams = useCallback(() => {
    setGuestDreams(getGuestDreams());
  }, []);

  const addGuestDream = useCallback((dream: Omit<Dream, 'id' | 'created_at' | 'updated_at'>): Dream => {
    const now = new Date().toISOString();
    const full: Dream = {
      ...dream,
      id: genLocalId(),
      created_at: now,
      updated_at: now,
    } as Dream;
    const updated = saveGuestDream(full);
    setGuestDreams(updated);
    return full;
  }, []);

  const removeGuestDream = useCallback((id: string) => {
    const updated = deleteGuestDream(id);
    setGuestDreams(updated);
  }, []);

  const incrementAiUsage = useCallback((): boolean => {
    const ok = incrementGuestAiUsed();
    if (ok) setGuestAiUsed(getGuestAiUsed());
    return ok;
  }, []);

  const value = useMemo<GuestState>(() => ({
    isGuest: true,
    guestDreams,
    guestDreamCount: guestDreams.length,
    guestDreamLimit: GUEST_DREAM_LIMIT,
    guestAiLimit: GUEST_AI_LIMIT,
    guestAiUsed,
    canCreateDream: guestDreams.length < GUEST_DREAM_LIMIT,
    canUseAi: guestAiUsed < GUEST_AI_LIMIT,
    addGuestDream,
    removeGuestDream,
    incrementAiUsage,
    refreshGuestDreams,
  }), [guestDreams, guestAiUsed, addGuestDream, removeGuestDream, incrementAiUsage, refreshGuestDreams]);

  return <GuestContext.Provider value={value}>{children}</GuestContext.Provider>;
}

export function useGuest() {
  const ctx = useContext(GuestContext);
  if (!ctx) throw new Error('useGuest must be used within GuestProvider');
  return ctx;
}
