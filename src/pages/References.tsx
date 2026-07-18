import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Globe2, Search, X, Plus, Trash2, Film, Gamepad2, BookOpen, MapPin, Sparkles } from 'lucide-react';
import { supabase, type ExternalReference, type Dream } from '../lib/supabase';
import { useUniverse } from '../lib/universe';

const CATEGORY_ICONS: Record<string, typeof Film> = {
  'Filme': Film,
  'Série': Film,
  'Anime': Film,
  'Mangá': BookOpen,
  'Quadrinhos': BookOpen,
  'Jogo': Gamepad2,
  'Livro': BookOpen,
  'País': MapPin,
  'Cidade': MapPin,
  'Mitologia': Sparkles,
  'Tecnologia': Sparkles,
};

export function References({
  references,
  dreams,
  onReferencesChange,
}: {
  references: ExternalReference[];
  dreams: Dream[];
  onReferencesChange: (r: ExternalReference[]) => void;
}) {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<ExternalReference | null>(null);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Filme');
  const [origin, setOrigin] = useState('');
  const [desc, setDesc] = useState('');
  const { currentUniverse } = useUniverse();
  const universeId = currentUniverse?.id ?? null;

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return references;
    return references.filter((r) =>
      r.name.toLowerCase().includes(q) ||
      r.category.toLowerCase().includes(q) ||
      r.origin.toLowerCase().includes(q)
    );
  }, [query, references]);

  const handleCreate = async () => {
    if (!name.trim()) return;
    const { data } = await supabase
      .from('external_references')
      .insert({
        name: name.trim(),
        category: category.trim(),
        origin: origin.trim(),
        description: desc.trim(),
        confidence: 80,
        universe_id: universeId,
      })
      .select()
      .single();
    if (data) {
      onReferencesChange([data as ExternalReference, ...references]);
    }
    setName(''); setOrigin(''); setDesc(''); setCreating(false);
  };

  const handleDelete = async (id: string) => {
    await supabase.from('external_references').delete().eq('id', id);
    onReferencesChange(references.filter((r) => r.id !== id));
  };

  const dreamTitle = (id: string) => dreams.find((d) => d.id === id)?.title || '—';

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="section-title">Referências Externas</h1>
          <p className="text-stone-400 mt-2">Referências do mundo real detectadas nos seus sonhos — separadas do seu universo criativo.</p>
        </div>
        <button onClick={() => setCreating(!creating)} className="btn-primary flex items-center gap-2 self-start">
          <Plus className="w-4 h-4" /> {creating ? 'Cancelar' : 'Nova Referência'}
        </button>
      </div>

      <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-amber-400/5 border border-amber-400/20 text-sm text-amber-200/80">
        <Globe2 className="w-4 h-4 flex-shrink-0" />
        As referências externas nunca se misturam aos elementos do DreamWorld. Elas formam uma base de conhecimento separada.
      </div>

      <AnimatePresence>
        {creating && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="card space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Nome *</label>
                <input className="input-field" placeholder="Star Wars..." value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div>
                <label className="label">Categoria</label>
                <select className="input-field" value={category} onChange={(e) => setCategory(e.target.value)}>
                  {['Filme', 'Série', 'Anime', 'Mangá', 'Quadrinhos', 'Jogo', 'Livro', 'País', 'Cidade', 'Mitologia', 'Tecnologia', 'Música', 'Figura Histórica'].map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="label">Origem</label>
              <input className="input-field" placeholder="EUA, 1977..." value={origin} onChange={(e) => setOrigin(e.target.value)} />
            </div>
            <div>
              <label className="label">Descrição</label>
              <textarea className="input-field" placeholder="Contexto da referência..." value={desc} onChange={(e) => setDesc(e.target.value)} />
            </div>
            <button onClick={handleCreate} className="btn-primary">Criar Referência</button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-500" />
        <input className="input-field pl-10" placeholder="Buscar referências..." value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-20">
          <Globe2 className="w-12 h-12 text-stone-600 mx-auto mb-4" />
          <p className="text-stone-500">Nenhuma referência externa detectada. Registre sonhos com menções a filmes, jogos, cidades, etc.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((r, i) => {
            const Icon = CATEGORY_ICONS[r.category] || Globe2;
            return (
              <motion.div
                key={r.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                whileHover={{ y: -3 }}
                onClick={() => setSelected(r)}
                className="card cursor-pointer group"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="w-10 h-10 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-amber-300" />
                  </div>
                  <span className="chip text-[10px]">{r.category}</span>
                </div>
                <h3 className="font-serif text-lg text-stone-100 group-hover:text-gold-200 transition-colors">{r.name}</h3>
                {r.origin && <p className="text-xs text-stone-500 mt-0.5">{r.origin}</p>}
                <p className="text-sm text-stone-400 mt-2 line-clamp-2">{r.description}</p>
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-gold-400/10">
                  <span className="text-xs text-stone-500">{r.appearance_count}x</span>
                  <div className="flex items-center gap-1">
                    <div className="h-1.5 w-12 bg-ink-700 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-amber-500 to-amber-300" style={{ width: `${r.confidence}%` }} />
                    </div>
                    <span className="text-[10px] text-amber-300/60">{r.confidence}%</span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-ink-950/80 backdrop-blur-sm flex items-start justify-center p-4 overflow-y-auto"
            onClick={() => setSelected(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-strong rounded-2xl max-w-lg w-full my-8 p-6 md:p-8"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <span className="chip text-[10px] mb-2">{selected.category}</span>
                  <h2 className="font-serif text-2xl text-gradient-gold">{selected.name}</h2>
                  {selected.origin && <p className="text-sm text-stone-500 mt-1">{selected.origin}</p>}
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => handleDelete(selected.id)} className="p-2 rounded-lg hover:bg-red-400/10 text-stone-500 hover:text-red-300">
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => setSelected(null)} className="p-2 rounded-lg hover:bg-ink-700/60 text-stone-400 hover:text-gold-200">
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
              <p className="text-stone-300 leading-relaxed mb-4">{selected.description}</p>
              <div className="space-y-3">
                <div>
                  <div className="label">Confiança da identificação</div>
                  <div className="flex items-center gap-2">
                    <div className="h-2 flex-1 bg-ink-700 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-amber-500 to-amber-300" style={{ width: `${selected.confidence}%` }} />
                    </div>
                    <span className="text-sm text-amber-300">{selected.confidence}%</span>
                  </div>
                </div>
                {selected.related_dreams.length > 0 && (
                  <div>
                    <div className="label">Sonhos relacionados</div>
                    <div className="flex flex-wrap gap-1.5">
                      {selected.related_dreams.map((id) => <span key={id} className="chip text-[10px]">{dreamTitle(id)}</span>)}
                    </div>
                  </div>
                )}
                {selected.related_characters.length > 0 && (
                  <div>
                    <div className="label">Personagens relacionados</div>
                    <div className="flex flex-wrap gap-1.5">
                      {selected.related_characters.map((c, i) => <span key={i} className="chip text-[10px]">{c}</span>)}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
