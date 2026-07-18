import { BookMarked } from 'lucide-react';

export function Library() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="section-title">Biblioteca</h1>
        <p className="text-stone-400 mt-2">Sua coleção de histórias e roteiros gerados.</p>
      </div>
      <div className="text-center py-20">
        <BookMarked className="w-12 h-12 text-stone-600 mx-auto mb-4" />
        <p className="text-stone-500">Nenhuma história gerada ainda. Use o DreamForge para criar.</p>
      </div>
    </div>
  );
}
