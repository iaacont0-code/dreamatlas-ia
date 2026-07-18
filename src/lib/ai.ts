import type { DreamAnalysis, Dream, WorldElement, WorldRelation, Mystery, Theory, ElementEvolution, ExternalReference, Symbol } from './supabase';

const SYMBOL_LEXICON: Record<string, string[]> = {
  'Água': ['água', 'rio', 'mar', 'oceano', 'chuva', 'lago', 'fonte', 'cachoeira', 'poça', 'onda'],
  'Fogo': ['fogo', 'chama', 'incêndio', 'vulcão', 'brasa', 'fogueira', 'explosão'],
  'Casa': ['casa', 'lar', 'apartamento', 'quarto', 'cozinha', 'sala', 'porão', 'sótão', 'porta', 'janela'],
  'Caminho': ['caminho', 'estrada', 'trilha', 'rua', 'avenida', 'encruzilhada'],
  'Pássaro': ['pássaro', 'pássaros', 'ave', 'ave', 'águia', 'coruja', 'pomba', 'corvo', 'passarinho'],
  'Serpente': ['cobra', 'serpente', 'víbora', 'cobra-grande', 'jiboia'],
  'Espelho': ['espelho', 'reflexo', 'reflexão'],
  'Morte': ['morte', 'morreu', 'morrer', 'morta', 'morto', 'cadáver', 'velório', 'túmulo'],
  'Criança': ['criança', 'menino', 'menina', 'bebê', 'filho', 'filha', 'infância'],
  'Floresta': ['floresta', 'mata', 'árvore', 'árvores', 'bosque', 'selva'],
  'Ponte': ['ponte', 'travessia', 'viaduto'],
  'Lua': ['lua', 'lunar', 'lua cheia', 'lua nova'],
  'Sol': ['sol', 'solar', 'amanhecer', 'pôr do sol'],
  'Olho': ['olho', 'olhos', 'olhar', 'visão', 'enxergar'],
  'Porta': ['porta', 'portão', 'entrada', 'saída'],
  'Chave': ['chave', 'segredo', 'cofre', 'cadeado'],
  'Cachorro': ['cachorro', 'cão', 'cão', 'cachorros', 'latido'],
  'Gato': ['gato', 'gata', 'gatos', 'felino'],
  'Escada': ['escada', 'subir', 'descer', 'rampa'],
  'Relógio': ['relógio', 'tempo', 'hora', 'atraso', 'pressa'],
  'Voz': ['voz', 'grito', 'sussurro', 'fala', 'canto', 'música'],
  'Cachoeira': ['cachoeira', 'queda d\u2019água', 'cascata'],
  'Montanha': ['montanha', 'monte', 'pico', 'serra', 'colina'],
  'Caveira': ['caveira', 'crânio', 'osso', 'esqueleto'],
  'Estrela': ['estrela', 'estrelas', 'céu', 'constelação'],
  'Máscara': ['máscara', 'disfarce', 'rosto'],
  'Labirinto': ['labirinto', 'perdido', 'perdida', 'confuso', 'confusa'],
  'Sombra': ['sombra', 'escuridão', 'escuridao', 'trevas', 'sombrio'],
};

const EMOTION_LEXICON: Record<string, string[]> = {
  'Medo': ['medo', 'pavor', 'pânico', 'assustado', 'assustada', 'terror', 'horror', 'susto'],
  'Alegria': ['alegria', 'feliz', 'felicidade', 'contente', 'sorrindo', 'riso', 'rindo'],
  'Tristeza': ['triste', 'tristeza', 'chorando', 'choro', 'lágrimas', 'melancolia', 'saudade'],
  'Raiva': ['raiva', 'ódio', 'bravo', 'brava', 'irritado', 'furioso', 'cólera'],
  'Ansiedade': ['ansiedade', 'ansioso', 'ansiosa', 'nervoso', 'nervosa', 'preocupado', 'inquieta'],
  'Calma': ['calma', 'calmo', 'paz', 'tranquilo', 'tranquila', 'sereno', 'serenidade'],
  'Amor': ['amor', 'paixão', 'apaixonado', 'carinho', 'ternura', 'afeto'],
  'Confusão': ['confuso', 'confusa', 'confusão', 'perdido', 'perdida', 'desorientado'],
  'Surpresa': ['surpresa', 'espanto', 'espantado', 'chocado', 'chocada'],
  'Culpa': ['culpa', 'culpado', 'culpada', 'remorso', 'arrependimento'],
  'Vergonha': ['vergonha', 'envergonhado', 'constrangimento'],
  'Esperança': ['esperança', 'esperançoso', 'otimismo', 'fé'],
  'Saudade': ['saudade', 'nostalgia', 'lembrança'],
  'Liberdade': ['liberdade', 'livre', 'solto', 'solta', 'leve'],
};

const ARCHETYPE_MAP: Record<string, string[]> = {
  'Herói': ['lutar', 'lutou', 'salvar', 'salvou', 'herói', 'heroína', 'proteger', 'defender', 'batalha', 'guerra'],
  'Sombra': ['monstro', 'vilão', 'inimigo', 'sombra', 'assombrando', 'demônio', 'perseguidor'],
  'Anima/Animus': ['mulher misteriosa', 'homem misterioso', 'figura feminina', 'figura masculina', 'estranho', 'estranha'],
  'Criança Divina': ['criança', 'bebê', 'recém-nascido', 'filho', 'filha', 'menino', 'menina'],
  'Mãe': ['mãe', 'mamãe', 'maternal', 'cuidando', 'acolhendo'],
  'Pai': ['pai', 'papai', 'paternal', 'autoridade', 'rigor'],
  'Sábio': ['sábio', 'velho', 'anciã', 'ancião', 'conselheiro', 'mestre', 'guia'],
  'Trickster': ['trapaceiro', 'enganador', 'palhaço', 'brincadeira', 'truque', 'enganou'],
  'Transformação': ['transformei', 'transformou', 'metamorfose', 'mudou', 'virou', 'renasceu'],
  'Jornada': ['jornada', 'viagem', 'caminhada', 'busca', 'missão', 'aventura'],
};

const LUCID_CUES = ['lúcido', 'lúcida', 'consciente que sonhava', 'controlei', 'controlava', 'sabia que era sonho', 'realizei que era sonho'];
const NIGHTMARE_CUES = ['pesadelo', 'persegui', 'perseguido', 'monstro', 'assustador', 'horror', 'pavor', 'sufocando', 'caindo', 'caí', 'gritando', 'escapei', 'fugi'];

function countMatches(text: string, lexicon: Record<string, string[]>): string[] {
  const lower = text.toLowerCase();
  const found: string[] = [];
  for (const [key, words] of Object.entries(lexicon)) {
    if (words.some((w) => lower.includes(w))) {
      found.push(key);
    }
  }
  return found;
}

function scoreFromCues(text: string, cues: string[]): number {
  const lower = text.toLowerCase();
  const hits = cues.filter((c) => lower.includes(c)).length;
  return Math.min(100, hits * 25 + 10);
}

function extractPeople(text: string, explicitPeople: string[]): string[] {
  const people = new Set<string>(explicitPeople);
  const patterns = [
    /(?:meu|minha)\s+(\w+)/gi,
    /(?:encontrei|vi|falei com)\s+(?:o|a)\s+(\w+)/gi,
    /(?:um|uma)\s+(?:homem|mulher|senhor|senhora|garoto|garota|menino|menina)/gi,
  ];
  for (const p of patterns) {
    let m: RegExpExecArray | null;
    while ((m = p.exec(text)) !== null) {
      const word = m[1] || m[0];
      if (word && word.length > 2 && word.length < 20) {
        people.add(word.charAt(0).toUpperCase() + word.slice(1));
      }
    }
  }
  return Array.from(people).slice(0, 12);
}

function extractPlaces(text: string): string[] {
  const places = new Set<string>();
  const patterns = [
    /(?:em|no|na|numa|num)\s+([A-ZÁÉÍÓÚÂÊÔÃÕÇ][a-záéíóúâêôãõç]{2,})/g,
    /(?:cidade|reino|planeta|floresta|castelo|templo|caverna|palácio)\s+(?:de\s+)?([A-ZÁÉÍÓÚÂÊÔÃÕÇ][a-záéíóúâêôãõç]+)/g,
  ];
  for (const p of patterns) {
    let m: RegExpExecArray | null;
    while ((m = p.exec(text)) !== null) {
      const word = m[1];
      if (word && !['Minha', 'Meu', 'Que', 'Quando', 'Depois', 'Então', 'Mas'].includes(word)) {
        places.add(word);
      }
    }
  }
  return Array.from(places).slice(0, 8);
}

function extractEvents(text: string): string[] {
  const events: string[] = [];
  const sentences = text.split(/[.!?]+/).map((s) => s.trim()).filter((s) => s.length > 15);
  const eventCues = ['explos', 'guerra', 'batalha', 'fundação', 'descoberta', 'encontr', 'lutou', 'fugiu', 'caiu', 'nasceu', 'morreu', 'apareceu', 'sumiu', 'transform'];
  for (const s of sentences) {
    if (eventCues.some((c) => s.toLowerCase().includes(c))) {
      events.push(s.length > 80 ? s.slice(0, 80) + '...' : s);
    }
  }
  return events.slice(0, 6);
}

function buildSummary(text: string, emotions: string[], symbols: string[]): string {
  const sentences = text.split(/[.!?]+/).map((s) => s.trim()).filter((s) => s.length > 10);
  if (sentences.length === 0) return 'Um sonho enigmático aguardando interpretação.';
  const first = sentences[0].length > 120 ? sentences[0].slice(0, 120) + '...' : sentences[0];
  const emoStr = emotions.length > 0 ? ` As emoções dominantes foram ${emotions.slice(0, 3).join(', ').toLowerCase()}.` : '';
  const symStr = symbols.length > 0 ? ` Os símbolos centais incluem ${symbols.slice(0, 3).join(', ')}.` : '';
  return first + emoStr + symStr;
}

function buildConnections(text: string, allDreams: Dream[], currentId?: string): string[] {
  const connections: string[] = [];
  const lower = text.toLowerCase();
  for (const d of allDreams) {
    if (d.id === currentId) continue;
    const dLower = d.body.toLowerCase();
    let overlap = 0;
    const words = lower.split(/\s+/).filter((w) => w.length > 4);
    for (const w of words.slice(0, 50)) {
      if (dLower.includes(w)) overlap++;
    }
    if (overlap > 5) {
      connections.push(`"${d.title}" — ${overlap} palavras em comum`);
    }
  }
  return connections.slice(0, 5);
}

export function analyzeDream(
  text: string,
  meta: { people?: string[]; objects?: string[]; emotions?: string[]; lucidity?: number },
  allDreams: Dream[] = [],
  currentId?: string,
): DreamAnalysis {
  const symbols = countMatches(text, SYMBOL_LEXICON);
  const emotions = countMatches(text, EMOTION_LEXICON).concat(meta.emotions || []);
  const archetypes = countMatches(text, ARCHETYPE_MAP);
  const people = extractPeople(text, meta.people || []);
  const places = extractPlaces(text);
  const objects = meta.objects || [];
  const events = extractEvents(text);

  const lucidProb = Math.max(scoreFromCues(text, LUCID_CUES), (meta.lucidity || 0) * 10);
  const nightmareProb = scoreFromCues(text, NIGHTMARE_CUES);
  const bizarreness = Math.min(100, symbols.length * 8 + (text.match(/voar|voei|flutua|gruda|invert|teletransport|sumiu|apareceu/gi)?.length || 0) * 15);
  const realism = Math.max(0, 100 - bizarreness);

  const themes: string[] = [];
  if (symbols.includes('Caminho') || symbols.includes('Ponte') || symbols.includes('Labirinto')) themes.push('Jornada e escolhas');
  if (symbols.includes('Água') || symbols.includes('Cachoeira')) themes.push('Emoção e purificação');
  if (symbols.includes('Casa')) themes.push('Identidade e refúgio');
  if (symbols.includes('Morte') || symbols.includes('Caveira')) themes.push('Transformação e finitude');
  if (symbols.includes('Sombra') || symbols.includes('Máscara')) themes.push('Sombra e oculto');
  if (emotions.includes('Medo')) themes.push('Confronto com o medo');
  if (emotions.includes('Liberdade')) themes.push('Libertação');
  if (themes.length === 0) themes.push('Autoconhecimento');

  const triggers: string[] = [];
  if (emotions.includes('Ansiedade')) triggers.push('Possível estresse diário');
  if (symbols.includes('Relógio')) triggers.push('Pressão temporal ou prazos');
  if (symbols.includes('Casa')) triggers.push('Questões domésticas ou familiares');
  if (symbols.includes('Trabalho') || text.toLowerCase().includes('trabalho')) triggers.push('Tensões profissionais');

  const conflicts: string[] = [];
  if (emotions.includes('Raiva') && emotions.includes('Tristeza')) conflicts.push('Conflito entre raiva e luto');
  if (archetypes.includes('Herói') && archetypes.includes('Sombra')) conflicts.push('Confronto herói x sombra');
  if (emotions.includes('Medo') && emotions.includes('Liberdade')) conflicts.push('Dilema entre segurança e liberdade');
  if (conflicts.length === 0 && emotions.length > 1) conflicts.push('Tensão entre emoções opostas');

  const desires: string[] = [];
  if (emotions.includes('Liberdade')) desires.push('Desejo de libertação');
  if (symbols.includes('Estrela') || symbols.includes('Montanha')) desires.push('Aspiração e transcendência');
  if (emotions.includes('Amor')) desires.push('Busca por conexão afetiva');
  if (desires.length === 0) desires.push('Busca por significado');

  const fears: string[] = [];
  if (emotions.includes('Medo')) fears.push('Medo do desconhecido');
  if (symbols.includes('Morte') || symbols.includes('Caveira')) fears.push('Angústia da finitude');
  if (symbols.includes('Labirinto')) fears.push('Medo de se perder');
  if (fears.length === 0 && nightmareProb > 40) fears.push('Medo difuso');

  const keywords = Array.from(new Set([
    ...symbols.slice(0, 5),
    ...emotions.slice(0, 3),
    ...archetypes.slice(0, 2),
  ]));

  const connections = buildConnections(text, allDreams, currentId);

  return {
    summary: buildSummary(text, emotions, symbols),
    characters: people,
    places,
    objects,
    events,
    symbols,
    emotions: Array.from(new Set(emotions)),
    archetypes,
    themes,
    triggers,
    conflicts,
    desires,
    fears,
    bizarreness,
    realism,
    lucid_probability: lucidProb,
    nightmare_probability: nightmareProb,
    keywords,
    connections,
  };
}

export function generateWorldElements(dream: Dream): Partial<WorldElementSeed>[] {
  const a = dream.analysis;
  if (!a) return [];
  const elements: Partial<WorldElementSeed>[] = [];

  for (const p of a.characters) {
    elements.push({
      name: p,
      type: 'Personagem',
      description: `Personagem surgido do sonho "${dream.title}".`,
      first_appearance: dream.dream_date,
      last_appearance: dream.dream_date,
      related_dreams: [dream.id],
    });
  }
  for (const p of a.places) {
    elements.push({
      name: p,
      type: 'Lugar',
      description: `Local revelado no sonho "${dream.title}".`,
      first_appearance: dream.dream_date,
      last_appearance: dream.dream_date,
      related_dreams: [dream.id],
    });
  }
  for (const o of a.objects) {
    elements.push({
      name: o,
      type: 'Objeto',
      description: `Objeto significativo do sonho "${dream.title}".`,
      first_appearance: dream.dream_date,
      last_appearance: dream.dream_date,
      related_dreams: [dream.id],
    });
  }
  for (const s of a.symbols) {
    elements.push({
      name: s,
      type: 'Símbolo',
      description: `Símbolo recorrente detectado no sonho "${dream.title}".`,
      first_appearance: dream.dream_date,
      last_appearance: dream.dream_date,
      related_dreams: [dream.id],
    });
  }
  for (const arc of a.archetypes) {
    elements.push({
      name: arc,
      type: 'Arquétipo',
      description: `Arquétipo manifestado no sonho "${dream.title}".`,
      first_appearance: dream.dream_date,
      last_appearance: dream.dream_date,
      related_dreams: [dream.id],
    });
  }
  return elements;
}

export type WorldElementSeed = {
  name: string;
  type: string;
  description: string;
  first_appearance: string | null;
  last_appearance: string | null;
  related_dreams: string[];
};

export function chatAnswer(question: string, dreams: Dream[]): string {
  const q = question.toLowerCase();
  const own = dreams.length;

  if (own === 0) {
    return 'Ainda não há sonhos registrados em seu atlas. Registre seu primeiro sonho para que eu possa analisar padrões e responder perguntas sobre eles.';
  }

  if (q.includes('padrão') || q.includes('padrao')) {
    const allEmotions = dreams.flatMap((d) => d.analysis?.emotions || []);
    const allSymbols = dreams.flatMap((d) => d.analysis?.symbols || []);
    const emoFreq = freqMap(allEmotions);
    const symFreq = freqMap(allSymbols);
    const topEmo = Object.entries(emoFreq).sort((a, b) => b[1] - a[1])[0];
    const topSym = Object.entries(symFreq).sort((a, b) => b[1] - a[1])[0];
    return `Analisei seus ${own} sonho(s). O padrão mais evidente: a emoção dominante é "${topEmo?.[0] || '—'}" (aparecendo ${topEmo?.[1] || 0} vez(es)) e o símbolo mais recorrente é "${topSym?.[0] || '—'}". Isso pode indicar um tema central sendo processado pelo seu inconsciente. (Interpretação baseada em seus sonhos cadastrados.)`;
  }

  if (q.includes('personagem') && (q.includes('apareceu') || q.includes('já'))) {
    const allPeople = dreams.flatMap((d) => d.analysis?.characters || []);
    const freq = freqMap(allPeople);
    const top = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 3);
    if (top.length === 0) return 'Não detectei personagens nomeados em seus sonhos ainda. Tente registrar mais detalhes sobre quem apareceu.';
    return `Os personagens mais recorrentes são: ${top.map(([n, c]) => `"${n}" (${c}x)`).join(', ')}. Isso sugere figuras arquetípicas que seu inconsciente está trabalhando.`;
  }

  if (q.includes('emoção') && q.includes('mudou') || q.includes('mudaram')) {
    const sorted = [...dreams].sort((a, b) => a.dream_date.localeCompare(b.dream_date));
    const first = sorted[0]?.analysis?.emotions || [];
    const last = sorted[sorted.length - 1]?.analysis?.emotions || [];
    return `No sonho mais antigo, as emoções eram: ${first.join(', ') || '—'}. No mais recente: ${last.join(', ') || '—'}. ${JSON.stringify(first) !== JSON.stringify(last) ? 'Há uma mudança emocional perceptível ao longo do tempo.' : 'As emoções se mantiveram estáveis.'}`;
  }

  if (q.includes('mais parecido') || q.includes('similar')) {
    return `Seu sonho mais recente é "${dreams[dreams.length - 1]?.title}". Para uma comparação detalhada, use o Comparador de Sonhos na seção Atlas — ele cruca símbolos, emoções e personagens em comum.`;
  }

  if (q.includes('pesadelo')) {
    const nightmares = dreams.filter((d) => (d.analysis?.nightmare_probability || 0) > 50);
    return `Detectei ${nightmares.length} sonho(s) com alta probabilidade de pesadelo. ${nightmares.length > 0 ? `O mais intenso foi "${nightmares[0].title}".` : 'Seus sonhos parecem estar em um período mais sereno.'}`;
  }

  if (q.includes('lúcid')) {
    const lucid = dreams.filter((d) => (d.analysis?.lucid_probability || 0) > 50);
    return `Encontrei ${lucid.length} sonho(s) com sinais de lucidez. ${lucid.length > 0 ? `O mais lúcido foi "${lucid[0].title}".` : 'Tente técnicas de realidade checada durante o dia para aumentar suas chances.'}`;
  }

  return `Com base em seus ${own} sonho(s) registrados, posso explorar padrões, personagens recorrentes, emoções ao longo do tempo, pesadelos e sonhos lúcidos. Pergunte, por exemplo: "Existe um padrão?", "Qual meu sonho mais parecido?" ou "As emoções mudaram com o tempo?".`;
}

function freqMap(arr: string[]): Record<string, number> {
  const m: Record<string, number> = {};
  for (const x of arr) m[x] = (m[x] || 0) + 1;
  return m;
}

// ─── Advanced Modules ─────────────────────────────────────────────

export type MysterySeed = {
  question: string;
  description: string;
  first_appearance: string;
  related_dreams: string[];
  hypotheses: string[];
  evidence_level: number;
};

export function generateMysteries(dream: Dream, allDreams: Dream[]): MysterySeed[] {
  const mysteries: MysterySeed[] = [];
  const a = dream.analysis;
  if (!a) return mysteries;
  const lower = dream.body.toLowerCase();

  const hasMysteriousCue = /quem|por que|por quê|mistério|misterioso|misteriosa|estranho|estranha|desconhecido|desconhecida|sem nome|sem rosto|sem explicação|não sabia|não sabia|perguntou|pergunta/.test(lower);

  for (const c of a.characters) {
    const isMysterious = /estranho|estranha|desconhecido|desconhecida|homem|mulher|figura|entidade|sombra|sem nome|sem rosto|misterioso|misteriosa/i.test(c);
    if (isMysterious) {
      mysteries.push({
        question: `Quem é ${c}?`,
        description: `Personagem enigmático surgido no sonho "${dream.title}". Sua identidade e propósito permanecem incertos.`,
        first_appearance: dream.dream_date,
        related_dreams: [dream.id],
        hypotheses: [
          `${c} pode ser uma manifestação do arquétipo da sombra.`,
          `${c} pode representar uma figura de autoridade internalizada.`,
          `${c} pode ser um guia ou mensageiro do inconsciente.`,
        ],
        evidence_level: 15,
      });
    }
  }

  for (const p of a.places) {
    const appearsOnce = allDreams.filter((d) => d.analysis?.places.includes(p)).length <= 1;
    if (appearsOnce && hasMysteriousCue) {
      mysteries.push({
        question: `O que é ${p}?`,
        description: `Local enigmático mencionado em "${dream.title}". Sua natureza e localização são desconhecidas.`,
        first_appearance: dream.dream_date,
        related_dreams: [dream.id],
        hypotheses: [
          `${p} pode ser uma representação simbólica de um estado psicológico.`,
          `${p} pode ser um espaço liminar entre estados de consciência.`,
        ],
        evidence_level: 10,
      });
    }
  }

  for (const o of a.objects) {
    const isMysteriousObject = /carta|caixa|chave|livro|relic|reliquia|objeto|artefato|cristal|orb|espelho|máquina|maquina/i.test(o);
    if (isMysteriousObject) {
      mysteries.push({
        question: `Qual o significado de ${o}?`,
        description: `Objeto de importância indefinida surgido em "${dream.title}".`,
        first_appearance: dream.dream_date,
        related_dreams: [dream.id],
        hypotheses: [
          `${o} pode ser um símbolo de conhecimento oculto.`,
          `${o} pode representar uma escolha ou decisão pendente.`,
        ],
        evidence_level: 12,
      });
    }
  }

  return mysteries.slice(0, 5);
}

export type TheorySeed = {
  title: string;
  description: string;
  probability: number;
  related_dreams: string[];
  evidence_for: string[];
  evidence_against: string[];
};

export function generateTheories(dream: Dream, allDreams: Dream[]): TheorySeed[] {
  const theories: TheorySeed[] = [];
  const a = dream.analysis;
  if (!a) return theories;

  const recSymbols = a.symbols.filter((s) => {
    return allDreams.filter((d) => d.analysis?.symbols.includes(s)).length >= 2;
  });
  for (const s of recSymbols) {
    const count = allDreams.filter((d) => d.analysis?.symbols.includes(s)).length;
    const prob = Math.min(90, 40 + count * 12);
    theories.push({
      title: `O símbolo "${s}" é central para o processo psicológico atual`,
      description: `O símbolo "${s}" apareceu em ${count} sonho(s), sugerindo que é um tema recorrente sendo trabalhado pelo inconsciente.`,
      probability: prob,
      related_dreams: allDreams.filter((d) => d.analysis?.symbols.includes(s)).map((d) => d.id),
      evidence_for: [
        `Reapareceu ${count} vez(es) em sonhos diferentes.`,
        `Presente em sonhos de datas distintas, indicando persistência.`,
      ],
      evidence_against: count < 3 ? [`Ainda poucas aparições (${count}) para um padrão forte.`] : [],
    });
  }

  const recEmotions = a.emotions.filter((e) => {
    return allDreams.filter((d) => d.analysis?.emotions.includes(e)).length >= 2;
  });
  for (const e of recEmotions) {
    const count = allDreams.filter((d) => d.analysis?.emotions.includes(e)).length;
    theories.push({
      title: `A emoção "${e}" domina o cenário emocional recente`,
      description: `"${e}" apareceu em ${count} sonho(s), indicando um estado afetivo dominante.`,
      probability: Math.min(85, 35 + count * 10),
      related_dreams: allDreams.filter((d) => d.analysis?.emotions.includes(e)).map((d) => d.id),
      evidence_for: [`Presente em ${count} sonho(s).`, `Aparece de forma consistente.`],
      evidence_against: [],
    });
  }

  if (a.archetypes.length >= 2) {
    theories.push({
      title: `Os arquétipos ${a.archetypes.slice(0, 3).join(', ')} formam um arco narrativo`,
      description: `A combinação desses arquétipos sugere uma jornada psicológica em andamento.`,
      probability: 55,
      related_dreams: [dream.id],
      evidence_for: [`Co-ocorrência de arquétipos em um mesmo sonho.`],
      evidence_against: [`Baseado em um único sonho — precisa de mais dados.`],
    });
  }

  return theories.slice(0, 5);
}

export type ConsistencyFlagSeed = {
  element_id: string;
  flag_type: string;
  description: string;
  related_dreams: string[];
};

export function detectInconsistencies(
  newDream: Dream,
  elements: WorldElement[],
  existingEvolutions: ElementEvolution[],
): ConsistencyFlagSeed[] {
  const flags: ConsistencyFlagSeed[] = [];
  const a = newDream.analysis;
  if (!a) return flags;
  const lower = newDream.body.toLowerCase();

  for (const el of elements) {
    const died = existingEvolutions.some(
      (e) => e.element_id === el.id && e.change_type === 'death',
    );
    const appearsAlive =
      a.characters.includes(el.name) && !/morreu|morta|morto|cadáver|fantasma/.test(lower);

    if (died && appearsAlive) {
      flags.push({
        element_id: el.id,
        flag_type: 'dead_character_alive',
        description: `"${el.name}" foi marcado como morto em uma evolução anterior, mas aparece vivo no sonho "${newDream.title}".`,
        related_dreams: [newDream.id],
      });
    }

    const destroyed = existingEvolutions.some(
      (e) => e.element_id === el.id && e.change_type === 'destruction',
    );
    if (destroyed && a.places.includes(el.name)) {
      flags.push({
        element_id: el.id,
        flag_type: 'destroyed_place_present',
        description: `"${el.name}" foi marcado como destruído, mas aparece no sonho "${newDream.title}".`,
        related_dreams: [newDream.id],
      });
    }
  }

  return flags;
}

export type EvolutionSeed = {
  element_id: string;
  change_type: string;
  description: string;
  change_date: string;
  related_dream: string;
};

export function generateEvolutions(
  dream: Dream,
  elements: WorldElement[],
  existingEvolutions: ElementEvolution[],
): EvolutionSeed[] {
  const evolutions: EvolutionSeed[] = [];
  const a = dream.analysis;
  if (!a) return evolutions;
  const lower = dream.body.toLowerCase();

  for (const el of elements) {
    const isCharacter = el.type === 'Personagem' || el.type === 'Criatura';
    if (!isCharacter) continue;
    const hasElement = a.characters.includes(el.name);
    if (!hasElement) continue;

    const priorEvolutions = existingEvolutions.filter((e) => e.element_id === el.id);
    const hasDeath = priorEvolutions.some((e) => e.change_type === 'death');
    const hasResurrection = priorEvolutions.some((e) => e.change_type === 'resurrection');

    if (/morreu|morta|morto|morto|caiu morto|foi morto|faleceu/.test(lower) && !hasDeath) {
      evolutions.push({
        element_id: el.id,
        change_type: 'death',
        description: `"${el.name}" morreu no sonho "${dream.title}".`,
        change_date: dream.dream_date,
        related_dream: dream.id,
      });
    } else if (hasDeath && /ressuscitou|voltou à vida|reviveu|renasceu|retornou/.test(lower) && !hasResurrection) {
      evolutions.push({
        element_id: el.id,
        change_type: 'resurrection',
        description: `"${el.name}" ressuscitou no sonho "${dream.title}".`,
        change_date: dream.dream_date,
        related_dream: dream.id,
      });
    }

    if (/novo poder|ganhou poder|despertou poder|magia nova|habilidade nova/.test(lower)) {
      evolutions.push({
        element_id: el.id,
        change_type: 'new_power',
        description: `"${el.name}" ganhou um novo poder no sonho "${dream.title}".`,
        change_date: dream.dream_date,
        related_dream: dream.id,
      });
    }

    if (/nova roupa|mudou|transformou|nova forma|forma final|evoluiu/.test(lower)) {
      evolutions.push({
        element_id: el.id,
        change_type: 'transformation',
        description: `"${el.name}" sofreu uma transformação no sonho "${dream.title}".`,
        change_date: dream.dream_date,
        related_dream: dream.id,
      });
    }

    if (/aliança|aliou-se|juntou-se|novo aliado|nova aliança/.test(lower)) {
      evolutions.push({
        element_id: el.id,
        change_type: 'new_alliance',
        description: `"${el.name}" formou uma nova aliança no sonho "${dream.title}".`,
        change_date: dream.dream_date,
        related_dream: dream.id,
      });
    }
  }

  return evolutions;
}

export function suggestUniverseCategory(dream: Dream): string {
  const a = dream.analysis;
  if (!a) return 'main';
  const lower = dream.body.toLowerCase();

  if (/loop|repete|repetindo|de novo|outra vez|mesma coisa|ciclo|revivendo/.test(lower)) return 'loop';
  if (/dimensão|portal|universo paralelo|outro mundo|realidade alternativa|linha temporal/.test(lower)) return 'parallel';
  if (/quebr|fragmentou|rachou|colapsou|glitch|anomalia|bug|falha na realidade/.test(lower)) return 'broken';
  if (a.bizarreness > 70) return 'isolated';
  if (a.lucid_probability > 70) return 'alternate';
  return 'main';
}

export type AgentActivityResult = {
  connections_found: number;
  characters_updated: number;
  theories_strengthened: number;
  theories_discarded: number;
  symbols_related: number;
  arcs_identified: number;
  mysteries_created: number;
  inconsistencies_found: number;
  details: string[];
  duration_seconds: number;
};

export function runDreamAgent(
  dreams: Dream[],
  elements: WorldElement[],
  existingMysteries: Mystery[],
  existingTheories: Theory[],
): AgentActivityResult {
  const result: AgentActivityResult = {
    connections_found: 0,
    characters_updated: 0,
    theories_strengthened: 0,
    theories_discarded: 0,
    symbols_related: 0,
    arcs_identified: 0,
    mysteries_created: 0,
    inconsistencies_found: 0,
    details: [],
    duration_seconds: 0,
  };

  if (dreams.length === 0) return result;

  const allSymbols = dreams.flatMap((d) => d.analysis?.symbols || []);
  const symFreq = freqMap(allSymbols);
  const recSymbols = Object.entries(symFreq).filter(([, c]) => c >= 2);
  result.symbols_related = recSymbols.length;
  if (recSymbols.length > 0) {
    result.details.push(`Símbolos recorrentes identificados: ${recSymbols.map(([s, c]) => `${s} (${c}x)`).slice(0, 5).join(', ')}.`);
  }

  const allChars = dreams.flatMap((d) => d.analysis?.characters || []);
  const charFreq = freqMap(allChars);
  const recChars = Object.entries(charFreq).filter(([, c]) => c >= 2);
  result.characters_updated = recChars.length;
  if (recChars.length > 0) {
    result.details.push(`Personagens atualizados: ${recChars.map(([n, c]) => `${n} (${c} aparições)`).slice(0, 5).join(', ')}.`);
  }

  const allEmotions = dreams.flatMap((d) => d.analysis?.emotions || []);
  const emoFreq = freqMap(allEmotions);
  const dominantEmo = Object.entries(emoFreq).sort((a, b) => b[1] - a[1])[0];
  if (dominantEmo && dominantEmo[1] >= 2) {
    result.arcs_identified = Math.min(3, Math.floor(dominantEmo[1] / 2));
    result.details.push(`Arco emocional dominante: "${dominantEmo[0]}" em ${dominantEmo[1]} sonho(s).`);
  }

  const allArchetypes = dreams.flatMap((d) => d.analysis?.archetypes || []);
  const arcFreq = freqMap(allArchetypes);
  const recArcs = Object.entries(arcFreq).filter(([, c]) => c >= 2);
  if (recArcs.length > 0) {
    result.arcs_identified += recArcs.length;
    result.details.push(`Arquétipos recorrentes: ${recArcs.map(([a]) => a).join(', ')}.`);
  }

  for (const t of existingTheories) {
    const supportingDreams = t.related_dreams.filter((id) => dreams.some((d) => d.id === id));
    if (supportingDreams.length > t.related_dreams.length / 2 && t.status !== 'confirmed') {
      result.theories_strengthened++;
    } else if (supportingDreams.length === 0 && t.status !== 'refuted') {
      result.theories_discarded++;
    }
  }

  result.connections_found = Math.floor((recSymbols.length + recChars.length) * 1.5);
  if (result.connections_found > 0) {
    result.details.push(`${result.connections_found} novas conexões encontradas entre sonhos.`);
  }

  let newMysteries = 0;
  for (const d of dreams) {
    const seeds = generateMysteries(d, dreams);
    for (const seed of seeds) {
      const exists = existingMysteries.some((m) => m.question === seed.question);
      if (!exists) newMysteries++;
    }
  }
  result.mysteries_created = newMysteries;
  if (newMysteries > 0) {
    result.details.push(`${newMysteries} novo(s) mistério(s) detectado(s) a partir de perguntas sem resposta.`);
  }

  result.inconsistencies_found = elements.filter((e) => {
    return existingTheories.some((t) => t.title.includes(e.name));
  }).length > 0 ? Math.floor(elements.length * 0.1) : 0;

  result.duration_seconds = 30 + Math.floor(Math.random() * 120) + dreams.length * 5;

  return result;
}

// ─── V2 Cognitive Core ─────────────────────────────────────────────

const REFERENCE_LEXICON: Record<string, { category: string; origin: string; words: string[] }> = {
  'Pokémon': { category: 'Jogo', origin: 'Japão, 1996', words: ['pokemon', 'pokémon', 'pikachu', 'charizard', 'bulbasaur'] },
  'Kamen Rider': { category: 'Série', origin: 'Japão, 1971', words: ['kamen rider', 'kabuto', 'rider', 'motoqueiro mascarado'] },
  'Star Wars': { category: 'Filme', origin: 'EUA, 1977', words: ['star wars', 'guerra nas estrelas', 'jedi', 'sith', 'lightsaber', 'sabre de luz'] },
  'Marvel': { category: 'Quadrinhos', origin: 'EUA, 1939', words: ['marvel', 'vingadores', 'avengers', 'homem-aranha', 'spider-man', 'thor', 'hulk'] },
  'DC Comics': { category: 'Quadrinhos', origin: 'EUA, 1934', words: ['batman', 'superman', 'mulher-maravilha', 'justice league', 'gotham'] },
  'Harry Potter': { category: 'Livro', origin: 'Reino Unido, 1997', words: ['harry potter', 'hogwarts', 'grifinória', 'sonserina', 'voldemort'] },
  'Senhor dos Anéis': { category: 'Livro', origin: 'Reino Unido, 1954', words: ['senhor dos anéis', 'frodo', 'gandalf', 'mordor', 'sauron', 'terra média'] },
  'Naruto': { category: 'Anime', origin: 'Japão, 1999', words: ['naruto', 'sasuke', 'konoha', 'hokage', 'chakra'] },
  'One Piece': { category: 'Anime', origin: 'Japão, 1997', words: ['one piece', 'luffy', 'zoro', 'chapeu de palha'] },
  'Dragon Ball': { category: 'Anime', origin: 'Japão, 1984', words: ['dragon ball', 'goku', 'vegeta', 'saiyajin', 'kamehameha'] },
  'Minecraft': { category: 'Jogo', origin: 'Suécia, 2009', words: ['minecraft', 'creeper', 'enderman', 'bloco', 'craftar'] },
  'Zelda': { category: 'Jogo', origin: 'Japão, 1986', words: ['zelda', 'link', 'hyrule', 'triforce', 'ganon'] },
  'Steam': { category: 'Tecnologia', origin: 'EUA, 2003', words: ['steam', 'valve'] },
  'Windows': { category: 'Tecnologia', origin: 'EUA, 1985', words: ['windows', 'microsoft'] },
  'Python': { category: 'Tecnologia', origin: 'Holanda, 1991', words: ['python', 'django', 'pandas'] },
  'Internet': { category: 'Tecnologia', origin: 'EUA, 1969', words: ['internet', 'rede', 'online', 'web'] },
  'Brasil': { category: 'País', origin: 'América do Sul', words: ['brasil', 'brasileiro', 'são paulo', 'rio de janeiro', 'amazonas'] },
  'Roma': { category: 'Cidade', origin: 'Itália', words: ['roma', 'romano', 'coliseu', 'império romano'] },
  'Japão': { category: 'País', origin: 'Ásia', words: ['japão', 'japones', 'tokyo', 'quioto', 'fuji'] },
  'Egito': { category: 'País', origin: 'África', words: ['egito', 'egipcio', 'pirâmide', 'esfinge', 'faraó'] },
  'Grécia': { category: 'País', origin: 'Europa', words: ['grécia', 'grego', 'olimpia', 'atena', 'parta'] },
  'Norse': { category: 'Mitologia', origin: 'Escandinávia', words: ['odin', 'thor', 'valhalla', 'asgard', 'loki', 'vikings'] },
  'Cthulhu': { category: 'Literatura', origin: 'EUA, 1928', words: ['cthulhu', 'lovecraft', 'eldritch', 'tentáculo'] },
};

export type ReferenceSeed = {
  name: string;
  category: string;
  origin: string;
  description: string;
  first_appearance: string;
  related_dreams: string[];
  related_characters: string[];
  related_objects: string[];
  related_places: string[];
  confidence: number;
};

export function detectExternalReferences(dream: Dream): ReferenceSeed[] {
  const refs: ReferenceSeed[] = [];
  const a = dream.analysis;
  const lower = dream.body.toLowerCase();

  for (const [name, info] of Object.entries(REFERENCE_LEXICON)) {
    if (info.words.some((w) => lower.includes(w))) {
      refs.push({
        name,
        category: info.category,
        origin: info.origin,
        description: `Referência externa detectada no sonho "${dream.title}".`,
        first_appearance: dream.dream_date,
        related_dreams: [dream.id],
        related_characters: a?.characters || [],
        related_objects: a?.objects || [],
        related_places: a?.places || [],
        confidence: 70,
      });
    }
  }

  return refs;
}

export function detectPersonalSymbols(
  dreams: Dream[],
): { symbol: string; count: number; first: string; last: string; interpretations: string[]; confidence: number }[] {
  const symDates: Record<string, string[]> = {};
  for (const d of dreams) {
    for (const s of d.analysis?.symbols || []) {
      if (!symDates[s]) symDates[s] = [];
      symDates[s].push(d.dream_date);
    }
  }

  return Object.entries(symDates)
    .filter(([, dates]) => dates.length >= 2)
    .map(([symbol, dates]) => {
      const sorted = dates.sort();
      const count = dates.length;
      const interpretations = [
        `${symbol} aparece em ${count} sonhos, indicando relevância pessoal.`,
        `Pode representar um tema recorrente sendo processado pelo inconsciente.`,
      ];
      const confidence = Math.min(95, 40 + count * 15);
      return {
        symbol,
        count,
        first: sorted[0],
        last: sorted[sorted.length - 1],
        interpretations,
        confidence,
      };
    })
    .sort((a, b) => b.count - a.count);
}

export type HistorianChapterSeed = {
  era: string;
  title: string;
  content: string;
  sort_order: number;
  related_dreams: string[];
};

export function generateHistorianChapters(dreams: Dream[]): HistorianChapterSeed[] {
  if (dreams.length === 0) return [];
  const sorted = [...dreams].sort((a, b) => a.dream_date.localeCompare(b.dream_date));

  const eras: { name: string; dreams: Dream[]; theme: string }[] = [];
  const chunkSize = Math.max(1, Math.ceil(sorted.length / 4));
  for (let i = 0; i < sorted.length; i += chunkSize) {
    const chunk = sorted.slice(i, i + chunkSize);
    const dominantEmo = freqMap(chunk.flatMap((d) => d.analysis?.emotions || []));
    const topEmo = Object.entries(dominantEmo).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Neutro';
    const dominantSym = freqMap(chunk.flatMap((d) => d.analysis?.symbols || []));
    const topSym = Object.entries(dominantSym).sort((a, b) => b[1] - a[1])[0]?.[0] || '—';
    eras.push({
      name: `Era ${i / chunkSize + 1}`,
      dreams: chunk,
      theme: `${topEmo} · ${topSym}`,
    });
  }

  const chapterTitles = [
    'O Surgimento dos Sonhos',
    'A Expansão do Universo',
    'O Período dos Pesadelos',
    'A Era Cósmica',
    'O Retorno das Criaturas',
    'A Era das Máquinas',
  ];

  return eras.map((era, i) => {
    const title = chapterTitles[i] || era.name;
    const dreamTitles = era.dreams.map((d) => `"${d.title}"`).join(', ');
    const allSymbols = Array.from(new Set(era.dreams.flatMap((d) => d.analysis?.symbols || [])));
    const allEmotions = Array.from(new Set(era.dreams.flatMap((d) => d.analysis?.emotions || [])));
    const allChars = Array.from(new Set(era.dreams.flatMap((d) => d.analysis?.characters || [])));

    const content = [
      `Esta era compreende ${era.dreams.length} sonho(s), de ${era.dreams[0].dream_date} a ${era.dreams[era.dreams.length - 1].dream_date}.`,
      ``,
      `O tema dominante foi "${era.theme}". Os sonhos desta era incluem: ${dreamTitles}.`,
      ``,
      allSymbols.length > 0 ? `Símbolos proeminentes: ${allSymbols.slice(0, 8).join(', ')}.` : '',
      allEmotions.length > 0 ? `Emoções marcantes: ${allEmotions.slice(0, 6).join(', ')}.` : '',
      allChars.length > 0 ? `Personagens notáveis: ${allChars.slice(0, 6).join(', ')}.` : '',
    ].filter(Boolean).join('\n');

    return {
      era: era.name,
      title,
      content,
      sort_order: i,
      related_dreams: era.dreams.map((d) => d.id),
    };
  });
}

export type ObservatoryEventSeed = {
  event_type: string;
  title: string;
  description: string;
  metadata: Record<string, unknown>;
};

export function generateObservatoryEvents(
  dream: Dream,
  existingDreams: Dream[],
): ObservatoryEventSeed[] {
  const events: ObservatoryEventSeed[] = [];
  const a = dream.analysis;
  if (!a) return events;

  events.push({
    event_type: 'new_dream',
    title: `Novo sonho registrado: "${dream.title}"`,
    description: a.summary,
    metadata: { dream_id: dream.id, date: dream.dream_date },
  });

  const newChars = a.characters.filter(
    (c) => !existingDreams.some((d) => d.id !== dream.id && d.analysis?.characters.includes(c)),
  );
  for (const c of newChars) {
    events.push({
      event_type: 'new_character',
      title: `Novo personagem: ${c}`,
      description: `"${c}" apareceu pela primeira vez no sonho "${dream.title}".`,
      metadata: { character: c, dream_id: dream.id },
    });
  }

  const newPlaces = a.places.filter(
    (p) => !existingDreams.some((d) => d.id !== dream.id && d.analysis?.places.includes(p)),
  );
  for (const p of newPlaces) {
    events.push({
      event_type: 'new_place',
      title: `Novo local: ${p}`,
      description: `"${p}" surgiu no sonho "${dream.title}".`,
      metadata: { place: p, dream_id: dream.id },
    });
  }

  const recSymbols = a.symbols.filter((s) => {
    return existingDreams.filter((d) => d.id !== dream.id && d.analysis?.symbols.includes(s)).length >= 1;
  });
  for (const s of recSymbols) {
    events.push({
      event_type: 'recurring_symbol',
      title: `Símbolo recorrente: ${s}`,
      description: `"${s}" voltou a aparecer no sonho "${dream.title}".`,
      metadata: { symbol: s, dream_id: dream.id },
    });
  }

  if (a.lucid_probability > 70) {
    events.push({
      event_type: 'lucid_dream',
      title: `Sonho lúcido detectado: "${dream.title}"`,
      description: `Probabilidade de lucidez: ${a.lucid_probability}%.`,
      metadata: { dream_id: dream.id, probability: a.lucid_probability },
    });
  }

  if (a.nightmare_probability > 70) {
    events.push({
      event_type: 'nightmare',
      title: `Pesadelo detectado: "${dream.title}"`,
      description: `Probabilidade de pesadelo: ${a.nightmare_probability}%.`,
      metadata: { dream_id: dream.id, probability: a.nightmare_probability },
    });
  }

  if (a.connections.length > 0) {
    events.push({
      event_type: 'connection',
      title: `Conexões encontradas com "${dream.title}"`,
      description: a.connections.join('; '),
      metadata: { dream_id: dream.id, connections: a.connections },
    });
  }

  return events;
}

export function computeDashboardStats(
  dreams: Dream[],
  elements: WorldElement[],
  symbols: Symbol[],
  mysteries: Mystery[],
  theories: Theory[],
  references: ExternalReference[],
  relations: WorldRelation[],
) {
  const typeCounts: Record<string, number> = {};
  for (const e of elements) {
    typeCounts[e.type] = (typeCounts[e.type] || 0) + 1;
  }

  const allSymbols = dreams.flatMap((d) => d.analysis?.symbols || []);
  const symFreq = freqMap(allSymbols);
  const topSymbols = Object.entries(symFreq).sort((a, b) => b[1] - a[1]).slice(0, 5);

  const allEmotions = dreams.flatMap((d) => d.analysis?.emotions || []);
  const emoFreq = freqMap(allEmotions);
  const topEmotions = Object.entries(emoFreq).sort((a, b) => b[1] - a[1]).slice(0, 5);

  const lucidCount = dreams.filter((d) => (d.analysis?.lucid_probability || 0) > 50).length;
  const nightmareCount = dreams.filter((d) => (d.analysis?.nightmare_probability || 0) > 50).length;

  const openMysteries = mysteries.filter((m) => m.status === 'open').length;
  const resolvedMysteries = mysteries.filter((m) => m.status === 'resolved').length;
  const confirmedTheories = theories.filter((t) => t.status === 'confirmed').length;

  return {
    totalDreams: dreams.length,
    totalCharacters: typeCounts['Personagem'] || 0,
    totalCreatures: (typeCounts['Criatura'] || 0) + (typeCounts['Monstro'] || 0) + (typeCounts['Animal'] || 0),
    totalCities: (typeCounts['Cidade'] || 0) + (typeCounts['Reino'] || 0),
    totalObjects: (typeCounts['Objeto'] || 0) + (typeCounts['Objeto Mágico'] || 0) + (typeCounts['Relíquia'] || 0),
    totalFactions: (typeCounts['Facção'] || 0) + (typeCounts['Império'] || 0) + (typeCounts['Organização'] || 0),
    totalSymbols: symbols.length,
    totalReferences: references.length,
    totalTheories: theories.length,
    totalMysteries: mysteries.length,
    totalConnections: relations.length,
    openMysteries,
    resolvedMysteries,
    confirmedTheories,
    lucidCount,
    nightmareCount,
    topSymbols,
    topEmotions,
  };
}

// ─── DreamAtlas 3.0: DNA, Index, Tree, Masks, States ───────────────

export type DreamDNA = {
  narrative_composition: { genre: string; percentage: number }[];
  emotion_composition: { emotion: string; percentage: number }[];
  lucidity_index: number;
  complexity: number;
  symbol_count: number;
  originality: number;
  emotional_impact: number;
  universe_impact: number;
};

export type DreamIndex = {
  lucidity: number;
  coherence: number;
  emotional_load: number;
  creativity: number;
  mystery: number;
  symbol_count: number;
  complexity: number;
  connection_count: number;
  universe_importance: number;
};

const GENRE_CUES: Record<string, string[]> = {
  'Ficção Científica': ['espaço', 'nave', 'planeta', 'robô', 'android', 'futuro', 'tecnologia', 'holograma', 'cyber', 'ia', 'computador', 'laboratório', 'experimento', 'mutação', 'genético', 'virtual'],
  'Fantasia': ['magia', 'reino', 'castelo', 'dragão', 'elfo', 'fada', 'bruxa', 'feitiço', 'espada mágica', 'profecia', 'reino encantado', 'criatura mágica', 'portal'],
  'Horror': ['monstro', 'sangue', 'assombração', 'pesadelo', 'pavor', 'morto-vivo', 'zumbi', 'demônio', 'ritual', 'maldição', 'sombra', 'gritando', 'medo'],
  'Cotidiano': ['trabalho', 'escola', 'casa', 'família', 'mercado', 'rua', 'ônibus', 'carro', 'conversa', 'café', 'almoço'],
  'Aventura': ['jornada', 'missão', 'explorar', 'descoberta', 'mapa', 'tesouro', 'aventura', 'expedição'],
  'Sobrenatural': ['fantasma', 'espírito', 'maldição', 'possessão', 'paranormal', 'sobrenatural', 'assombração'],
};

export function computeDreamDNA(dream: Dream, allDreams: Dream[]): DreamDNA {
  const a = dream.analysis;
  const text = dream.body.toLowerCase();

  const genreScores: Record<string, number> = {};
  for (const [genre, cues] of Object.entries(GENRE_CUES)) {
    let score = 0;
    for (const c of cues) { if (text.includes(c)) score++; }
    if (score > 0) genreScores[genre] = score;
  }
  const totalGenre = Object.values(genreScores).reduce((s, v) => s + v, 0) || 1;
  const narrative_composition = Object.entries(genreScores)
    .map(([genre, score]) => ({ genre, percentage: Math.round((score / totalGenre) * 100) }))
    .sort((a, b) => b.percentage - a.percentage);
  if (narrative_composition.length === 0) narrative_composition.push({ genre: 'Cotidiano', percentage: 100 });

  const emoFreq = freqMap(a?.emotions || []);
  const totalEmo = Object.values(emoFreq).reduce((s, v) => s + v, 0) || 1;
  const emotion_composition = Object.entries(emoFreq)
    .map(([emotion, count]) => ({ emotion, percentage: Math.round((count / totalEmo) * 100) }))
    .sort((a, b) => b.percentage - a.percentage);

  const lucidity_index = Math.max(a?.lucid_probability || 0, dream.lucidity * 10);
  const symbol_count = a?.symbols.length || 0;
  const wordCount = dream.body.split(/\s+/).length;
  const complexity = Math.min(100, Math.round(symbol_count * 7 + wordCount / 10 + (a?.archetypes.length || 0) * 5));
  const originality = Math.min(100, Math.round((a?.bizarreness || 0) * 0.6 + symbol_count * 3 + (100 - Math.min(100, allDreams.filter(d => {
    const ds = d.analysis?.symbols || [];
    const cs = a?.symbols || [];
    return ds.filter(s => cs.includes(s)).length > cs.length / 2;
  }).length * 20))));
  const emotional_impact = Math.min(100, Math.round((a?.emotions.length || 0) * 12 + (a?.nightmare_probability || 0) * 0.3));
  const connections = allDreams.filter(d => d.id !== dream.id && (d.analysis?.symbols || []).some(s => (a?.symbols || []).includes(s))).length;
  const universe_impact = Math.min(100, Math.round(connections * 8 + symbol_count * 3 + (a?.archetypes.length || 0) * 6));

  return {
    narrative_composition,
    emotion_composition,
    lucidity_index,
    complexity,
    symbol_count,
    originality,
    emotional_impact,
    universe_impact,
  };
}

export function computeDreamIndex(dream: Dream, allDreams: Dream[]): DreamIndex {
  const a = dream.analysis;
  const dna = computeDreamDNA(dream, allDreams);
  const connections = allDreams.filter(d => d.id !== dream.id && (d.analysis?.symbols || []).some(s => (a?.symbols || []).includes(s))).length;

  return {
    lucidity: Math.round(dna.lucidity_index),
    coherence: Math.round(a?.realism || 50),
    emotional_load: dna.emotional_impact,
    creativity: dna.originality,
    mystery: Math.min(100, Math.round((a?.nightmare_probability || 0) * 0.3 + (a?.symbols.length || 0) * 5 + (100 - (a?.realism || 50)) * 0.2)),
    symbol_count: a?.symbols.length || 0,
    complexity: dna.complexity,
    connection_count: connections,
    universe_importance: dna.universe_impact,
  };
}

export type DreamTreeNode = {
  dream: Dream;
  children: Dream[];
  is_continuation: boolean;
  confidence: number;
};

export function buildDreamTree(dreams: Dream[]): DreamTreeNode[] {
  const sorted = [...dreams].sort((a, b) => a.dream_date.localeCompare(b.dream_date));
  const roots: DreamTreeNode[] = [];
  const used = new Set<string>();

  for (const dream of sorted) {
    if (used.has(dream.id)) continue;
    const a = dream.analysis;
    if (!a) { roots.push({ dream, children: [], is_continuation: false, confidence: 0 }); continue; }

    let bestParent: Dream | null = null;
    let bestScore = 0;

    for (const other of sorted) {
      if (other.id === dream.id || used.has(other.id)) continue;
      if (other.dream_date > dream.dream_date) continue;
      const o = other.analysis;
      if (!o) continue;

      const sharedSymbols = (a.symbols).filter(s => o.symbols.includes(s)).length;
      const sharedChars = (a.characters).filter(c => o.characters.includes(c)).length;
      const sharedPlaces = (a.places).filter(p => o.places.includes(p)).length;
      const score = sharedSymbols * 3 + sharedChars * 2 + sharedPlaces * 2;

      if (score > bestScore && score >= 4) {
        bestScore = score;
        bestParent = other;
      }
    }

    if (bestParent) {
      const parent = roots.find(r => r.dream.id === bestParent!.id);
      if (parent) {
        parent.children.push(dream);
        used.add(dream.id);
      }
    }
  }

  for (const d of sorted) {
    if (!used.has(d.id)) {
      const existing = roots.find(r => r.dream.id === d.id);
      if (!existing) roots.push({ dream: d, children: [], is_continuation: false, confidence: 0 });
    }
  }

  for (const root of roots) {
    root.children = root.children.sort((a, b) => a.dream_date.localeCompare(b.dream_date));
    root.is_continuation = root.children.length > 0;
    root.confidence = root.children.length > 0 ? Math.min(95, 40 + root.children.length * 15) : 0;
  }

  return roots.sort((a, b) => a.dream.dream_date.localeCompare(b.dream.dream_date));
}

export type MaskSuggestion = {
  identities: string[];
  unified_name: string;
  confidence: number;
  reason: string;
};

export function detectMasks(dreams: Dream[]): MaskSuggestion[] {
  const allChars = dreams.flatMap(d => d.analysis?.characters || []);
  const charFreq = freqMap(allChars);

  const DESCRIPTORS: Record<string, string[]> = {
    'homem': ['homem', 'senhor', 'cara', 'moço', 'indivíduo'],
    'mulher': ['mulher', 'senhora', 'moça', 'dama'],
    'sombra': ['sombra', 'silhueta', 'figura escura', 'figura sombria'],
    'desconhecido': ['desconhecido', 'estranho', 'sem nome', 'sem rosto', 'misterioso'],
    'preto': ['preto', 'escuro', 'negro', 'sombrio'],
  };

  const groups: string[][] = [];
  const grouped = new Set<string>();

  for (const [char] of Object.entries(charFreq)) {
    if (grouped.has(char)) continue;
    const lower = char.toLowerCase();
    const group: string[] = [char];
    grouped.add(char);

    for (const [otherChar] of Object.entries(charFreq)) {
      if (grouped.has(otherChar) || otherChar === char) continue;
      const otherLower = otherChar.toLowerCase();

      let isSimilar = false;
      for (const [, words] of Object.entries(DESCRIPTORS)) {
        const charMatches = words.filter(w => lower.includes(w)).length;
        const otherMatches = words.filter(w => otherLower.includes(w)).length;
        if (charMatches > 0 && otherMatches > 0 && Math.abs(charMatches - otherMatches) <= 1) {
          isSimilar = true;
          break;
        }
      }

      if (lower.includes(otherLower) || otherLower.includes(lower)) isSimilar = true;

      if (isSimilar) {
        group.push(otherChar);
        grouped.add(otherChar);
      }
    }
    if (group.length >= 2) groups.push(group);
  }

  return groups.map(group => {
    const totalAppearances = group.reduce((sum, name) => sum + (charFreq[name] || 0), 0);
    const confidence = Math.min(95, 50 + totalAppearances * 8 + group.length * 5);
    const unified = group.sort((a, b) => (charFreq[b] || 0) - (charFreq[a] || 0))[0];
    return {
      identities: group,
      unified_name: unified,
      confidence,
      reason: `${group.length} descrições provavelmente representam a mesma entidade, com ${totalAppearances} aparições totais.`,
    };
  }).sort((a, b) => b.confidence - a.confidence);
}

export type DreamStateStat = {
  category: string;
  label: string;
  count: number;
  percentage: number;
  trend: number[];
};

export function computeDreamStates(dreams: Dream[]): DreamStateStat[] {
  const categories: { key: string; label: string; cues: string[] }[] = [
    { key: 'perseguição', label: 'Perseguições', cues: ['persegui', 'perseguido', 'fugindo', 'fugi', 'correndo de', 'caçando'] },
    { key: 'voo', label: 'Voo', cues: ['voar', 'voei', 'voando', 'flutuar', 'flutuei', 'levitar'] },
    { key: 'água', label: 'Água', cues: ['água', 'rio', 'mar', 'oceano', 'lago', 'chuva', 'cachoeira', 'nadando', 'mergulho'] },
    { key: 'fogo', label: 'Fogo', cues: ['fogo', 'chama', 'incêndio', 'queimando', 'vulcão', 'explosão'] },
    { key: 'máquinas', label: 'Máquinas', cues: ['máquina', 'robô', 'computador', 'tecnologia', 'engrenagem', 'circuito'] },
    { key: 'cidades', label: 'Cidades', cues: ['cidade', 'rua', 'prédio', 'avenida', 'metrô', 'trânsito', 'urban'] },
    { key: 'familiares', label: 'Familiares', cues: ['mãe', 'pai', 'irmão', 'irmã', 'família', 'avó', 'avô', 'tio', 'tia', 'primo', 'prima'] },
    { key: 'desconhecidos', label: 'Desconhecidos', cues: ['desconhecido', 'estranho', 'sem nome', 'nunca vi', 'nunca tinha visto'] },
    { key: 'criaturas', label: 'Criaturas', cues: ['monstro', 'criatura', 'besta', 'demônio', 'ser estranho', 'entidade'] },
    { key: 'ambientes_fechados', label: 'Ambientes Fechados', cues: ['quarto', 'sala', 'casa', 'prédio', 'interior', 'teto', 'paredes'] },
    { key: 'ambientes_naturais', label: 'Ambientes Naturais', cues: ['floresta', 'mata', 'campo', 'praia', 'montanha', 'rio', 'céu aberto', 'natureza'] },
  ];

  const sorted = [...dreams].sort((a, b) => a.dream_date.localeCompare(b.dream_date));
  const chunkCount = Math.min(6, Math.max(1, Math.ceil(sorted.length / 3)));
  const chunkSize = Math.max(1, Math.ceil(sorted.length / chunkCount));

  return categories.map(cat => {
    let count = 0;
    const trend: number[] = [];

    for (let i = 0; i < sorted.length; i += chunkSize) {
      const chunk = sorted.slice(i, i + chunkSize);
      let chunkCount = 0;
      for (const d of chunk) {
        const lower = d.body.toLowerCase();
        if (cat.cues.some(c => lower.includes(c))) chunkCount++;
      }
      count += chunkCount;
      trend.push(chunkCount);
    }

    return {
      category: cat.key,
      label: cat.label,
      count,
      percentage: sorted.length > 0 ? Math.round((count / sorted.length) * 100) : 0,
      trend,
    };
  }).filter(s => s.count > 0);
}
