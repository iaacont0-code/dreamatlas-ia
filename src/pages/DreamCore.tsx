import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Moon, Users, MapPin, Boxes, Ghost, Heart, Sparkles, Brain,
  HelpCircle, FlaskConical, Globe2, X, ChevronRight, ChevronDown,
  Layers, type LucideIcon,
} from 'lucide-react';
import type { Dream, WorldElement, WorldRelation, Mystery, Theory, ExternalReference, Symbol } from '../lib/supabase';

type TreeNode = {
  id: string;
  label: string;
  icon: LucideIcon;
  color: string;
  count: number;
  children?: { id: string; label: string; items: { name: string; sub?: string; id?: string }[] }[];
};

export function DreamCore({
  dreams,
  elements,
  relations,
  mysteries,
  theories,
  references,
  symbols,
}: {
  dreams: Dream[];
  elements: WorldElement[];
  relations: WorldRelation[];
  mysteries: Mystery[];
  theories: Theory[];
  references: ExternalReference[];
  symbols: Symbol[];
}) {
  const [expanded, setExpanded] = useState<Set<string>>(new Set(['root']));
  const [selectedNode, setSelectedNode] = useState<string | null>(null);

  const tree = useMemo(() => {
    const byType = (type: string) => elements.filter(e => e.type === type);
    const characters = byType('Personagem');
    const creatures = byType('Criatura').concat(byType('Monstro'), byType('Animal'));
    const places = byType('Lugar').concat(byType('Cidade'), byType('Reino'));
    const objects = byType('Objeto').concat(byType('Objeto Mágico'), byType('Relíquia'));

    const allEmotions = dreams.flatMap(d => d.analysis?.emotions || []);
    const emoFreq: Record<string, number> = {};
    for (const e of allEmotions) emoFreq[e] = (emoFreq[e] || 0) + 1;

    const allSymbols = dreams.flatMap(d => d.analysis?.symbols || []);
    const symFreq: Record<string, number> = {};
    for (const s of allSymbols) symFreq[s] = (symFreq[s] || 0) + 1;

    const allArchetypes = dreams.flatMap(d => d.analysis?.archetypes || []);
    const arcFreq: Record<string, number> = {};
    for (const a of allArchetypes) arcFreq[a] = (arcFreq[a] || 0) + 1;

    const allEvents = dreams.flatMap(d => d.analysis?.events || []);

    return {
      dreams,
      characters,
      creatures,
      places,
      objects,
      emotions: Object.entries(emoFreq).sort((a, b) => b[1] - a[1]),
      symbols: Object.entries(symFreq).sort((a, b) => b[1] - a[1]),
      archetypes: Object.entries(arcFreq).sort((a, b) => b[1] - a[1]),
      events: allEvents,
      mysteries,
      theories,
      references,
      symbolBank: symbols,
    };
  }, [dreams, elements, relations, mysteries, theories, references, symbols]);

  const toggle = (id: string) => {
    setExpanded(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const totalItems = tree.dreams.length + tree.characters.length + tree.creatures.length +
    tree.places.length + tree.objects.length + tree.emotions.length +
    tree.symbols.length + tree.archetypes.length + tree.mysteries.length +
    tree.theories.length + tree.references.length;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-gold-400/20 to-gold-600/10 border border-gold-400/20 flex items-center justify-center">
          <Layers className="w-6 h-6 text-gold-300" />
        </div>
        <div>
          <h1 className="section-title">Dream Core</h1>
          <p className="text-stone-400 mt-1 text-sm">
            A árvore do seu universo onírico · {totalItems} itens conectados
          </p>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr_400px] gap-6">
        {/* Tree */}
        <div className="card !p-4 space-y-1">
          <TreeRow
            id="root"
            label="Dream Core"
            icon={Layers}
            color="text-gold-300"
            count={totalItems}
            expanded={expanded.has('root')}
            onToggle={() => toggle('root')}
            depth={0}
          />
          {expanded.has('root') && (
            <div className="space-y-0.5">
              <TreeRow
                id="sonhos" label="Sonhos" icon={Moon} color="text-gold-200"
                count={tree.dreams.length}
                expanded={expanded.has('sonhos')} onToggle={() => toggle('sonhos')} depth={1}
              />
              {expanded.has('sonhos') && (
                <div className="space-y-0.5">
                  {tree.dreams.slice(0, 20).map(d => (
                    <TreeLeaf key={d.id} label={d.title} sub={d.dream_date} depth={2} onClick={() => setSelectedNode(`dream:${d.id}`)} />
                  ))}
                  {tree.dreams.length > 20 && <TreeLeaf label={`+${tree.dreams.length - 20} sonhos`} depth={2} muted />}
                </div>
              )}

              <TreeRow
                id="personagens" label="Personagens" icon={Users} color="text-violet-300"
                count={tree.characters.length + tree.creatures.length}
                expanded={expanded.has('personagens')} onToggle={() => toggle('personagens')} depth={1}
              />
              {expanded.has('personagens') && (
                <div className="space-y-0.5">
                  <TreeLeaf label={`Humanos (${tree.characters.length})`} depth={2} onClick={() => setSelectedNode('type:Personagem')} />
                  <TreeLeaf label={`Criaturas (${tree.creatures.length})`} depth={2} onClick={() => setSelectedNode('type:Criatura')} />
                </div>
              )}

              <TreeRow
                id="lugares" label="Lugares" icon={MapPin} color="text-teal-300"
                count={tree.places.length}
                expanded={expanded.has('lugares')} onToggle={() => toggle('lugares')} depth={1}
              />
              {expanded.has('lugares') && (
                <div className="space-y-0.5">
                  {tree.places.slice(0, 10).map(p => (
                    <TreeLeaf key={p.id} label={p.name} depth={2} onClick={() => setSelectedNode(`element:${p.id}`)} />
                  ))}
                  {tree.places.length > 10 && <TreeLeaf label={`+${tree.places.length - 10} lugares`} depth={2} muted />}
                </div>
              )}

              <TreeRow
                id="objetos" label="Objetos" icon={Boxes} color="text-amber-300"
                count={tree.objects.length}
                expanded={expanded.has('objetos')} onToggle={() => toggle('objetos')} depth={1}
              />
              {expanded.has('objetos') && (
                <div className="space-y-0.5">
                  {tree.objects.slice(0, 10).map(o => (
                    <TreeLeaf key={o.id} label={o.name} depth={2} onClick={() => setSelectedNode(`element:${o.id}`)} />
                  ))}
                </div>
              )}

              <TreeRow
                id="emocoes" label="Emoções" icon={Heart} color="text-rose-300"
                count={tree.emotions.length}
                expanded={expanded.has('emocoes')} onToggle={() => toggle('emocoes')} depth={1}
              />
              {expanded.has('emocoes') && (
                <div className="space-y-0.5">
                  {tree.emotions.slice(0, 10).map(([name, count]) => (
                    <TreeLeaf key={name} label={`${name} (${count}x)`} depth={2} />
                  ))}
                </div>
              )}

              <TreeRow
                id="simbolos" label="Símbolos" icon={Sparkles} color="text-gold-300"
                count={tree.symbols.length}
                expanded={expanded.has('simbolos')} onToggle={() => toggle('simbolos')} depth={1}
              />
              {expanded.has('simbolos') && (
                <div className="space-y-0.5">
                  {tree.symbols.slice(0, 10).map(([name, count]) => (
                    <TreeLeaf key={name} label={`${name} (${count}x)`} depth={2} />
                  ))}
                </div>
              )}

              <TreeRow
                id="arquetipos" label="Arquétipos" icon={Brain} color="text-indigo-300"
                count={tree.archetypes.length}
                expanded={expanded.has('arquetipos')} onToggle={() => toggle('arquetipos')} depth={1}
              />
              {expanded.has('arquetipos') && (
                <div className="space-y-0.5">
                  {tree.archetypes.slice(0, 10).map(([name, count]) => (
                    <TreeLeaf key={name} label={`${name} (${count}x)`} depth={2} />
                  ))}
                </div>
              )}

              <TreeRow
                id="misterios" label="Mistérios" icon={HelpCircle} color="text-amber-300"
                count={tree.mysteries.length}
                expanded={expanded.has('misterios')} onToggle={() => toggle('misterios')} depth={1}
              />
              {expanded.has('misterios') && (
                <div className="space-y-0.5">
                  {tree.mysteries.slice(0, 10).map(m => (
                    <TreeLeaf key={m.id} label={m.question} depth={2} onClick={() => setSelectedNode(`mystery:${m.id}`)} />
                  ))}
                </div>
              )}

              <TreeRow
                id="teorias" label="Teorias" icon={FlaskConical} color="text-emerald-300"
                count={tree.theories.length}
                expanded={expanded.has('teorias')} onToggle={() => toggle('teorias')} depth={1}
              />
              {expanded.has('teorias') && (
                <div className="space-y-0.5">
                  {tree.theories.slice(0, 10).map(t => (
                    <TreeLeaf key={t.id} label={t.title} depth={2} onClick={() => setSelectedNode(`theory:${t.id}`)} />
                  ))}
                </div>
              )}

              <TreeRow
                id="referencias" label="Referências Externas" icon={Globe2} color="text-sky-300"
                count={tree.references.length}
                expanded={expanded.has('referencias')} onToggle={() => toggle('referencias')} depth={1}
              />
              {expanded.has('referencias') && (
                <div className="space-y-0.5">
                  {tree.references.slice(0, 10).map(r => (
                    <TreeLeaf key={r.id} label={`${r.name} (${r.category})`} depth={2} onClick={() => setSelectedNode(`ref:${r.id}`)} />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Detail panel */}
        <div className="card sticky top-20 self-start">
          <DetailPanel
            nodeKey={selectedNode}
            dreams={dreams}
            elements={elements}
            mysteries={mysteries}
            theories={theories}
            references={references}
            relations={relations}
          />
        </div>
      </div>
    </div>
  );
}

function TreeRow({
  id, label, icon: Icon, color, count, expanded, onToggle, depth,
}: {
  id: string;
  label: string;
  icon: LucideIcon;
  color: string;
  count: number;
  expanded: boolean;
  onToggle: () => void;
  depth: number;
}) {
  return (
    <button
      onClick={onToggle}
      className={`w-full flex items-center gap-2 px-2 py-2 rounded-lg hover:bg-ink-700/40 transition-all text-left ${depth === 0 ? 'bg-gold-400/5' : ''}`}
      style={{ paddingLeft: `${depth * 20 + 8}px` }}
    >
      {expanded ? <ChevronDown className="w-4 h-4 text-stone-500 flex-shrink-0" /> : <ChevronRight className="w-4 h-4 text-stone-500 flex-shrink-0" />}
      <Icon className={`w-4 h-4 ${color} flex-shrink-0`} />
      <span className={`flex-1 text-sm ${depth === 0 ? 'font-serif text-base text-gold-200' : 'text-stone-300'}`}>{label}</span>
      <span className="text-xs text-stone-500 tabular-nums">{count}</span>
    </button>
  );
}

function TreeLeaf({
  label, sub, depth, onClick, muted,
}: {
  label: string;
  sub?: string;
  depth: number;
  onClick?: () => void;
  muted?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-ink-700/40 transition-all text-left ${muted ? 'opacity-50' : ''}`}
      style={{ paddingLeft: `${depth * 20 + 28}px` }}
    >
      <div className="w-1.5 h-1.5 rounded-full bg-stone-600 flex-shrink-0" />
      <span className="flex-1 text-sm text-stone-400 truncate">{label}</span>
      {sub && <span className="text-[10px] text-stone-600">{sub}</span>}
    </button>
  );
}

function DetailPanel({
  nodeKey,
  dreams,
  elements,
  mysteries,
  theories,
  references,
  relations,
}: {
  nodeKey: string | null;
  dreams: Dream[];
  elements: WorldElement[];
  mysteries: Mystery[];
  theories: Theory[];
  references: ExternalReference[];
  relations: WorldRelation[];
}) {
  if (!nodeKey) {
    return (
      <div className="text-center py-12">
        <Layers className="w-10 h-10 text-stone-600 mx-auto mb-3" />
        <p className="text-sm text-stone-500">Selecione um item da árvore para ver detalhes.</p>
      </div>
    );
  }

  const [type, id] = nodeKey.split(':');

  if (type === 'dream') {
    const dream = dreams.find(d => d.id === id);
    if (!dream) return null;
    const a = dream.analysis;
    return (
      <div className="space-y-4">
        <div>
          <div className="text-xs text-gold-300/60 mb-1">{dream.dream_date}</div>
          <h3 className="font-serif text-xl text-gold-200">{dream.title}</h3>
        </div>
        {a && <p className="text-sm text-stone-400">{a.summary}</p>}
        {a && (
          <div className="flex flex-wrap gap-1.5">
            {a.symbols.map((s, i) => <span key={i} className="chip text-[10px]">{s}</span>)}
          </div>
        )}
      </div>
    );
  }

  if (type === 'element') {
    const el = elements.find(e => e.id === id);
    if (!el) return null;
    const rels = relations.filter(r => r.source_id === el.id || r.target_id === el.id);
    return (
      <div className="space-y-4">
        <div>
          <span className="chip text-[10px] mb-2">{el.type}</span>
          <h3 className="font-serif text-xl text-gold-200">{el.name}</h3>
        </div>
        {el.description && <p className="text-sm text-stone-400">{el.description}</p>}
        {el.history && <div><div className="label mb-1">História</div><p className="text-sm text-stone-400">{el.history}</p></div>}
        {el.related_dreams.length > 0 && <div className="text-xs text-gold-300/60">{el.related_dreams.length} sonhos relacionados</div>}
        {rels.length > 0 && (
          <div>
            <div className="label mb-1">Conexões ({rels.length})</div>
            <div className="space-y-1">
              {rels.map(r => {
                const other = elements.find(e => e.id === (r.source_id === el.id ? r.target_id : r.source_id));
                return <div key={r.id} className="text-sm text-stone-400">{r.relation_type} → {other?.name || '?'}</div>;
              })}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (type === 'mystery') {
    const m = mysteries.find(x => x.id === id);
    if (!m) return null;
    return (
      <div className="space-y-4">
        <span className="chip text-[10px] mb-2">{m.status}</span>
        <h3 className="font-serif text-xl text-gold-200">{m.question}</h3>
        {m.description && <p className="text-sm text-stone-400">{m.description}</p>}
        {m.hypotheses.length > 0 && (
          <div><div className="label mb-1">Hipóteses</div><div className="space-y-1">{m.hypotheses.map((h, i) => <div key={i} className="text-sm text-stone-400">• {h}</div>)}</div></div>
        )}
        <div className="text-xs text-gold-300/60">Evidência: {m.evidence_level}%</div>
      </div>
    );
  }

  if (type === 'theory') {
    const t = theories.find(x => x.id === id);
    if (!t) return null;
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="chip text-[10px]">{t.status}</span>
          <span className="font-serif text-lg text-gold-200">{t.probability}%</span>
        </div>
        <h3 className="font-serif text-xl text-gold-200">{t.title}</h3>
        {t.description && <p className="text-sm text-stone-400">{t.description}</p>}
        {t.evidence_for.length > 0 && <div><div className="label mb-1 text-emerald-400">A favor</div>{t.evidence_for.map((e, i) => <div key={i} className="text-sm text-stone-400">• {e}</div>)}</div>}
        {t.evidence_against.length > 0 && <div><div className="label mb-1 text-red-400">Contra</div>{t.evidence_against.map((e, i) => <div key={i} className="text-sm text-stone-400">• {e}</div>)}</div>}
      </div>
    );
  }

  if (type === 'ref') {
    const r = references.find(x => x.id === id);
    if (!r) return null;
    return (
      <div className="space-y-4">
        <span className="chip text-[10px] mb-2">{r.category}</span>
        <h3 className="font-serif text-xl text-gold-200">{r.name}</h3>
        {r.origin && <div className="text-xs text-stone-500">Origem: {r.origin}</div>}
        {r.description && <p className="text-sm text-stone-400">{r.description}</p>}
        <div className="text-xs text-gold-300/60">{r.appearance_count} aparições · Confiança: {r.confidence}%</div>
      </div>
    );
  }

  if (type === 'type') {
    const filtered = elements.filter(e => e.type === id);
    return (
      <div className="space-y-3">
        <h3 className="font-serif text-xl text-gold-200">{id}s ({filtered.length})</h3>
        <div className="space-y-2 max-h-96 overflow-y-auto sidebar-scroll">
          {filtered.map(el => (
            <div key={el.id} className="p-2.5 rounded-lg bg-ink-800/40 border border-gold-400/10">
              <div className="text-sm text-stone-200 font-medium">{el.name}</div>
              {el.description && <div className="text-xs text-stone-500 mt-1 line-clamp-2">{el.description}</div>}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return null;
}
