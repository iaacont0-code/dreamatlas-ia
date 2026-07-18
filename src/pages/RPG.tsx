import { Swords } from 'lucide-react';

export function RPG() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="section-title">Dream RPG</h1>
        <p className="text-stone-400 mt-2">Transforme seu universo onírico em um RPG jogável.</p>
      </div>
      <div className="text-center py-20">
        <Swords className="w-12 h-12 text-stone-600 mx-auto mb-4" />
        <p className="text-stone-500">O módulo de RPG está em desenvolvimento.</p>
      </div>
    </div>
  );
}
