import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Moon, Mail, Lock, User, Eye, EyeOff, ArrowRight, Loader2, X, Check,
} from 'lucide-react';
import { useAuth, type OAuthProvider } from '../lib/auth';
import { OAuthButtons } from './OAuthButtons';

type Mode = 'login' | 'signup' | 'reset';

function passwordStrength(pw: string): { score: number; label: string } {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  const labels = ['Muito fraca', 'Fraca', 'Razoável', 'Boa', 'Forte'];
  return { score, label: labels[score] };
}

export function AuthModal() {
  const {
    authModalOpen,
    authModalMessage,
    pendingActionLabel,
    signIn,
    signUp,
    resetPassword,
    signInWithProvider,
    closeAuthModal,
  } = useAuth();

  const [mode, setMode] = useState<Mode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (authModalOpen) {
      setMode('login');
      setError(null);
      setSuccess(null);
    }
  }, [authModalOpen]);

  useEffect(() => {
    if (!authModalOpen) {
      setEmail('');
      setPassword('');
      setConfirmPassword('');
      setDisplayName('');
      setError(null);
      setSuccess(null);
      setBusy(false);
    }
  }, [authModalOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setBusy(true);

    if (mode === 'login') {
      const { error } = await signIn(email, password);
      if (error) {
        setError(error);
        setBusy(false);
      }
    } else if (mode === 'signup') {
      if (!displayName.trim()) {
        setError('Digite seu nome de exibição.');
        setBusy(false);
        return;
      }
      if (password.length < 8) {
        setError('A senha deve ter pelo menos 8 caracteres.');
        setBusy(false);
        return;
      }
      if (password !== confirmPassword) {
        setError('As senhas não coincidem.');
        setBusy(false);
        return;
      }
      const { score } = passwordStrength(password);
      if (score < 2) {
        setError('Senha muito fraca. Use letras maiúsculas, números e símbolos.');
        setBusy(false);
        return;
      }
      const { error } = await signUp(email, password, displayName.trim());
      if (error) {
        setError(error);
        setBusy(false);
      } else {
        setSuccess('Conta criada! Verifique seu email para confirmar e faça login.');
        setBusy(false);
      }
    } else {
      const { error } = await resetPassword(email);
      if (error) setError(error);
      else setSuccess('Email de recuperação enviado. Verifique sua caixa de entrada.');
      setBusy(false);
    }
  };

  const handleProvider = async (p: OAuthProvider) => {
    setError(null);
    setBusy(true);
    const { error } = await signInWithProvider(p);
    if (error) {
      setError(error);
      setBusy(false);
    }
  };

  const strength = passwordStrength(password);

  return (
    <AnimatePresence>
      {authModalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center px-4 py-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-modal-title"
        >
          <div
            className="absolute inset-0 bg-ink-950/70 backdrop-blur-md"
            onClick={closeAuthModal}
          />
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="relative z-10 w-full max-w-md max-h-[90vh] overflow-y-auto glass-strong rounded-2xl border border-gold-400/20 shadow-2xl shadow-ink-950/60"
          >
            <button
              onClick={closeAuthModal}
              aria-label="Fechar"
              className="absolute top-4 right-4 p-1.5 rounded-lg text-stone-500 hover:text-gold-200 hover:bg-ink-700/40 transition-all"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="p-7">
              <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-br from-gold-300 to-gold-600 shadow-lg shadow-gold-600/30 mb-3">
                  <Moon className="w-7 h-7 text-ink-950" />
                </div>
                <h1 id="auth-modal-title" className="font-serif text-2xl text-gradient-gold">
                  {mode === 'signup' ? 'Criar conta' : mode === 'reset' ? 'Recuperar senha' : 'Entrar'}
                </h1>
                {pendingActionLabel && (
                  <p className="mt-1 text-xs text-gold-300/80 tracking-wide">{pendingActionLabel}</p>
                )}
                {authModalMessage && (
                  <p className="mt-1 text-xs text-stone-400">{authModalMessage}</p>
                )}
              </div>

              {mode !== 'reset' && (
                <div className="mb-5">
                  <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-ink-800/60 border border-gold-400/10">
                    <button
                      onClick={() => { setMode('login'); setError(null); setSuccess(null); }}
                      className={`py-2 rounded-md text-sm font-medium transition-all ${mode === 'login' ? 'bg-gold-400/15 text-gold-200 border border-gold-400/20' : 'text-stone-400 hover:text-gold-200 border border-transparent'}`}
                    >
                      Entrar
                    </button>
                    <button
                      onClick={() => { setMode('signup'); setError(null); setSuccess(null); }}
                      className={`py-2 rounded-md text-sm font-medium transition-all ${mode === 'signup' ? 'bg-gold-400/15 text-gold-200 border border-gold-400/20' : 'text-stone-400 hover:text-gold-200 border border-transparent'}`}
                    >
                      Criar Conta
                    </button>
                  </div>
                </div>
              )}

              <AnimatePresence mode="wait">
                <motion.form
                  key={mode}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                  onSubmit={handleSubmit}
                  className="space-y-4"
                >
                  {mode === 'signup' && (
                    <div>
                      <label className="label">Nome de exibição</label>
                      <div className="relative">
                        <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-500" />
                        <input
                          className="input-field pl-10"
                          placeholder="Seu nome"
                          value={displayName}
                          onChange={(e) => setDisplayName(e.target.value)}
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="label">Email</label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-500" />
                      <input
                        type="email"
                        className="input-field pl-10"
                        placeholder="seu@email.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        autoComplete="email"
                      />
                    </div>
                  </div>

                  {mode !== 'reset' && (
                    <div>
                      <label className="label">Senha</label>
                      <div className="relative">
                        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-500" />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          className="input-field pl-10 pr-10"
                          placeholder="••••••••"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-500 hover:text-gold-200 transition-colors"
                          aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                      {mode === 'signup' && password.length > 0 && (
                        <div className="mt-2 flex items-center gap-2">
                          <div className="flex-1 flex gap-1">
                            {[0, 1, 2, 3].map((i) => (
                              <div
                                key={i}
                                className={`h-1 flex-1 rounded-full transition-all ${i < strength.score ? (strength.score >= 3 ? 'bg-emerald-400' : 'bg-gold-400') : 'bg-ink-700'}`}
                              />
                            ))}
                          </div>
                          <span className="text-[10px] text-stone-500 w-16 text-right">{strength.label}</span>
                        </div>
                      )}
                    </div>
                  )}

                  {mode === 'signup' && (
                    <div>
                      <label className="label">Confirmar senha</label>
                      <div className="relative">
                        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-500" />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          className="input-field pl-10 pr-10"
                          placeholder="••••••••"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          required
                          autoComplete="new-password"
                        />
                        {confirmPassword.length > 0 && password === confirmPassword && (
                          <Check className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-400" />
                        )}
                      </div>
                    </div>
                  )}

                  {mode === 'login' && (
                    <div className="flex items-center justify-between text-xs">
                      <label className="flex items-center gap-2 text-stone-400 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={remember}
                          onChange={(e) => setRemember(e.target.checked)}
                          className="accent-gold-400 w-3.5 h-3.5"
                        />
                        Lembrar de mim
                      </label>
                      <button
                        type="button"
                        onClick={() => { setMode('reset'); setError(null); setSuccess(null); }}
                        className="text-stone-500 hover:text-gold-300 transition-colors"
                      >
                        Esqueceu a senha?
                      </button>
                    </div>
                  )}

                  {error && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-sm text-red-300 bg-red-400/10 border border-red-400/20 rounded-lg px-4 py-2.5"
                    >
                      {error}
                    </motion.div>
                  )}

                  {success && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-sm text-emerald-300 bg-emerald-400/10 border border-emerald-400/20 rounded-lg px-4 py-2.5"
                    >
                      {success}
                    </motion.div>
                  )}

                  <button
                    type="submit"
                    disabled={busy}
                    className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {busy ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        {mode === 'login' && 'Entrar'}
                        {mode === 'signup' && 'Criar Conta'}
                        {mode === 'reset' && 'Enviar Email'}
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </motion.form>
              </AnimatePresence>

              {mode !== 'reset' && (
                <>
                  <div className="flex items-center gap-3 my-5">
                    <div className="flex-1 h-px bg-gold-400/10" />
                    <span className="text-xs text-stone-500 uppercase tracking-wider">ou</span>
                    <div className="flex-1 h-px bg-gold-400/10" />
                  </div>

                  <OAuthButtons onPick={handleProvider} disabled={busy} />
                </>
              )}

              <div className="mt-5 text-center text-sm space-y-1">
                {mode === 'login' && (
                  <button
                    onClick={() => { setMode('signup'); setError(null); setSuccess(null); }}
                    className="text-stone-400 hover:text-gold-200 transition-colors"
                  >
                    Não tem conta? <span className="font-medium">Criar agora</span>
                  </button>
                )}
                {mode === 'signup' && (
                  <button
                    onClick={() => { setMode('login'); setError(null); setSuccess(null); }}
                    className="text-stone-400 hover:text-gold-200 transition-colors"
                  >
                    Já tem conta? <span className="font-medium">Entrar</span>
                  </button>
                )}
                {mode === 'reset' && (
                  <button
                    onClick={() => { setMode('login'); setError(null); setSuccess(null); }}
                    className="text-stone-400 hover:text-gold-200 transition-colors"
                  >
                    Voltar para login
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
