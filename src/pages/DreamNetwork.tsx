import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Brain, ZoomIn, ZoomOut, Search } from 'lucide-react';
import type { Dream } from '../lib/supabase';

type NetNode = { id: string; label: string; x: number; y: number; type: 'dream' | 'symbol' | 'emotion' | 'character' };
type NetEdge = { from: string; to: string; weight: number };

const TYPE_COLORS: Record<string, string> = {
  dream: '#e0bd6e',
  symbol: '#5eb8b0',
  emotion: '#f43f5e',
  character: '#a78bfa',
};

export function DreamNetwork({ dreams }: { dreams: Dream[] }) {
  const [zoom, setZoom] = useState(1);
  const [query, setQuery] = useState('');
  const [hovered, setHovered] = useState<string | null>(null);

  const { nodes, edges } = useMemo(() => {
    const nodes: NetNode[] = [];
    const edges: NetEdge[] = [];
    const centerX = 50;
    const centerY = 50;

    const dreamCount = dreams.length;
    dreams.forEach((d, i) => {
      const angle = (i / Math.max(dreamCount, 1)) * Math.PI * 2;
      const r = 28 + (i % 3) * 4;
      nodes.push({
        id: d.id,
        label: d.title.length > 15 ? d.title.slice(0, 15) + '...' : d.title,
        x: centerX + Math.cos(angle) * r,
        y: centerY + Math.sin(angle) * r,
        type: 'dream',
      });

      const a = d.analysis;
      if (!a) return;

      const connectedElements = [
        ...a.symbols.slice(0, 3).map((s) => ({ id: `sym-${s}`, label: s, type: 'symbol' as const })),
        ...a.emotions.slice(0, 2).map((e) => ({ id: `emo-${e}`, label: e, type: 'emotion' as const })),
        ...a.characters.slice(0, 2).map((c) => ({ id: `char-${c}`, label: c, type: 'character' as const })),
      ];

      connectedElements.forEach((el, j) => {
        const elAngle = angle + (j - connectedElements.length / 2) * 0.25;
        const er = 10 + (j % 2) * 3;
        const nx = nodes[nodes.length - 1].x + Math.cos(elAngle) * er;
        const ny = nodes[nodes.length - 1].y + Math.sin(elAngle) * er;
        if (!nodes.some((n) => n.id === el.id)) {
          nodes.push({ id: el.id, label: el.label, x: nx, y: ny, type: el.type });
        }
        edges.push({ from: d.id, to: el.id, weight: 1 });
      });
    });

    const sharedMap: Record<string, Set<string>> = {};
    edges.forEach((e) => {
      if (!sharedMap[e.to]) sharedMap[e.to] = new Set();
      sharedMap[e.to].add(e.from);
    });
    for (const [, dreamIds] of Object.entries(sharedMap)) {
      const arr = Array.from(dreamIds);
      for (let i = 0; i < arr.length; i++) {
        for (let j = i + 1; j < arr.length; j++) {
          edges.push({ from: arr[i], to: arr[j], weight: 0.3 });
        }
      }
    }

    return { nodes, edges };
  }, [dreams]);

  const filteredNodes = useMemo(() => {
    if (!query.trim()) return nodes;
    const q = query.toLowerCase();
    return nodes.filter((n) => n.label.toLowerCase().includes(q));
  }, [nodes, query]);

  const filteredNodeIds = new Set(filteredNodes.map((n) => n.id));
  const visibleEdges = edges.filter((e) => filteredNodeIds.has(e.from) && filteredNodeIds.has(e.to));

  if (dreams.length === 0) {
    return (
      <div className="text-center py-20">
        <Brain className="w-12 h-12 text-stone-600 mx-auto mb-4" />
        <p className="text-stone-500">A rede neural dos sonhos aparece quando você registrar sonhos.</p>
      </div>
    );
  }

  const maxNodes = 100;
  const displayNodes = filteredNodes.slice(0, maxNodes);
  const displayNodeIds = new Set(displayNodes.map((n) => n.id));
  const displayEdges = visibleEdges.filter((e) => displayNodeIds.has(e.from) && displayNodeIds.has(e.to));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="section-title">Rede Neural dos Sonhos</h1>
        <p className="text-stone-400 mt-2">Visualização semelhante a um cérebro. Cada sonho é um nó, conectado automaticamente.</p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-500" />
          <input className="input-field pl-10" placeholder="Buscar nó..." value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setZoom((z) => Math.max(0.5, z - 0.2))} className="btn-ghost !p-2"><ZoomOut className="w-4 h-4" /></button>
          <span className="text-sm text-stone-500 w-12 text-center">{Math.round(zoom * 100)}%</span>
          <button onClick={() => setZoom((z) => Math.min(2, z + 0.2))} className="btn-ghost !p-2"><ZoomIn className="w-4 h-4" /></button>
        </div>
      </div>

      <div className="flex items-center gap-4 text-xs text-stone-500">
        <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full" style={{ background: TYPE_COLORS.dream }} /> Sonhos</div>
        <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full" style={{ background: TYPE_COLORS.symbol }} /> Símbolos</div>
        <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full" style={{ background: TYPE_COLORS.emotion }} /> Emoções</div>
        <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full" style={{ background: TYPE_COLORS.character }} /> Personagens</div>
      </div>

      <div className="card p-2 md:p-4 overflow-hidden">
        <svg viewBox="0 0 100 100" className="w-full h-[600px]" style={{ transform: `scale(${zoom})`, transformOrigin: 'center' }}>
          {displayEdges.map((e, i) => {
            const from = displayNodes.find((n) => n.id === e.from);
            const to = displayNodes.find((n) => n.id === e.to);
            if (!from || !to) return null;
            const isHighlighted = hovered === e.from || hovered === e.to;
            return (
              <line
                key={i}
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                stroke={isHighlighted ? '#e0bd6e' : '#3a3a58'}
                strokeWidth={e.weight * (isHighlighted ? 0.5 : 0.2)}
                strokeOpacity={isHighlighted ? 0.8 : 0.3}
              />
            );
          })}
          {displayNodes.map((n) => {
            const isHovered = hovered === n.id;
            const isConnected = hovered && displayEdges.some((e) =>
              (e.from === hovered && e.to === n.id) || (e.to === hovered && e.from === n.id)
            );
            const dimmed = hovered && !isHovered && !isConnected;
            const r = n.type === 'dream' ? 2 : 1.2;
            return (
              <g key={n.id} onMouseEnter={() => setHovered(n.id)} onMouseLeave={() => setHovered(null)} className="cursor-pointer">
                <motion.circle
                  cx={n.x}
                  cy={n.y}
                  r={r}
                  fill={TYPE_COLORS[n.type]}
                  fillOpacity={dimmed ? 0.15 : isHovered ? 1 : 0.7}
                  stroke={isHovered ? '#fbf6e9' : 'transparent'}
                  strokeWidth={0.3}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.3 }}
                />
                <text
                  x={n.x}
                  y={n.y + r + 1.5}
                  textAnchor="middle"
                  fontSize={n.type === 'dream' ? 1.6 : 1.2}
                  fill={dimmed ? '#3a3a58' : '#a8a89c'}
                  fillOpacity={dimmed ? 0.2 : 1}
                  className="select-none"
                >
                  {n.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <p className="text-center text-xs text-stone-500">
        {displayNodes.length} nós · {displayEdges.length} conexões · {dreams.length} sonhos
      </p>
    </div>
  );
}
