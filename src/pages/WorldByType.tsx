import { motion } from 'framer-motion';
import { Users, MapPin, Ghost, Swords, Boxes, type LucideIcon } from 'lucide-react';
import type { WorldElement } from '../lib/supabase';

const TYPE_CONFIG: Record<string, { icon: LucideIcon; title: string; empty: string }> = {
  character: { icon: Users, title: 'Personagens', empty: 'Nenhum personagem registrado ainda.' },
  place: { icon: MapPin, title: 'Lugares', empty: 'Nenhum lugar registrado ainda.' },
  creature: { icon: Ghost, title: 'Criaturas', empty: 'Nenhuma criatura registrada ainda.' },
  faction: { icon: Swords, title: 'Facções', empty: 'Nenhuma facção registrada ainda.' },
  object: { icon: Boxes, title: 'Objetos', empty: 'Nenhum objeto registrado ainda.' },
};

export function WorldByType({ type, elements }: { type: string; elements: WorldElement[] }) {
  const config = TYPE_CONFIG[type] || TYPE_CONFIG.object;
  const Icon = config.icon;
  const filtered = elements.filter((e) => e.type === type);

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gold-400/10 border border-gold-400/20 flex items-center justify-center">
          <Icon className="w-5 h-5 text-gold-300" />
        </div>
        <div>
          <h1 className="section-title">{config.title}</h1>
          <p className="text-stone-400 mt-1 text-sm">
            {filtered.length} {filtered.length === 1 ? 'item' : 'itens'} no universo atual
          </p>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-20">
          <Icon className="w-12 h-12 text-stone-600 mx-auto mb-4" />
          <p className="text-stone-500">{config.empty}</p>
          <p className="text-xs text-stone-600 mt-2">Registre um sonho para gerar elementos automaticamente.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((e, i) => (
            <motion.div
              key={e.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="card group"
            >
              <h3 className="font-serif text-lg text-stone-100 group-hover:text-gold-200 transition-colors">{e.name}</h3>
              {e.description && <p className="text-sm text-stone-400 mt-1 line-clamp-3">{e.description}</p>}
              {e.first_appearance && (
                <p className="text-xs text-stone-600 mt-3">Primeira aparição: {e.first_appearance}</p>
              )}
              {e.related_dreams.length > 0 && (
                <p className="text-xs text-gold-300/60 mt-1">{e.related_dreams.length} sonhos relacionados</p>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
