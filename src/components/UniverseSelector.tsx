import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Plus, Globe2, Lock, Users, Trash2, X } from 'lucide-react';
import { useUniverse } from '../lib/universe';
import { UNIVERSE_CATEGORIES } from '../lib/supabase';

export function UniverseSelector() {
  const { universes, currentUniverse, setCurrentUniverse, createUniverse, deleteUniverse } = useUniverse();
  const [open, setOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [category, setCategory] = useState('main');
  const [visibility, setVisibility] = useState<'private' | 'shared' | 'public'>('private');

  const handleCreate = async () => {
    if (!name.trim()) return;
    await createUniverse(name.trim(), desc.trim(), category, visibility);
    setName(''); setDesc(''); setCategory('main'); setVisibility('private');
    setCreating(false);
    setOpen(false);
  };

  const visIcon = visibility === 'private' ? Lock : visibility === 'shared' ? Users : Globe2;

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg bg-ink-800/50 border border-gold-400/10 hover:border-gold-400/25 transition-all text-left"
      >
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-md bg-gold-400/10 border border-gold-400/20 flex items-center justify-center flex-shrink-0">
            <Globe2 className="w-3.5 h-3.5 text-gold-300" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-medium text-stone-200 truncate">
              {currentUniverse?.name || 'Selecione...'}
            </div>
            <div className="text-[10px] text-stone-500 truncate">
              {currentUniverse ? `${currentUniverse.category} · ${currentUniverse.visibility}` : ''}
            </div>
          </div>
        </div>
        <ChevronDown className={`w-4 h-4 text-stone-500 flex-shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-30" onClick={() => { setOpen(false); setCreating(false); }} />
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.15 }}
              className="absolute top-full left-0 right-0 mt-1 z-40 glass-strong rounded-xl border border-gold-400/15 shadow-2xl shadow-ink-950/50 overflow-hidden"
            >
              <div className="max-h-64 overflow-y-auto sidebar-scroll p-1.5">
                {universes.map((u) => (
                  <button
                    key={u.id}
                    onClick={() => { setCurrentUniverse(u); setOpen(false); }}
                    className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-left transition-all ${
                      currentUniverse?.id === u.id
                        ? 'bg-gold-400/15 text-gold-200'
                        : 'text-stone-300 hover:bg-ink-700/50'
                    }`}
                  >
                    <Globe2 className="w-3.5 h-3.5 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm truncate">{u.name}</div>
                      {u.description && <div className="text-[10px] text-stone-500 truncate">{u.description}</div>}
                    </div>
                    {u.visibility === 'private' && <Lock className="w-3 h-3 text-stone-600" />}
                    {u.visibility === 'shared' && <Users className="w-3 h-3 text-stone-600" />}
                    {u.visibility === 'public' && <Globe2 className="w-3 h-3 text-stone-600" />}
                  </button>
                ))}
              </div>

              {!creating ? (
                <button
                  onClick={() => setCreating(true)}
                  className="w-full flex items-center gap-2 px-3 py-2.5 border-t border-gold-400/10 text-sm text-gold-300 hover:bg-gold-400/10 transition-all"
                >
                  <Plus className="w-4 h-4" /> Novo Universo
                </button>
              ) : (
                <div className="p-3 border-t border-gold-400/10 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-gold-200">Novo Universo</span>
                    <button onClick={() => setCreating(false)} className="text-stone-500 hover:text-stone-300">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <input
                    className="input-field text-sm"
                    placeholder="Nome do universo"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                  <input
                    className="input-field text-sm"
                    placeholder="Descrição (opcional)"
                    value={desc}
                    onChange={(e) => setDesc(e.target.value)}
                  />
                  <select
                    className="input-field text-sm"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    {UNIVERSE_CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>{c.label}</option>
                    ))}
                  </select>
                  <select
                    className="input-field text-sm"
                    value={visibility}
                    onChange={(e) => setVisibility(e.target.value as 'private' | 'shared' | 'public')}
                  >
                    <option value="private">Privado</option>
                    <option value="shared">Compartilhado</option>
                    <option value="public">Público</option>
                  </select>
                  <button onClick={handleCreate} className="btn-primary w-full text-sm">
                    Criar
                  </button>
                </div>
              )}

              {currentUniverse && universes.length > 1 && (
                <button
                  onClick={async () => {
                    if (confirm(`Excluir "${currentUniverse.name}"?`)) {
                      await deleteUniverse(currentUniverse.id);
                      setOpen(false);
                    }
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 border-t border-gold-400/10 text-xs text-red-400/70 hover:bg-red-400/10 transition-all"
                >
                  <Trash2 className="w-3 h-3" /> Excluir universo atual
                </button>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
