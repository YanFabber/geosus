// STUB-REDFLAGS: trocar por import de ../redflags quando o papel C publicar.
// O servidor continua sendo a fonte de verdade; isto só dá resposta instantânea e
// funciona sem rede. Sem tratamento de negação, de propósito (docs/red-flags.md).
export interface AlarmSignal {
  sinal: string;
  motivo: string;
}

interface AlarmRule {
  sinal: string;
  pattern: RegExp;
}

const MOTIVO_PADRAO = "O que você descreveu pode ser grave e precisa de atendimento agora.";

const RULES: AlarmRule[] = [
  {
    sinal: "Dor ou aperto no peito",
    pattern:
      /(dor|aperto|pressao|queimacao)\s+(\w+\s+){0,3}(no|do|de|em)\s+(o\s+)?peito|peito\s+(apertado|doendo|doi|pesado)|apertando\s+(o\s+)?peito|infarto/,
  },
  {
    sinal: "Falta de ar forte",
    pattern:
      /nao\s+(consigo|consegue|estou conseguindo)\s+respirar|sem conseguir respirar|falta de ar\s+(forte|grave|muito)|ficando sem ar|(estou|to|tou|esta|ta) sem ar(?! condicionado)\b|puxando o ar|(labio|labios|boca)\s+roxo/,
  },
  {
    sinal: "Boca torta, fala enrolada ou braço fraco",
    pattern:
      /boca\s+torta|rosto\s+(caido|torto)|fala\s+(enrolada|embolada)|nao\s+(consigo|consegue)\s+falar|derrame|\bavc\b|(braco|perna)\s+(fraco|fraca|dormente)|perdeu a visao de repente/,
  },
  {
    sinal: "Desmaio ou pessoa que não acorda",
    pattern: /desmai(o|ou|ando|ada|ado)\b|apagou|nao acorda|nao responde|caiu e nao levanta/,
  },
  {
    sinal: "Convulsão",
    pattern:
      /convuls|se debatendo|olhos?\s+revirado|revirando\s+os?\s+olhos?|tremendo e babando/,
  },
  {
    sinal: "Sangramento forte",
    pattern:
      /sangrando muito|sangue nao para|vomit\w*\s+(de\s+)?sangue|tossindo sangue|hemorragia|fezes pretas/,
  },
  {
    sinal: "Acidente ou ferimento grave",
    pattern:
      /acidente de (moto|carro)|atropelad|caiu\s+(de altura|do telhado|da laje)|levou (um )?tiro|tomou (um )?tiro|baleado|facada|esfaquead|osso\s+(pra|para)\s+fora|bateu a cabeca.*(vomit|desmai)/,
  },
  {
    sinal: "Queimadura grave",
    pattern: /queimadura\s+grande|queimou o rosto|choque eletrico/,
  },
  {
    sinal: "Inchaço na boca ou garganta",
    pattern: /(inchou|inchando)\s+(a\s+)?(boca|lingua|garganta)|garganta\s+fechando/,
  },
  {
    sinal: "Intoxicação ou veneno",
    pattern:
      /tomou\s+(muitos|varios)\s+remedios|overdose|envenen|bebeu\s+(veneno|agua sanitaria)|chumbinho/,
  },
  {
    sinal: "Picada de cobra ou escorpião",
    pattern: /\bcobra\b|escorpiao/,
  },
  {
    sinal: "Pensamento de se matar",
    pattern:
      /me matar|se matar|suicid|nao quero mais viver|quero morrer|tirar minha vida/,
  },
  {
    sinal: "Sinal de risco na gravidez",
    pattern:
      /(gravida|gestante).*(sangr|bolsa|convuls)|estourou a bolsa|perdeu (o\s+)?liquido|bebe parou de mexer/,
  },
  {
    sinal: "Bebê ou criança sem reagir",
    pattern: /parou de respirar|crianca\s+(mole|molinha)|bebe\s+(mole|molinho)|roxinh[oa]/,
  },
  {
    sinal: "Dor de cabeça muito forte e repentina",
    pattern:
      /pior dor de cabeca da vida|a pior (dor )?(de cabeca )?da vida|dor de cabeca\s+(de repente|subita)\s+(muito\s+)?forte|nuca\s+(dura|rigida)/,
  },
  {
    sinal: "Confusão repentina",
    pattern: /ficou confus[oa] de repente|nao fala coisa com coisa|nao reconhece ninguem/,
  },
];

/** Minúsculas, sem acento, só letras/números/espaço. */
export function normalizeForAlarm(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Ex.: `detectAlarm("dor forte no peito")` → `{ sinal: "Dor ou aperto no peito", motivo: "…" }` */
export function detectAlarm(text: string): AlarmSignal | null {
  const normalized = normalizeForAlarm(text);
  const match = RULES.find((rule) => rule.pattern.test(normalized));
  return match ? { sinal: match.sinal, motivo: MOTIVO_PADRAO } : null;
}
