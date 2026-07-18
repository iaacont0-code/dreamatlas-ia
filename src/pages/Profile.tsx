import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User as UserIcon, Moon, Globe2, Users, Ghost, Trophy, Activity, Save, Loader2 } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { useUniverse } from '../lib/universe';
import { supabase } from '../lib/supabase';

export function Profile() {
  const { user, profile, refreshProfile } = useAuth();
  const { universes } = useUniverse();
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');
  const [saving, setSaving] = useState(false);
  const [stats, setStats] = useState({ dreams: 0, characters: 0, creatures: 0, universes: 0 });

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.display_name);
      setUsername(profile.username || '');
      setBio(profile.bio);
    }
  }, [profile]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const [d, ch, cr] = await Promise.all([
        supabase.from('dreams').select('id', { count: 'exact', head: true }),
        supabase.from('world_elements').select('id', { count: 'exact', head: true }).eq('type', 'character'),
        supabase.from('world_elements').select('id', { count: 'exact', head: true }).eq('type', 'creature'),
      ]);
      setStats({
        dreams: d.count || 0,
        characters: ch.count || 0,
        creatures: cr.count || 0,
        universes: universes.length,
      });
    })();
  }, [user, universes.length]);

  const handleSave = async () => {
    setSaving(true);
    await supabase
      .from('profiles')
      .update({
        display_name: displayName.trim(),
        username: username.trim() || null,
        bio: bio.trim(),
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', user!.id);
    await refreshProfile();
    setSaving(false);
  };

  const statCards = [
    { icon: Moon, label: 'Sonhos', value: stats.dreams, color: 'text-gold-300' },
    { icon: Globe2, label: 'Universos', value: stats.universes, color: 'text-teal-300' },
    { icon: Users, label: 'Personagens', value: stats.characters, color: 'text-violet-300' },
    { icon: Ghost, label: 'Criaturas', value: stats.creatures, color: 'text-rose-300' },
  ];

  const memberSince = profile ? new Date(profile.created_at).toLocaleDateString('pt-BR', { dateStyle: 'long' }) : '';

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div>
        <h1 className="section-title">Perfil</h1>
        <p className="text-stone-400 mt-2">Sua identidade no DreamAtlas.</p>
      </div>

      {/* Profile header card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card flex flex-col sm:flex-row items-center gap-6"
      >
        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-gold-300 to-gold-600 flex items-center justify-center shadow-lg shadow-gold-600/30 overflow-hidden flex-shrink-0">
          {profile?.photo_url ? (
            <img src={profile.photo_url} alt="" className="w-full h-full object-cover" />
          ) : (
            <UserIcon className="w-12 h-12 text-ink-950" />
          )}
        </div>
        <div className="text-center sm:text-left flex-1">
          <h2 className="font-serif text-2xl text-stone-100">{profile?.display_name || 'Sem nome'}</h2>
          {profile?.username && <p className="text-sm text-gold-300/70">@{profile.username}</p>}
          {memberSince && <p className="text-xs text-stone-500 mt-1">Membro desde {memberSince}</p>}
          {profile?.bio && <p className="text-sm text-stone-400 mt-2 max-w-md">{profile.bio}</p>}
        </div>
      </motion.div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {statCards.map((s, i) => {
          const Icon = s.icon;
          return (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="card text-center"
            >
              <Icon className={`w-6 h-6 ${s.color} mx-auto mb-2`} />
              <div className="font-serif text-2xl text-stone-100">{s.value}</div>
              <div className="text-xs text-stone-500 uppercase tracking-wider mt-1">{s.label}</div>
            </motion.div>
          );
        })}
      </div>

      {/* Edit form */}
      <div className="card space-y-4">
        <h3 className="font-serif text-lg text-stone-200">Editar Perfil</h3>
        <div>
          <label className="label">Nome de exibição</label>
          <input
            className="input-field"
            placeholder="Seu nome"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
          />
        </div>
        <div>
          <label className="label">Username</label>
          <input
            className="input-field"
            placeholder="@usuario"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </div>
        <div>
          <label className="label">Bio</label>
          <textarea
            className="input-field"
            placeholder="Conte algo sobre você..."
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
          />
        </div>
        <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2 disabled:opacity-50">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Salvar
        </button>
      </div>

      {/* Achievements placeholder */}
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <Trophy className="w-5 h-5 text-gold-300" />
          <h3 className="font-serif text-lg text-stone-200">Conquistas</h3>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {[
            { label: 'Primeiro Sonho', unlocked: stats.dreams >= 1 },
            { label: 'Onironauta (10 sonhos)', unlocked: stats.dreams >= 10 },
            { label: 'Multiverso (3 universos)', unlocked: stats.universes >= 3 },
            { label: 'Mundo Vivo (5 personagens)', unlocked: stats.characters >= 5 },
            { label: 'Bestiário (3 criaturas)', unlocked: stats.creatures >= 3 },
            { label: 'Lendário (50 sonhos)', unlocked: stats.dreams >= 50 },
          ].map((a) => (
            <div
              key={a.label}
              className={`flex items-center gap-2 px-3 py-2.5 rounded-lg border text-sm ${
                a.unlocked
                  ? 'bg-gold-400/10 border-gold-400/25 text-gold-200'
                  : 'bg-ink-800/30 border-stone-700/30 text-stone-600'
              }`}
            >
              <Trophy className={`w-4 h-4 ${a.unlocked ? 'text-gold-300' : 'text-stone-700'}`} />
              <span className="truncate">{a.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Activity level */}
      <div className="card">
        <div className="flex items-center gap-2 mb-3">
          <Activity className="w-5 h-5 text-teal-300" />
          <h3 className="font-serif text-lg text-stone-200">Nível de Atividade</h3>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex-1 h-3 bg-ink-700 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(stats.dreams * 5, 100)}%` }}
              transition={{ duration: 0.8 }}
              className="h-full rounded-full bg-gradient-to-r from-teal-500 to-gold-300"
            />
          </div>
          <span className="font-serif text-lg text-gold-200">{Math.min(stats.dreams * 5, 100)}%</span>
        </div>
        <p className="text-xs text-stone-500 mt-2">
          {stats.dreams < 10
            ? 'Continue registrando sonhos para subir de nível.'
            : stats.dreams < 50
            ? 'Você está se tornando um onironauta experiente!'
            : 'Lendário! Seu atlas onírico é vasto.'}
        </p>
      </div>
    </div>
  );
}
