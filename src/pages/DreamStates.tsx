import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Activity, TrendingUp } from 'lucide-react';
import type { Dream } from '../lib/supabase';
import { computeDreamStates } from '../lib/ai';

export function DreamStates({ dreams }: { dreams: Dream[] }) {
  const stats = useMemo(() => computeDreamStates(dreams), [dreams]);

  if (dreams.length === 0) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="section-title">Estado dos Sonhos</h1>
          <p className="text-stone-400 mt-2">Frequência de temas recorrentes ao longo do tempo.</p>
        </div>
        <div className="text-center py-20">
          <Activity className="w-12 h-12 text-stone-600 mx-auto mb-4" />
          <p className="text-stone-500">Registre sonhos para ver a frequência de temas.</p>
        </div>
      </div>
    );
  }

  const maxCount = Math.max(...stats.map(s => s.count), 1);
  const maxTrend = Math.max(...stats.flatMap(s => s.trend), 1);

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-400/20 to-teal-600/10 border border-teal-400/20 flex items-center justify-center">
          <Activity className="w-6 h-6 text-teal-300" />
        </div>
        <div>
          <h1 className="section-title">Estado dos Sonhos</h1>
          <p className="text-stone-400 mt-1 text-sm">
            {stats.length} categorias recorrentes em {dreams.length} sonhos
          </p>
        </div>
      </div>

      {stats.length === 0 ? (
        <div className="text-center py-16">
          <Activity className="w-12 h-12 text-stone-600 mx-auto mb-4" />
          <p className="text-stone-500">Nenhuma categoria frequente detectada ainda.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.category}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="card"
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-serif text-lg text-stone-100">{stat.label}</h3>
                <div className="flex items-center gap-2">
                  <span className="font-serif text-xl text-gold-200">{stat.count}</span>
                  <span className="text-xs text-stone-500">{stat.percentage}%</span>
                </div>
              </div>

              {/* Bar chart */}
              <div className="h-2 bg-ink-700 rounded-full overflow-hidden mb-3">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(stat.count / maxCount) * 100}%` }}
                  transition={{ duration: 0.8, delay: i * 0.05 }}
                  className="h-full rounded-full bg-gradient-to-r from-teal-500 to-gold-300"
                />
              </div>

              {/* Trend sparkline */}
              {stat.trend.length > 1 && (
                <div className="mt-3">
                  <div className="flex items-center gap-1.5 mb-1">
                    <TrendingUp className="w-3 h-3 text-stone-500" />
                    <span className="text-[10px] text-stone-500 uppercase tracking-wider">Tendência</span>
                  </div>
                  <Sparkline data={stat.trend} max={maxTrend} />
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}

      <div className="card border-gold-400/15">
        <div className="flex items-center gap-2 mb-3">
          <Activity className="w-5 h-5 text-teal-300" />
          <h3 className="font-serif text-lg text-gold-200">Sobre estas estatísticas</h3>
        </div>
        <p className="text-sm text-stone-400 leading-relaxed">
          O sistema analisa a frequência de temas específicos — perseguições, voo, água, fogo, máquinas,
          cidades, familiares, desconhecidos, criaturas, ambientes fechados e naturais — ao longo de
          todos os seus sonhos. A tendência mostra a distribuição temporal em segmentos.
          <span className="block mt-2 text-xs text-stone-500">Observação baseada em seus sonhos cadastrados — não é uma verdade absoluta.</span>
        </p>
      </div>
    </div>
  );
}

function Sparkline({ data, max }: { data: number[]; max: number }) {
  const width = 200;
  const height = 40;
  const step = data.length > 1 ? width / (data.length - 1) : width;

  const points = data.map((v, i) => {
    const x = i * step;
    const y = height - (v / max) * height;
    return `${x},${y}`;
  }).join(' ');

  const areaPoints = `0,${height} ${points} ${width},${height}`;

  return (
    <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
      <polygon points={areaPoints} fill="url(#sparkGrad)" opacity={0.3} />
      <polyline points={points} fill="none" stroke="currentColor" strokeWidth={1.5} className="text-teal-400" />
      <defs>
        <linearGradient id="sparkGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3da098" stopOpacity={0.4} />
          <stop offset="100%" stopColor="#3da098" stopOpacity={0} />
        </linearGradient>
      </defs>
      {data.map((v, i) => (
        <circle key={i} cx={i * step} cy={height - (v / max) * height} r={2} className="text-teal-300" fill="currentColor" />
      ))}
    </svg>
  );
}
