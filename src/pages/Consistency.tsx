import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, AlertTriangle, Check, X, GitBranch, Eye } from 'lucide-react';
import { supabase, type ConsistencyFlag, type WorldElement, type Dream } from '../lib/supabase';

const RESOLUTIONS = [
  { value: 'open', label: 'Aberta', icon: AlertTriangle, color: 'text-amber-300', bg: 'bg-amber-400/10', border: 'border-amber-400/30' },
  { value: 'accepted', label: 'Aceitar', icon: Check, color: 'text-emerald-300', bg: 'bg-emerald-400/10', border: 'border-emerald-400/30' },
  { value: 'corrected', label: 'Corrigir', icon: X, color: 'text-red-300', bg: 'bg-red-400/10', border: 'border-red-400/30' },
  { value: 'alternate', label: 'Linha Alternativa', icon: GitBranch, color: 'text-violet-300', bg: 'bg-violet-400/10', border: 'border-violet-400/30' },
  { value: 'ignored', label: 'Ignorar', icon: Eye, color: 'text-stone-300', bg: 'bg-stone-400/10', border: 'border-stone-400/30' },
];

const FLAG_LABELS: Record<string, string> = {
  dead_character_alive: 'Personagem morto aparece vivo',
  destroyed_place_present: 'Local destruído aparece intacto',
};

export function Consistency({
  flags,
  elements,
  dreams,
  onFlagsChange,
}: {
  flags: ConsistencyFlag[];
  elements: WorldElement[];
  dreams: Dream[];
  onFlagsChange: (f: ConsistencyFlag[]) => void;
}) {
  const elementName = (id: string) => elements.find((e) => e.id === id)?.name || 'Elemento removido';
  const dreamTitle = (id: string) => dreams.find((d) => d.id === id)?.title || '—';

  const resolve = async (flag: ConsistencyFlag, resolution: ConsistencyFlag['resolution']) => {
    const { data } = await supabase
      .from('consistency_flags')
      .update({ resolution })
      .eq('id', flag.id)
      .select()
      .single();
    if (data) {
      onFlagsChange(flags.map((f) => (f.id === flag.id ? data as ConsistencyFlag : f)));
    }
  };

  const handleDelete = async (id: string) => {
    await supabase.from('consistency_flags').delete().eq('id', id);
    onFlagsChange(flags.filter((f) => f.id !== id));
  };

  const openCount = flags.filter((f) => f.resolution === 'open').length;
  const resolvedCount = flags.filter((f) => f.resolution !== 'open').length;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="section-title">Motor de Consistência</h1>
        <p className="text-stone-400 mt-2">Detecta automaticamente incoerências no universo dos seus sonhos.</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="card flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5 text-amber-300" />
          </div>
          <div>
            <div className="text-2xl font-serif text-amber-200">{openCount}</div>
            <div className="text-xs text-stone-500">Abertas</div>
          </div>
        </div>
        <div className="card flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-400/10 border border-emerald-400/20 flex items-center justify-center">
            <Check className="w-5 h-5 text-emerald-300" />
          </div>
          <div>
            <div className="text-2xl font-serif text-emerald-200">{resolvedCount}</div>
            <div className="text-xs text-stone-500">Resolvidas</div>
          </div>
        </div>
        <div className="card flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gold-400/10 border border-gold-400/20 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 text-gold-300" />
          </div>
          <div>
            <div className="text-2xl font-serif text-gold-200">{flags.length}</div>
            <div className="text-xs text-stone-500">Total</div>
          </div>
        </div>
      </div>

      {flags.length === 0 ? (
        <div className="text-center py-20">
          <ShieldCheck className="w-12 h-12 text-emerald-500/50 mx-auto mb-4" />
          <p className="text-stone-400">Nenhuma inconsistência detectada. Seu universo está coerente.</p>
          <p className="text-sm text-stone-600 mt-2">Inconsistências surgem quando personagens mortos reaparecem vivos, locais destruídos reaparecem intactos, etc.</p>
        </div>
      ) : (
        <div className="space-y-4">
          <AnimatePresence>
            {flags.map((f, i) => {
              const res = RESOLUTIONS.find((r) => r.value === f.resolution)!;
              const ResIcon = res.icon;
              return (
                <motion.div
                  key={f.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ delay: i * 0.05 }}
                  className="card group"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-start gap-3">
                      <div className={`w-9 h-9 rounded-lg ${res.bg} border ${res.border} flex items-center justify-center flex-shrink-0`}>
                        <ResIcon className={`w-4 h-4 ${res.color}`} />
                      </div>
                      <div>
                        <div className="text-xs text-stone-500 uppercase tracking-wider mb-0.5">{FLAG_LABELS[f.flag_type] || f.flag_type}</div>
                        <h3 className="font-serif text-lg text-stone-100">{elementName(f.element_id)}</h3>
                      </div>
                    </div>
                    <button onClick={() => handleDelete(f.id)} className="opacity-0 group-hover:opacity-100 p-1.5 rounded hover:bg-red-400/10 text-stone-500 hover:text-red-300 transition-all">
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-sm text-stone-300 mb-3">{f.description}</p>

                  {f.related_dreams.length > 0 && (
                    <div className="mb-3">
                      <div className="label mb-1">Sonhos relacionados</div>
                      <div className="flex flex-wrap gap-1.5">
                        {f.related_dreams.map((id) => (
                          <span key={id} className="chip text-[10px]">{dreamTitle(id)}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-2 pt-3 border-t border-gold-400/10 flex-wrap">
                    <span className="text-xs text-stone-500 mr-auto">Resolução:</span>
                    {RESOLUTIONS.map((r) => {
                      const Icon = r.icon;
                      const active = f.resolution === r.value;
                      return (
                        <button
                          key={r.value}
                          onClick={() => resolve(f, r.value as ConsistencyFlag['resolution'])}
                          className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs border transition-all ${active ? `${r.bg} ${r.border} ${r.color}` : 'bg-ink-800/40 border-gold-400/10 text-stone-500 hover:text-stone-300'}`}
                        >
                          <Icon className="w-3 h-3" /> {r.label}
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
