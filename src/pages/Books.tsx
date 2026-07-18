import { BookOpen } from 'lucide-react';

export function Books() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="section-title">Livros</h1>
        <p className="text-stone-400 mt-2">Livros gerados a partir dos seus sonhos.</p>
      </div>
      <div className="text-center py-20">
        <BookOpen className="w-12 h-12 text-stone-600 mx-auto mb-4" />
        <p className="text-stone-500">Nenhum livro gerado ainda. Use o DreamForge para criar.</p>
      </div>
    </div>
  );
}
