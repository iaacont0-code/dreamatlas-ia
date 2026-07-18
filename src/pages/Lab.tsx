import { FlaskConical } from 'lucide-react';

export function Lab() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="section-title">Laboratório</h1>
        <p className="text-stone-400 mt-2">Experimentos e simulações com seus dados oníricos.</p>
      </div>
      <div className="text-center py-20">
        <FlaskConical className="w-12 h-12 text-stone-600 mx-auto mb-4" />
        <p className="text-stone-500">O laboratório está em desenvolvimento.</p>
      </div>
    </div>
  );
}
