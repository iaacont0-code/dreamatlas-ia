import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FlaskConical, Plus, Trash2, TrendingUp, TrendingDown, Check, AlertTriangle, Sparkles } from 'lucide-react';
import { supabase, type Theory, type Dream } from '../lib/supabase';
import { useUniverse } from '../lib/universe';

const STATUSES = [
  { value: 'new', label: 'Nova', color: 'text-stone-300', bg: 'bg-stone-400/10', border: 'border-stone-400/30' },
  { value: 'strengthened', label: 'Fortalecida', color: 'text-emerald-300', bg: 'bg-emerald-400/10', border: 'border-emerald-400/30' },
  { value: 'weakened', label: 'Enfraquecida', color: 'text-amber-300', bg: 'bg-amber-400/10', border: 'border-amber-400/30' },
  { value: 'refuted', label: 'Refutada', color: 'text-red-300', bg: 'bg-red-400/10', border: 'border-red-400/30' },
  { value: 'confirmed', label: 'Confirmada', color: 'text-teal-300', bg: 'bg-teal-400/10', border: 'border-teal-400/30' },
];

export function Theories({
  theories,
  dreams,
  onTheoriesChange,
}: {
  theories: Theory[];
  dreams: Dream[];
  onTheoriesChange: (t: Theory[]) => void;
}) {
  const [creating, setCreating] = useState(false);
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [evidenceFor, setEvidenceFor] = useState('');
  const [evidenceAgainst, setEvidenceAgainst] = useState('');
  const { currentUniverse } = useUniverse();
  const universeId = currentUniverse?.id ?? null;

  const handleCreate = async () => {
    if (!title.trim()) return;
    const { data } = await supabase
      .from('theories')
      .insert({
        title: title.trim(),
        description: desc.trim(),
        probability: 50,
        evidence_for: evidenceFor.trim() ? evidenceFor.split('\n').filter(Boolean) : [],
        evidence_against: evidenceAgainst.trim() ? evidenceAgainst.split('\n').filter(Boolean) : [],
        status: 'new',
        universe_id: universeId,
      })
      .select()
      .single();
    if (data) {
      onTheoriesChange([data as Theory, ...theories]);
    }
    setTitle(''); setDesc(''); setEvidenceFor(''); setEvidenceAgainst(''); setCreating(false);
  };

  const updateProbability = async (t: Theory, delta: number) => {
    const newProb = Math.max(0, Math.min(100, t.probability + delta));
    let status = t.status;
    if (newProb >= 80) status = 'confirmed';
    else if (newProb >= 60) status = 'strengthened';
    else if (newProb <= 20) status = 'refuted';
    else if (newProb < 50) status = 'weakened';
    const { data } = await supabase
      .from('theories')
      .update({ probability: newProb, status, updated_at: new Date().toISOString() })
      .eq('id', t.id)
      .select()
      .single();
    if (data) {
      onTheoriesChange(theories.map((x) => (x.id === t.id ? data as Theory : x)));
    }
  };

  const handleDelete = async (id: string) => {
    await supabase.from('theories').delete().eq('id', id);
    onTheoriesChange(theories.filter((t) => t.id !== id));
  };

  const dreamTitle = (id: string) => dreams.find((d) => d.id === id)?.title || '—';

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="section-title">Banco de Teorias</h1>
          <p className="text-stone-400 mt-2">Hipóteses registradas com probabilidade calculada e evidências.</p>
        </div>
        <button onClick={() => setCreating(!creating)} className="btn-primary flex items-center gap-2 self-start">
          <Plus className="w-4 h-4" /> {creating ? 'Cancelar' : 'Nova Teoria'}
        </button>
      </div>

      <AnimatePresence>
        {creating && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="card space-y-4">
            <div>
              <label className="label">Título da Teoria *</label>
              <input className="input-field" placeholder="O símbolo Água é central..." value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div>
              <label className="label">Descrição</label>
              <textarea className="input-field" placeholder="Explique a hipótese..." value={desc} onChange={(e) => setDesc(e.target.value)} />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="label flex items-center gap-1.5"><TrendingUp className="w-3 h-3 text-emerald-400" /> Evidências a favor (uma por linha)</label>
                <textarea className="input-field" placeholder="Reapareceu em 5 sonhos..." value={evidenceFor} onChange={(e) => setEvidenceFor(e.target.value)} />
              </div>
              <div>
                <label className="label flex items-center gap-1.5"><TrendingDown className="w-3 h-3 text-red-400" /> Evidências contra (uma por linha)</label>
                <textarea className="input-field" placeholder="Poucas aparições..." value={evidenceAgainst} onChange={(e) => setEvidenceAgainst(e.target.value)} />
              </div>
            </div>
            <button onClick={handleCreate} className="btn-primary">Criar Teoria</button>
          </motion.div>
        )}
      </AnimatePresence>

      {theories.length === 0 ? (
        <div className="text-center py-20">
          <FlaskConical className="w-12 h-12 text-stone-600 mx-auto mb-4" />
          <p className="text-stone-500">Nenhuma teoria registrada. O Dream Agent pode criá-las automaticamente, ou você pode adicioná-las manualmente.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {theories.map((t, i) => {
            const status = STATUSES.find((s) => s.value === t.status)!;
            return (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="card group"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`chip text-[10px] ${status.bg} ${status.border} ${status.color}`}>{status.label}</span>
                    </div>
                    <h3 className="font-serif text-xl text-stone-100">{t.title}</h3>
                  </div>
                  <button onClick={() => handleDelete(t.id)} className="opacity-0 group-hover:opacity-100 p-1.5 rounded hover:bg-red-400/10 text-stone-500 hover:text-red-300 transition-all">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {t.description && <p className="text-sm text-stone-400 mb-4">{t.description}</p>}

                <div className="mb-4">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs text-stone-500 uppercase tracking-wider">Probabilidade</span>
                    <span className="font-serif text-2xl text-gold-200">{t.probability}%</span>
                  </div>
                  <div className="h-2 bg-ink-700 rounded-full overflow-hidden mb-2">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${t.probability}%` }}
                      className={`h-full rounded-full ${
                        t.probability >= 70 ? 'bg-gradient-to-r from-emerald-500 to-teal-300' :
                        t.probability >= 40 ? 'bg-gradient-to-r from-amber-500 to-gold-300' :
                        'bg-gradient-to-r from-red-500 to-amber-400'
                      }`}
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => updateProbability(t, -10)} className="btn-ghost !py-1 !px-2.5 text-xs flex items-center gap-1">
                      <TrendingDown className="w-3 h-3" /> Enfraquecer
                    </button>
                    <button onClick={() => updateProbability(t, 10)} className="btn-ghost !py-1 !px-2.5 text-xs flex items-center gap-1">
                      <TrendingUp className="w-3 h-3" /> Fortalecer
                    </button>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  {t.evidence_for.length > 0 && (
                    <div>
                      <div className="label mb-1 flex items-center gap-1.5"><Check className="w-3 h-3 text-emerald-400" /> A favor</div>
                      <div className="space-y-1">
                        {t.evidence_for.map((e, j) => (
                          <div key={j} className="text-sm text-stone-300 flex items-start gap-2">
                            <div className="w-1 h-1 rounded-full bg-emerald-400 mt-2 flex-shrink-0" />
                            {e}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {t.evidence_against.length > 0 && (
                    <div>
                      <div className="label mb-1 flex items-center gap-1.5"><AlertTriangle className="w-3 h-3 text-red-400" /> Contra</div>
                      <div className="space-y-1">
                        {t.evidence_against.map((e, j) => (
                          <div key={j} className="text-sm text-stone-300 flex items-start gap-2">
                            <div className="w-1 h-1 rounded-full bg-red-400 mt-2 flex-shrink-0" />
                            {e}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {t.related_dreams.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-gold-400/10">
                    <div className="label mb-1 flex items-center gap-1.5"><Sparkles className="w-3 h-3" /> Sonhos relacionados</div>
                    <div className="flex flex-wrap gap-1.5">
                      {t.related_dreams.map((id) => (
                        <span key={id} className="chip text-[10px]">{dreamTitle(id)}</span>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
