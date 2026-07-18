import { useState, type ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Starfield } from './Starfield';
import {
  Moon, BookOpen, Sparkles, BarChart3, Globe2, MessageSquare, Plus, ListTree,
  Bot, HelpCircle, FlaskConical, Network, ShieldCheck, BookMarked,
  LayoutDashboard, Telescope, Fingerprint, ScrollText, Brain, ChevronLeft,
  ChevronRight, Search, Bell, RefreshCw, User as UserIcon, LogOut, Settings,
  Users, MapPin, Ghost, Swords, Boxes, FolderOpen, Home as HomeIcon,
  Layers, GitBranch, Activity, LogIn,
} from 'lucide-react';
import { useAuth } from '../lib/auth';
import { UniverseSelector } from './UniverseSelector';

export type PageId =
  | 'home'
  | 'register'
  | 'atlas'
  | 'symbols'
  | 'stats'
  | 'timeline'
  | 'world'
  | 'chat'
  | 'agent'
  | 'mysteries'
  | 'theories'
  | 'mindmap'
  | 'consistency'
  | 'forge'
  | 'dashboard'
  | 'references'
  | 'observatory'
  | 'personal'
  | 'historian'
  | 'network'
  | 'characters'
  | 'places'
  | 'creatures'
  | 'factions'
  | 'objects'
  | 'library'
  | 'lab'
  | 'rpg'
  | 'books'
  | 'profile'
  | 'settings'
  | 'dreamcore'
  | 'dreamtree'
  | 'masks'
  | 'dreamstates';

const NAV_SECTIONS: { label: string; items: { id: PageId; label: string; icon: typeof Moon }[] }[] = [
  {
    label: 'Geral',
    items: [
      { id: 'home', label: 'Início', icon: HomeIcon },
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'dreamcore', label: 'Dream Core', icon: Layers },
      { id: 'register', label: 'Registrar Sonho', icon: Plus },
    ],
  },
  {
    label: 'Atlas',
    items: [
      { id: 'atlas', label: 'DreamAtlas', icon: BookOpen },
      { id: 'timeline', label: 'Timeline', icon: ListTree },
      { id: 'stats', label: 'Estatísticas', icon: BarChart3 },
    ],
  },
  {
    label: 'DreamWorld',
    items: [
      { id: 'world', label: 'DreamWorld', icon: Globe2 },
      { id: 'characters', label: 'Personagens', icon: Users },
      { id: 'places', label: 'Lugares', icon: MapPin },
      { id: 'creatures', label: 'Criaturas', icon: Ghost },
      { id: 'factions', label: 'Facções', icon: Swords },
      { id: 'objects', label: 'Objetos', icon: Boxes },
    ],
  },
  {
    label: 'Conhecimento',
    items: [
      { id: 'symbols', label: 'Símbolos', icon: Sparkles },
      { id: 'personal', label: 'Símb. Pessoais', icon: Fingerprint },
      { id: 'references', label: 'Referências', icon: Globe2 },
      { id: 'historian', label: 'Historiador', icon: ScrollText },
      { id: 'observatory', label: 'Observatório', icon: Telescope },
    ],
  },
  {
    label: 'Análise',
    items: [
      { id: 'mindmap', label: 'Mapa Mental', icon: Network },
      { id: 'network', label: 'Rede Neural', icon: Brain },
      { id: 'dreamtree', label: 'Árvore dos Sonhos', icon: GitBranch },
      { id: 'masks', label: 'Máscaras', icon: Fingerprint },
      { id: 'dreamstates', label: 'Estado dos Sonhos', icon: Activity },
      { id: 'agent', label: 'Dream Agent', icon: Bot },
      { id: 'mysteries', label: 'Mistérios', icon: HelpCircle },
      { id: 'theories', label: 'Teorias', icon: FlaskConical },
      { id: 'consistency', label: 'Consistência', icon: ShieldCheck },
    ],
  },
  {
    label: 'Criação',
    items: [
      { id: 'forge', label: 'DreamForge', icon: BookMarked },
      { id: 'library', label: 'Biblioteca', icon: BookMarked },
      { id: 'lab', label: 'Laboratório', icon: FlaskConical },
      { id: 'rpg', label: 'RPG', icon: Swords },
      { id: 'books', label: 'Livros', icon: BookOpen },
    ],
  },
  {
    label: 'Conta',
    items: [
      { id: 'profile', label: 'Perfil', icon: UserIcon },
      { id: 'settings', label: 'Configurações', icon: Settings },
    ],
  },
];

const VALID_PAGES: PageId[] = NAV_SECTIONS.flatMap((s) => s.items.map((i) => i.id));
export const ALL_PAGE_IDS = VALID_PAGES;

export function Layout({
  current,
  onNavigate,
  onSync,
  onAgentClick,
  children,
  guest = false,
}: {
  current: PageId;
  onNavigate: (p: PageId) => void;
  onSync?: () => void;
  onAgentClick?: () => void;
  children: ReactNode;
  guest?: boolean;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { profile, signOut, openAuthModal } = useAuth();

  const sidebarWidth = collapsed ? 'w-16' : 'w-64';
  const visibleSections = guest
    ? NAV_SECTIONS.map((s) => ({
        ...s,
        items: s.items.filter((i) => i.id === 'home'),
      })).filter((s) => s.items.length > 0)
    : NAV_SECTIONS;

  return (
    <div className="min-h-screen relative">
      <Starfield />
      <div className="relative z-10 flex">
        {/* Sidebar - Desktop */}
        <aside
          className={`hidden md:flex flex-col ${sidebarWidth} h-screen sticky top-0 glass-strong border-r border-gold-400/10 transition-all duration-300`}
        >
          <div className="flex items-center justify-between h-16 px-3 border-b border-gold-400/10">
            <button
              onClick={() => onNavigate('home')}
              className="flex items-center gap-3 group overflow-hidden"
            >
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-gold-300 to-gold-600 flex items-center justify-center shadow-lg shadow-gold-600/30 group-hover:shadow-gold-400/50 transition-all flex-shrink-0">
                <Moon className="w-5 h-5 text-ink-950" />
              </div>
              {!collapsed && (
                <div className="text-left whitespace-nowrap">
                  <div className="font-serif text-lg font-semibold text-gradient-gold leading-none">
                    DreamAtlas
                  </div>
                  <div className="text-[10px] uppercase tracking-[0.2em] text-gold-300/60 mt-0.5">
                    AI
                  </div>
                </div>
              )}
            </button>
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="p-1.5 rounded-lg text-stone-500 hover:text-gold-200 hover:bg-ink-700/40 transition-all flex-shrink-0"
            >
              {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>

          {!collapsed && !guest && (
            <div className="px-3 pt-3">
              <UniverseSelector />
            </div>
          )}

          <nav className="flex-1 overflow-y-auto py-2 px-2 space-y-4 sidebar-scroll">
            {visibleSections.map((section) => (
              <div key={section.label}>
                {!collapsed && (
                  <div className="px-3 mb-1.5 text-[10px] uppercase tracking-[0.15em] text-stone-600 font-semibold">
                    {section.label}
                  </div>
                )}
                <div className="space-y-0.5">
                  {section.items.map((item) => {
                    const Icon = item.icon;
                    const active = current === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => onNavigate(item.id)}
                        title={collapsed ? item.label : undefined}
                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                          active
                            ? 'bg-gold-400/15 text-gold-200 border border-gold-400/20'
                            : 'text-stone-400 hover:text-gold-200 hover:bg-ink-700/40 border border-transparent'
                        }`}
                      >
                        <Icon className="w-4 h-4 flex-shrink-0" />
                        {!collapsed && <span className="truncate">{item.label}</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          <div className="border-t border-gold-400/10 p-2">
            {guest ? (
              <button
                onClick={() => openAuthModal({ message: 'Crie uma conta gratuita para continuar.' })}
                title={collapsed ? 'Entrar' : undefined}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium bg-gold-400/15 text-gold-200 border border-gold-400/30 hover:bg-gold-400/25 transition-all"
              >
                <LogIn className="w-4 h-4 flex-shrink-0" />
                {!collapsed && <span>Entrar</span>}
              </button>
            ) : (
              <button
                onClick={signOut}
                title={collapsed ? 'Sair' : undefined}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-stone-400 hover:text-red-300 hover:bg-red-400/10 transition-all"
              >
                <LogOut className="w-4 h-4 flex-shrink-0" />
                {!collapsed && <span>Sair</span>}
              </button>
            )}
          </div>
        </aside>

        {/* Mobile sidebar overlay */}
        <AnimatePresence>
          {mobileOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="md:hidden fixed inset-0 z-40 bg-ink-950/60 backdrop-blur-sm"
                onClick={() => setMobileOpen(false)}
              />
              <motion.aside
                initial={{ x: -300 }}
                animate={{ x: 0 }}
                exit={{ x: -300 }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="md:hidden fixed left-0 top-0 bottom-0 z-50 w-64 glass-strong border-r border-gold-400/10 flex flex-col"
              >
                <div className="flex items-center justify-between h-16 px-3 border-b border-gold-400/10">
                  <button onClick={() => { onNavigate('home'); setMobileOpen(false); }} className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-gold-300 to-gold-600 flex items-center justify-center shadow-lg shadow-gold-600/30">
                      <Moon className="w-5 h-5 text-ink-950" />
                    </div>
                    <div className="font-serif text-lg font-semibold text-gradient-gold">DreamAtlas</div>
                  </button>
                  <button onClick={() => setMobileOpen(false)} className="p-1.5 text-stone-500">
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                </div>

                {!guest && (
                  <div className="px-3 pt-3">
                    <UniverseSelector />
                  </div>
                )}

                <nav className="flex-1 overflow-y-auto py-2 px-2 space-y-4 sidebar-scroll">
                  {visibleSections.map((section) => (
                    <div key={section.label}>
                      <div className="px-3 mb-1.5 text-[10px] uppercase tracking-[0.15em] text-stone-600 font-semibold">
                        {section.label}
                      </div>
                      <div className="space-y-0.5">
                        {section.items.map((item) => {
                          const Icon = item.icon;
                          const active = current === item.id;
                          return (
                            <button
                              key={item.id}
                              onClick={() => { onNavigate(item.id); setMobileOpen(false); }}
                              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                                active
                                  ? 'bg-gold-400/15 text-gold-200 border border-gold-400/20'
                                  : 'text-stone-400 hover:text-gold-200 hover:bg-ink-700/40 border border-transparent'
                              }`}
                            >
                              <Icon className="w-4 h-4 flex-shrink-0" />
                              <span className="truncate">{item.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </nav>

                <div className="border-t border-gold-400/10 p-2">
                  {guest ? (
                    <button
                      onClick={() => { openAuthModal({ message: 'Crie uma conta gratuita para continuar.' }); setMobileOpen(false); }}
                      className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium bg-gold-400/15 text-gold-200 border border-gold-400/30 hover:bg-gold-400/25 transition-all"
                    >
                      <LogIn className="w-4 h-4" />
                      <span>Entrar</span>
                    </button>
                  ) : (
                    <button
                      onClick={signOut}
                      className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-stone-400 hover:text-red-300 hover:bg-red-400/10 transition-all"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sair</span>
                    </button>
                  )}
                </div>
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        {/* Main content area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top bar */}
          <header className="sticky top-0 z-30 glass-strong border-b border-gold-400/10 h-16 flex items-center justify-between px-4 md:px-6">
            <div className="flex items-center gap-3 flex-1">
              <button
                onClick={() => setMobileOpen(true)}
                className="md:hidden p-2 rounded-lg text-stone-400 hover:text-gold-200 hover:bg-ink-700/40"
              >
                <ListTree className="w-5 h-5" />
              </button>
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-500" />
                <input
                  type="text"
                  placeholder="Buscar em seus sonhos..."
                  className="w-full pl-10 pr-4 py-2 rounded-lg bg-ink-800/50 border border-gold-400/10 text-sm text-stone-200 placeholder-stone-500 focus:outline-none focus:border-gold-400/30 focus:bg-ink-800/70 transition-all"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              {onSync && (
                <button
                  onClick={onSync}
                  className="p-2 rounded-lg text-stone-400 hover:text-gold-200 hover:bg-ink-700/40 transition-all"
                  title="Sincronizar"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              )}
              <button
                className="p-2 rounded-lg text-stone-400 hover:text-gold-200 hover:bg-ink-700/40 transition-all relative"
                title="Notificações"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-gold-400" />
              </button>
              {onAgentClick && (
                <button
                  onClick={onAgentClick}
                  className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium bg-gold-400/15 text-gold-200 border border-gold-400/30 hover:bg-gold-400/25 transition-all"
                >
                  <Bot className="w-4 h-4" />
                  Dream Agent
                </button>
              )}
              {guest ? (
                <button
                  onClick={() => openAuthModal({ message: 'Crie uma conta gratuita para continuar.' })}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium bg-gold-400/15 text-gold-200 border border-gold-400/30 hover:bg-gold-400/25 transition-all"
                >
                  <LogIn className="w-4 h-4" />
                  Entrar
                </button>
              ) : (
                <button
                  onClick={() => onNavigate('profile')}
                  className="flex items-center gap-2 pl-2 pr-3 py-1 rounded-lg hover:bg-ink-700/40 transition-all"
                >
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-gold-300 to-gold-600 flex items-center justify-center overflow-hidden">
                    {profile?.photo_url ? (
                      <img src={profile.photo_url} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <UserIcon className="w-4 h-4 text-ink-950" />
                    )}
                  </div>
                  <span className="hidden sm:block text-sm text-stone-300 max-w-[100px] truncate">
                    {profile?.display_name || 'Perfil'}
                  </span>
                </button>
              )}
            </div>
          </header>

          {/* Page content */}
          <main className="flex-1 px-4 md:px-8 py-6 md:py-10 max-w-7xl mx-auto w-full">
            {children}
          </main>

          <footer className="border-t border-gold-400/10 py-6 px-6">
            <div className="text-center">
              <p className="text-xs text-stone-500 tracking-wider">
                DreamAtlas AI · Todo sonho deixa rastros
              </p>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
