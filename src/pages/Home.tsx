import { motion } from 'framer-motion';
import {
  Plus, BookOpen, Globe2, BarChart3, Sparkles, MessageSquare, Moon, ArrowRight,
  Bot, HelpCircle, FlaskConical, Network, ShieldCheck, BookMarked,
  LayoutDashboard, Telescope, Fingerprint, ScrollText, Brain,
  Layers, GitBranch, Activity,
} from 'lucide-react';
import type { PageId } from '../components/Layout';

export function Home({ onNavigate, dreamCount, guest = false }: { onNavigate: (p: PageId) => void; dreamCount: number; guest?: boolean }) {
  const actions = [
    { id: 'register' as PageId, label: 'Registrar Sonho', desc: 'Capture cada detalhe', icon: Plus },
    { id: 'dashboard' as PageId, label: 'Dashboard', desc: 'Visão geral em tempo real', icon: LayoutDashboard },
    { id: 'dreamcore' as PageId, label: 'Dream Core', desc: 'Árvore do universo onírico', icon: Layers },
    { id: 'dreamtree' as PageId, label: 'Árvore dos Sonhos', desc: 'Continuidades detectadas', icon: GitBranch },
    { id: 'masks' as PageId, label: 'Máscaras', desc: 'Unificação de identidades', icon: Fingerprint },
    { id: 'dreamstates' as PageId, label: 'Estado dos Sonhos', desc: 'Frequência de temas', icon: Activity },
    { id: 'atlas' as PageId, label: 'Meu Atlas', desc: 'Capítulos da sua mente', icon: BookOpen },
    { id: 'world' as PageId, label: 'DreamWorld', desc: 'Universo vivo', icon: Globe2 },
    { id: 'references' as PageId, label: 'Referências Externas', desc: 'Mundo real detectado', icon: Globe2 },
    { id: 'mindmap' as PageId, label: 'Mapa Mental Global', desc: 'Tudo conectado', icon: Network },
    { id: 'network' as PageId, label: 'Rede Neural', desc: 'Visualização cerebral', icon: Brain },
    { id: 'personal' as PageId, label: 'Símbolos Pessoais', desc: 'Padrões únicos seus', icon: Fingerprint },
    { id: 'historian' as PageId, label: 'Historiador', desc: 'Eras auto-escritas', icon: ScrollText },
    { id: 'agent' as PageId, label: 'Dream Agent', desc: 'IA autônoma', icon: Bot },
    { id: 'observatory' as PageId, label: 'Observatório', desc: 'Feed de descobertas', icon: Telescope },
    { id: 'mysteries' as PageId, label: 'Mistérios', desc: 'Perguntas sem resposta', icon: HelpCircle },
    { id: 'theories' as PageId, label: 'Banco de Teorias', desc: 'Hipóteses e evidências', icon: FlaskConical },
    { id: 'consistency' as PageId, label: 'Consistência', desc: 'Detector de incoerências', icon: ShieldCheck },
    { id: 'stats' as PageId, label: 'Estatísticas', desc: 'Padrões e gráficos', icon: BarChart3 },
    { id: 'symbols' as PageId, label: 'Explorar Símbolos', desc: 'Banco de símbolos', icon: Sparkles },
    { id: 'forge' as PageId, label: 'DreamForge', desc: 'Gere livros e roteiros', icon: BookMarked },
    { id: 'chat' as PageId, label: 'Chat IA', desc: 'Converse com a IA', icon: MessageSquare },
  ];

  return (
    <div className="space-y-16">
      <section className="text-center pt-8 md:pt-16">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
          className="inline-block mb-8"
        >
          <div className="relative">
            <div className="absolute inset-0 bg-gold-400/20 blur-3xl rounded-full animate-glow" />
            <div className="relative w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-gold-200 via-gold-400 to-gold-600 flex items-center justify-center shadow-2xl shadow-gold-600/40 animate-float">
              <Moon className="w-12 h-12 text-ink-950" />
            </div>
          </div>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.3 }}
          className="font-serif text-5xl md:text-7xl font-semibold tracking-tight"
        >
          <span className="text-gradient-gold">Todo sonho</span>
          <br />
          <span className="text-stone-100">deixa rastros.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.5 }}
          className="mt-6 text-lg md:text-xl text-stone-400 max-w-2xl mx-auto font-light"
        >
          Descubra os seus. Registre, analise e transforme seus sonhos
          em um atlas vivo — e em um universo que evolui com você.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.7 }}
          className="mt-10 flex flex-wrap items-center justify-center gap-4"
        >
          <button onClick={() => onNavigate('register')} className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" /> Registrar Sonho
          </button>
          <button onClick={() => onNavigate('atlas')} className="btn-ghost flex items-center gap-2">
            Explorar Atlas <ArrowRight className="w-4 h-4" />
          </button>
        </motion.div>

        {dreamCount > 0 && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="mt-8 text-sm text-gold-300/70 tracking-wider"
          >
            Seu atlas contém {dreamCount} {dreamCount === 1 ? 'sonho' : 'sonhos'}
          </motion.p>
        )}
      </section>

      <section>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.9 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          {actions.map((a, i) => {
            const Icon = a.icon;
            return (
              <motion.button
                key={a.id}
                onClick={() => onNavigate(a.id)}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 1 + i * 0.08 }}
                whileHover={{ y: -4 }}
                className="card group text-left flex items-start gap-4"
              >
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-ink-700 to-ink-600 border border-gold-400/20 flex items-center justify-center group-hover:from-gold-400/20 group-hover:to-gold-600/10 transition-all duration-300">
                  <Icon className="w-5 h-5 text-gold-300" />
                </div>
                <div className="flex-1">
                  <div className="font-serif text-lg text-stone-100 group-hover:text-gold-200 transition-colors">
                    {a.label}
                  </div>
                  <div className="text-sm text-stone-500 mt-0.5">{a.desc}</div>
                </div>
                <ArrowRight className="w-4 h-4 text-stone-600 group-hover:text-gold-400 group-hover:translate-x-1 transition-all" />
              </motion.button>
            );
          })}
        </motion.div>
      </section>

      <section className="grid md:grid-cols-3 gap-6">
        {[
          { t: 'Dream Agent', d: 'Agente autônomo que reorganiza a wiki, encontra conexões, atualiza personagens e detecta inconsistências.' },
          { t: 'Mistérios e Teorias', d: 'Perguntas sem resposta viram mistérios; hipóteses viram teorias com probabilidade e evidências.' },
          { t: 'DreamForge', d: 'Transforme seu universo em livros, roteiros e documentação de ficção exportável.' },
        ].map((f, i) => (
          <motion.div
            key={f.t}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 1.4 + i * 0.1 }}
            className="card"
          >
            <h3 className="font-serif text-xl text-gold-200 mb-2">{f.t}</h3>
            <p className="text-sm text-stone-400 leading-relaxed">{f.d}</p>
          </motion.div>
        ))}
      </section>
    </div>
  );
}
