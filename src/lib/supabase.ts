import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

export type Dream = {
  id: string;
  title: string;
  dream_date: string;
  dream_time: string | null;
  is_daytime: boolean;
  lucidity: number;
  sleep_quality: string | null;
  mood: string | null;
  body: string;
  tags: string[];
  location: string | null;
  people: string[];
  animals: string[];
  objects: string[];
  colors: string[];
  emotions: string[];
  sounds: string[];
  smells: string[];
  key_words: string[];
  image_url: string | null;
  audio_url: string | null;
  video_url: string | null;
  analysis: DreamAnalysis | null;
  universe_category: string;
  created_at: string;
  updated_at: string;
};

export type DreamAnalysis = {
  summary: string;
  characters: string[];
  places: string[];
  objects: string[];
  events: string[];
  symbols: string[];
  emotions: string[];
  archetypes: string[];
  themes: string[];
  triggers: string[];
  conflicts: string[];
  desires: string[];
  fears: string[];
  bizarreness: number;
  realism: number;
  lucid_probability: number;
  nightmare_probability: number;
  keywords: string[];
  connections: string[];
};

export type Symbol = {
  id: string;
  name: string;
  description: string;
  jungian: string;
  freudian: string;
  mythology: string;
  folklore: string;
  other_cultures: string;
  spirituality: string;
  contemporary: string;
  related: string[];
  frequency: number;
};

export type WorldElement = {
  id: string;
  name: string;
  type: string;
  description: string;
  history: string;
  first_appearance: string | null;
  last_appearance: string | null;
  related_dreams: string[];
  allies: string[];
  enemies: string[];
  goals: string;
  powers: string[];
  items: string[];
  locations: string[];
  events: string[];
  relationships: string;
  metadata: Record<string, unknown>;
  map_x: number | null;
  map_y: number | null;
  created_at: string;
  updated_at: string;
};

export type WorldRelation = {
  id: string;
  source_id: string;
  target_id: string;
  relation_type: string;
  description: string;
};

export type WorldTimelineEntry = {
  id: string;
  era: string;
  title: string;
  description: string;
  sort_order: number;
  related_dreams: string[];
};

export type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  metadata: Record<string, unknown>;
  created_at: string;
};

export type AgentReport = {
  id: string;
  title: string;
  duration_seconds: number;
  connections_found: number;
  characters_updated: number;
  theories_strengthened: number;
  theories_discarded: number;
  symbols_related: number;
  arcs_identified: number;
  mysteries_created: number;
  inconsistencies_found: number;
  details: string[];
  created_at: string;
};

export type Mystery = {
  id: string;
  question: string;
  description: string;
  first_appearance: string | null;
  related_dreams: string[];
  hypotheses: string[];
  evidence_level: number;
  status: 'open' | 'partial' | 'resolved';
  created_at: string;
  updated_at: string;
};

export type Theory = {
  id: string;
  title: string;
  description: string;
  probability: number;
  related_dreams: string[];
  evidence_for: string[];
  evidence_against: string[];
  status: 'new' | 'strengthened' | 'weakened' | 'refuted' | 'confirmed';
  created_at: string;
  updated_at: string;
};

export type ElementEvolution = {
  id: string;
  element_id: string;
  change_type: string;
  description: string;
  change_date: string | null;
  related_dream: string | null;
  created_at: string;
};

export type ConsistencyFlag = {
  id: string;
  element_id: string;
  flag_type: string;
  description: string;
  related_dreams: string[];
  resolution: 'open' | 'accepted' | 'corrected' | 'alternate' | 'ignored';
  created_at: string;
};

export const UNIVERSE_CATEGORIES = [
  { value: 'main', label: 'Universo Principal' },
  { value: 'alternate', label: 'Linha Temporal Alternativa' },
  { value: 'loop', label: 'Loop Temporal' },
  { value: 'parallel', label: 'Universo Paralelo' },
  { value: 'broken', label: 'Realidade Quebrada' },
  { value: 'isolated', label: 'Sonho Isolado' },
  { value: 'shared', label: 'Universo Compartilhado' },
] as const;

export type ExternalReference = {
  id: string;
  name: string;
  category: string;
  origin: string;
  description: string;
  first_appearance: string | null;
  appearance_count: number;
  related_dreams: string[];
  related_characters: string[];
  related_objects: string[];
  related_places: string[];
  confidence: number;
  created_at: string;
  updated_at: string;
};

export type PersonalSymbol = {
  id: string;
  symbol: string;
  occurrence_count: number;
  first_appearance: string | null;
  last_appearance: string | null;
  changes_over_time: string[];
  possible_interpretations: string[];
  confidence: number;
  created_at: string;
  updated_at: string;
};

export type HistorianChapter = {
  id: string;
  era: string;
  title: string;
  content: string;
  sort_order: number;
  related_dreams: string[];
  auto_generated: boolean;
  created_at: string;
  updated_at: string;
};

export type ObservatoryEvent = {
  id: string;
  event_type: string;
  title: string;
  description: string;
  metadata: Record<string, unknown>;
  created_at: string;
};

export type SemanticSynonym = {
  id: string;
  canonical: string;
  synonyms: string[];
  created_at: string;
};

export type Profile = {
  id: string;
  user_id: string;
  display_name: string;
  username: string | null;
  bio: string;
  photo_url: string | null;
  provider: string | null;
  last_login: string | null;
  created_at: string;
  updated_at: string;
};

export type Universe = {
  id: string;
  user_id: string;
  name: string;
  description: string;
  category: string;
  visibility: 'private' | 'shared' | 'public';
  created_at: string;
  updated_at: string;
};

export type UniverseMember = {
  id: string;
  universe_id: string;
  user_id: string;
  role: 'admin' | 'member';
  invited_by: string | null;
  created_at: string;
};
