import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Moon, Users, Ghost, Building2, Package, Shield, Sparkles, Globe2,
  FlaskConical, HelpCircle, Network, Brain, Flame, Eye, TrendingUp,
} from 'lucide-react';
import type { Dream, WorldElement, Symbol, Mystery, Theory, ExternalReference, WorldRelation } from '../lib/supabase';
import { computeDashboardStats } from '../lib/ai';

export function Dashboard({
  dreams, elements, symbols, mysteries, theories, references, relations,
}: {
  dreams: Dream[];
  elements: WorldElement[];
  symbols: Symbol[];
  mysteries: Mystery[];
  theories: Theory[];
  references: ExternalReference[];
  relations: WorldRelation[];
}) {
  const stats = useMemo(
    () => computeDashboardStats(dreams, elements, symbols, mysteries, theories, references, relations),
    [dreams, elements, symbols, mysteries, theories, references, relations],
  );

  const cards = [
    { icon: Moon, label: 'Sonhos', value: stats.totalDreams, color: 'text-gold-300', bg: 'bg-gold-400/10' },
    { icon: Users, label: 'Personagens', value: stats.totalCharacters, color: 'text-teal-300', bg: 'bg-teal-400/10' },
    { icon: Ghost, label: 'Criaturas', value: stats.totalCreatures, color: 'text-rose-300', bg: 'bg-rose-400/10' },
    { icon: Building2, label: 'Cidades/Reinos', value: stats.totalCities, color: 'text-blue-300', bg: 'bg-blue-400/10' },
    { icon: Package, label: 'Objetos', value: stats.totalObjects, color: 'text-amber-300', bg: 'bg-amber-400/10' },
    { icon: Shield, label: 'Facções', value: stats.totalFactions, color: 'text-cyan-300', bg: 'bg-cyan-400/10' },
    { icon: Sparkles, label: 'Símbolos', value: stats.totalSymbols, color: 'text-violet-300', bg: 'bg-violet-400/10' },
    { icon: Globe2, label: 'Referências', value: stats.totalReferences, color: 'text-emerald-300', bg: 'bg-emerald-400/10' },
    { icon: FlaskConical, label: 'Teorias', value: stats.totalTheories, color: 'text-indigo-300', bg: 'bg-indigo-400/10' },
    { icon: HelpCircle, label: 'Mistérios', value: stats.totalMysteries, color: 'text-orange-300', bg: 'bg-orange-400/10' },
    { icon: Network, label: 'Conexões', value: stats.totalConnections, color: 'text-pink-300', bg: 'bg-pink-400/10' },
    { icon: Brain, label: 'Lúcidos', value: stats.lucidCount, color: 'text-gold-200', bg: 'bg-gold-400/10' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="section-title">Dashboard</h1>
        <p className="text-stone-400 mt-2">Central de informações do seu universo onírico, em tempo real.</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
        {cards.map((c, i) => {
          const Icon = c.icon;
          return (
            <motion.div
              key={c.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.03 }}
              whileHover={{ y: -3 }}
              className="card flex items-center gap-3"
            >
              <div className={`w-10 h-10 rounded-xl ${c.bg} border border-gold-400/10 flex items-center justify-center flex-shrink-0`}>
                <Icon className={`w-5 h-5 ${c.color}`} />
              </div>
              <div className="min-w-0">
                <div className="text-2xl font-serif text-gold-200 leading-none">{c.value}</div>
                <div className="text-[10px] text-stone-500 tracking-wider uppercase mt-1 truncate">{c.label}</div>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center gap-2 mb-5">
            <TrendingUp className="w-5 h-5 text-gold-300" />
            <h3 className="font-serif text-xl text-gold-200">Símbolos mais frequentes</h3>
          </div>
          {stats.topSymbols.length === 0 ? (
            <p className="text-sm text-stone-600">Sem dados ainda.</p>
          ) : (
            <div className="space-y-3">
              {stats.topSymbols.map(([name, count], i) => {
                const max = stats.topSymbols[0][1];
                return (
                  <div key={name}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-stone-300">{name}</span>
                      <span className="text-xs text-gold-300/60">{count}x</span>
                    </div>
                    <div className="h-2 bg-ink-800/60 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(count / max) * 100}%` }}
                        transition={{ duration: 0.6, delay: i * 0.05 }}
                        className="h-full bg-gradient-to-r from-gold-500 to-gold-300 rounded-full"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="card">
          <div className="flex items-center gap-2 mb-5">
            <Eye className="w-5 h-5 text-gold-300" />
            <h3 className="font-serif text-xl text-gold-200">Emoções dominantes</h3>
          </div>
          {stats.topEmotions.length === 0 ? (
            <p className="text-sm text-stone-600">Sem dados ainda.</p>
          ) : (
            <div className="space-y-3">
              {stats.topEmotions.map(([name, count], i) => {
                const max = stats.topEmotions[0][1];
                return (
                  <div key={name}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-stone-300">{name}</span>
                      <span className="text-xs text-gold-300/60">{count}x</span>
                    </div>
                    <div className="h-2 bg-ink-800/60 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(count / max) * 100}%` }}
                        transition={{ duration: 0.6, delay: i * 0.05 }}
                        className="h-full bg-gradient-to-r from-teal-500 to-teal-300 rounded-full"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <InsightCard icon={HelpCircle} label="Mistérios em aberto" value={stats.openMysteries} sub={`${stats.resolvedMysteries} resolvidos`} color="text-amber-300" />
        <InsightCard icon={FlaskConical} label="Teorias confirmadas" value={stats.confirmedTheories} sub={`${stats.totalTheories} total`} color="text-emerald-300" />
        <InsightCard icon={Brain} label="Sonhos lúcidos" value={stats.lucidCount} sub={`${stats.totalDreams} sonhos`} color="text-gold-200" />
        <InsightCard icon={Flame} label="Pesadelos" value={stats.nightmareCount} sub={`${stats.totalDreams} sonhos`} color="text-rose-300" />
      </div>
    </div>
  );
}

function InsightCard({ icon: Icon, label, value, sub, color }: { icon: typeof Moon; label: string; value: number; sub: string; color: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card flex items-center gap-3"
    >
      <Icon className={`w-6 h-6 ${color}`} />
      <div>
        <div className="text-xl font-serif text-gold-200">{value}</div>
        <div className="text-xs text-stone-500">{label}</div>
        <div className="text-[10px] text-stone-600 mt-0.5">{sub}</div>
      </div>
    </motion.div>
  );
}
