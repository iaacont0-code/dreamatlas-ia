import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, BookOpen, X, Brain, Network, GitCompare, Fingerprint, BarChart3 } from 'lucide-react';
import type { Dream } from '../lib/supabase';
import { computeDreamDNA, computeDreamIndex } from '../lib/ai';

export function Atlas({ dreams, onNavigateChat }: { dreams: Dream[]; onNavigateChat: () => void }) {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Dream | null>(null);
  const [compareMode, setCompareMode] = useState(false);
  const [compareIds, setCompareIds] = useState<string[]>([]);

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return dreams;
    return dreams.filter((d) => {
      return (
        d.title.toLowerCase().includes(q) ||
        d.body.toLowerCase().includes(q) ||
        d.tags.some((t) => t.toLowerCase().includes(q)) ||
        d.people.some((p) => p.toLowerCase().includes(q)) ||
        d.objects.some((o) => o.toLowerCase().includes(q)) ||
        d.emotions.some((e) => e.toLowerCase().includes(q)) ||
        (d.location || '').toLowerCase().includes(q) ||
        (d.analysis?.symbols || []).some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [query, dreams]);

  const sorted = useMemo(() => [...filtered].sort((a, b) => b.dream_date.localeCompare(a.dream_date)), [filtered]);

  const patterns = useMemo(() => {
    const emo = freq(dreams.flatMap((d) => d.analysis?.emotions || []));
    const sym = freq(dreams.flatMap((d) => d.analysis?.symbols || []));
    const places = freq(dreams.flatMap((d) => d.analysis?.places || []));
    const chars = freq(dreams.flatMap((d) => d.analysis?.characters || []));
    return {
      topEmotions: top(emo, 5),
      topSymbols: top(sym, 5),
      topPlaces: top(places, 5),
      topChars: top(chars, 5),
    };
  }, [dreams]);

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 4 ? [...prev, id] : prev);
  };

  const compareDreams = dreams.filter((d) => compareIds.includes(d.id));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="section-title">Atlas dos Sonhos</h1>
        <p className="text-stone-400 mt-2">Cada sonho é um capítulo da sua mente.</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-500" />
          <input
            className="input-field pl-10"
            placeholder="Buscar por texto, pessoa, símbolo, emoção, tag..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <button
          onClick={() => { setCompareMode(!compareMode); setCompareIds([]); }}
          className={`btn-ghost flex items-center gap-2 ${compareMode ? '!border-gold-400/50 !text-gold-200 !bg-gold-400/10' : ''}`}
        >
          <GitCompare className="w-4 h-4" /> {compareMode ? 'Cancelar' : 'Comparar'}
        </button>
      </div>

      {compareMode && compareIds.length >= 2 && (
        <CompareView dreams={compareDreams} />
      )}
      {compareMode && (
        <p className="text-sm text-gold-300/70">Selecione 2-4 sonhos para comparar ({compareIds.length} selecionados).</p>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <AnimatePresence>
          {sorted.map((d, i) => (
            <motion.div
              key={d.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
              className={`card cursor-pointer group ${compareIds.includes(d.id) ? '!border-gold-400/50 !bg-gold-400/5' : ''}`}
              onClick={() => compareMode ? toggleCompare(d.id) : setSelected(d)}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="text-xs text-gold-300/60 tracking-wider">
                  {new Date(d.dream_date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })}
                </div>
                {d.lucidity > 5 && <span className="chip text-[10px]">Lúcido {d.lucidity}/10</span>}
              </div>
              <h3 className="font-serif text-xl text-stone-100 group-hover:text-gold-200 transition-colors mb-2 line-clamp-2">
                {d.title}
              </h3>
              <p className="text-sm text-stone-400 line-clamp-3 leading-relaxed">
                {d.analysis?.summary || d.body.slice(0, 120) + '...'}
              </p>
              {d.analysis && d.analysis.symbols.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {d.analysis.symbols.slice(0, 3).map((s, i) => <span key={i} className="chip text-[10px]">{s}</span>)}
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {sorted.length === 0 && (
        <div className="text-center py-16">
          <BookOpen className="w-12 h-12 text-stone-600 mx-auto mb-4" />
          <p className="text-stone-500">Nenhum sonho encontrado.</p>
        </div>
      )}

      {dreams.length > 0 && (
        <div className="card border-gold-400/20 bg-gradient-to-br from-ink-800/60 to-ink-900/40">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-gold-400/10 border border-gold-400/20 flex items-center justify-center">
              <Brain className="w-5 h-5 text-gold-300" />
            </div>
            <div>
              <h2 className="font-serif text-2xl text-gradient-gold">Padrões da Minha Mente</h2>
              <p className="text-xs text-stone-500">Capítulo permanente · síntise do seu atlas</p>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <PatternGroup title="Emoções dominantes" items={patterns.topEmotions} />
            <PatternGroup title="Símbolos recorrentes" items={patterns.topSymbols} />
            <PatternGroup title="Locais frequentes" items={patterns.topPlaces} />
            <PatternGroup title="Personagens recorrentes" items={patterns.topChars} />
          </div>
          <button onClick={onNavigateChat} className="btn-ghost mt-6 flex items-center gap-2">
            <Network className="w-4 h-4" /> Aprofundar com a IA
          </button>
        </div>
      )}

      <AnimatePresence>
        {selected && <DreamDetail dream={selected} allDreams={dreams} onClose={() => setSelected(null)} />}
      </AnimatePresence>
    </div>
  );
}

function PatternGroup({ title, items }: { title: string; items: [string, number][] }) {
  return (
    <div>
      <div className="label">{title}</div>
      {items.length === 0 ? (
        <p className="text-sm text-stone-600">—</p>
      ) : (
        <div className="space-y-1.5">
          {items.map(([name, count], i) => (
            <div key={i} className="flex items-center justify-between">
              <span className="text-sm text-stone-300">{name}</span>
              <span className="text-xs text-gold-300/60">{count}x</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function DreamDetail({ dream, allDreams, onClose }: { dream: Dream; allDreams: Dream[]; onClose: () => void }) {
  const a = dream.analysis;
  const dna = useMemo(() => computeDreamDNA(dream, allDreams), [dream, allDreams]);
  const index = useMemo(() => computeDreamIndex(dream, allDreams), [dream, allDreams]);
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-ink-950/80 backdrop-blur-sm flex items-start justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="glass-strong rounded-2xl max-w-3xl w-full my-8 p-6 md:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between mb-6">
          <div>
            <div className="text-xs text-gold-300/60 tracking-wider mb-1">
              {new Date(dream.dream_date).toLocaleDateString('pt-BR', { dateStyle: 'long' })}
              {dream.dream_time && ` · ${dream.dream_time}`}
            </div>
            <h2 className="font-serif text-3xl text-gradient-gold">{dream.title}</h2>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-ink-700/60 text-stone-400 hover:text-gold-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <div className="label">Sonho</div>
            <p className="text-stone-300 leading-relaxed whitespace-pre-wrap">{dream.body}</p>
          </div>
          <div className="space-y-4">
            {a && (
              <>
                <div>
                  <div className="label">Resumo</div>
                  <p className="text-sm text-stone-300">{a.summary}</p>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Metric label="Lucidez" value={dream.lucidity * 10} suffix="/10" />
                  <Metric label="Bizarrice" value={a.bizarreness} />
                  <Metric label="Realismo" value={a.realism} />
                  <Metric label="Pesadelo" value={a.nightmare_probability} />
                </div>
              </>
            )}
          </div>
        </div>

        {a && (
          <>
          {/* Dream DNA */}
          <div className="mt-6 p-4 rounded-xl bg-gradient-to-br from-ink-800/60 to-ink-900/40 border border-gold-400/15 space-y-4">
            <div className="flex items-center gap-2">
              <Fingerprint className="w-4 h-4 text-gold-300" />
              <h3 className="font-serif text-lg text-gradient-gold">DNA do Sonho</h3>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <div className="label mb-2">Composição Narrativa</div>
                <div className="space-y-1.5">
                  {dna.narrative_composition.map((g, j) => (
                    <div key={j} className="flex items-center gap-2">
                      <span className="text-sm text-stone-300 w-32 truncate">{g.genre}</span>
                      <div className="flex-1 h-1.5 bg-ink-700 rounded-full overflow-hidden">
                        <motion.div initial={{ width: 0 }} animate={{ width: `${g.percentage}%` }} transition={{ duration: 0.6 }} className="h-full rounded-full bg-gradient-to-r from-gold-400 to-gold-300" />
                      </div>
                      <span className="text-xs text-gold-300/70 tabular-nums w-8 text-right">{g.percentage}%</span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <div className="label mb-2">Composição Emocional</div>
                <div className="space-y-1.5">
                  {dna.emotion_composition.length > 0 ? dna.emotion_composition.map((e, j) => (
                    <div key={j} className="flex items-center gap-2">
                      <span className="text-sm text-stone-300 w-28 truncate">{e.emotion}</span>
                      <div className="flex-1 h-1.5 bg-ink-700 rounded-full overflow-hidden">
                        <motion.div initial={{ width: 0 }} animate={{ width: `${e.percentage}%` }} transition={{ duration: 0.6 }} className="h-full rounded-full bg-gradient-to-r from-rose-400 to-rose-300" />
                      </div>
                      <span className="text-xs text-rose-300/70 tabular-nums w-8 text-right">{e.percentage}%</span>
                    </div>
                  )) : <span className="text-sm text-stone-600">—</span>}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-gold-400/10">
              <DNAStat label="Lucidez" value={dna.lucidity_index} />
              <DNAStat label="Complexidade" value={dna.complexity} />
              <DNAStat label="Originalidade" value={dna.originality} />
              <DNAStat label="Impacto Emocional" value={dna.emotional_impact} />
              <DNAStat label="Impacto no Universo" value={dna.universe_impact} />
              <DNAStat label="Símbolos" value={dna.symbol_count} suffix="" />
            </div>
          </div>

          {/* Dream Index */}
          <div className="mt-4 p-4 rounded-xl bg-gradient-to-br from-ink-800/60 to-ink-900/40 border border-teal-400/15 space-y-3">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-teal-300" />
              <h3 className="font-serif text-lg text-teal-200">Índice do Sonho</h3>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              <IndexStat label="Lucidez" value={index.lucidity} />
              <IndexStat label="Coerência" value={index.coherence} />
              <IndexStat label="Carga Emocional" value={index.emotional_load} />
              <IndexStat label="Criatividade" value={index.creativity} />
              <IndexStat label="Mistério" value={index.mystery} />
              <IndexStat label="Símbolos" value={index.symbol_count} suffix="" />
              <IndexStat label="Complexidade" value={index.complexity} />
              <IndexStat label="Conexões" value={index.connection_count} suffix="" />
              <IndexStat label="Importância" value={index.universe_importance} />
            </div>
          </div>
          </>
        )}

        {a && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
            <Section title="Símbolos" items={a.symbols} />
            <Section title="Emoções" items={a.emotions} />
            <Section title="Arquétipos" items={a.archetypes} />
            <Section title="Temas" items={a.themes} />
            <Section title="Personagens" items={a.characters} />
            <Section title="Locais" items={a.places} />
            <Section title="Gatilhos" items={a.triggers} />
            <Section title="Conflitos" items={a.conflicts} />
            <Section title="Desejos" items={a.desires} />
            <Section title="Medos" items={a.fears} />
            <Section title="Palavras-chave" items={a.keywords} />
            {a.connections.length > 0 && <Section title="Conexões" items={a.connections} />}
          </div>
        )}

        {(dream.tags.length > 0 || dream.people.length > 0 || dream.objects.length > 0) && (
          <div className="mt-6 pt-6 border-t border-gold-400/10 space-y-3">
            {dream.tags.length > 0 && <Section title="Tags" items={dream.tags} />}
            {dream.people.length > 0 && <Section title="Pessoas" items={dream.people} />}
            {dream.objects.length > 0 && <Section title="Objetos" items={dream.objects} />}
            {dream.emotions.length > 0 && <Section title="Emoções registradas" items={dream.emotions} />}
            {dream.colors.length > 0 && <Section title="Cores" items={dream.colors} />}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

function Metric({ label, value, suffix }: { label: string; value: number; suffix?: string }) {
  return (
    <div className="bg-ink-800/40 rounded-lg p-2.5 border border-gold-400/10">
      <div className="text-[10px] uppercase tracking-wider text-stone-500">{label}</div>
      <div className="text-lg font-serif text-gold-200">{value}{suffix || '%'}</div>
    </div>
  );
}

function DNAStat({ label, value, suffix = '%' }: { label: string; value: number; suffix?: string }) {
  return (
    <div className="bg-ink-800/40 rounded-lg p-2 border border-gold-400/10">
      <div className="text-[9px] uppercase tracking-wider text-stone-500">{label}</div>
      <div className="text-sm font-serif text-gold-200">{value}{suffix}</div>
    </div>
  );
}

function IndexStat({ label, value, suffix = '%' }: { label: string; value: number; suffix?: string }) {
  return (
    <div className="bg-ink-800/40 rounded-lg p-2 border border-teal-400/10">
      <div className="text-[9px] uppercase tracking-wider text-stone-500">{label}</div>
      <div className="text-sm font-serif text-teal-200">{value}{suffix}</div>
    </div>
  );
}

function Section({ title, items }: { title: string; items: string[] }) {
  if (!items.length) return null;
  return (
    <div>
      <div className="label mb-1">{title}</div>
      <div className="flex flex-wrap gap-1.5">
        {items.map((s, i) => <span key={i} className="chip text-[11px]">{s}</span>)}
      </div>
    </div>
  );
}

function CompareView({ dreams }: { dreams: Dream[] }) {
  const allSymbols = dreams.map((d) => d.analysis?.symbols || []);
  const allEmotions = dreams.map((d) => d.analysis?.emotions || []);
  const allChars = dreams.map((d) => d.analysis?.characters || []);

  const intersection = (arr: string[][]) => arr.length > 0 ? arr.reduce((acc, cur) => acc.filter((x) => cur.includes(x))) : [];
  const union = (arr: string[][]) => Array.from(new Set(arr.flat()));

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="card border-gold-400/30"
    >
      <div className="flex items-center gap-2 mb-4">
        <GitCompare className="w-5 h-5 text-gold-300" />
        <h3 className="font-serif text-xl text-gold-200">Comparação</h3>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <div className="label">Símbolos em comum</div>
          <div className="flex flex-wrap gap-1.5">
            {intersection(allSymbols).length > 0 ? intersection(allSymbols).map((s, i) => <span key={i} className="chip text-[11px]">{s}</span>) : <span className="text-sm text-stone-600">Nenhum</span>}
          </div>
        </div>
        <div>
          <div className="label">Emoções em comum</div>
          <div className="flex flex-wrap gap-1.5">
            {intersection(allEmotions).length > 0 ? intersection(allEmotions).map((s, i) => <span key={i} className="chip text-[11px]">{s}</span>) : <span className="text-sm text-stone-600">Nenhuma</span>}
          </div>
        </div>
        <div>
          <div className="label">Personagens em comum</div>
          <div className="flex flex-wrap gap-1.5">
            {intersection(allChars).length > 0 ? intersection(allChars).map((s, i) => <span key={i} className="chip text-[11px]">{s}</span>) : <span className="text-sm text-stone-600">Nenhum</span>}
          </div>
        </div>
        <div>
          <div className="label">Todos os símbolos</div>
          <div className="flex flex-wrap gap-1.5">
            {union(allSymbols).slice(0, 8).map((s, i) => <span key={i} className="chip text-[11px]">{s}</span>)}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function freq(arr: string[]): Record<string, number> {
  const m: Record<string, number> = {};
  for (const x of arr) m[x] = (m[x] || 0) + 1;
  return m;
}

function top(m: Record<string, number>, n: number): [string, number][] {
  return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, n);
}
