import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { GitBranch, Moon, ArrowRight } from 'lucide-react';
import type { Dream } from '../lib/supabase';
import { buildDreamTree } from '../lib/ai';

export function DreamTree({ dreams }: { dreams: Dream[] }) {
  const tree = useMemo(() => buildDreamTree(dreams), [dreams]);
  const totalContinuations = tree.reduce((sum, n) => sum + n.children.length, 0);

  if (dreams.length === 0) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="section-title">Árvore dos Sonhos</h1>
          <p className="text-stone-400 mt-2">Continuidades e ramificações detectadas automaticamente.</p>
        </div>
        <div className="text-center py-20">
          <GitBranch className="w-12 h-12 text-stone-600 mx-auto mb-4" />
          <p className="text-stone-500">Sua árvore cresce com cada novo sonho.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-gold-400/20 to-gold-600/10 border border-gold-400/20 flex items-center justify-center">
          <GitBranch className="w-6 h-6 text-gold-300" />
        </div>
        <div>
          <h1 className="section-title">Árvore dos Sonhos</h1>
          <p className="text-stone-400 mt-1 text-sm">
            {tree.length} sonhos raiz · {totalContinuations} continuações detectadas
          </p>
        </div>
      </div>

      <div className="card !p-6 space-y-4">
        {tree.map((node, i) => (
          <motion.div
            key={node.dream.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.03 }}
            className="relative"
          >
            {/* Root node */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gold-400/10 border border-gold-400/20 flex items-center justify-center flex-shrink-0">
                <Moon className="w-4 h-4 text-gold-300" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-serif text-lg text-stone-100 truncate">{node.dream.title}</div>
                <div className="text-xs text-stone-500">{node.dream.dream_date}</div>
              </div>
              {node.is_continuation && (
                <span className="chip text-[10px] text-emerald-300 bg-emerald-400/10 border-emerald-400/20">
                  {node.children.length} continuação(ões) · {node.confidence}% confiança
                </span>
              )}
            </div>

            {/* Children */}
            {node.children.length > 0 && (
              <div className="ml-5 mt-2 space-y-2 border-l-2 border-gold-400/20 pl-6">
                {node.children.map((child, j) => (
                  <motion.div
                    key={child.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.03 + j * 0.05 }}
                    className="flex items-center gap-2"
                  >
                    <ArrowRight className="w-3 h-3 text-gold-400/40 flex-shrink-0" />
                    <div className="w-7 h-7 rounded-md bg-ink-700/60 border border-gold-400/10 flex items-center justify-center flex-shrink-0">
                      <Moon className="w-3 h-3 text-stone-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm text-stone-300 truncate">{child.title}</div>
                      <div className="text-[10px] text-stone-600">{child.dream_date}</div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        ))}
      </div>

      <div className="card border-gold-400/15">
        <div className="flex items-center gap-2 mb-3">
          <GitBranch className="w-5 h-5 text-gold-300" />
          <h3 className="font-serif text-lg text-gold-200">Como funciona</h3>
        </div>
        <p className="text-sm text-stone-400 leading-relaxed">
          A IA analisa símbolos, personagens e locais compartilhados entre sonhos para detectar
          continuidades. Quando um sonho compartilha pelo menos 4 elementos com um sonho anterior,
          ele é conectado como uma continuação. A confiança aumenta com o número de conexões.
          <span className="block mt-2 text-xs text-stone-500">Esta é uma hipótese gerada automaticamente — não uma verdade absoluta.</span>
        </p>
      </div>
    </div>
  );
}
