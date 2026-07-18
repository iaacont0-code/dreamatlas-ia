import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ScrollText, RefreshCw, BookOpen, Clock, Trash2, Save, Edit3 } from 'lucide-react';
import { supabase, type Dream, type HistorianChapter } from '../lib/supabase';
import { useUniverse } from '../lib/universe';
import { generateHistorianChapters } from '../lib/ai';

export function Historian({
  dreams,
  chapters,
  onChaptersChange,
}: {
  dreams: Dream[];
  chapters: HistorianChapter[];
  onChaptersChange: (c: HistorianChapter[]) => void;
}) {
  const [generating, setGenerating] = useState(false);
  const [editing, setEditing] = useState<HistorianChapter | null>(null);
  const [editContent, setEditContent] = useState('');
  const { currentUniverse } = useUniverse();
  const universeId = currentUniverse?.id ?? null;

  const generate = async () => {
    setGenerating(true);
    await new Promise((r) => setTimeout(r, 1000));

    const seeds = generateHistorianChapters(dreams);

    await supabase.from('historian_chapters').delete().eq('universe_id', universeId!);

    for (const seed of seeds) {
      await supabase.from('historian_chapters').insert({
        era: seed.era,
        title: seed.title,
        content: seed.content,
        sort_order: seed.sort_order,
        related_dreams: seed.related_dreams,
        auto_generated: true,
        universe_id: universeId,
      });
    }

    const { data } = await supabase.from('historian_chapters').select('*').eq('universe_id', universeId!).order('sort_order');
    onChaptersChange((data || []) as HistorianChapter[]);
    setGenerating(false);
  };

  const saveEdit = async () => {
    if (!editing) return;
    const { data } = await supabase
      .from('historian_chapters')
      .update({ content: editContent, auto_generated: false, updated_at: new Date().toISOString() })
      .eq('id', editing.id)
      .select()
      .single();
    if (data) {
      onChaptersChange(chapters.map((c) => (c.id === editing.id ? data as HistorianChapter : c)));
    }
    setEditing(null);
    setEditContent('');
  };

  const handleDelete = async (id: string) => {
    await supabase.from('historian_chapters').delete().eq('id', id);
    onChaptersChange(chapters.filter((c) => c.id !== id));
  };

  const dreamTitle = (id: string) => dreams.find((d) => d.id === id)?.title || '—';

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="section-title">Historiador</h1>
          <p className="text-stone-400 mt-2">A IA escreve automaticamente os capítulos da história do seu universo onírico.</p>
        </div>
        <button onClick={generate} disabled={generating} className="btn-primary flex items-center gap-2 self-start disabled:opacity-50">
          <RefreshCw className={`w-4 h-4 ${generating ? 'animate-spin' : ''}`} /> {generating ? 'Escrevendo...' : 'Gerar Capítulos'}
        </button>
      </div>

      {chapters.length === 0 && !generating ? (
        <div className="text-center py-20">
          <ScrollText className="w-12 h-12 text-stone-600 mx-auto mb-4" />
          <p className="text-stone-500 mb-2">A história do seu universo ainda não foi escrita.</p>
          <p className="text-sm text-stone-600">Clique em "Gerar Capítulos" para o Historiador escrever as eras automaticamente.</p>
        </div>
      ) : (
        <div className="space-y-6">
          <AnimatePresence>
            {chapters.map((ch, i) => (
              <motion.div
                key={ch.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ delay: i * 0.05 }}
                className="card group"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gold-400/10 border border-gold-400/20 flex items-center justify-center flex-shrink-0">
                      <BookOpen className="w-5 h-5 text-gold-300" />
                    </div>
                    <div>
                      <div className="text-xs text-gold-300/60 tracking-wider mb-0.5">{ch.era}</div>
                      <h2 className="font-serif text-2xl text-gradient-gold">{ch.title}</h2>
                      {ch.auto_generated && <span className="chip text-[10px] mt-1">Auto-gerado</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => { setEditing(ch); setEditContent(ch.content); }}
                      className="opacity-0 group-hover:opacity-100 p-1.5 rounded hover:bg-ink-700/60 text-stone-500 hover:text-gold-200 transition-all"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(ch.id)} className="opacity-0 group-hover:opacity-100 p-1.5 rounded hover:bg-red-400/10 text-stone-500 hover:text-red-300 transition-all">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {editing?.id === ch.id ? (
                  <div className="space-y-3">
                    <textarea
                      className="input-field min-h-[200px] resize-y leading-relaxed font-serif text-base"
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                    />
                    <div className="flex items-center gap-2">
                      <button onClick={saveEdit} className="btn-primary flex items-center gap-2"><Save className="w-4 h-4" /> Salvar</button>
                      <button onClick={() => setEditing(null)} className="btn-ghost">Cancelar</button>
                    </div>
                  </div>
                ) : (
                  <p className="text-stone-300 leading-relaxed whitespace-pre-wrap font-serif text-base">{ch.content}</p>
                )}

                {ch.related_dreams.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-gold-400/10">
                    <div className="label mb-1 flex items-center gap-1.5"><Clock className="w-3 h-3" /> Sonhos desta era</div>
                    <div className="flex flex-wrap gap-1.5">
                      {ch.related_dreams.map((id) => <span key={id} className="chip text-[10px]">{dreamTitle(id)}</span>)}
                    </div>
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      <AnimatePresence>
        {generating && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-ink-950/80 backdrop-blur-sm flex items-center justify-center"
          >
            <div className="text-center">
              <ScrollText className="w-16 h-16 text-gold-300 mx-auto mb-4 animate-pulse" />
              <p className="font-serif text-xl text-gold-200">O Historiador está escrevendo...</p>
              <p className="text-sm text-stone-500 mt-2">Analisando padrões e redigindo capítulos.</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
