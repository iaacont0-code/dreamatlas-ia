import { useAuth } from '../lib/auth';
import { useUniverse } from '../lib/universe';
import { Lock, Users, Globe2, Moon } from 'lucide-react';

export function Settings() {
  const { user, profile, signOut } = useAuth();
  const { currentUniverse, updateUniverse } = useUniverse();

  return (
    <div className="space-y-8 max-w-2xl mx-auto">
      <div>
        <h1 className="section-title">Configurações</h1>
        <p className="text-stone-400 mt-2">Preferências da sua conta e universo.</p>
      </div>

      <div className="card space-y-4">
        <h3 className="font-serif text-lg text-stone-200">Conta</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between"><span className="text-stone-500">Email</span><span className="text-stone-300">{user?.email}</span></div>
          <div className="flex justify-between"><span className="text-stone-500">ID</span><span className="text-stone-300 font-mono text-xs">{user?.id?.slice(0, 8)}...</span></div>
        </div>
        <button onClick={signOut} className="btn-ghost text-sm text-red-300 hover:text-red-200">
          Sair da conta
        </button>
      </div>

      {currentUniverse && (
        <div className="card space-y-4">
          <h3 className="font-serif text-lg text-stone-200">Universo Atual</h3>
          <div>
            <label className="label">Nome</label>
            <input
              className="input-field"
              value={currentUniverse.name}
              onChange={(e) => updateUniverse(currentUniverse.id, { name: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Descrição</label>
            <textarea
              className="input-field"
              rows={2}
              value={currentUniverse.description}
              onChange={(e) => updateUniverse(currentUniverse.id, { description: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Visibilidade</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { v: 'private' as const, icon: Lock, label: 'Privado' },
                { v: 'shared' as const, icon: Users, label: 'Compartilhado' },
                { v: 'public' as const, icon: Globe2, label: 'Público' },
              ].map((opt) => {
                const Icon = opt.icon;
                const active = currentUniverse.visibility === opt.v;
                return (
                  <button
                    key={opt.v}
                    onClick={() => updateUniverse(currentUniverse.id, { visibility: opt.v })}
                    className={`flex flex-col items-center gap-1.5 py-3 rounded-lg border text-sm transition-all ${
                      active
                        ? 'bg-gold-400/15 text-gold-200 border-gold-400/30'
                        : 'bg-ink-800/40 text-stone-400 border-gold-400/10 hover:text-gold-200'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <div className="card space-y-3">
        <h3 className="font-serif text-lg text-stone-200">Sobre</h3>
        <div className="flex items-center gap-3 text-sm text-stone-400">
          <Moon className="w-5 h-5 text-gold-300" />
          <span>DreamAtlas AI v2.0 — Todo sonho deixa rastros.</span>
        </div>
      </div>
    </div>
  );
}
