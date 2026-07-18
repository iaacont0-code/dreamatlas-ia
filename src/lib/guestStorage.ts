import type { Dream } from './supabase';
import { supabase } from './supabase';

const DREAMS_KEY = 'dreamatlas.guest.dreams';
const DRAFT_KEY = 'dreamatlas.guest.draft';
const AI_KEY = 'dreamatlas.guest.ai_used';

export const GUEST_DREAM_LIMIT = 3;
export const GUEST_AI_LIMIT = 1;

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage full or unavailable — fail silently
  }
}

export function getGuestDreams(): Dream[] {
  return read<Dream[]>(DREAMS_KEY, []);
}

export function saveGuestDream(dream: Dream): Dream[] {
  const dreams = getGuestDreams();
  const idx = dreams.findIndex((d) => d.id === dream.id);
  if (idx >= 0) dreams[idx] = dream;
  else dreams.unshift(dream);
  write(DREAMS_KEY, dreams);
  return dreams;
}

export function deleteGuestDream(id: string): Dream[] {
  const dreams = getGuestDreams().filter((d) => d.id !== id);
  write(DREAMS_KEY, dreams);
  return dreams;
}

export function clearGuestDreams() {
  try {
    localStorage.removeItem(DREAMS_KEY);
  } catch {
    // ignore
  }
}

export function getGuestAiUsed(): number {
  try {
    return Number(localStorage.getItem(AI_KEY) || '0');
  } catch {
    return 0;
  }
}

export function incrementGuestAiUsed(): boolean {
  const current = getGuestAiUsed();
  if (current >= GUEST_AI_LIMIT) return false;
  try {
    localStorage.setItem(AI_KEY, String(current + 1));
  } catch {
    // ignore
  }
  return true;
}

export async function migrateGuestDreams(): Promise<{ migrated: number; failed: number }> {
  const local = getGuestDreams();
  if (local.length === 0) return { migrated: 0, failed: 0 };

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { migrated: 0, failed: local.length };

  const { data: universes } = await supabase
    .from('universes')
    .select('id')
    .eq('user_id', user.id)
    .order('created_at')
    .limit(1)
    .maybeSingle();

  let universeId = universes?.id ?? null;
  if (!universeId) {
    const { data: newUniverse } = await supabase
      .from('universes')
      .insert({
        user_id: user.id,
        name: 'Meu Universo',
        description: 'Universo migrado do modo visitante',
        category: 'main',
        visibility: 'private',
      })
      .select('id')
      .single();
    universeId = newUniverse?.id ?? null;
  }
  if (!universeId) return { migrated: 0, failed: local.length };

  let migrated = 0;
  let failed = 0;
  for (const d of local) {
    const { error } = await supabase.from('dreams').insert({
      title: d.title,
      dream_date: d.dream_date,
      dream_time: d.dream_time,
      is_daytime: d.is_daytime,
      lucidity: d.lucidity,
      sleep_quality: d.sleep_quality,
      mood: d.mood,
      body: d.body,
      tags: d.tags,
      location: d.location,
      people: d.people,
      animals: d.animals,
      objects: d.objects,
      colors: d.colors,
      emotions: d.emotions,
      sounds: d.sounds,
      smells: d.smells,
      key_words: d.key_words,
      image_url: d.image_url,
      audio_url: d.audio_url,
      video_url: d.video_url,
      universe_category: d.universe_category,
      universe_id: universeId,
      analysis: d.analysis,
    });
    if (error) failed++;
    else migrated++;
  }

  if (failed === 0) {
    clearGuestDreams();
    try {
      localStorage.removeItem(AI_KEY);
    } catch {
      // ignore
    }
  }
  return { migrated, failed };
}

export type Draft = {
  title: string;
  body: string;
  dreamDate: string;
  dreamTime: string;
  mood: string;
  tags: string[];
  updatedAt: string;
};

export function getDraft(): Draft | null {
  return read<Draft | null>(DRAFT_KEY, null);
}

export function saveDraft(draft: Draft) {
  write(DRAFT_KEY, draft);
}

export function clearDraft() {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    // ignore
  }
}

export function genLocalId(): string {
  return `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
