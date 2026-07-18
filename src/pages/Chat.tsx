import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Send, MessageSquare, Sparkles, Trash2 } from 'lucide-react';
import { supabase, type Dream, type ChatMessage } from '../lib/supabase';
import { useUniverse } from '../lib/universe';
import { chatAnswer } from '../lib/ai';

const SUGGESTIONS = [
  'Existe um padrão nos meus sonhos?',
  'Qual meu sonho mais parecido?',
  'As emoções mudaram com o tempo?',
  'Esse personagem já apareceu antes?',
  'Quantos pesadelos eu tive?',
];

export function Chat({ dreams, messages, onMessagesChange }: {
  dreams: Dream[];
  messages: ChatMessage[];
  onMessagesChange: (m: ChatMessage[]) => void;
}) {
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { currentUniverse } = useUniverse();
  const universeId = currentUniverse?.id ?? null;

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, thinking]);

  const send = async (text: string) => {
    if (!text.trim() || thinking) return;
    setInput('');
    setThinking(true);

    const { data: userMsg } = await supabase
      .from('chat_messages')
      .insert({ role: 'user', content: text.trim(), universe_id: universeId })
      .select()
      .single();

    if (userMsg) {
      onMessagesChange([...messages, userMsg as ChatMessage]);
    }

    setTimeout(async () => {
      const answer = chatAnswer(text.trim(), dreams);
      const { data: aiMsg } = await supabase
        .from('chat_messages')
        .insert({ role: 'assistant', content: answer, metadata: { source: 'local-ai' }, universe_id: universeId })
        .select()
        .single();
      if (aiMsg) {
        onMessagesChange([...messages, userMsg as ChatMessage, aiMsg as ChatMessage].filter(Boolean) as ChatMessage[]);
      }
      setThinking(false);
    }, 600);
  };

  const clearChat = async () => {
    await supabase.from('chat_messages').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    onMessagesChange([]);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="section-title">Chat Inteligente</h1>
          <p className="text-stone-400 mt-2">Converse com a IA sobre seus sonhos e padrões.</p>
        </div>
        {messages.length > 0 && (
          <button onClick={clearChat} className="btn-ghost flex items-center gap-2 !text-red-300">
            <Trash2 className="w-4 h-4" /> Limpar
          </button>
        )}
      </div>

      <div className="card flex flex-col h-[60vh] min-h-[400px] p-0 overflow-hidden">
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.length === 0 && !thinking && (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 rounded-full bg-gold-400/10 border border-gold-400/20 flex items-center justify-center mb-4">
                <MessageSquare className="w-8 h-8 text-gold-300" />
              </div>
              <p className="text-stone-300 mb-6 max-w-md">
                Pergunte sobre padrões, personagens recorrentes, emoções ao longo do tempo e mais.
                A IA responde com base nos seus sonhos cadastrados.
              </p>
              <div className="flex flex-wrap gap-2 justify-center max-w-lg">
                {SUGGESTIONS.map((s) => (
                  <button key={s} onClick={() => send(s)} className="chip hover:!border-gold-400/40 hover:!text-gold-200 cursor-pointer">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m) => (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                m.role === 'user'
                  ? 'bg-gradient-to-br from-gold-400/20 to-gold-600/10 border border-gold-400/30 text-stone-100'
                  : 'glass text-stone-200'
              }`}>
                {m.role === 'assistant' && (
                  <div className="flex items-center gap-1.5 mb-1.5 text-gold-300/70">
                    <Sparkles className="w-3 h-3" />
                    <span className="text-[10px] uppercase tracking-wider">DreamAtlas IA</span>
                  </div>
                )}
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{m.content}</p>
              </div>
            </motion.div>
          ))}

          {thinking && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
              <div className="glass rounded-2xl px-4 py-3 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-gold-300 animate-pulse" />
                <div className="flex gap-1">
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className="w-1.5 h-1.5 rounded-full bg-gold-300/60 animate-bounce"
                      style={{ animationDelay: `${i * 0.15}s` }}
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </div>

        <div className="border-t border-gold-400/10 p-4">
          <div className="flex gap-2">
            <input
              className="input-field flex-1"
              placeholder="Pergunte sobre seus sonhos..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(input); } }}
              disabled={thinking}
            />
            <button onClick={() => send(input)} disabled={thinking || !input.trim()} className="btn-primary flex items-center gap-2 disabled:opacity-50">
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
