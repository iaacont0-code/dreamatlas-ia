import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Save, Sparkles, X, Image as ImageIcon, Mic, Video, Tag, Check, Loader2 } from 'lucide-react';
import { supabase, type Dream, type DreamAnalysis, type WorldElement, type ElementEvolution, UNIVERSE_CATEGORIES } from '../lib/supabase';
import { useUniverse } from '../lib/universe';
import { useGuest } from '../lib/guest';
import { getDraft, saveDraft, clearDraft } from '../lib/guestStorage';
import { analyzeDream, generateWorldElements, generateMysteries, generateTheories, generateEvolutions, detectInconsistencies, suggestUniverseCategory } from '../lib/ai';

const MOODS = ['Feliz', 'Calmo', 'Confuso', 'Assustado', 'Triste', 'Animado', 'Reflexivo', 'Indiferente'];
const QUALITIES = ['Excelente', 'Boa', 'Regular', 'Ruim', 'Péssima'];

export function Register({
  onSaved,
  existingDreams,
  guest = false,
}: {
  onSaved: (d: Dream) => void;
  existingDreams: Dream[];
  guest?: boolean;
}) {
  const [title, setTitle] = useState('');
  const [dreamDate, setDreamDate] = useState(new Date().toISOString().slice(0, 10));
  const [dreamTime, setDreamTime] = useState('');
  const [isDaytime, setIsDaytime] = useState(false);
  const [lucidity, setLucidity] = useState(0);
  const [sleepQuality, setSleepQuality] = useState('');
  const [mood, setMood] = useState('');
  const [body, setBody] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [location, setLocation] = useState('');
  const [people, setPeople] = useState<string[]>([]);
  const [animals, setAnimals] = useState<string[]>([]);
  const [objects, setObjects] = useState<string[]>([]);
  const [colors, setColors] = useState<string[]>([]);
  const [emotions, setEmotions] = useState<string[]>([]);
  const [sounds, setSounds] = useState<string[]>([]);
  const [smells, setSmells] = useState<string[]>([]);
  const [keyWords, setKeyWords] = useState<string[]>([]);
  const [imageUrl, setImageUrl] = useState('');
  const [audioUrl, setAudioUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [universeCategory, setUniverseCategory] = useState('main');
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const { currentUniverse } = useUniverse();
  const universeId = currentUniverse?.id ?? null;
  const [preview, setPreview] = useState<DreamAnalysis | null>(null);
  const [error, setError] = useState('');
  const [draftPrompt, setDraftPrompt] = useState(false);
  const { addGuestDream, canCreateDream, guestDreamLimit, guestDreamCount } = useGuest();
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const draft = getDraft();
    if (draft && (draft.title || draft.body)) {
      setDraftPrompt(true);
    }
  }, []);

  const restoreDraft = () => {
    const draft = getDraft();
    if (draft) {
      setTitle(draft.title);
      setBody(draft.body);
      setDreamDate(draft.dreamDate);
      setDreamTime(draft.dreamTime);
      setMood(draft.mood);
      setTags(draft.tags);
    }
    setDraftPrompt(false);
  };

  const discardDraft = () => {
    clearDraft();
    setDraftPrompt(false);
  };

  useEffect(() => {
    if (!title.trim() && !body.trim()) return;
    if (saveStatus === 'saved') setSaveStatus('idle');
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      setSaveStatus('saving');
      saveDraft({
        title,
        body,
        dreamDate,
        dreamTime,
        mood,
        tags,
        updatedAt: new Date().toISOString(),
      });
      setTimeout(() => setSaveStatus('saved'), 200);
    }, 800);
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, [title, body, dreamDate, dreamTime, mood, tags, saveStatus]);

  const addTag = (val: string, setter: (v: string[]) => void, list: string[], setIn: (v: string) => void) => {
    const v = val.trim();
    if (v && !list.includes(v)) {
      setter([...list, v]);
    }
    setIn('');
  };

  const removeItem = (idx: number, list: string[], setter: (v: string[]) => void) => {
    setter(list.filter((_, i) => i !== idx));
  };

  const handlePreview = () => {
    if (!body.trim()) {
      setError('Escreva o texto do sonho para gerar a análise.');
      return;
    }
    setError('');
    const a = analyzeDream(body, { people, objects, emotions, lucidity }, existingDreams);
    setPreview(a);
  };

  const handleSave = async () => {
    if (!title.trim() || !body.trim()) {
      setError('Título e texto do sonho são obrigatórios.');
      return;
    }
    if (guest && !canCreateDream) {
      setError(`Limite de ${guestDreamLimit} sonhos no modo visitante atingido. Crie uma conta para continuar.`);
      return;
    }
    setSaving(true);
    setError('');
    try {
      const analysis = analyzeDream(body, { people, objects, emotions, lucidity }, existingDreams);
      const payload = {
        title: title.trim(),
        dream_date: dreamDate,
        dream_time: dreamTime || null,
        is_daytime: isDaytime,
        lucidity,
        sleep_quality: sleepQuality || null,
        mood: mood || null,
        body: body.trim(),
        tags,
        location: location || null,
        people,
        animals,
        objects,
        colors,
        emotions,
        sounds,
        smells,
        key_words: keyWords,
        image_url: imageUrl || null,
        audio_url: audioUrl || null,
        video_url: videoUrl || null,
        universe_category: universeCategory,
        universe_id: universeId,
        analysis,
      };

      let dream: Dream;

      if (guest) {
        dream = addGuestDream(payload);
      } else {
        const { data, error: insertError } = await supabase
          .from('dreams')
          .insert(payload)
          .select()
          .single();
        if (insertError) throw insertError;
        dream = data as Dream;

        const worldSeeds = generateWorldElements(dream);
        if (worldSeeds.length > 0) {
          for (const seed of worldSeeds) {
            const existing = await supabase
              .from('world_elements')
              .select('id, related_dreams, last_appearance')
              .eq('name', seed.name!)
              .eq('type', seed.type!)
              .eq('universe_id', universeId!)
              .maybeSingle();
            if (existing.data) {
              const dreams = Array.from(new Set([...(existing.data.related_dreams || []), dream.id]));
              await supabase
                .from('world_elements')
                .update({
                  related_dreams: dreams,
                  last_appearance: dream.dream_date,
                  updated_at: new Date().toISOString(),
                })
                .eq('id', existing.data.id);
            } else {
              await supabase.from('world_elements').insert({ ...seed, universe_id: universeId });
            }
          }
        }

        const { data: allElements } = await supabase.from('world_elements').select('*').eq('universe_id', universeId!);
        const elements = (allElements || []) as WorldElement[];

        const { data: existingEvolutions } = await supabase.from('element_evolutions').select('*').eq('universe_id', universeId!);
        const evolutions = generateEvolutions(dream, elements, (existingEvolutions || []) as ElementEvolution[]);
        for (const ev of evolutions) {
          await supabase.from('element_evolutions').insert({
            element_id: ev.element_id,
            change_type: ev.change_type,
            description: ev.description,
            change_date: ev.change_date,
            related_dream: ev.related_dream,
            universe_id: universeId,
          });
        }

        const { data: existingMysteries } = await supabase.from('mysteries').select('question').eq('universe_id', universeId!);
        const mysterySeeds = generateMysteries(dream, existingDreams);
        for (const ms of mysterySeeds) {
          if ((existingMysteries || []).some((m: { question: string }) => m.question === ms.question)) continue;
          await supabase.from('mysteries').insert({
            question: ms.question,
            description: ms.description,
            first_appearance: ms.first_appearance,
            related_dreams: ms.related_dreams,
            hypotheses: ms.hypotheses,
            evidence_level: ms.evidence_level,
            status: 'open',
            universe_id: universeId,
          });
        }

        const { data: existingTheories } = await supabase.from('theories').select('title').eq('universe_id', universeId!);
        const theorySeeds = generateTheories(dream, existingDreams);
        for (const ts of theorySeeds) {
          if ((existingTheories || []).some((t: { title: string }) => t.title === ts.title)) continue;
          await supabase.from('theories').insert({
            title: ts.title,
            description: ts.description,
            probability: ts.probability,
            related_dreams: ts.related_dreams,
            evidence_for: ts.evidence_for,
            evidence_against: ts.evidence_against,
            status: 'new',
            universe_id: universeId,
          });
        }

        const flags = detectInconsistencies(dream, elements, (existingEvolutions || []) as ElementEvolution[]);
        for (const f of flags) {
          await supabase.from('consistency_flags').insert({
            element_id: f.element_id,
            flag_type: f.flag_type,
            description: f.description,
            related_dreams: f.related_dreams,
            resolution: 'open',
            universe_id: universeId,
          });
        }
      }

      clearDraft();
      onSaved(dream);
      resetForm();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro ao salvar sonho.');
    } finally {
      setSaving(false);
    }
  };

  const resetForm = () => {
    setTitle('');
    setBody('');
    setTags([]);
    setPeople([]);
    setAnimals([]);
    setObjects([]);
    setColors([]);
    setEmotions([]);
    setSounds([]);
    setSmells([]);
    setKeyWords([]);
    setPreview(null);
    setImageUrl('');
    setAudioUrl('');
    setVideoUrl('');
    setLucidity(0);
    setMood('');
    setSleepQuality('');
    setLocation('');
    setDreamTime('');
    setIsDaytime(false);
    setSaveStatus('idle');
  };

  const ChipList = ({ list, setter, placeholder }: { list: string[]; setter: (v: string[]) => void; placeholder: string }) => {
    const [input, setInput] = useState('');
    return (
      <div>
        <div className="flex gap-2">
          <input
            className="input-field flex-1"
            placeholder={placeholder}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addTag(input, setter, list, setInput);
              }
            }}
          />
          <button
            type="button"
            onClick={() => addTag(input, setter, list, setInput)}
            className="px-3 rounded-lg bg-ink-700/60 border border-gold-400/15 text-gold-300 hover:bg-gold-400/10"
          >
            <Tag className="w-4 h-4" />
          </button>
        </div>
        {list.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {list.map((item, i) => (
              <span key={i} className="chip">
                {item}
                <button onClick={() => removeItem(i, list, setter)} className="hover:text-gold-300">
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="section-title">Registrar Sonho</h1>
        <p className="text-stone-400 mt-2">Capture cada detalhe. A análise é gerada automaticamente.</p>
      </div>

      <AnimatePresence>
        {draftPrompt && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="glass-strong rounded-xl p-5 border border-gold-400/30"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-gold-400/15 flex items-center justify-center flex-shrink-0">
                <Sparkles className="w-5 h-5 text-gold-300" />
              </div>
              <div className="flex-1">
                <h3 className="font-serif text-lg text-gold-200">Encontramos um sonho não finalizado</h3>
                <p className="text-sm text-stone-400 mt-1">Deseja restaurar o rascunho anterior ou descartá-lo?</p>
                <div className="flex gap-2 mt-3">
                  <button onClick={restoreDraft} className="btn-primary text-sm">Restaurar</button>
                  <button onClick={discardDraft} className="btn-ghost text-sm">Descartar</button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {guest && (
        <div className="glass rounded-lg p-4 border-gold-400/20 text-sm text-stone-300 flex items-center justify-between flex-wrap gap-2">
          <span>Modo visitante: {guestDreamCount}/{guestDreamLimit} sonhos criados.</span>
          {!canCreateDream && (
            <span className="text-gold-300">Crie uma conta gratuita para salvar mais sonhos.</span>
          )}
        </div>
      )}

      {error && (
        <div className="glass rounded-lg p-4 border-red-400/30 text-red-300 text-sm">
          {error}
        </div>
      )}

      <div className="flex items-center gap-2 text-xs text-stone-500">
        {saveStatus === 'saving' && (
          <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Salvando rascunho...</>
        )}
        {saveStatus === 'saved' && (
          <><Check className="w-3.5 h-3.5 text-emerald-400" /> <span className="text-emerald-400">Rascunho salvo</span></>
        )}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="card space-y-5">
            <div>
              <label className="label">Título *</label>
              <input
                className="input-field"
                placeholder="Dê um nome ao seu sonho..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div>
              <label className="label">Texto completo do sonho *</label>
              <textarea
                className="input-field min-h-[200px] resize-y leading-relaxed"
                placeholder="Conte tudo o que você lembra, do começo ao fim..."
                value={body}
                onChange={(e) => setBody(e.target.value)}
              />
            </div>
          </div>

          <div className="card space-y-5">
            <h3 className="font-serif text-xl text-gold-200">Detalhes do Sono</h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Data</label>
                <input type="date" className="input-field" value={dreamDate} onChange={(e) => setDreamDate(e.target.value)} />
              </div>
              <div>
                <label className="label">Hora</label>
                <input type="time" className="input-field" value={dreamTime} onChange={(e) => setDreamTime(e.target.value)} />
              </div>
              <div>
                <label className="label">Tipo de sono</label>
                <div className="flex gap-2">
                  <button
                    onClick={() => setIsDaytime(false)}
                    className={`flex-1 px-3 py-2 rounded-lg text-sm border transition-all ${!isDaytime ? 'bg-gold-400/15 border-gold-400/40 text-gold-200' : 'bg-ink-800/40 border-gold-400/10 text-stone-400'}`}
                  >
                    Noturno
                  </button>
                  <button
                    onClick={() => setIsDaytime(true)}
                    className={`flex-1 px-3 py-2 rounded-lg text-sm border transition-all ${isDaytime ? 'bg-gold-400/15 border-gold-400/40 text-gold-200' : 'bg-ink-800/40 border-gold-400/10 text-stone-400'}`}
                  >
                    Diurno
                  </button>
                </div>
              </div>
              <div>
                <label className="label">Qualidade do sono</label>
                <select className="input-field" value={sleepQuality} onChange={(e) => setSleepQuality(e.target.value)}>
                  <option value="">Selecione...</option>
                  {QUALITIES.map((q) => <option key={q} value={q}>{q}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Humor ao acordar</label>
                <select className="input-field" value={mood} onChange={(e) => setMood(e.target.value)}>
                  <option value="">Selecione...</option>
                  {MOODS.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Localização (opcional)</label>
                <input className="input-field" placeholder="Onde você dormiu?" value={location} onChange={(e) => setLocation(e.target.value)} />
              </div>
            </div>
            <div>
              <label className="label">Nível de Lucidez: {lucidity}/10</label>
              <input
                type="range"
                min={0}
                max={10}
                value={lucidity}
                onChange={(e) => setLucidity(Number(e.target.value))}
                className="w-full accent-gold-400"
              />
            </div>
            <div>
              <label className="label flex items-center justify-between">
                Categoria do Universo
                <button
                  type="button"
                  onClick={() => {
                    const a = analyzeDream(body, { people, objects, emotions, lucidity }, existingDreams);
                    setUniverseCategory(suggestUniverseCategory({ id: '', title, body, dream_date: dreamDate, dream_time: null, is_daytime: isDaytime, lucidity, sleep_quality: null, mood: null, tags, location: null, people, animals, objects, colors, emotions, sounds, smells, key_words: keyWords, image_url: null, audio_url: null, video_url: null, universe_category: '', analysis: a, created_at: '', updated_at: '' } as Dream));
                  }}
                  className="text-[10px] text-gold-300/60 hover:text-gold-200 normal-case tracking-normal flex items-center gap-1"
                >
                  <Sparkles className="w-3 h-3" /> Sugerir
                </button>
              </label>
              <select className="input-field" value={universeCategory} onChange={(e) => setUniverseCategory(e.target.value)}>
                {UNIVERSE_CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </div>
          </div>

          <div className="card space-y-5">
            <h3 className="font-serif text-xl text-gold-200">Elementos do Sonho</h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Pessoas presentes</label>
                <ChipList list={people} setter={setPeople} placeholder="Nome da pessoa..." />
              </div>
              <div>
                <label className="label">Animais</label>
                <ChipList list={animals} setter={setAnimals} placeholder="Animal..." />
              </div>
              <div>
                <label className="label">Objetos</label>
                <ChipList list={objects} setter={setObjects} placeholder="Objeto..." />
              </div>
              <div>
                <label className="label">Cores predominantes</label>
                <ChipList list={colors} setter={setColors} placeholder="Cor..." />
              </div>
              <div>
                <label className="label">Emoções</label>
                <ChipList list={emotions} setter={setEmotions} placeholder="Emoção..." />
              </div>
              <div>
                <label className="label">Sons</label>
                <ChipList list={sounds} setter={setSounds} placeholder="Som..." />
              </div>
              <div>
                <label className="label">Cheiros</label>
                <ChipList list={smells} setter={setSmells} placeholder="Cheiro..." />
              </div>
              <div>
                <label className="label">Palavras marcantes</label>
                <ChipList list={keyWords} setter={setKeyWords} placeholder="Palavra..." />
              </div>
            </div>
            <div>
              <label className="label">Tags</label>
              <div className="flex gap-2">
                <input
                  className="input-field flex-1"
                  placeholder="recorrente, intenso, vívido..."
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addTag(tagInput, setTags, tags, setTagInput);
                    }
                  }}
                />
                <button type="button" onClick={() => addTag(tagInput, setTags, tags, setTagInput)} className="px-3 rounded-lg bg-ink-700/60 border border-gold-400/15 text-gold-300 hover:bg-gold-400/10">
                  <Tag className="w-4 h-4" />
                </button>
              </div>
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {tags.map((t, i) => (
                    <span key={i} className="chip">
                      {t}
                      <button onClick={() => removeItem(i, tags, setTags)} className="hover:text-gold-300"><X className="w-3 h-3" /></button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="card space-y-4">
            <h3 className="font-serif text-xl text-gold-200">Mídia (opcional)</h3>
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="label flex items-center gap-1.5"><ImageIcon className="w-3 h-3" /> Imagem (URL)</label>
                <input className="input-field" placeholder="https://..." value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} />
              </div>
              <div>
                <label className="label flex items-center gap-1.5"><Mic className="w-3 h-3" /> Áudio (URL)</label>
                <input className="input-field" placeholder="https://..." value={audioUrl} onChange={(e) => setAudioUrl(e.target.value)} />
              </div>
              <div>
                <label className="label flex items-center gap-1.5"><Video className="w-3 h-3" /> Vídeo (URL)</label>
                <input className="input-field" placeholder="https://..." value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} />
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card sticky top-24">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-gold-300" />
              <h3 className="font-serif text-xl text-gold-200">Análise Inteligente</h3>
            </div>
            {preview ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4 text-sm">
                <div>
                  <div className="label mb-1">Resumo</div>
                  <p className="text-stone-300 leading-relaxed">{preview.summary}</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Metric label="Bizarrice" value={preview.bizarreness} />
                  <Metric label="Realismo" value={preview.realism} />
                  <Metric label="Prob. Lúcido" value={preview.lucid_probability} />
                  <Metric label="Prob. Pesadelo" value={preview.nightmare_probability} />
                </div>
                <Section title="Símbolos" items={preview.symbols} />
                <Section title="Emoções" items={preview.emotions} />
                <Section title="Arquétipos" items={preview.archetypes} />
                <Section title="Temas" items={preview.themes} />
              </motion.div>
            ) : (
              <div className="text-center py-8">
                <p className="text-stone-500 text-sm mb-4">
                  Clique para gerar uma análise preliminar do seu sonho antes de salvar.
                </p>
                <button onClick={handlePreview} className="btn-ghost flex items-center gap-2 mx-auto">
                  <Sparkles className="w-4 h-4" /> Gerar Análise
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 pt-4 border-t border-gold-400/10">
        <button onClick={resetForm} className="btn-ghost">Limpar</button>
        <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2 disabled:opacity-50">
          <Save className="w-4 h-4" /> {saving ? 'Salvando...' : 'Salvar Sonho'}
        </button>
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-ink-800/40 rounded-lg p-2.5 border border-gold-400/10">
      <div className="text-[10px] uppercase tracking-wider text-stone-500">{label}</div>
      <div className="text-lg font-serif text-gold-200">{value}%</div>
      <div className="h-1 bg-ink-700 rounded-full mt-1 overflow-hidden">
        <div className="h-full bg-gradient-to-r from-gold-400 to-gold-600" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

function Section({ title, items }: { title: string; items: string[] }) {
  if (!items.length) return null;
  return (
    <div>
      <div className="label mb-1">{title}</div>
      <div className="flex flex-wrap gap-1.5">
        {items.map((s, i) => <span key={i} className="chip">{s}</span>)}
      </div>
    </div>
  );
}
