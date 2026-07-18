import { useMemo, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Globe2, Search, X, Plus, Map as MapIcon, Clock, Network,
  Swords, Heart, Crown, Shield, Sparkles, BookOpen, Trash2, Save,
} from 'lucide-react';
import { supabase, type WorldElement, type WorldRelation, type WorldTimelineEntry } from '../lib/supabase';
import { useUniverse } from '../lib/universe';

const ELEMENT_TYPES = [
  'Personagem', 'Criatura', 'Animal', 'Monstro', 'Facção', 'Império', 'Organização',
  'Cidade', 'Reino', 'Planeta', 'Dimensão', 'Objeto Mágico', 'Relíquia', 'Tecnologia',
  'Veículo', 'Arma', 'Poder', 'Magia', 'Religião', 'Evento', 'Lenda', 'Símbolo', 'Arquétipo', 'Lugar',
];

const TYPE_COLORS: Record<string, string> = {
  Personagem: 'text-gold-300',
  Criatura: 'text-rose-300',
  Monstro: 'text-red-300',
  Cidade: 'text-teal-300',
  Reino: 'text-violet-300',
  Planeta: 'text-blue-300',
  Poder: 'text-amber-300',
  Magia: 'text-emerald-300',
  Arma: 'text-orange-300',
  Facção: 'text-cyan-300',
  Império: 'text-indigo-300',
};

const RELATION_TYPES = [
  { type: 'aliado', icon: Heart, color: 'text-rose-300', label: 'Aliado' },
  { type: 'inimigo', icon: Swords, color: 'text-red-300', label: 'Inimigo' },
  { type: 'família', icon: Crown, color: 'text-gold-300', label: 'Família' },
  { type: 'organização', icon: Shield, color: 'text-cyan-300', label: 'Organização' },
  { type: 'conflito', icon: Swords, color: 'text-orange-300', label: 'Conflito' },
];

type Tab = 'wiki' | 'map' | 'timeline' | 'relations';

export function World({ elements, relations, timeline, onDataChange }: {
  elements: WorldElement[];
  relations: WorldRelation[];
  timeline: WorldTimelineEntry[];
  onDataChange: () => void;
}) {
  const [tab, setTab] = useState<Tab>('wiki');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<WorldElement | null>(null);
  const [creating, setCreating] = useState(false);
  const { currentUniverse } = useUniverse();
  const universeId = currentUniverse?.id ?? null;

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return elements;
    return elements.filter((e) => e.name.toLowerCase().includes(q) || e.type.toLowerCase().includes(q) || e.description.toLowerCase().includes(q));
  }, [query, elements]);

  const tabs: { id: Tab; label: string; icon: typeof Globe2 }[] = [
    { id: 'wiki', label: 'Wiki', icon: BookOpen },
    { id: 'map', label: 'Mapa', icon: MapIcon },
    { id: 'timeline', label: 'Cronologia', icon: Clock },
    { id: 'relations', label: 'Relações', icon: Network },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="section-title">DreamWorld Builder</h1>
          <p className="text-stone-400 mt-2">Seus sonhos constroem um universo vivo e navegável.</p>
        </div>
        <button onClick={() => setCreating(true)} className="btn-primary flex items-center gap-2 self-start">
          <Plus className="w-4 h-4" /> Criar Elemento
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                active ? 'bg-gold-400/15 text-gold-200 border border-gold-400/30' : 'bg-ink-800/40 text-stone-400 border border-gold-400/10 hover:text-gold-200'
              }`}
            >
              <Icon className="w-4 h-4" /> {t.label}
            </button>
          );
        })}
      </div>

      {tab === 'wiki' && (
        <>
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-500" />
            <input className="input-field pl-10" placeholder="Buscar no universo..." value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>

          {elements.length === 0 ? (
            <div className="text-center py-20">
              <Globe2 className="w-12 h-12 text-stone-600 mx-auto mb-4" />
              <p className="text-stone-500 mb-4">Seu universo está vazio. Registre sonhos para gerar elementos ou crie manualmente.</p>
              <button onClick={() => setCreating(true)} className="btn-ghost mx-auto flex items-center gap-2">
                <Plus className="w-4 h-4" /> Criar primeiro elemento
              </button>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filtered.map((e, i) => (
                <motion.button
                  key={e.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.02 }}
                  whileHover={{ y: -3 }}
                  onClick={() => setSelected(e)}
                  className="card text-left group"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`text-xs font-medium ${TYPE_COLORS[e.type] || 'text-stone-300'}`}>{e.type}</span>
                  </div>
                  <h3 className="font-serif text-lg text-stone-100 group-hover:text-gold-200 transition-colors mb-1">{e.name}</h3>
                  <p className="text-sm text-stone-400 line-clamp-2">{e.description}</p>
                  {e.related_dreams.length > 0 && (
                    <div className="text-xs text-gold-300/50 mt-2">{e.related_dreams.length} sonho(s) relacionado(s)</div>
                  )}
                </motion.button>
              ))}
            </div>
          )}
        </>
      )}

      {tab === 'map' && <WorldMap elements={elements} onUpdate={onDataChange} onSelect={setSelected} />}
      {tab === 'timeline' && <WorldTimelineView timeline={timeline} onDataChange={onDataChange} />}
      {tab === 'relations' && <RelationsGraph elements={elements} relations={relations} onDataChange={onDataChange} />}

      <AnimatePresence>
        {selected && <ElementDetail element={selected} onClose={() => setSelected(null)} onUpdate={onDataChange} />}
        {creating && <CreateElement onClose={() => setCreating(false)} onCreated={onDataChange} />}
      </AnimatePresence>
    </div>
  );
}

function WorldMap({ elements, onUpdate, onSelect }: { elements: WorldElement[]; onUpdate: () => void; onSelect: (e: WorldElement) => void }) {
  const mapRef = useRef<HTMLDivElement>(null);

  const handleDrop = async (e: React.DragEvent, el: WorldElement) => {
    e.preventDefault();
    const rect = mapRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    await supabase.from('world_elements').update({ map_x: x, map_y: y }).eq('id', el.id);
    onUpdate();
  };

  const handleDragOver = (e: React.DragEvent) => e.preventDefault();

  const positioned = elements.filter((e) => e.map_x !== null && e.map_y !== null);
  const unpositioned = elements.filter((e) => e.map_x === null || e.map_y === null);

  return (
    <div className="space-y-4">
      <p className="text-sm text-stone-400">Arraste elementos para o mapa para posicioná-los. Clique para ver detalhes.</p>
      <div
        ref={mapRef}
        onDragOver={handleDragOver}
        onDrop={(e) => {
          const id = e.dataTransfer.getData('text/plain');
          const el = elements.find((x) => x.id === id);
          if (el) handleDrop(e, el);
        }}
        className="relative w-full h-[500px] rounded-2xl glass overflow-hidden"
        style={{
          backgroundImage: `
            radial-gradient(circle at 30% 40%, rgba(61, 160, 152, 0.1), transparent 40%),
            radial-gradient(circle at 70% 60%, rgba(196, 145, 58, 0.08), transparent 40%),
            linear-gradient(rgba(212, 168, 74, 0.05) 1px, transparent 1px),
            linear-gradient(90deg, rgba(212, 168, 74, 0.05) 1px, transparent 1px)
          `,
          backgroundSize: '100% 100%, 100% 100%, 40px 40px, 40px 40px',
        }}
      >
        {positioned.map((e) => (
          <button
            key={e.id}
            draggable
            onDragStart={(e2) => e2.dataTransfer.setData('text/plain', e.id)}
            onClick={() => onSelect(e)}
            onDragEnd={() => {}}
            className="absolute -translate-x-1/2 -translate-y-1/2 group"
            style={{ left: `${e.map_x}%`, top: `${e.map_y}%` }}
          >
            <div className={`w-8 h-8 rounded-full ${TYPE_COLORS[e.type] ? 'bg-gold-400/20 border-gold-400/40' : 'bg-ink-700 border-gold-400/20'} border-2 flex items-center justify-center cursor-grab active:cursor-grabbing hover:scale-110 transition-transform`}>
              <Sparkles className={`w-4 h-4 ${TYPE_COLORS[e.type] || 'text-stone-300'}`} />
            </div>
            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1 whitespace-nowrap text-xs text-stone-300 bg-ink-900/80 px-2 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
              {e.name}
            </div>
          </button>
        ))}
        {positioned.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center">
            <p className="text-stone-500 text-sm">Arraste elementos do painel abaixo para o mapa.</p>
          </div>
        )}
      </div>

      {unpositioned.length > 0 && (
        <div className="card">
          <div className="label mb-3">Elementos sem posição (arraste para o mapa)</div>
          <div className="flex flex-wrap gap-2">
            {unpositioned.map((e) => (
              <div
                key={e.id}
                draggable
                onDragStart={(e2) => e2.dataTransfer.setData('text/plain', e.id)}
                className="chip cursor-grab active:cursor-grabbing hover:!border-gold-400/40"
              >
                <Sparkles className={`w-3 h-3 ${TYPE_COLORS[e.type] || 'text-stone-300'}`} />
                {e.name}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function WorldTimelineView({ timeline, onDataChange }: { timeline: WorldTimelineEntry[]; onDataChange: () => void }) {
  const [adding, setAdding] = useState(false);
  const [era, setEra] = useState('');
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');

  const sorted = [...timeline].sort((a, b) => a.sort_order - b.sort_order);

  const handleAdd = async () => {
    if (!era.trim() || !title.trim()) return;
    await supabase.from('world_timeline').insert({
      era: era.trim(),
      title: title.trim(),
      description: desc.trim(),
      sort_order: timeline.length,
      universe_id: universeId,
    });
    setEra(''); setTitle(''); setDesc(''); setAdding(false);
    onDataChange();
  };

  const handleDelete = async (id: string) => {
    await supabase.from('world_timeline').delete().eq('id', id);
    onDataChange();
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-stone-400">Cronologia do seu universo fictício.</p>
        <button onClick={() => setAdding(!adding)} className="btn-ghost flex items-center gap-2">
          <Plus className="w-4 h-4" /> {adding ? 'Cancelar' : 'Adicionar Evento'}
        </button>
      </div>

      {adding && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="card space-y-3">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="label">Era / Ano</label>
              <input className="input-field" placeholder="Ano 1, Era Antiga..." value={era} onChange={(e) => setEra(e.target.value)} />
            </div>
            <div>
              <label className="label">Título</label>
              <input className="input-field" placeholder="A Máquina Explodiu" value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
          </div>
          <div>
            <label className="label">Descrição</label>
            <textarea className="input-field" placeholder="O que aconteceu?" value={desc} onChange={(e) => setDesc(e.target.value)} />
          </div>
          <button onClick={handleAdd} className="btn-primary flex items-center gap-2"><Save className="w-4 h-4" /> Salvar</button>
        </motion.div>
      )}

      {sorted.length === 0 ? (
        <div className="text-center py-16">
          <Clock className="w-12 h-12 text-stone-600 mx-auto mb-4" />
          <p className="text-stone-500">A cronologia do universo está vazia.</p>
        </div>
      ) : (
        <div className="relative max-w-2xl mx-auto">
          <div className="absolute left-4 top-0 bottom-0 w-px bg-gradient-to-b from-gold-400/0 via-gold-400/40 to-gold-400/0" />
          <div className="space-y-6">
            {sorted.map((e, i) => (
              <motion.div
                key={e.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
                className="relative pl-12"
              >
                <div className="absolute left-4 -translate-x-1/2 w-3 h-3 rounded-full bg-gold-400 border-2 border-ink-950" />
                <div className="card group">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="text-xs text-gold-300/60 tracking-wider mb-1">{e.era}</div>
                      <h3 className="font-serif text-xl text-stone-100">{e.title}</h3>
                    </div>
                    <button onClick={() => handleDelete(e.id)} className="opacity-0 group-hover:opacity-100 p-1.5 rounded hover:bg-red-400/10 text-stone-500 hover:text-red-300 transition-all">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  {e.description && <p className="text-sm text-stone-400 mt-2">{e.description}</p>}
                </div>
                {i < sorted.length - 1 && (
                  <div className="absolute left-4 -translate-x-1/2 top-full w-0 h-6 border-l border-dotted border-gold-400/30" />
                )}
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function RelationsGraph({ elements, relations, onDataChange }: { elements: WorldElement[]; relations: WorldRelation[]; onDataChange: () => void }) {
  const [adding, setAdding] = useState(false);
  const [source, setSource] = useState('');
  const [target, setTarget] = useState('');
  const [relType, setRelType] = useState('aliado');
  const [desc, setDesc] = useState('');

  const handleAdd = async () => {
    if (!source || !target || source === target) return;
    await supabase.from('world_relations').insert({
      source_id: source,
      target_id: target,
      relation_type: relType,
      description: desc,
      universe_id: universeId,
    });
    setSource(''); setTarget(''); setRelType('aliado'); setDesc(''); setAdding(false);
    onDataChange();
  };

  const handleDelete = async (id: string) => {
    await supabase.from('world_relations').delete().eq('id', id);
    onDataChange();
  };

  const elementsById = useMemo(() => {
    const m: Record<string, WorldElement> = {};
    elements.forEach((e) => { m[e.id] = e; });
    return m;
  }, [elements]);

  if (elements.length < 2) {
    return (
      <div className="text-center py-16">
        <Network className="w-12 h-12 text-stone-600 mx-auto mb-4" />
        <p className="text-stone-500">Crie pelo menos 2 elementos para definir relações.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-stone-400">Famílias, alianças, inimizades e conflitos.</p>
        <button onClick={() => setAdding(!adding)} className="btn-ghost flex items-center gap-2">
          <Plus className="w-4 h-4" /> {adding ? 'Cancelar' : 'Nova Relação'}
        </button>
      </div>

      {adding && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="card space-y-3">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="label">De</label>
              <select className="input-field" value={source} onChange={(e) => setSource(e.target.value)}>
                <option value="">Selecione...</option>
                {elements.map((e) => <option key={e.id} value={e.id}>{e.name} ({e.type})</option>)}
              </select>
            </div>
            <div>
              <label className="label">Para</label>
              <select className="input-field" value={target} onChange={(e) => setTarget(e.target.value)}>
                <option value="">Selecione...</option>
                {elements.map((e) => <option key={e.id} value={e.id}>{e.name} ({e.type})</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="label">Tipo de relação</label>
            <div className="flex flex-wrap gap-2">
              {RELATION_TYPES.map((r) => {
                const Icon = r.icon;
                const active = relType === r.type;
                return (
                  <button key={r.type} onClick={() => setRelType(r.type)} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm border transition-all ${active ? 'bg-gold-400/15 border-gold-400/40 text-gold-200' : 'bg-ink-800/40 border-gold-400/10 text-stone-400'}`}>
                    <Icon className={`w-3.5 h-3.5 ${r.color}`} /> {r.label}
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <label className="label">Descrição (opcional)</label>
            <input className="input-field" placeholder="Contexto da relação..." value={desc} onChange={(e) => setDesc(e.target.value)} />
          </div>
          <button onClick={handleAdd} className="btn-primary flex items-center gap-2"><Save className="w-4 h-4" /> Salvar</button>
        </motion.div>
      )}

      {relations.length === 0 ? (
        <div className="text-center py-12">
          <Network className="w-10 h-10 text-stone-600 mx-auto mb-3" />
          <p className="text-stone-500">Nenhuma relação definida ainda.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {relations.map((r) => {
            const src = elementsById[r.source_id];
            const tgt = elementsById[r.target_id];
            if (!src || !tgt) return null;
            const rel = RELATION_TYPES.find((x) => x.type === r.relation_type);
            const Icon = rel?.icon || Heart;
            return (
              <motion.div key={r.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card flex items-center gap-3 group">
                <Icon className={`w-5 h-5 ${rel?.color || 'text-stone-400'}`} />
                <div className="flex-1">
                  <span className="text-stone-100 font-medium">{src.name}</span>
                  <span className="text-stone-500 mx-2">→</span>
                  <span className="text-stone-100 font-medium">{tgt.name}</span>
                  {r.description && <span className="text-sm text-stone-400 ml-2">· {r.description}</span>}
                </div>
                <span className="chip text-[10px]">{rel?.label || r.relation_type}</span>
                <button onClick={() => handleDelete(r.id)} className="opacity-0 group-hover:opacity-100 p-1.5 rounded hover:bg-red-400/10 text-stone-500 hover:text-red-300 transition-all">
                  <Trash2 className="w-4 h-4" />
                </button>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ElementDetail({ element, onClose, onUpdate }: { element: WorldElement; onClose: () => void; onUpdate: () => void }) {
  const [editing, setEditing] = useState(false);
  const [desc, setDesc] = useState(element.description);
  const [history, setHistory] = useState(element.history);
  const [goals, setGoals] = useState(element.goals);

  const handleSave = async () => {
    await supabase.from('world_elements').update({
      description: desc,
      history,
      goals,
      updated_at: new Date().toISOString(),
    }).eq('id', element.id);
    setEditing(false);
    onUpdate();
  };

  const handleDelete = async () => {
    await supabase.from('world_elements').delete().eq('id', element.id);
    onClose();
    onUpdate();
  };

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
          <div>
            <div className={`text-xs font-medium mb-1 ${TYPE_COLORS[element.type] || 'text-stone-300'}`}>{element.type}</div>
            <h2 className="font-serif text-3xl text-gradient-gold">{element.name}</h2>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-ink-700/60 text-stone-400 hover:text-gold-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-5">
          <div>
            <div className="label">Descrição</div>
            {editing ? (
              <textarea className="input-field" value={desc} onChange={(e) => setDesc(e.target.value)} />
            ) : (
              <p className="text-stone-300 leading-relaxed">{desc || '—'}</p>
            )}
          </div>
          <div>
            <div className="label">História</div>
            {editing ? (
              <textarea className="input-field" value={history} onChange={(e) => setHistory(e.target.value)} />
            ) : (
              <p className="text-stone-300 leading-relaxed">{history || '—'}</p>
            )}
          </div>
          <div>
            <div className="label">Objetivos</div>
            {editing ? (
              <input className="input-field" value={goals} onChange={(e) => setGoals(e.target.value)} />
            ) : (
              <p className="text-stone-300">{goals || '—'}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="label">Primeira aparição</div>
              <p className="text-sm text-stone-300">{element.first_appearance || '—'}</p>
            </div>
            <div>
              <div className="label">Última aparição</div>
              <p className="text-sm text-stone-300">{element.last_appearance || '—'}</p>
            </div>
          </div>

          {element.powers.length > 0 && (
            <div>
              <div className="label">Poderes</div>
              <div className="flex flex-wrap gap-1.5">{element.powers.map((p, i) => <span key={i} className="chip">{p}</span>)}</div>
            </div>
          )}
          {element.allies.length > 0 && (
            <div>
              <div className="label">Aliados</div>
              <div className="flex flex-wrap gap-1.5">{element.allies.map((p, i) => <span key={i} className="chip">{p}</span>)}</div>
            </div>
          )}
          {element.enemies.length > 0 && (
            <div>
              <div className="label">Inimigos</div>
              <div className="flex flex-wrap gap-1.5">{element.enemies.map((p, i) => <span key={i} className="chip">{p}</span>)}</div>
            </div>
          )}
          {element.locations.length > 0 && (
            <div>
              <div className="label">Locais</div>
              <div className="flex flex-wrap gap-1.5">{element.locations.map((p, i) => <span key={i} className="chip">{p}</span>)}</div>
            </div>
          )}
          {element.events.length > 0 && (
            <div>
              <div className="label">Eventos</div>
              <div className="flex flex-wrap gap-1.5">{element.events.map((p, i) => <span key={i} className="chip">{p}</span>)}</div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 mt-6 pt-6 border-t border-gold-400/10">
          <button onClick={handleDelete} className="btn-ghost !text-red-300 flex items-center gap-2">
            <Trash2 className="w-4 h-4" /> Excluir
          </button>
          {editing ? (
            <button onClick={handleSave} className="btn-primary flex items-center gap-2">
              <Save className="w-4 h-4" /> Salvar
            </button>
          ) : (
            <button onClick={() => setEditing(true)} className="btn-ghost flex items-center gap-2">
              Editar
            </button>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

function CreateElement({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const [name, setName] = useState('');
  const [type, setType] = useState('Personagem');
  const [desc, setDesc] = useState('');
  const [history, setHistory] = useState('');
  const [saving, setSaving] = useState(false);

  const handleCreate = async () => {
    if (!name.trim()) return;
    setSaving(true);
    await supabase.from('world_elements').insert({
      name: name.trim(),
      type,
      description: desc.trim(),
      history: history.trim(),
      universe_id: universeId,
    });
    setSaving(false);
    onCreated();
    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-ink-950/80 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="glass-strong rounded-2xl max-w-lg w-full p-6 md:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-serif text-2xl text-gradient-gold">Criar Elemento</h2>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-ink-700/60 text-stone-400 hover:text-gold-200">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="space-y-4">
          <div>
            <label className="label">Nome *</label>
            <input className="input-field" placeholder="Nome do elemento..." value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label className="label">Tipo</label>
            <select className="input-field" value={type} onChange={(e) => setType(e.target.value)}>
              {ELEMENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Descrição</label>
            <textarea className="input-field" placeholder="O que é?" value={desc} onChange={(e) => setDesc(e.target.value)} />
          </div>
          <div>
            <label className="label">História</label>
            <textarea className="input-field" placeholder="Origem, contexto..." value={history} onChange={(e) => setHistory(e.target.value)} />
          </div>
          <button onClick={handleCreate} disabled={saving || !name.trim()} className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50">
            <Plus className="w-4 h-4" /> {saving ? 'Criando...' : 'Criar'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
