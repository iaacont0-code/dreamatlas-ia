import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Sparkles, X, Brain, Moon, BookOpen, Globe, Leaf, Sun, Eye } from 'lucide-react';
import type { Symbol } from '../lib/supabase';

export function Symbols({ symbols }: { symbols: Symbol[] }) {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Symbol | null>(null);

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return symbols;
    return symbols.filter((s) =>
      s.name.toLowerCase().includes(q) ||
      s.description.toLowerCase().includes(q) ||
      s.jungian.toLowerCase().includes(q) ||
      s.contemporary.toLowerCase().includes(q) ||
      s.related.some((r) => r.toLowerCase().includes(q))
    );
  }, [query, symbols]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="section-title">Banco de Símbolos</h1>
        <p className="text-stone-400 mt-2">Explore interpretações de Jung, Freud, mitologia, folclore e mais.</p>
      </div>

      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-500" />
        <input
          className="input-field pl-10"
          placeholder="Buscar símbolo ou interpretação..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.map((s, i) => (
          <motion.button
            key={s.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: i * 0.03 }}
            whileHover={{ y: -3 }}
            onClick={() => setSelected(s)}
            className="card text-left group"
          >
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-4 h-4 text-gold-300" />
              <h3 className="font-serif text-lg text-stone-100 group-hover:text-gold-200 transition-colors">{s.name}</h3>
            </div>
            <p className="text-sm text-stone-400 line-clamp-2 leading-relaxed">{s.description}</p>
            {s.frequency > 0 && (
              <div className="mt-3 text-xs text-gold-300/60">{s.frequency}x em seus sonhos</div>
            )}
          </motion.button>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16">
          <Sparkles className="w-12 h-12 text-stone-600 mx-auto mb-4" />
          <p className="text-stone-500">Nenhum símbolo encontrado.</p>
        </div>
      )}

      <AnimatePresence>
        {selected && <SymbolDetail symbol={selected} onClose={() => setSelected(null)} onNavigate={setSelected} allSymbols={symbols} />}
      </AnimatePresence>
    </div>
  );
}

function SymbolDetail({
  symbol,
  onClose,
  onNavigate,
  allSymbols,
}: {
  symbol: Symbol;
  onClose: () => void;
  onNavigate: (s: Symbol) => void;
  allSymbols: Symbol[];
}) {
  const related = symbol.related
    .map((name) => allSymbols.find((s) => s.name === name))
    .filter(Boolean) as Symbol[];

  const sections = [
    { icon: Brain, label: 'Psicologia Analítica (Jung)', text: symbol.jungian },
    { icon: Moon, label: 'Visão Freudiana', text: symbol.freudian },
    { icon: Globe, label: 'Mitologia', text: symbol.mythology },
    { icon: Leaf, label: 'Folclore Brasileiro', text: symbol.folklore },
    { icon: BookOpen, label: 'Outras Culturas', text: symbol.other_cultures },
    { icon: Sun, label: 'Espiritualidade', text: symbol.spirituality },
    { icon: Eye, label: 'Interpretação Contemporânea', text: symbol.contemporary },
  ].filter((s) => s.text);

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
        className="glass-strong rounded-2xl max-w-2xl w-full my-8 p-6 md:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gold-400/10 border border-gold-400/20 flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-gold-300" />
            </div>
            <div>
              <h2 className="font-serif text-3xl text-gradient-gold">{symbol.name}</h2>
              <p className="text-sm text-stone-400 mt-1">{symbol.description}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-ink-700/60 text-stone-400 hover:text-gold-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-5">
          {sections.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.label} className="border-l-2 border-gold-400/20 pl-4">
                <div className="flex items-center gap-2 mb-1">
                  <Icon className="w-4 h-4 text-gold-300/70" />
                  <div className="label mb-0">{s.label}</div>
                </div>
                <p className="text-sm text-stone-300 leading-relaxed">{s.text}</p>
              </div>
            );
          })}
        </div>

        {related.length > 0 && (
          <div className="mt-6 pt-6 border-t border-gold-400/10">
            <div className="label mb-2">Símbolos relacionados</div>
            <div className="flex flex-wrap gap-2">
              {related.map((r) => (
                <button
                  key={r.id}
                  onClick={() => onNavigate(r)}
                  className="chip hover:!border-gold-400/40 hover:!text-gold-200 cursor-pointer"
                >
                  {r.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {symbol.frequency > 0 && (
          <div className="mt-4 text-sm text-gold-300/70">
            Apareceu {symbol.frequency}x em seus sonhos registrados.
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
