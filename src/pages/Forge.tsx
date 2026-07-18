import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Download, Sparkles, Users, Globe, Swords, Gem, Building2, Clock, HelpCircle } from 'lucide-react';
import type { Dream, WorldElement, WorldTimelineEntry, Mystery } from '../lib/supabase';

const BOOK_TYPES = [
  { id: 'dreams', title: 'Livro de Sonhos', icon: Sparkles, desc: 'Todos os sonhos narrados em prosa' },
  { id: 'characters', title: 'Livro de Personagens', icon: Users, desc: 'Enciclopédia de personagens' },
  { id: 'creatures', title: 'Livro das Criaturas', icon: Sparkles, desc: 'Criaturas e monstros' },
  { id: 'places', title: 'Livro dos Lugares', icon: Globe, desc: 'Cidades, reinos e dimensões' },
  { id: 'wars', title: 'Livro das Guerras', icon: Swords, desc: 'Conflitos e batalhas' },
  { id: 'relics', title: 'Livro das Relíquias', icon: Gem, desc: 'Objetos mágicos e artefatos' },
  { id: 'civilizations', title: 'Livro das Civilizações', icon: Building2, desc: 'Facções e organizações' },
  { id: 'timeline', title: 'Livro da Linha do Tempo', icon: Clock, desc: 'Cronologia do universo' },
  { id: 'mysteries', title: 'Livro dos Mistérios', icon: HelpCircle, desc: 'Perguntas sem resposta' },
];

export function Forge({
  dreams,
  elements,
  timeline,
  mysteries,
}: {
  dreams: Dream[];
  elements: WorldElement[];
  timeline: WorldTimelineEntry[];
  mysteries: Mystery[];
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const [generated, setGenerated] = useState<{ title: string; chapters: { heading: string; body: string }[] } | null>(null);

  const generateBook = (bookId: string) => {
    setSelected(bookId);
    const book = BOOK_TYPES.find((b) => b.id === bookId)!;
    let chapters: { heading: string; body: string }[] = [];

    if (bookId === 'dreams') {
      chapters = dreams.map((d) => ({
        heading: d.title,
        body: `Em ${new Date(d.dream_date).toLocaleDateString('pt-BR')}, ${d.body}\n\n${d.analysis?.summary || ''}`,
      }));
    } else if (bookId === 'characters' || bookId === 'creatures') {
      const types = bookId === 'characters' ? ['Personagem'] : ['Criatura', 'Animal', 'Monstro'];
      const filtered = elements.filter((e) => types.includes(e.type));
      chapters = filtered.map((e) => ({
        heading: e.name,
        body: `${e.description}\n\nHistória: ${e.history || 'A história deste personagem ainda está sendo escrita.'}${e.goals ? `\n\nObjetivos: ${e.goals}` : ''}${e.allies.length ? `\n\nAliados: ${e.allies.join(', ')}` : ''}${e.enemies.length ? `\n\nInimigos: ${e.enemies.join(', ')}` : ''}${e.powers.length ? `\n\nPoderes: ${e.powers.join(', ')}` : ''}`,
      }));
    } else if (bookId === 'places') {
      const filtered = elements.filter((e) => ['Cidade', 'Reino', 'Planeta', 'Dimensão', 'Lugar'].includes(e.type));
      chapters = filtered.map((e) => ({
        heading: e.name,
        body: `${e.description}\n\n${e.history || ''}`,
      }));
    } else if (bookId === 'wars') {
      const warElements = elements.filter((e) => /guerra|batalha|conflito/i.test(e.name) || e.type === 'Evento');
      chapters = warElements.length > 0 ? warElements.map((e) => ({
        heading: e.name,
        body: `${e.description}\n\n${e.history || ''}`,
      })) : [{ heading: 'Sem guerras registradas', body: 'Nenhum conflito foi detectado ainda no universo.' }];
    } else if (bookId === 'relics') {
      const filtered = elements.filter((e) => ['Objeto Mágico', 'Relíquia', 'Tecnologia', 'Arma', 'Veículo'].includes(e.type));
      chapters = filtered.length > 0 ? filtered.map((e) => ({
        heading: e.name,
        body: `${e.description}\n\n${e.history || ''}`,
      })) : [{ heading: 'Sem relíquias registradas', body: 'Nenhum artefato mágico foi catalogado ainda.' }];
    } else if (bookId === 'civilizations') {
      const filtered = elements.filter((e) => ['Facção', 'Império', 'Organização', 'Religião'].includes(e.type));
      chapters = filtered.length > 0 ? filtered.map((e) => ({
        heading: e.name,
        body: `${e.description}\n\n${e.history || ''}${e.goals ? `\n\nObjetivos: ${e.goals}` : ''}`,
      })) : [{ heading: 'Sem civilizações registradas', body: 'Nenhuma facção ou império foi catalogado ainda.' }];
    } else if (bookId === 'timeline') {
      chapters = timeline.length > 0 ? timeline.map((t) => ({
        heading: `${t.era} — ${t.title}`,
        body: t.description || 'Sem descrição.',
      })) : [{ heading: 'Cronologia vazia', body: 'Adicione eventos à cronologia no DreamWorld Builder.' }];
    } else if (bookId === 'mysteries') {
      chapters = mysteries.length > 0 ? mysteries.map((m) => ({
        heading: m.question,
        body: `${m.description}\n\nHipóteses:\n${m.hypotheses.map((h) => `• ${h}`).join('\n')}\n\nNível de evidência: ${m.evidence_level}%`,
      })) : [{ heading: 'Sem mistérios', body: 'Nenhum mistério foi detectado ainda.' }];
    }

    setGenerated({ title: book.title, chapters });
  };

  const downloadMarkdown = () => {
    if (!generated) return;
    const md = `# ${generated.title}\n\n${generated.chapters.map((c) => `## ${c.heading}\n\n${c.body}`).join('\n\n---\n\n')}`;
    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${generated.title.replace(/\s+/g, '_')}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadTxt = () => {
    if (!generated) return;
    const txt = `${generated.title}\n${'='.repeat(generated.title.length)}\n\n${generated.chapters.map((c) => `${c.heading}\n${'-'.repeat(c.heading.length)}\n\n${c.body}`).join('\n\n')}`;
    const blob = new Blob([txt], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${generated.title.replace(/\s+/g, '_')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadJson = () => {
    if (!generated) return;
    const json = JSON.stringify(generated, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${generated.title.replace(/\s+/g, '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="section-title">DreamForge</h1>
        <p className="text-stone-400 mt-2">Transforme seu universo em livros, roteiros e documentação de ficção.</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {BOOK_TYPES.map((b, i) => {
          const Icon = b.icon;
          const active = selected === b.id;
          return (
            <motion.button
              key={b.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              whileHover={{ y: -3 }}
              onClick={() => generateBook(b.id)}
              className={`card text-left group ${active ? '!border-gold-400/50 !bg-gold-400/5' : ''}`}
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-gold-400/10 border border-gold-400/20 flex items-center justify-center flex-shrink-0">
                  <Icon className="w-5 h-5 text-gold-300" />
                </div>
                <div>
                  <h3 className="font-serif text-lg text-stone-100 group-hover:text-gold-200 transition-colors">{b.title}</h3>
                  <p className="text-sm text-stone-500 mt-0.5">{b.desc}</p>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>

      <AnimatePresence>
        {generated && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="card border-gold-400/30"
          >
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center gap-3">
                <BookOpen className="w-6 h-6 text-gold-300" />
                <div>
                  <h2 className="font-serif text-2xl text-gradient-gold">{generated.title}</h2>
                  <p className="text-xs text-stone-500 mt-0.5">{generated.chapters.length} capítulo(s)</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={downloadMarkdown} className="btn-ghost text-sm flex items-center gap-1.5"><Download className="w-3.5 h-3.5" /> MD</button>
                <button onClick={downloadTxt} className="btn-ghost text-sm flex items-center gap-1.5"><Download className="w-3.5 h-3.5" /> TXT</button>
                <button onClick={downloadJson} className="btn-ghost text-sm flex items-center gap-1.5"><Download className="w-3.5 h-3.5" /> JSON</button>
              </div>
            </div>

            <div className="max-h-[500px] overflow-y-auto space-y-6 pr-2">
              {generated.chapters.map((c, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.05 }}
                  className="border-l-2 border-gold-400/20 pl-4"
                >
                  <h3 className="font-serif text-xl text-gold-200 mb-2">{i + 1}. {c.heading}</h3>
                  <p className="text-sm text-stone-300 leading-relaxed whitespace-pre-wrap">{c.body}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
