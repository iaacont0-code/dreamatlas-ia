import { useCallback, useEffect, useMemo, useState } from 'react';
import { Layout, type PageId } from './components/Layout';
import { AuthModal } from './components/AuthModal';
import { AuthProvider, useAuth } from './lib/auth';
import { GuestProvider, useGuest } from './lib/guest';
import { UniverseProvider, useUniverse } from './lib/universe';
import { Home } from './pages/Home';
import { Register } from './pages/Register';
import { Atlas } from './pages/Atlas';
import { Symbols } from './pages/Symbols';
import { Statistics } from './pages/Statistics';
import { Timeline } from './pages/Timeline';
import { World } from './pages/World';
import { Chat } from './pages/Chat';
import { Agent } from './pages/Agent';
import { Mysteries } from './pages/Mysteries';
import { Theories } from './pages/Theories';
import { MindMap } from './pages/MindMap';
import { Consistency } from './pages/Consistency';
import { Forge } from './pages/Forge';
import { Dashboard } from './pages/Dashboard';
import { References } from './pages/References';
import { Observatory } from './pages/Observatory';
import { PersonalSymbols } from './pages/PersonalSymbols';
import { Historian } from './pages/Historian';
import { DreamNetwork } from './pages/DreamNetwork';
import { Profile } from './pages/Profile';
import { Settings } from './pages/Settings';
import { WorldByType } from './pages/WorldByType';
import { Library } from './pages/Library';
import { Lab } from './pages/Lab';
import { RPG } from './pages/RPG';
import { Books } from './pages/Books';
import { DreamCore } from './pages/DreamCore';
import { DreamTree } from './pages/DreamTree';
import { Masks } from './pages/Masks';
import { DreamStates } from './pages/DreamStates';
import {
  supabase,
  type Dream, type Symbol, type WorldElement, type WorldRelation, type WorldTimelineEntry,
  type ChatMessage, type AgentReport, type Mystery, type Theory, type ConsistencyFlag,
  type ExternalReference, type HistorianChapter, type ObservatoryEvent, type PersonalSymbol,
} from './lib/supabase';
import { detectExternalReferences, generateObservatoryEvents } from './lib/ai';
import { getGuestDreams, migrateGuestDreams } from './lib/guestStorage';

const PAGE_LABELS: Record<PageId, string> = {
  home: 'Início',
  register: 'Registrar Sonho',
  atlas: 'DreamAtlas',
  symbols: 'Símbolos',
  stats: 'Estatísticas',
  timeline: 'Timeline',
  world: 'DreamWorld',
  chat: 'Chat IA',
  agent: 'Dream Agent',
  mysteries: 'Mistérios',
  theories: 'Teorias',
  mindmap: 'Mapa Mental',
  consistency: 'Consistência',
  forge: 'DreamForge',
  dashboard: 'Dashboard',
  references: 'Referências',
  observatory: 'Observatório',
  personal: 'Símbolos Pessoais',
  historian: 'Historiador',
  network: 'Rede Neural',
  characters: 'Personagens',
  places: 'Lugares',
  creatures: 'Criaturas',
  factions: 'Facções',
  objects: 'Objetos',
  library: 'Biblioteca',
  lab: 'Laboratório',
  rpg: 'RPG',
  books: 'Livros',
  profile: 'Perfil',
  settings: 'Configurações',
  dreamcore: 'Dream Core',
  dreamtree: 'Árvore dos Sonhos',
  masks: 'Máscaras',
  dreamstates: 'Estado dos Sonhos',
};

function labelFor(p: PageId) {
  return PAGE_LABELS[p] ?? p;
}

function GuestApp({ onNavigate }: { onNavigate: (p: PageId) => void }) {
  const { guestDreams, guestDreamCount } = useGuest();
  const [page, setPage] = useState<PageId>('home');

  const GUEST_ALLOWED: PageId[] = ['home', 'register', 'atlas'];

  const navigate = useCallback((p: PageId) => {
    if (GUEST_ALLOWED.includes(p)) {
      setPage(p);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      onNavigate(p);
    }
  }, [onNavigate]);

  return (
    <Layout current={page} onNavigate={navigate} onSync={undefined} onAgentClick={() => onNavigate('agent')} guest>
      {page === 'home' && <Home onNavigate={navigate} dreamCount={guestDreamCount} guest />}
      {page === 'register' && (
        <Register
          onSaved={() => {
            navigate('atlas');
          }}
          existingDreams={guestDreams}
          guest
        />
      )}
      {page === 'atlas' && <Atlas dreams={guestDreams} onNavigateChat={() => onNavigate('chat')} />}
    </Layout>
  );
}

function AppContent() {
  const { user, loading: authLoading, requireAuth } = useAuth();
  const { currentUniverse, loading: universeLoading } = useUniverse();
  const [page, setPage] = useState<PageId>('home');

  const PUBLIC_PAGES: PageId[] = useMemo(() => ['home'], []);
  const isPublicPage = (p: PageId) => PUBLIC_PAGES.includes(p);
  const [dreams, setDreams] = useState<Dream[]>([]);
  const [symbols, setSymbols] = useState<Symbol[]>([]);
  const [worldElements, setWorldElements] = useState<WorldElement[]>([]);
  const [worldRelations, setWorldRelations] = useState<WorldRelation[]>([]);
  const [worldTimeline, setWorldTimeline] = useState<WorldTimelineEntry[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [agentReports, setAgentReports] = useState<AgentReport[]>([]);
  const [mysteries, setMysteries] = useState<Mystery[]>([]);
  const [theories, setTheories] = useState<Theory[]>([]);
  const [consistencyFlags, setConsistencyFlags] = useState<ConsistencyFlag[]>([]);
  const [references, setReferences] = useState<ExternalReference[]>([]);
  const [historianChapters, setHistorianChapters] = useState<HistorianChapter[]>([]);
  const [observatoryEvents, setObservatoryEvents] = useState<ObservatoryEvent[]>([]);
  const [personalSymbols, setPersonalSymbols] = useState<PersonalSymbol[]>([]);
  const [loading, setLoading] = useState(true);

  const universeId = currentUniverse?.id ?? null;

  const loadDreams = useCallback(async () => {
    if (!universeId) return;
    const { data } = await supabase.from('dreams').select('*').eq('universe_id', universeId).order('dream_date', { ascending: false });
    setDreams((data || []) as Dream[]);
  }, [universeId]);

  const loadSymbols = useCallback(async () => {
    const { data } = await supabase.from('symbols').select('*').order('name');
    setSymbols((data || []) as Symbol[]);
  }, []);

  const loadWorld = useCallback(async () => {
    if (!universeId) return;
    const [el, rel, tl] = await Promise.all([
      supabase.from('world_elements').select('*').eq('universe_id', universeId).order('name'),
      supabase.from('world_relations').select('*').eq('universe_id', universeId),
      supabase.from('world_timeline').select('*').eq('universe_id', universeId).order('sort_order'),
    ]);
    setWorldElements((el.data || []) as WorldElement[]);
    setWorldRelations((rel.data || []) as WorldRelation[]);
    setWorldTimeline((tl.data || []) as WorldTimelineEntry[]);
  }, [universeId]);

  const loadChat = useCallback(async () => {
    if (!universeId) return;
    const { data } = await supabase.from('chat_messages').select('*').eq('universe_id', universeId).order('created_at');
    setChatMessages((data || []) as ChatMessage[]);
  }, [universeId]);

  const loadAgent = useCallback(async () => {
    if (!universeId) return;
    const { data } = await supabase.from('agent_reports').select('*').eq('universe_id', universeId).order('created_at', { ascending: false });
    setAgentReports((data || []) as AgentReport[]);
  }, [universeId]);

  const loadMysteries = useCallback(async () => {
    if (!universeId) return;
    const { data } = await supabase.from('mysteries').select('*').eq('universe_id', universeId).order('created_at', { ascending: false });
    setMysteries((data || []) as Mystery[]);
  }, [universeId]);

  const loadTheories = useCallback(async () => {
    if (!universeId) return;
    const { data } = await supabase.from('theories').select('*').eq('universe_id', universeId).order('created_at', { ascending: false });
    setTheories((data || []) as Theory[]);
  }, [universeId]);

  const loadFlags = useCallback(async () => {
    if (!universeId) return;
    const { data } = await supabase.from('consistency_flags').select('*').eq('universe_id', universeId).order('created_at', { ascending: false });
    setConsistencyFlags((data || []) as ConsistencyFlag[]);
  }, [universeId]);

  const loadReferences = useCallback(async () => {
    if (!universeId) return;
    const { data } = await supabase.from('external_references').select('*').eq('universe_id', universeId).order('created_at', { ascending: false });
    setReferences((data || []) as ExternalReference[]);
  }, [universeId]);

  const loadHistorian = useCallback(async () => {
    if (!universeId) return;
    const { data } = await supabase.from('historian_chapters').select('*').eq('universe_id', universeId).order('sort_order');
    setHistorianChapters((data || []) as HistorianChapter[]);
  }, [universeId]);

  const loadObservatory = useCallback(async () => {
    if (!universeId) return;
    const { data } = await supabase.from('observatory_events').select('*').eq('universe_id', universeId).order('created_at', { ascending: false }).limit(100);
    setObservatoryEvents((data || []) as ObservatoryEvent[]);
  }, [universeId]);

  const loadPersonalSymbols = useCallback(async () => {
    if (!universeId) return;
    const { data } = await supabase.from('personal_symbols').select('*').eq('universe_id', universeId).order('occurrence_count', { ascending: false });
    setPersonalSymbols((data || []) as PersonalSymbol[]);
  }, [universeId]);

  const refreshAll = useCallback(async () => {
    if (!universeId) return;
    await Promise.all([
      loadDreams(), loadSymbols(), loadWorld(), loadChat(), loadAgent(),
      loadMysteries(), loadTheories(), loadFlags(), loadReferences(),
      loadHistorian(), loadObservatory(), loadPersonalSymbols(),
    ]);
  }, [
    universeId, loadDreams, loadSymbols, loadWorld, loadChat, loadAgent,
    loadMysteries, loadTheories, loadFlags, loadReferences,
    loadHistorian, loadObservatory, loadPersonalSymbols,
  ]);

  useEffect(() => {
    if (universeId && !universeLoading) {
      setLoading(true);
      refreshAll().then(() => setLoading(false));
    } else if (!universeId && !universeLoading) {
      setDreams([]); setWorldElements([]); setWorldRelations([]); setWorldTimeline([]);
      setChatMessages([]); setAgentReports([]); setMysteries([]); setTheories([]);
      setConsistencyFlags([]); setReferences([]); setHistorianChapters([]);
      setObservatoryEvents([]); setPersonalSymbols([]);
      setLoading(false);
    }
  }, [universeId, universeLoading, refreshAll]);

  const [migrationBanner, setMigrationBanner] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      const local = getGuestDreams();
      if (local.length === 0) return;
      setMigrationBanner(`Migrando ${local.length} ${local.length === 1 ? 'sonho local' : 'sonhos locais'} para sua conta...`);
      const result = await migrateGuestDreams();
      if (cancelled) return;
      if (result.failed === 0) {
        setMigrationBanner(`${result.migrated} ${result.migrated === 1 ? 'sonho migrado' : 'sonhos migrados'} com sucesso!`);
        setTimeout(() => setMigrationBanner(null), 4000);
        refreshAll();
      } else {
        setMigrationBanner(`Migração parcial: ${result.migrated} ok, ${result.failed} falhas.`);
        setTimeout(() => setMigrationBanner(null), 6000);
      }
    })();
    return () => { cancelled = true; };
  }, [user, refreshAll]);

  const navigate = useCallback(async (p: PageId) => {
    if (!user && !isPublicPage(p)) {
      const ok = await requireAuth({
        message: 'Crie uma conta gratuita para continuar.',
        label: `Acessar ${labelFor(p)}`,
      });
      if (!ok) return;
    }
    setPage(p);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [user, requireAuth]);

  if (authLoading || (user && universeLoading)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ink-950">
        <div className="text-center">
          <div className="w-12 h-12 mx-auto mb-4 rounded-full border-2 border-gold-400/20 border-t-gold-400 animate-spin" />
          <p className="text-gold-300/70 text-sm tracking-wider">Carregando Dream Core...</p>
        </div>
      </div>
    );
  }

  if (loading && user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ink-950">
        <div className="text-center">
          <div className="w-12 h-12 mx-auto mb-4 rounded-full border-2 border-gold-400/20 border-t-gold-400 animate-spin" />
          <p className="text-gold-300/70 text-sm tracking-wider">Carregando universo...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <GuestProvider>
        <GuestApp onNavigate={navigate} />
      </GuestProvider>
    );
  }

  return (
    <Layout current={page} onNavigate={navigate} onSync={refreshAll} onAgentClick={() => navigate('agent')}>
      {migrationBanner && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-40 px-4 py-2.5 rounded-lg glass-strong border border-gold-400/30 text-sm text-gold-200 shadow-lg">
          {migrationBanner}
        </div>
      )}
      {page === 'home' && <Home onNavigate={navigate} dreamCount={dreams.length} />}
      {page === 'register' && (
        <Register
          onSaved={(dream) => {
            const refs = detectExternalReferences(dream);
            for (const ref of refs) {
              supabase.from('external_references')
                .select('id, appearance_count, related_dreams')
                .eq('name', ref.name)
                .eq('universe_id', dream.universe_id || universeId)
                .maybeSingle()
                .then(({ data }) => {
                  if (data) {
                    supabase.from('external_references').update({
                      appearance_count: (data.appearance_count || 1) + 1,
                      related_dreams: Array.from(new Set([...(data.related_dreams || []), dream.id])),
                      last_appearance: dream.dream_date,
                      updated_at: new Date().toISOString(),
                    }).eq('id', data.id);
                  } else {
                    supabase.from('external_references').insert({ ...ref, universe_id: universeId });
                  }
                });
            }

            const events = generateObservatoryEvents(dream, dreams);
            for (const evt of events) {
              supabase.from('observatory_events').insert({
                event_type: evt.event_type,
                title: evt.title,
                description: evt.description,
                metadata: evt.metadata,
                universe_id: universeId,
              });
            }

            refreshAll();
            navigate('atlas');
          }}
          existingDreams={dreams}
        />
      )}
      {page === 'dashboard' && (
        <Dashboard
          dreams={dreams}
          elements={worldElements}
          symbols={symbols}
          mysteries={mysteries}
          theories={theories}
          references={references}
          relations={worldRelations}
        />
      )}
      {page === 'atlas' && <Atlas dreams={dreams} onNavigateChat={() => navigate('chat')} />}
      {page === 'symbols' && <Symbols symbols={symbols} />}
      {page === 'personal' && <PersonalSymbols dreams={dreams} personalSymbols={personalSymbols} />}
      {page === 'stats' && <Statistics dreams={dreams} />}
      {page === 'timeline' && <Timeline dreams={dreams} />}
      {page === 'world' && (
        <World elements={worldElements} relations={worldRelations} timeline={worldTimeline} onDataChange={loadWorld} />
      )}
      {page === 'characters' && <WorldByType type="character" elements={worldElements} />}
      {page === 'places' && <WorldByType type="place" elements={worldElements} />}
      {page === 'creatures' && <WorldByType type="creature" elements={worldElements} />}
      {page === 'factions' && <WorldByType type="faction" elements={worldElements} />}
      {page === 'objects' && <WorldByType type="object" elements={worldElements} />}
      {page === 'references' && (
        <References references={references} dreams={dreams} onReferencesChange={setReferences} />
      )}
      {page === 'mindmap' && (
        <MindMap dreams={dreams} elements={worldElements} relations={worldRelations} />
      )}
      {page === 'network' && <DreamNetwork dreams={dreams} />}
      {page === 'historian' && (
        <Historian dreams={dreams} chapters={historianChapters} onChaptersChange={setHistorianChapters} />
      )}
      {page === 'agent' && (
        <Agent
          dreams={dreams}
          elements={worldElements}
          mysteries={mysteries}
          theories={theories}
          reports={agentReports}
          onReportsChange={setAgentReports}
          onWorldRefresh={refreshAll}
        />
      )}
      {page === 'observatory' && <Observatory events={observatoryEvents} />}
      {page === 'mysteries' && (
        <Mysteries mysteries={mysteries} dreams={dreams} onMysteriesChange={setMysteries} />
      )}
      {page === 'theories' && (
        <Theories theories={theories} dreams={dreams} onTheoriesChange={setTheories} />
      )}
      {page === 'consistency' && (
        <Consistency flags={consistencyFlags} elements={worldElements} dreams={dreams} onFlagsChange={setConsistencyFlags} />
      )}
      {page === 'forge' && (
        <Forge dreams={dreams} elements={worldElements} timeline={worldTimeline} mysteries={mysteries} />
      )}
      {page === 'chat' && (
        <Chat dreams={dreams} messages={chatMessages} onMessagesChange={setChatMessages} />
      )}
      {page === 'library' && <Library />}
      {page === 'lab' && <Lab />}
      {page === 'rpg' && <RPG />}
      {page === 'books' && <Books />}
      {page === 'profile' && <Profile />}
      {page === 'settings' && <Settings />}
      {page === 'dreamcore' && (
        <DreamCore
          dreams={dreams}
          elements={worldElements}
          relations={worldRelations}
          mysteries={mysteries}
          theories={theories}
          references={references}
          symbols={symbols}
        />
      )}
      {page === 'dreamtree' && <DreamTree dreams={dreams} />}
      {page === 'masks' && <Masks dreams={dreams} />}
      {page === 'dreamstates' && <DreamStates dreams={dreams} />}
    </Layout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <UniverseProvider>
        <AppContent />
        <AuthModal />
      </UniverseProvider>
    </AuthProvider>
  );
}
