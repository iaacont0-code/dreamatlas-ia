import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Telescope, Moon, Users, MapPin, Sparkles, Brain, Flame, Network,
  HelpCircle, FlaskConical, AlertTriangle, CheckCircle,
} from 'lucide-react';
import type { ObservatoryEvent } from '../lib/supabase';

const EVENT_STYLES: Record<string, { icon: typeof Moon; color: string; bg: string; border: string }> = {
  new_dream: { icon: Moon, color: 'text-gold-300', bg: 'bg-gold-400/10', border: 'border-gold-400/30' },
  new_character: { icon: Users, color: 'text-teal-300', bg: 'bg-teal-400/10', border: 'border-teal-400/30' },
  new_place: { icon: MapPin, color: 'text-blue-300', bg: 'bg-blue-400/10', border: 'border-blue-400/30' },
  recurring_symbol: { icon: Sparkles, color: 'text-violet-300', bg: 'bg-violet-400/10', border: 'border-violet-400/30' },
  lucid_dream: { icon: Brain, color: 'text-gold-200', bg: 'bg-gold-400/10', border: 'border-gold-400/30' },
  nightmare: { icon: Flame, color: 'text-rose-300', bg: 'bg-rose-400/10', border: 'border-rose-400/30' },
  connection: { icon: Network, color: 'text-cyan-300', bg: 'bg-cyan-400/10', border: 'border-cyan-400/30' },
  new_mystery: { icon: HelpCircle, color: 'text-amber-300', bg: 'bg-amber-400/10', border: 'border-amber-400/30' },
  mystery_resolved: { icon: CheckCircle, color: 'text-emerald-300', bg: 'bg-emerald-400/10', border: 'border-emerald-400/30' },
  new_theory: { icon: FlaskConical, color: 'text-indigo-300', bg: 'bg-indigo-400/10', border: 'border-indigo-400/30' },
  inconsistency: { icon: AlertTriangle, color: 'text-red-300', bg: 'bg-red-400/10', border: 'border-red-400/30' },
  agent_report: { icon: Telescope, color: 'text-gold-200', bg: 'bg-gold-400/10', border: 'border-gold-400/30' },
};

export function Observatory({ events }: { events: ObservatoryEvent[] }) {
  const sorted = useMemo(
    () => [...events].sort((a, b) => b.created_at.localeCompare(a.created_at)),
    [events],
  );

  const counts = useMemo(() => {
    const m: Record<string, number> = {};
    for (const e of events) m[e.event_type] = (m[e.event_type] || 0) + 1;
    return m;
  }, [events]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="section-title">Observatório</h1>
        <p className="text-stone-400 mt-2">Feed em tempo real de descobertas, mudanças e marcos do seu universo onírico.</p>
      </div>

      {events.length === 0 ? (
        <div className="text-center py-20">
          <Telescope className="w-12 h-12 text-stone-600 mx-auto mb-4" />
          <p className="text-stone-500">O observatório está calmo. Registre sonhos para gerar eventos automaticamente.</p>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            {Object.entries(counts).map(([type, count]) => {
              const style = EVENT_STYLES[type] || EVENT_STYLES.new_dream;
              const Icon = style.icon;
              return (
                <div key={type} className={`flex items-center gap-2 px-3 py-1.5 rounded-lg ${style.bg} border ${style.border}`}>
                  <Icon className={`w-3.5 h-3.5 ${style.color}`} />
                  <span className="text-xs text-stone-300">{count}</span>
                </div>
              );
            })}
          </div>

          <div className="relative max-w-3xl mx-auto">
            <div className="absolute left-4 top-0 bottom-0 w-px bg-gradient-to-b from-gold-400/0 via-gold-400/30 to-gold-400/0" />
            <div className="space-y-4">
              {sorted.map((evt, i) => {
                const style = EVENT_STYLES[evt.event_type] || EVENT_STYLES.new_dream;
                const Icon = style.icon;
                return (
                  <motion.div
                    key={evt.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: Math.min(i * 0.02, 0.3) }}
                    className="relative pl-12"
                  >
                    <div className={`absolute left-4 -translate-x-1/2 w-8 h-8 rounded-full ${style.bg} border ${style.border} flex items-center justify-center`}>
                      <Icon className={`w-4 h-4 ${style.color}`} />
                    </div>
                    <div className="card">
                      <div className="flex items-start justify-between mb-1">
                        <h3 className="font-serif text-base text-stone-100">{evt.title}</h3>
                        <span className="text-xs text-stone-500 ml-2 whitespace-nowrap">
                          {new Date(evt.created_at).toLocaleDateString('pt-BR', { dateStyle: 'short' })}
                        </span>
                      </div>
                      {evt.description && <p className="text-sm text-stone-400 mt-1">{evt.description}</p>}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
