import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Network, MousePointerClick } from 'lucide-react';
import type { Dream, WorldElement, WorldRelation } from '../lib/supabase';

type NodeType = 'user' | 'dream' | 'element';
type GraphNode = {
  id: string;
  label: string;
  type: NodeType;
  subType?: string;
  x: number;
  y: number;
};
type GraphEdge = { from: string; to: string; label?: string };

const TYPE_COLORS: Record<NodeType, string> = {
  user: '#e0bd6e',
  dream: '#5eb8b0',
  element: '#c0913a',
};

export function MindMap({
  dreams,
  elements,
  relations,
}: {
  dreams: Dream[];
  elements: WorldElement[];
  relations: WorldRelation[];
}) {
  const [hovered, setHovered] = useState<string | null>(null);

  const { nodes, edges } = useMemo(() => {
    const nodes: GraphNode[] = [];
    const edges: GraphEdge[] = [];

    nodes.push({ id: 'user', label: 'Você', type: 'user', x: 50, y: 50 });

    const dreamCount = dreams.length;
    dreams.forEach((d, i) => {
      const angle = (i / Math.max(dreamCount, 1)) * Math.PI * 2 - Math.PI / 2;
      const r = 25;
      nodes.push({
        id: d.id,
        label: d.title.length > 18 ? d.title.slice(0, 18) + '...' : d.title,
        type: 'dream',
        x: 50 + Math.cos(angle) * r,
        y: 50 + Math.sin(angle) * r,
      });
      edges.push({ from: 'user', to: d.id });

      const a = d.analysis;
      if (!a) return;
      const dreamElements = [
        ...a.symbols.map((s) => ({ name: s, type: 'Símbolo' })),
        ...a.characters.map((c) => ({ name: c, type: 'Personagem' })),
        ...a.places.map((p) => ({ name: p, type: 'Lugar' })),
      ].slice(0, 5);

      dreamElements.forEach((de, j) => {
        const elId = `el-${d.id}-${j}`;
        const elAngle = angle + (j - dreamElements.length / 2) * 0.3;
        const er = 15;
        nodes.push({
          id: elId,
          label: de.name.length > 15 ? de.name.slice(0, 15) + '...' : de.name,
          type: 'element',
          subType: de.type,
          x: nodes[nodes.length - 1].x + Math.cos(elAngle) * er,
          y: nodes[nodes.length - 1].y + Math.sin(elAngle) * er,
        });
        edges.push({ from: d.id, to: elId });
      });
    });

    return { nodes, edges };
  }, [dreams, elements, relations]);

  const nodeById = useMemo(() => {
    const m: Record<string, GraphNode> = {};
    nodes.forEach((n) => { m[n.id] = n; });
    return m;
  }, [nodes]);

  if (dreams.length === 0) {
    return (
      <div className="text-center py-20">
        <Network className="w-12 h-12 text-stone-600 mx-auto mb-4" />
        <p className="text-stone-500">O mapa mental global aparece quando você registrar sonhos.</p>
      </div>
    );
  }

  const maxNodes = 80;
  const displayNodes = nodes.slice(0, maxNodes);
  const displayNodeIds = new Set(displayNodes.map((n) => n.id));
  const displayEdges = edges.filter((e) => displayNodeIds.has(e.from) && displayNodeIds.has(e.to));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="section-title">Mapa Mental Global</h1>
        <p className="text-stone-400 mt-2">Todo o universo conectado: você → sonhos → símbolos, personagens e lugares.</p>
      </div>

      <div className="flex items-center gap-4 text-xs text-stone-500">
        <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full" style={{ background: TYPE_COLORS.user }} /> Você</div>
        <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full" style={{ background: TYPE_COLORS.dream }} /> Sonhos</div>
        <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full" style={{ background: TYPE_COLORS.element }} /> Elementos</div>
        <div className="flex items-center gap-1.5"><MousePointerClick className="w-3 h-3" /> Passe o mouse para destacar</div>
      </div>

      <div className="card p-2 md:p-4">
        <svg viewBox="0 0 100 100" className="w-full h-[600px]">
          {displayEdges.map((e, i) => {
            const from = nodeById[e.from];
            const to = nodeById[e.to];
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
                strokeWidth={isHighlighted ? 0.4 : 0.2}
                strokeOpacity={isHighlighted ? 0.8 : 0.4}
              />
            );
          })}
          {displayNodes.map((n) => {
            const isHovered = hovered === n.id;
            const isConnected = hovered && displayEdges.some((e) =>
              (e.from === hovered && e.to === n.id) || (e.to === hovered && e.from === n.id)
            );
            const dimmed = hovered && !isHovered && !isConnected;
            return (
              <g key={n.id} onMouseEnter={() => setHovered(n.id)} onMouseLeave={() => setHovered(null)} className="cursor-pointer">
                <motion.circle
                  cx={n.x}
                  cy={n.y}
                  r={n.type === 'user' ? 2.5 : n.type === 'dream' ? 1.8 : 1.2}
                  fill={TYPE_COLORS[n.type]}
                  fillOpacity={dimmed ? 0.2 : isHovered ? 1 : 0.7}
                  stroke={isHovered ? '#fbf6e9' : 'transparent'}
                  strokeWidth={0.3}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.3 }}
                />
                {n.type !== 'user' && (
                  <text
                    x={n.x}
                    y={n.y + (n.type === 'dream' ? 3.5 : 2.5)}
                    textAnchor="middle"
                    fontSize={n.type === 'dream' ? 1.8 : 1.4}
                    fill={dimmed ? '#3a3a58' : '#a8a89c'}
                    fillOpacity={dimmed ? 0.3 : 1}
                    className="select-none"
                  >
                    {n.label}
                  </text>
                )}
                {n.type === 'user' && (
                  <text x={n.x} y={n.y + 0.8} textAnchor="middle" fontSize={2} fill="#fbf6e9" className="select-none font-serif">Você</text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      <p className="text-center text-xs text-stone-500">
        Mostrando {displayNodes.length} de {nodes.length} nós · {displayEdges.length} conexões
      </p>
    </div>
  );
}
