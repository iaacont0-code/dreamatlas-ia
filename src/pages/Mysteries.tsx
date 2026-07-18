import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HelpCircle, Plus, Trash2, Lightbulb, Eye, CheckCircle } from 'lucide-react';
import { supabase, type Mystery, type Dream } from '../lib/supabase';
import { useUniverse } from '../lib/universe';

const STATUSES = [
  { value: 'open', label: 'Não resolvido', icon: HelpCircle, color: 'text-amber-300', bg: 'bg-amber-400/10', border: 'border-amber-400/30' },
  { value: 'partial', label: 'Parcialmente', icon: Eye, color: 'text-teal-300', bg: 'bg-teal-400/10', border: 'border-teal-400/30' },
  { value: 'resolved', label: 'Resolvido', icon: CheckCircle, color: 'text-emerald-300', bg: 'bg-emerald-400/10', border: 'border-emerald-400/30' },
];

export function Mysteries({
  mysteries,
  dreams,
  onMysteriesChange,
}: {
  mysteries: Mystery[];
  dreams: Dream[];
  onMysteriesChange: (m: Mystery[]) => void;
}) {
  const [creating, setCreating] = useState(false);
  const [question, setQuestion] = useState('');
  const [desc, setDesc] = useState('');
  const [hypothesis, setHypothesis] = useState('');
  const { currentUniverse } = useUniverse();
  const universeId = currentUniverse?.id ?? null;

  const handleCreate = async () => {
    if (!question.trim()) return;
    const hypotheses = hypothesis.trim() ? hypothesis.split('\n').filter(Boolean) : [];
    const { data } = await supabase
      .from('mysteries')
      .insert({
        question: question.trim(),
        description: desc.trim(),
        hypotheses,
        evidence_level: 10,
        status: 'open',
        universe_id: universeId,
      })
      .select()
      .single();
    if (data) {
      onMysteriesChange([data as Mystery, ...mysteries]);
    }
    setQuestion(''); setDesc(''); setHypothesis(''); setCreating(false);
  };

  const updateStatus = async (m: Mystery, status: Mystery['status']) => {
    const { data } = await supabase
      .from('mysteries')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', m.id)
      .select()
      .single();
    if (data) {
      onMysteriesChange(mysteries.map((x) => (x.id === m.id ? data as Mystery : x)));
    }
  };

  const addHypothesis = async (m: Mystery, hyp: string) => {
    if (!hyp.trim()) return;
    const { data } = await supabase
      .from('mysteries')
      .update({
        hypotheses: [...m.hypotheses, hyp.trim()],
        evidence_level: Math.min(100, m.evidence_level + 10),
        updated_at: new Date().toISOString(),
      })
      .eq('id', m.id)
      .select()
      .single();
    if (data) {
      onMysteriesChange(mysteries.map((x) => (x.id === m.id ? data as Mystery : x)));
    }
  };

  const handleDelete = async (id: string) => {
    await supabase.from('mysteries').delete().eq('id', id);
    onMysteriesChange(mysteries.filter((m) => m.id !== id));
  };

  const dreamTitle = (id: string) => dreams.find((d) => d.id === id)?.title || 'Sonho removido';

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="section-title">Mistérios</h1>
          <p className="text-stone-400 mt-2">Perguntas sem resposta, automaticamente detectadas dos seus sonhos.</p>
        </div>
        <button onClick={() => setCreating(!creating)} className="btn-primary flex items-center gap-2 self-start">
          <Plus className="w-4 h-4" /> {creating ? 'Cancelar' : 'Novo Mistério'}
        </button>
      </div>

      <AnimatePresence>
        {creating && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="card space-y-4">
            <div>
              <label className="label">Pergunta *</label>
              <input className="input-field" placeholder="Quem é o Homem do Guarda-Chuva?" value={question} onChange={(e) => setQuestion(e.target.value)} />
            </div>
            <div>
              <label className="label">Descrição</label>
              <textarea className="input-field" placeholder="Contexto do mistério..." value={desc} onChange={(e) => setDesc(e.target.value)} />
            </div>
            <div>
              <label className="label">Hipóteses (uma por linha)</label>
              <textarea className="input-field" placeholder="Pode ser uma manifestação da sombra...\nTalvez represente..." value={hypothesis} onChange={(e) => setHypothesis(e.target.value)} />
            </div>
            <button onClick={handleCreate} className="btn-primary">Criar Mistério</button>
          </motion.div>
        )}
      </AnimatePresence>

      {mysteries.length === 0 ? (
        <div className="text-center py-20">
          <HelpCircle className="w-12 h-12 text-stone-600 mx-auto mb-4" />
          <p className="text-stone-500">Nenhum mistério detectado ainda. Registre mais sonhos para que a IA encontre perguntas sem resposta.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {mysteries.map((m, i) => {
            const status = STATUSES.find((s) => s.value === m.status)!;
            const StatusIcon = status.icon;
            return (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="card group"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-start gap-3">
                    <div className={`w-9 h-9 rounded-lg ${status.bg} border ${status.border} flex items-center justify-center flex-shrink-0`}>
                      <StatusIcon className={`w-4 h-4 ${status.color}`} />
                    </div>
                    <h3 className="font-serif text-lg text-stone-100">{m.question}</h3>
                  </div>
                  <button onClick={() => handleDelete(m.id)} className="opacity-0 group-hover:opacity-100 p-1.5 rounded hover:bg-red-400/10 text-stone-500 hover:text-red-300 transition-all">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {m.description && <p className="text-sm text-stone-400 mb-3">{m.description}</p>}

                <div className="mb-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-stone-500">Nível de evidência</span>
                    <span className="text-xs text-gold-300/70">{m.evidence_level}%</span>
                  </div>
                  <div className="h-1.5 bg-ink-700 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-amber-500 to-gold-300" style={{ width: `${m.evidence_level}%` }} />
                  </div>
                </div>

                {m.hypotheses.length > 0 && (
                  <div className="mb-3">
                    <div className="label mb-1 flex items-center gap-1.5"><Lightbulb className="w-3 h-3" /> Hipóteses</div>
                    <div className="space-y-1.5">
                      {m.hypotheses.map((h, j) => (
                        <div key={j} className="text-sm text-stone-300 flex items-start gap-2">
                          <div className="w-1 h-1 rounded-full bg-gold-400 mt-2 flex-shrink-0" />
                          {h}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {m.related_dreams.length > 0 && (
                  <div className="mb-3">
                    <div className="label mb-1">Sonhos relacionados</div>
                    <div className="flex flex-wrap gap-1.5">
                      {m.related_dreams.map((id) => (
                        <span key={id} className="chip text-[10px]">{dreamTitle(id)}</span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-2 pt-3 border-t border-gold-400/10">
                  <span className="text-xs text-stone-500 mr-auto">Status:</span>
                  {STATUSES.map((s) => {
                    const Icon = s.icon;
                    const active = m.status === s.value;
                    return (
                      <button
                        key={s.value}
                        onClick={() => updateStatus(m, s.value as Mystery['status'])}
                        className={`flex items-center gap-1 px-2 py-1 rounded text-xs border transition-all ${active ? `${s.bg} ${s.border} ${s.color}` : 'bg-ink-800/40 border-gold-400/10 text-stone-500'}`}
                      >
                        <Icon className="w-3 h-3" /> {s.label}
                      </button>
                    );
                  })}
                </div>

                <HypothesisInput onAdd={(h) => addHypothesis(m, h)} />
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function HypothesisInput({ onAdd }: { onAdd: (h: string) => void }) {
  const [val, setVal] = useState('');
  return (
    <div className="flex gap-2 mt-3">
      <input
        className="input-field flex-1 text-sm"
        placeholder="Adicionar hipótese..."
        value={val}
        onChange={(e) => setVal(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); onAdd(val); setVal(''); } }}
      />
      <button onClick={() => { onAdd(val); setVal(''); }} className="px-3 rounded-lg bg-ink-700/60 border border-gold-400/15 text-gold-300 hover:bg-gold-400/10">
        <Plus className="w-4 h-4" />
      </button>
    </div>
  );
}
