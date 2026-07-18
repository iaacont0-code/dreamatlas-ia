import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, Play, Clock, Network, Users, Brain, Sparkles, AlertTriangle, BookOpen, Trash2 } from 'lucide-react';
import { supabase, type Dream, type WorldElement, type AgentReport, type Mystery, type Theory } from '../lib/supabase';
import { useUniverse } from '../lib/universe';
import { runDreamAgent } from '../lib/ai';

export function Agent({
  dreams,
  elements,
  mysteries,
  theories,
  reports,
  onReportsChange,
  onWorldRefresh,
}: {
  dreams: Dream[];
  elements: WorldElement[];
  mysteries: Mystery[];
  theories: Theory[];
  reports: AgentReport[];
  onReportsChange: (r: AgentReport[]) => void;
  onWorldRefresh: () => void;
}) {
  const [running, setRunning] = useState(false);
  const [currentReport, setCurrentReport] = useState<AgentReport | null>(null);
  const { currentUniverse } = useUniverse();
  const universeId = currentUniverse?.id ?? null;

  const runAgent = async () => {
    setRunning(true);
    await new Promise((r) => setTimeout(r, 1500));

    const result = runDreamAgent(dreams, elements, mysteries, theories);

    const { data } = await supabase
      .from('agent_reports')
      .insert({
        title: `Relatório do Dream Agent · ${new Date().toLocaleString('pt-BR')}`,
        duration_seconds: result.duration_seconds,
        connections_found: result.connections_found,
        characters_updated: result.characters_updated,
        theories_strengthened: result.theories_strengthened,
        theories_discarded: result.theories_discarded,
        symbols_related: result.symbols_related,
        arcs_identified: result.arcs_identified,
        mysteries_created: result.mysteries_created,
        inconsistencies_found: result.inconsistencies_found,
        universe_id: universeId,
        details: result.details,
      })
      .select()
      .single();

    if (data) {
      const newReport = data as AgentReport;
      onReportsChange([newReport, ...reports]);
      setCurrentReport(newReport);
    }

    onWorldRefresh();
    setRunning(false);
  };

  const deleteReport = async (id: string) => {
    await supabase.from('agent_reports').delete().eq('id', id);
    onReportsChange(reports.filter((r) => r.id !== id));
  };

  const formatDuration = (s: number) => {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    if (h > 0) return `${h}h ${m}min ${sec}s`;
    if (m > 0) return `${m}min ${sec}s`;
    return `${sec}s`;
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="section-title">Dream Agent</h1>
          <p className="text-stone-400 mt-2">O agente autônomo que evolui todo o ecossistema dos seus sonhos.</p>
        </div>
        <button onClick={runAgent} disabled={running} className="btn-primary flex items-center gap-2 self-start disabled:opacity-50">
          <Play className="w-4 h-4" /> {running ? 'Executando...' : 'Executar Agente'}
        </button>
      </div>

      <AnimatePresence>
        {running && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="card border-gold-400/30"
          >
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="absolute inset-0 bg-gold-400/30 blur-xl rounded-full animate-pulse" />
                <div className="relative w-12 h-12 rounded-full bg-gold-400/10 border border-gold-400/30 flex items-center justify-center">
                  <Bot className="w-6 h-6 text-gold-300 animate-pulse" />
                </div>
              </div>
              <div>
                <div className="font-serif text-lg text-gold-200">Dream Agent em execução...</div>
                <div className="text-sm text-stone-400">Analisando {dreams.length} sonhos, {elements.length} elementos, {theories.length} teorias.</div>
              </div>
            </div>
            <div className="mt-4 space-y-2">
              {['Reorganizando a Wiki...', 'Encontrando novas conexões...', 'Atualizando personagens...', 'Detectando inconsistências...'].map((s, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.3 }}
                  className="flex items-center gap-2 text-sm text-stone-400"
                >
                  <div className="w-1.5 h-1.5 rounded-full bg-gold-400 animate-pulse" />
                  {s}
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {currentReport && !running && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card border-gold-400/30 bg-gradient-to-br from-gold-400/5 to-ink-900/40"
        >
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-gold-400/15 border border-gold-400/30 flex items-center justify-center">
              <Bot className="w-5 h-5 text-gold-300" />
            </div>
            <div>
              <h2 className="font-serif text-xl text-gold-200">{currentReport.title}</h2>
              <div className="flex items-center gap-1.5 text-xs text-stone-500 mt-0.5">
                <Clock className="w-3 h-3" /> Trabalhou durante {formatDuration(currentReport.duration_seconds)}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 mb-5">
            <Stat icon={Network} label="Conexões encontradas" value={currentReport.connections_found} />
            <Stat icon={Users} label="Personagens atualizados" value={currentReport.characters_updated} />
            <Stat icon={Brain} label="Teorias fortalecidas" value={currentReport.theories_strengthened} />
            <Stat icon={AlertTriangle} label="Teorias descartadas" value={currentReport.theories_discarded} />
            <Stat icon={Sparkles} label="Símbolos relacionados" value={currentReport.symbols_related} />
            <Stat icon={BookOpen} label="Arcos identificados" value={currentReport.arcs_identified} />
            <Stat icon={AlertTriangle} label="Mistérios criados" value={currentReport.mysteries_created} />
            <Stat icon={AlertTriangle} label="Inconsistências" value={currentReport.inconsistencies_found} />
          </div>

          {currentReport.details.length > 0 && (
            <div>
              <div className="label mb-2">Detalhes</div>
              <div className="space-y-1.5">
                {currentReport.details.map((d, i) => (
                  <div key={i} className="flex items-start gap-2 text-sm text-stone-300">
                    <div className="w-1 h-1 rounded-full bg-gold-400 mt-2 flex-shrink-0" />
                    {d}
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      )}

      <div>
        <h2 className="font-serif text-2xl text-gold-200 mb-4">Histórico de Execuções</h2>
        {reports.length === 0 ? (
          <div className="text-center py-16">
            <Bot className="w-12 h-12 text-stone-600 mx-auto mb-4" />
            <p className="text-stone-500">O Dream Agent ainda não foi executado. Clique em "Executar Agente".</p>
          </div>
        ) : (
          <div className="space-y-3">
            {reports.map((r) => (
              <motion.div
                key={r.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="card group"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-serif text-lg text-stone-100">{r.title}</h3>
                    <div className="flex items-center gap-1.5 text-xs text-stone-500 mt-1">
                      <Clock className="w-3 h-3" /> {formatDuration(r.duration_seconds)}
                    </div>
                  </div>
                  <button onClick={() => deleteReport(r.id)} className="opacity-0 group-hover:opacity-100 p-1.5 rounded hover:bg-red-400/10 text-stone-500 hover:text-red-300 transition-all">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {r.connections_found > 0 && <span className="chip">{r.connections_found} conexões</span>}
                  {r.characters_updated > 0 && <span className="chip">{r.characters_updated} personagens</span>}
                  {r.theories_strengthened > 0 && <span className="chip">{r.theories_strengthened} teorias</span>}
                  {r.mysteries_created > 0 && <span className="chip">{r.mysteries_created} mistérios</span>}
                  {r.arcs_identified > 0 && <span className="chip">{r.arcs_identified} arcos</span>}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({ icon: Icon, label, value }: { icon: typeof Bot; label: string; value: number }) {
  return (
    <div className="bg-ink-800/40 rounded-lg p-3 border border-gold-400/10">
      <div className="flex items-center gap-1.5 mb-1">
        <Icon className="w-3.5 h-3.5 text-gold-300/70" />
        <div className="text-[10px] uppercase tracking-wider text-stone-500">{label}</div>
      </div>
      <div className="text-xl font-serif text-gold-200">{value}</div>
    </div>
  );
}
