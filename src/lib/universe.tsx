import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import { supabase, type Universe } from './supabase';
import { useAuth } from './auth';

type UniverseState = {
  universes: Universe[];
  currentUniverse: Universe | null;
  loading: boolean;
  setCurrentUniverse: (u: Universe | null) => void;
  refreshUniverses: () => Promise<void>;
  createUniverse: (name: string, description: string, category: string, visibility: 'private' | 'shared' | 'public') => Promise<Universe | null>;
  deleteUniverse: (id: string) => Promise<void>;
  updateUniverse: (id: string, updates: Partial<Pick<Universe, 'name' | 'description' | 'category' | 'visibility'>>) => Promise<void>;
};

const UniverseContext = createContext<UniverseState | null>(null);

const STORAGE_KEY = 'dreamatlas_current_universe';

export function UniverseProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [universes, setUniverses] = useState<Universe[]>([]);
  const [currentUniverse, setCurrentUniverseState] = useState<Universe | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUniverses = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from('universes')
      .select('*')
      .order('created_at', { ascending: true });
    const list = (data || []) as Universe[];

    if (list.length === 0) {
      const { data: created } = await supabase
        .from('universes')
        .insert({ user_id: user.id, name: 'Universo Principal', description: '', category: 'main', visibility: 'private' })
        .select('*')
        .single();
      if (created) {
        setUniverses([created as Universe]);
        setCurrentUniverseState(created as Universe);
        localStorage.setItem(STORAGE_KEY, (created as Universe).id);
      }
    } else {
      setUniverses(list);
      const storedId = localStorage.getItem(STORAGE_KEY);
      const found = storedId ? list.find((u) => u.id === storedId) : null;
      setCurrentUniverseState(found || list[0]);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    if (user) {
      refreshUniverses();
    } else {
      setUniverses([]);
      setCurrentUniverseState(null);
      setLoading(true);
    }
  }, [user, refreshUniverses]);

  const setCurrentUniverse = useCallback((u: Universe | null) => {
    setCurrentUniverseState(u);
    if (u) localStorage.setItem(STORAGE_KEY, u.id);
  }, []);

  const createUniverse = useCallback(async (name: string, description: string, category: string, visibility: 'private' | 'shared' | 'public') => {
    const { data } = await supabase
      .from('universes')
      .insert({ name, description, category, visibility })
      .select('*')
      .single();
    if (data) {
      const u = data as Universe;
      setUniverses((prev) => [...prev, u]);
      setCurrentUniverse(u);
      return u;
    }
    return null;
  }, [setCurrentUniverse]);

  const deleteUniverse = useCallback(async (id: string) => {
    await supabase.from('universes').delete().eq('id', id);
    setUniverses((prev) => {
      const filtered = prev.filter((u) => u.id !== id);
      if (currentUniverse?.id === id) {
        setCurrentUniverse(filtered[0] || null);
      }
      return filtered;
    });
  }, [currentUniverse, setCurrentUniverse]);

  const updateUniverse = useCallback(async (id: string, updates: Partial<Pick<Universe, 'name' | 'description' | 'category' | 'visibility'>>) => {
    const { data } = await supabase
      .from('universes')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select('*')
      .single();
    if (data) {
      const updated = data as Universe;
      setUniverses((prev) => prev.map((u) => (u.id === id ? updated : u)));
      if (currentUniverse?.id === id) setCurrentUniverse(updated);
    }
  }, [currentUniverse, setCurrentUniverse]);

  return (
    <UniverseContext.Provider
      value={{ universes, currentUniverse, loading, setCurrentUniverse, refreshUniverses, createUniverse, deleteUniverse, updateUniverse }}
    >
      {children}
    </UniverseContext.Provider>
  );
}

export function useUniverse() {
  const ctx = useContext(UniverseContext);
  if (!ctx) throw new Error('useUniverse must be used within UniverseProvider');
  return ctx;
}
