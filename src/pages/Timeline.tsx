import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ListTree, Moon, Heart, Sparkles, Brain, Calendar } from 'lucide-react';
import type { Dream } from '../lib/supabase';

type Filter = 'all' | 'dreams' | 'emotions' | 'symbols' | 'archetypes';

export function Timeline({ dreams }: { dreams: Dream[] }) {
  const [filter, setFilter] = useState<Filter>('all');

  const events = useMemo(() => {
    const evts: { date: string; type: 'dream' | 'emotion' | 'symbol' | 'archetype'; label: string; sub?: string; dream?: Dream }[] = [];
    for (const d of dreams) {
      evts.push({ date: d.dream_date, type: 'dream', label: d.title, sub: d.analysis?.summary, dream: d });
      for (const e of d.analysis?.emotions || []) evts.push({ date: d.dream_date, type: 'emotion', label: e, sub: `Emoção em "${d.title}"` });
      for (const s of d.analysis?.symbols || []) evts.push({ date: d.dream_date, type: 'symbol', label: s, sub: `Símbolo em "${d.title}"` });
      for (const a of d.analysis?.archetypes || []) evts.push({ date: d.dream_date, type: 'archetype', label: a, sub: `Arquétipo em "${d.title}"` });
    }
    return evts.sort((a, b) => b.date.localeCompare(a.date));
  }, [dreams]);

  const filtered = useMemo(() => {
    if (filter === 'all') return events;
    const map = { dreams: 'dream', emotions: 'emotion', symbols: 'symbol', archetypes: 'archetype' };
    return events.filter((e) => e.type === map[filter]);
  }, [events, filter]);

  const filters: { id: Filter; label: string; icon: typeof Moon }[] = [
    { id: 'all', label: 'Tudo', icon: ListTree },
    { id: 'dreams', label: 'Sonhos', icon: Moon },
    { id: 'emotions', label: 'Emoções', icon: Heart },
    { id: 'symbols', label: 'Símbolos', icon: Sparkles },
    { id: 'archetypes', label: 'Arquétipos', icon: Brain },
  ];

  if (dreams.length === 0) {
    return (
      <div className="text-center py-20">
        <ListTree className="w-12 h-12 text-stone-600 mx-auto mb-4" />
        <p className="text-stone-500">Sua linha do tempo começa com o primeiro sonho.</p>
      </div>
    );
  }

  const typeStyle = {
    dream: { icon: Moon, color: 'text-gold-300', bg: 'bg-gold-400/10', border: 'border-gold-400/30' },
    emotion: { icon: Heart, color: 'text-rose-300', bg: 'bg-rose-400/10', border: 'border-rose-400/30' },
    symbol: { icon: Sparkles, color: 'text-teal-300', bg: 'bg-teal-400/10', border: 'border-teal-400/30' },
    archetype: { icon: Brain, color: 'text-violet-300', bg: 'bg-violet-400/10', border: 'border-violet-400/30' },
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="section-title">Timeline</h1>
        <p className="text-stone-400 mt-2">A linha infinita dos seus sonhos, emoções e símbolos.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {filters.map((f) => {
          const Icon = f.icon;
          const active = filter === f.id;
          return (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                active ? 'bg-gold-400/15 text-gold-200 border border-gold-400/30' : 'bg-ink-800/40 text-stone-400 border border-gold-400/10 hover:text-gold-200'
              }`}
            >
              <Icon className="w-4 h-4" /> {f.label}
            </button>
          );
        })}
      </div>

      <div className="relative max-w-3xl mx-auto">
        <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-gold-400/0 via-gold-400/30 to-gold-400/0" />

        <div className="space-y-6">
          {filtered.map((evt, i) => {
            const style = typeStyle[evt.type];
            const Icon = style.icon;
            const isLeft = i % 2 === 0;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: Math.min(i * 0.02, 0.4) }}
                className={`relative flex ${isLeft ? 'md:justify-start' : 'md:justify-end'}`}
              >
                <div className="absolute left-4 md:left-1/2 -translate-x-1/2 z-10">
                  <div className={`w-8 h-8 rounded-full ${style.bg} border ${style.border} flex items-center justify-center`}>
                    <Icon className={`w-4 h-4 ${style.color}`} />
                  </div>
                </div>
                <div className={`ml-12 md:ml-0 ${isLeft ? 'md:mr-1/2 md:pr-12' : 'md:ml-1/2 md:pl-12'} w-full md:w-1/2`}>
                  <div className="card">
                    <div className="flex items-center gap-2 mb-1">
                      <Calendar className="w-3 h-3 text-stone-500" />
                      <span className="text-xs text-stone-500">
                        {new Date(evt.date).toLocaleDateString('pt-BR', { dateStyle: 'long' })}
                      </span>
                    </div>
                    <h3 className="font-serif text-lg text-stone-100">{evt.label}</h3>
                    {evt.sub && <p className="text-sm text-stone-400 mt-1 line-clamp-2">{evt.sub}</p>}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
