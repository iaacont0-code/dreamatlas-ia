import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Fingerprint, Sparkles, TrendingUp, Calendar } from 'lucide-react';
import type { Dream, PersonalSymbol } from '../lib/supabase';
import { detectPersonalSymbols } from '../lib/ai';

export function PersonalSymbols({
  dreams,
  personalSymbols,
}: {
  dreams: Dream[];
  personalSymbols: PersonalSymbol[];
}) {
  const detected = useMemo(() => detectPersonalSymbols(dreams), [dreams]);

  const merged = useMemo(() => {
    const map = new Map<string, typeof detected[0] & { stored?: PersonalSymbol }>();
    for (const d of detected) {
      map.set(d.symbol, d);
    }
    for (const ps of personalSymbols) {
      const existing = map.get(ps.symbol);
      if (existing) {
        existing.stored = ps;
      } else {
        map.set(ps.symbol, {
          symbol: ps.symbol,
          count: ps.occurrence_count,
          first: ps.first_appearance || '',
          last: ps.last_appearance || '',
          interpretations: ps.possible_interpretations,
          confidence: ps.confidence,
          stored: ps,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => b.count - a.count);
  }, [detected, personalSymbols]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="section-title">Símbolos Pessoais</h1>
        <p className="text-stone-400 mt-2">Símbolos particulares descobertos automaticamente a partir dos seus sonhos — diferentes do banco geral.</p>
      </div>

      <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-violet-400/5 border border-violet-400/20 text-sm text-violet-200/80">
        <Fingerprint className="w-4 h-4 flex-shrink-0" />
        Estes são símbolos que se repetem nos <em>seus</em> sonhos especificamente — não interpretações genéricas. A IA detecta padrões pessoais.
      </div>

      {merged.length === 0 ? (
        <div className="text-center py-20">
          <Fingerprint className="w-12 h-12 text-stone-600 mx-auto mb-4" />
          <p className="text-stone-500">Nenhum símbolo pessoal detectado ainda. Registre mais sonhos para que a IA descubra seus padrões recorrentes.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {merged.map((s, i) => (
            <motion.div
              key={s.symbol}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              whileHover={{ y: -3 }}
              className="card"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-lg bg-violet-400/10 border border-violet-400/20 flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-violet-300" />
                  </div>
                  <h3 className="font-serif text-lg text-stone-100">{s.symbol}</h3>
                </div>
                <span className="text-2xl font-serif text-gold-200">{s.count}x</span>
              </div>

              <div className="space-y-2 mb-3">
                <div className="flex items-center gap-2 text-xs text-stone-500">
                  <Calendar className="w-3 h-3" />
                  {s.first && new Date(s.first).toLocaleDateString('pt-BR')}
                  {s.first && s.last && <span>→</span>}
                  {s.last && new Date(s.last).toLocaleDateString('pt-BR')}
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] text-stone-500 uppercase tracking-wider">Confiança</span>
                    <span className="text-xs text-violet-300/70">{s.confidence}%</span>
                  </div>
                  <div className="h-1.5 bg-ink-700 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${s.confidence}%` }}
                      transition={{ duration: 0.6, delay: i * 0.04 }}
                      className="h-full bg-gradient-to-r from-violet-500 to-violet-300 rounded-full"
                    />
                  </div>
                </div>
              </div>

              {s.interpretations.length > 0 && (
                <div className="space-y-1 pt-3 border-t border-gold-400/10">
                  {s.interpretations.map((interp, j) => (
                    <div key={j} className="text-xs text-stone-400 flex items-start gap-1.5">
                      <TrendingUp className="w-3 h-3 text-violet-300/50 mt-0.5 flex-shrink-0" />
                      {interp}
                    </div>
                  ))}
                </div>
              )}

              {s.stored?.changes_over_time && s.stored.changes_over_time.length > 0 && (
                <div className="mt-3 pt-3 border-t border-gold-400/10">
                  <div className="label mb-1">Mudanças ao longo do tempo</div>
                  <div className="space-y-1">
                    {s.stored.changes_over_time.map((c, j) => (
                      <div key={j} className="text-xs text-stone-400">{c}</div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
