import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, Moon, Flame, Brain, Calendar, TrendingUp } from 'lucide-react';
import type { Dream } from '../lib/supabase';

export function Statistics({ dreams }: { dreams: Dream[] }) {
  const stats = useMemo(() => {
    const emotions = freq(dreams.flatMap((d) => d.analysis?.emotions || []));
    const symbols = freq(dreams.flatMap((d) => d.analysis?.symbols || []));
    const places = freq(dreams.flatMap((d) => d.analysis?.places || []));
    const people = freq(dreams.flatMap((d) => d.analysis?.characters || []));
    const archetypes = freq(dreams.flatMap((d) => d.analysis?.archetypes || []));

    const lucid = dreams.filter((d) => (d.analysis?.lucid_probability || 0) > 50).length;
    const nightmares = dreams.filter((d) => (d.analysis?.nightmare_probability || 0) > 50).length;

    const dayOfWeek = [0, 0, 0, 0, 0, 0, 0];
    dreams.forEach((d) => {
      const day = new Date(d.dream_date).getDay();
      dayOfWeek[day]++;
    });

    const monthly: Record<string, number> = {};
    dreams.forEach((d) => {
      const m = d.dream_date.slice(0, 7);
      monthly[m] = (monthly[m] || 0) + 1;
    });

    const avgLucidity = dreams.length > 0 ? dreams.reduce((s, d) => s + d.lucidity, 0) / dreams.length : 0;

    return {
      emotions: top(emotions, 8),
      symbols: top(symbols, 8),
      places: top(places, 6),
      people: top(people, 6),
      archetypes: top(archetypes, 6),
      lucid,
      nightmares,
      dayOfWeek,
      monthly: Object.entries(monthly).sort((a, b) => a[0].localeCompare(b[0])).slice(-6),
      avgLucidity,
      total: dreams.length,
    };
  }, [dreams]);

  if (dreams.length === 0) {
    return (
      <div className="text-center py-20">
        <BarChart3 className="w-12 h-12 text-stone-600 mx-auto mb-4" />
        <p className="text-stone-500">Registre sonhos para visualizar estatísticas.</p>
      </div>
    );
  }

  const days = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="section-title">Estatísticas</h1>
        <p className="text-stone-400 mt-2">Padrões revelados pelos seus sonhos.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Moon} label="Total de sonhos" value={stats.total} />
        <StatCard icon={Brain} label="Sonhos lúcidos" value={stats.lucid} />
        <StatCard icon={Flame} label="Pesadelos" value={stats.nightmares} />
        <StatCard icon={TrendingUp} label="Lucidez média" value={`${stats.avgLucidity.toFixed(1)}/10`} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <BarChart title="Emoções mais frequentes" data={stats.emotions} />
        <BarChart title="Símbolos mais frequentes" data={stats.symbols} />
        <BarChart title="Arquétipos" data={stats.archetypes} />
        <BarChart title="Locais" data={stats.places} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center gap-2 mb-5">
            <Calendar className="w-5 h-5 text-gold-300" />
            <h3 className="font-serif text-xl text-gold-200">Sonhos por dia da semana</h3>
          </div>
          <div className="flex items-end justify-between gap-2 h-40">
            {stats.dayOfWeek.map((count, i) => {
              const max = Math.max(...stats.dayOfWeek, 1);
              const h = (count / max) * 100;
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-2">
                  <div className="text-xs text-gold-300/60">{count}</div>
                  <div className="w-full bg-ink-800/40 rounded-t-md flex items-end" style={{ height: '100%' }}>
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${h}%` }}
                      transition={{ duration: 0.6, delay: i * 0.05 }}
                      className="w-full bg-gradient-to-t from-gold-600 to-gold-400 rounded-t-md"
                      style={{ minHeight: count > 0 ? '4px' : '0' }}
                    />
                  </div>
                  <div className="text-xs text-stone-400">{days[i]}</div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-2 mb-5">
            <TrendingUp className="w-5 h-5 text-gold-300" />
            <h3 className="font-serif text-xl text-gold-200">Frequência mensal</h3>
          </div>
          <div className="flex items-end justify-between gap-2 h-40">
            {stats.monthly.map(([month, count], i) => {
              const max = Math.max(...stats.monthly.map((m) => m[1]), 1);
              const h = (count / max) * 100;
              return (
                <div key={month} className="flex-1 flex flex-col items-center gap-2">
                  <div className="text-xs text-gold-300/60">{count}</div>
                  <div className="w-full bg-ink-800/40 rounded-t-md flex items-end" style={{ height: '100%' }}>
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${h}%` }}
                      transition={{ duration: 0.6, delay: i * 0.05 }}
                      className="w-full bg-gradient-to-t from-teal-600 to-teal-400 rounded-t-md"
                      style={{ minHeight: count > 0 ? '4px' : '0' }}
                    />
                  </div>
                  <div className="text-xs text-stone-400">{month.slice(5)}/{month.slice(2, 4)}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {stats.people.length > 0 && <BarChart title="Personagens mais frequentes" data={stats.people} />}
    </div>
  );
}

function StatCard({ icon: Icon, label, value }: { icon: typeof Moon; label: string; value: string | number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card flex items-center gap-4"
    >
      <div className="w-11 h-11 rounded-xl bg-gold-400/10 border border-gold-400/20 flex items-center justify-center">
        <Icon className="w-5 h-5 text-gold-300" />
      </div>
      <div>
        <div className="text-2xl font-serif text-gold-200">{value}</div>
        <div className="text-xs text-stone-500 tracking-wider">{label}</div>
      </div>
    </motion.div>
  );
}

function BarChart({ title, data }: { title: string; data: [string, number][] }) {
  const max = Math.max(...data.map((d) => d[1]), 1);
  return (
    <div className="card">
      <h3 className="font-serif text-xl text-gold-200 mb-5">{title}</h3>
      {data.length === 0 ? (
        <p className="text-sm text-stone-600">Sem dados suficientes.</p>
      ) : (
        <div className="space-y-3">
          {data.map(([label, count], i) => (
            <div key={label}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm text-stone-300">{label}</span>
                <span className="text-xs text-gold-300/60">{count}x</span>
              </div>
              <div className="h-2 bg-ink-800/60 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(count / max) * 100}%` }}
                  transition={{ duration: 0.6, delay: i * 0.05 }}
                  className="h-full bg-gradient-to-r from-gold-500 to-gold-300 rounded-full"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function freq(arr: string[]): Record<string, number> {
  const m: Record<string, number> = {};
  for (const x of arr) m[x] = (m[x] || 0) + 1;
  return m;
}

function top(m: Record<string, number>, n: number): [string, number][] {
  return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, n);
}
