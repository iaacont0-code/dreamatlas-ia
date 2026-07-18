import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Fingerprint, Check, X, ArrowRight, Users } from 'lucide-react';
import type { Dream } from '../lib/supabase';
import { detectMasks } from '../lib/ai';

export function Masks({ dreams }: { dreams: Dream[] }) {
  const suggestions = useMemo(() => detectMasks(dreams), [dreams]);
  const [resolved, setResolved] = useState<Record<string, 'accepted' | 'rejected'>>({});

  const handleResolve = (unifiedName: string, decision: 'accepted' | 'rejected') => {
    setResolved(prev => ({ ...prev, [unifiedName]: decision }));
  };

  const pending = suggestions.filter(s => !resolved[s.unified_name]);
  const accepted = suggestions.filter(s => resolved[s.unified_name] === 'accepted');
  const rejected = suggestions.filter(s => resolved[s.unified_name] === 'rejected');

  if (dreams.length === 0) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="section-title">Máscaras</h1>
          <p className="text-stone-400 mt-2">Unificação de identidades provavelmente idênticas.</p>
        </div>
        <div className="text-center py-20">
          <Fingerprint className="w-12 h-12 text-stone-600 mx-auto mb-4" />
          <p className="text-stone-500">Registre sonhos para que a IA detecte identidades sobrepostas.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-gold-400/20 to-gold-600/10 border border-gold-400/20 flex items-center justify-center">
          <Fingerprint className="w-6 h-6 text-gold-300" />
        </div>
        <div>
          <h1 className="section-title">Máscaras</h1>
          <p className="text-stone-400 mt-1 text-sm">
            {suggestions.length} sugestões de unificação · {accepted.length} aceitas · {rejected.length} rejeitadas
          </p>
        </div>
      </div>

      {suggestions.length === 0 ? (
        <div className="text-center py-16">
          <Fingerprint className="w-12 h-12 text-stone-600 mx-auto mb-4" />
          <p className="text-stone-500">Nenhuma identidade sobreposta detectada ainda.</p>
          <p className="text-xs text-stone-600 mt-2">A IA procura descrições diferentes que provavelmente representam a mesma entidade.</p>
        </div>
      ) : (
        <div className="space-y-4">
          <AnimatePresence>
            {pending.map((s, i) => (
              <motion.div
                key={s.unified_name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: i * 0.05 }}
                className="card border-gold-400/15"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-gold-300" />
                    <span className="font-serif text-lg text-stone-100">Possível mesmo personagem</span>
                  </div>
                  <span className="font-serif text-2xl text-gold-200">{s.confidence}%</span>
                </div>

                {/* Identity chain */}
                <div className="flex flex-wrap items-center gap-2 mb-4">
                  {s.identities.map((id, j) => (
                    <div key={j} className="flex items-center gap-2">
                      {j > 0 && <ArrowRight className="w-3 h-3 text-gold-400/40" />}
                      <span className="chip text-sm">{id}</span>
                    </div>
                  ))}
                </div>

                <p className="text-sm text-stone-400 mb-4">{s.reason}</p>

                <div className="flex items-center gap-3">
                  <div className="flex-1 p-3 rounded-lg bg-gold-400/5 border border-gold-400/15">
                    <div className="text-xs text-stone-500 mb-1">Nome unificado sugerido</div>
                    <div className="font-serif text-lg text-gold-200">{s.unified_name}</div>
                  </div>
                  <button
                    onClick={() => handleResolve(s.unified_name, 'accepted')}
                    className="flex flex-col items-center gap-1 px-4 py-3 rounded-lg bg-emerald-400/10 border border-emerald-400/20 text-emerald-300 hover:bg-emerald-400/20 transition-all"
                  >
                    <Check className="w-5 h-5" />
                    <span className="text-xs">Aceitar</span>
                  </button>
                  <button
                    onClick={() => handleResolve(s.unified_name, 'rejected')}
                    className="flex flex-col items-center gap-1 px-4 py-3 rounded-lg bg-red-400/10 border border-red-400/20 text-red-300 hover:bg-red-400/20 transition-all"
                  >
                    <X className="w-5 h-5" />
                    <span className="text-xs">Rejeitar</span>
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {accepted.length > 0 && (
            <div>
              <div className="label mb-2 text-emerald-400">Identidades unificadas</div>
              <div className="space-y-2">
                {accepted.map(s => (
                  <div key={s.unified_name} className="card !py-3 flex items-center gap-3">
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span className="font-serif text-stone-200">{s.unified_name}</span>
                    <span className="text-xs text-stone-500">← {s.identities.join(', ')}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {rejected.length > 0 && (
            <div>
              <div className="label mb-2 text-stone-500">Rejeitadas</div>
              <div className="space-y-2">
                {rejected.map(s => (
                  <div key={s.unified_name} className="card !py-3 !opacity-50 flex items-center gap-3">
                    <X className="w-4 h-4 text-stone-500" />
                    <span className="text-sm text-stone-400">{s.identities.join(' / ')}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="card border-gold-400/15">
        <div className="flex items-center gap-2 mb-3">
          <Fingerprint className="w-5 h-5 text-gold-300" />
          <h3 className="font-serif text-lg text-gold-200">Como funciona</h3>
        </div>
        <p className="text-sm text-stone-400 leading-relaxed">
          A IA analisa descrições de personagens que podem representar a mesma entidade sob diferentes
          nomes — como "Homem de Preto", "Figura Escura" e "Silhueta". Quando detecta sobreposição
          semântica, sugere a unificação com um nível de confiança. Você decide aceitar ou rejeitar.
          <span className="block mt-2 text-xs text-stone-500">Hipótese gerada automaticamente — não é uma verdade absoluta.</span>
        </p>
      </div>
    </div>
  );
}
