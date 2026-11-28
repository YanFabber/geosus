# Plano de UX/Frontend — GeoSUS (papel A)

Data: 28/11/2026. Marcos: **11h20** ponta a ponta no celular · **14h50** congelar · **15h45** envio.
Leitores: dois agentes codificadores em worktrees separados (Frente 1 e Frente 2). Leia AGENTS.md, `docs/api.md` e este arquivo inteiro antes de codar.

---

## 0. Fatos do repo que mudam como se escreve código (conferidos em 28/11)

| Fato | Consequência |
|---|---|
| `next.config.ts` tem `cacheComponents: true` | Páginas são pré-renderizadas. **Não use `useSearchParams`** (exigiria `<Suspense>`). Estado do fluxo vem do `sessionStorage` via `useSyncExternalStore` com `getServerSnapshot = () => null` (o HTML pré-renderizado mostra `LoadingState`; sem erro de hidratação). |
| `next/dynamic` com `ssr: false` só funciona em **Client Component** (`node_modules/next/dist/docs/01-app/02-guides/lazy-loading.md`) | O mapa precisa de um wrapper `"use client"` (`UnitMapLazy.tsx`) que chama `dynamic(..., { ssr: false })`. |
| `eslint-config-next` 16 traz regras novas de hooks (ex.: `setState` síncrono dentro de `useEffect`) | Ler storage/APIs do browser com `useSyncExternalStore`, não com `useEffect(() => setX(...))`. Buscar dados em `useEffect` com `.then(set...)` é aceito. |
| shadcn estilo `base-nova` sobre `@base-ui/react`; `Button` padrão tem `h-8` | Não usar tamanhos do shadcn. Nossos botões têm `min-h-12` (48px) / `min-h-14` (56px). `Dialog` usa `open`/`onOpenChange` do base-ui (ver `src/components/ui/dialog.tsx`: `Dialog`, `DialogContent`, `DialogTitle`, `DialogDescription`, `DialogClose`). |
| `cn` vem do pacote `cn` (`src/lib/utils.ts`) | Importar `cn` de `@/lib/utils`. |
| Não há `vitest.config.ts` nem `tests/` | Vitest não resolve `@/` sem config. **Em `src/lib/ui/**` use imports relativos entre si**; testes em `tests/ui/*.test.ts` importam com caminho relativo (`../../src/lib/ui/...`). Ambiente `node`: só funções puras (sem jsdom/testing-library, nenhuma dependência nova). |
| Sem `public/icons/`, `layout.tsx` com Geist do Google Fonts e `lang="en"` | Frente 1 troca para fonte do sistema (sem fetch de fonte no build), `lang="pt-BR"`, ícones PWA. |
| Geolocalização e microfone exigem HTTPS | No celular, testar pelo link da Vercel (preview ou produção) ou `corepack pnpm dev --experimental-https`. IP da rede local em http **não** libera GPS nem mic. |

Regra de dependências: **nenhuma dependência nova** (tudo necessário já está no `package.json`: leaflet, react-leaflet, lucide-react, sonner, base-ui).

---

## 1. Fluxo, rotas e estados

```
/  (relato + localização opcional)
 ├─ redflags no cliente bateu ───────────────────────────────► /alarme
 └─ POST /api/triage
      ├─ alarme ─────────────────────────────────────────────► /alarme
      ├─ pergunta ──► /triagem (até 3; cada resposta: redflags cliente → POST de novo)
      └─ resultado ─► /resultado
                        ├─ urgencia "emergencia" ou servico "samu" ──► /alarme (defesa extra)
                        ├─ sem origem → LocationPicker → GET /api/units
                        └─ até 2 UnitCards + mapa + fila + resumo + "Já fui atendido"
```

Estado do fluxo: `sessionStorage["geosus.flow"]` (sobrevive a refresh; apagado em "Começar de novo"). **Nunca** em URL, `localStorage`, log ou analytics (regra 5).

### Estados por tela

| Tela | Estado | O que a pessoa vê |
|---|---|---|
| `/` | inicial | Título, campo de texto, `MicButton`, `LocationPicker` compacto (opcional), "Continuar" |
| `/` | voz indisponível | Sem botão "Falar"; linha "Seu navegador não permite falar aqui. Escreva no campo acima." |
| `/` | voz negada/erro | Toast/linha: "Não conseguimos ouvir. Escreva no campo acima." |
| `/` | enviando | `LoadingState` (botão desabilitado, `aria-busy`) |
| `/` | relato curto | Erro inline ligado ao campo (`aria-describedby`) |
| `/triagem` | pergunta | "Pergunta N de até 3", pergunta como `h1`, `OptionButton`s + "Não tenho certeza" + "Responder com minhas palavras" |
| `/triagem` | sem estado (acesso direto) | Redireciona para `/` |
| `/triagem` | carregando | `LoadingState` (texto muda após 6 s) |
| qualquer | erro/timeout/JSON inválido da IA | Resultado seguro **urgente → UPA** com texto "Não conseguimos avaliar com segurança agora. Por precaução, procure uma UPA." (nunca tela de erro genérica) |
| `/resultado` | sem origem | `LocationPicker` em destaque antes das unidades |
| `/resultado` | GPS negado/timeout | Mensagem + seletor de bairro aberto |
| `/resultado` | carregando unidades | Skeleton de 1 cartão + texto "Procurando a unidade aberta mais perto…" |
| `/resultado` | 2 unidades | Mapa com pinos 1 e 2 + 2 cartões numerados |
| `/resultado` | 1 unidade | Mapa com 1 pino + 1 cartão (sem texto "opções") |
| `/resultado` | nenhuma (404 JSON) | "Não achamos uma unidade compatível aberta perto de você." + botão "Procurar UPA no Google Maps" + 192 |
| `/resultado` | erro de rede em unidades | "Não conseguimos carregar as unidades." + "Tentar de novo" + 192 |
| `/resultado` | `fallback` presente | Caixa informativa (`--warn`) com o texto de `fallback` (ex.: USF fechada → UPA) |
| `/resultado` | fila recente / histórico / indisponível | `QueueBadge` (ver §2) |
| `/resultado` | `simulacao: true` | Etiqueta "Simulação" ao lado da fila |
| `/resultado` | unidade fechada | Sem `QueueBadge` (unidade fechada nunca recebe lotação) |
| `/alarme` | com sinal | Motivo, "Ligar 192", aviso de não dirigir, hospital mais próximo se houver origem |
| `/alarme` | saúde mental | Também botão "Ligar 188 (CVV)" |
| `/alarme` | sem estado | Versão genérica (funciona sem sessionStorage) |
| todas | DEMO_MODE ou mock | `DemoBanner` no topo |

---

## 2. Tokens e componentes base

### 2.1 Tokens (`src/app/globals.css`, Frente 1, commit 1)

Substituir os valores de `:root` (manter o bloco `.dark` do shadcn como está; **dark mode fora do escopo**). Contrastes medidos em 28/11.

```css
:root {
  /* marca */
  --brand: #164A68;        /* botão principal, foco, links — branco sobre ele 9,49:1 */
  --brand-fg: #FFFFFF;
  --ink: #234353;          /* texto — 9,97:1 sobre --surface */
  --surface: #F5FAF9;      /* fundo da página */
  --card: #FFFFFF;
  --meta: #526A76;         /* metadados — 5,7:1 sobre branco, 5,41:1 sobre --surface */
  --ok: #35623B;  --ok-bg: #EAF5E7;     /* serviço comprovado — 6,32:1 */
  --warn: #86461C; --warn-bg: #FFF2E2;  /* "Simulação", ressalvas — 6,55:1 */
  --alarm: #B42318; --alarm-fg: #FFFFFF; --alarm-bg: #FEF3F2; /* SÓ 192/alarme — 6,57:1 */
  --line: #7A8F99;         /* borda de controles (input, OptionButton) — 3,38:1, cumpre 1.4.11 */
  --divider: #D8E3E6;      /* separador decorativo */
  --header-gradient: linear-gradient(135deg, #164A68 0%, #35623B 100%); /* branco ≥ 7:1 nas duas pontas */

  /* mapeamento shadcn */
  --background: var(--surface); --foreground: var(--ink);
  --card-foreground: var(--ink); --popover: var(--card); --popover-foreground: var(--ink);
  --primary: var(--brand); --primary-foreground: var(--brand-fg);
  --muted-foreground: var(--meta); --destructive: var(--alarm);
  --ring: var(--brand); --border: var(--divider); --input: var(--line);
  --radius: 0.875rem;
}
```

No `@theme inline` acrescentar: `--color-brand`, `--color-brand-fg`, `--color-ink`, `--color-surface`, `--color-meta`, `--color-ok`, `--color-ok-bg`, `--color-warn`, `--color-warn-bg`, `--color-alarm`, `--color-alarm-fg`, `--color-alarm-bg`, `--color-line`, `--color-divider` (cada um `var(--x)`), `--text-small: 0.9375rem` (15px; classe `text-small`) e `--font-sans: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`.

Em `@layer base`: `body { font-size: 1rem; line-height: 1.5 }`; `:focus-visible { outline: 3px solid var(--brand); outline-offset: 2px }`; `@media (prefers-reduced-motion: reduce) { *{animation:none!important;transition:none!important} }`.

Regras de uso (viram critério de aceite):
- Corpo 16px (`text-base`); telas de decisão (pergunta, título do resultado, alarme) ≥ 18px (`text-lg`); títulos 24px (`text-2xl font-semibold`).
- Texto secundário **≥ 15px** (`text-small`) e só em `--meta`/`--ink`. **Proibido** `text-xs`/`text-sm` fora de `src/components/ui`.
- Vermelho (`--alarm`) só em: `Call192Bar`, `AlarmScreen`, bloco "Ligue 192 se tiver". Nunca para erro de formulário (use `--warn` + ícone + texto).
- Degradê só no `AppHeader`.
- Gravidade/estado nunca só por cor: sempre texto + ícone.
- Coluna única `max-w-[420px] mx-auto px-4`; testada em 360 e 390px.
- Alvos de toque ≥ 48px (`min-h-12`); botão principal e 192 com 56px (`min-h-14`).

### 2.2 Componentes

Pastas: `src/components/base/` (Frente 1, compartilhados), `src/components/flow/` (Frente 1, telas de relato/pergunta/alarme), `src/components/result/` (Frente 2). Não editar `src/components/ui/*` (shadcn).

Critérios de acessibilidade comuns: `button` nativo (ou base-ui Button) para ações, `a` para navegação/links externos; foco visível; sem `outline-none` sem substituto; ícones `aria-hidden` com texto visível ao lado.

| Componente | Arquivo | Props (TS) | Comportamento | Acessibilidade |
|---|---|---|---|---|
| `PageShell` | base/PageShell.tsx | `{ children: ReactNode; back?: { href: string; label?: string }; hideCall192?: boolean }` | `AppHeader` + `<main>` coluna única + `Call192Bar`; `pb-40` para o conteúdo não ficar sob a barra | Um `<main>`; skip não necessário (header curto) |
| `AppHeader` | base/AppHeader.tsx | `{ back?: { href: string; label?: string } }` | Altura 56px, fundo `--header-gradient`, `BrandMark` (SVG pin+cruz) + "GeoSUS"; "Voltar" à esquerda se `back` | `<header>`; "Voltar" é `Link` com texto, alvo 48px |
| `BrandMark` | base/BrandMark.tsx | `{ size?: number }` | SVG inline do pin com cruz branca (mesmo desenho dos ícones PWA) | `aria-hidden` (o nome vem do texto) |
| `Call192Bar` | base/Call192Bar.tsx | `{}` | `fixed bottom-0`, fundo branco, borda superior, `padding-bottom: max(12px, env(safe-area-inset-bottom))`; `<a href="tel:192">` vermelho sólido 56px "Ligar 192" + legenda | Mesmo texto e posição em todas as telas (exceto `/alarme`, que tem o próprio botão idêntico) |
| `PrimaryButton` | base/PrimaryButton.tsx | `ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean; tone?: "brand" \| "alarm"; asLink?: { href: string; external?: boolean } }` | Largura total, 56px, `text-lg font-semibold`; `loading` → spinner + `aria-busy`, desabilitado | Texto sempre visível (nada de só ícone) |
| `OptionButton` | base/OptionButton.tsx | `{ label: string; onSelect: () => void; selected?: boolean; disabled?: boolean }` | Largura total, 56px, fundo branco, borda `--line` 1.5px, texto `--ink` 18px, alinhado à esquerda. **Todas as opções com o mesmo peso visual** (risco nunca mais fraco que "não") | `aria-pressed` se `selected` |
| `LoadingState` | base/LoadingState.tsx | `{ message: string; slowMessage?: string; slowAfterMs?: number }` | Spinner + mensagem; troca para `slowMessage` após `slowAfterMs` (padrão 6000) | `role="status"` `aria-live="polite"` |
| `DemoBanner` | base/DemoBanner.tsx | `{ kind: "demo" \| "mock" }` | Faixa fina `--warn-bg`/`--warn` sob o header | Texto, não só cor |
| `MicButton` | flow/MicButton.tsx | `{ onTranscript: (text: string, isFinal: boolean) => void; onUnavailable?: () => void }` | Web Speech `pt-BR`, `interimResults: true`, `continuous: false`; toque inicia/para; mesmo tamanho do "Continuar" (regra do protótipo: "Falar" não pode ser menor); se API ausente renderiza `null` e chama `onUnavailable` | `aria-pressed` enquanto ouve; texto "Ouvindo… toque para parar"; status em `aria-live` |
| `LocationPicker` | flow/LocationPicker.tsx | `{ value: Origem \| null; onChange: (o: Origem) => void; variant: "compact" \| "full" }` | Botão "Usar minha localização" chama `getCurrentPosition` **só no toque** (timeout 8000, maximumAge 60000); negado/timeout → abre `<select>` de bairros (34 nomes); mostra a escolha atual com "Trocar" | `<label>` no select; erro em `aria-live` |
| `AlarmScreen` | flow/AlarmScreen.tsx | `{ sinal: string \| null; motivo: string \| null; showCvv: boolean; nearest: UnitsResponse \| null }` | Faixa vermelha com `h1` branco "Ligue 192 agora"; corpo claro; botão "Ligar 192" (igual ao da barra); CVV se `showCvv`; hospital mais próximo como informação secundária com "Como chegar"; link de texto "Voltar e corrigir o que escrevi" | Foco no `h1` ao montar; botão 192 é o primeiro controle |
| `UnitCard` | result/UnitCard.tsx | `{ index: 1 \| 2; unidade: Unidade; distanciaKm: number; abertaAgora: boolean; motivo?: string; queue: QueueStatus \| null; comoChegarUrl: string; highlighted?: boolean; onShowOnMap?: () => void }` | Número do pino, tipo por extenso ("UPA · aberta 24h"), nome, endereço + bairro, distância, horário, `QueueBadge` (só se aberta), fonte + data, aviso se `verificado=false`, "Como chegar" (abre Google Maps em nova aba) | `<article aria-labelledby>`; "Como chegar" com `sr-only` "(abre o Google Maps)"; número do pino em texto, não só no mapa |
| `UnitMap` / `UnitMapLazy` | result/UnitMap.tsx, result/UnitMapLazy.tsx | `{ pins: Array<{ id: string; index: 1 \| 2; lat: number; lng: number; name: string }>; origin: { lat: number; lng: number } \| null; activeId: string \| null; onPinClick: (id: string) => void }` | Leaflet + tiles OSM, `L.divIcon` com número (evita bug de imagem do marcador), `fitBounds`, altura 200px, `scrollWheelZoom={false}`, `dragging={false}` (não prende a rolagem no celular), atribuição OSM visível | `role="region" aria-label="Mapa das unidades"`; mapa é complementar: toda informação está nos cartões |
| `QueueBadge` | result/QueueBadge.tsx | `{ status: QueueStatus }` | Ícone de pessoas (1/2/3 bonecos) + rótulo + recência; "Simulação" se `simulacao`; sempre a linha "Caso grave é atendido primeiro, mesmo com a unidade cheia." | Texto completo; ícones `aria-hidden` |
| `QueueReportSheet` | result/QueueReportSheet.tsx | `{ open: boolean; onOpenChange: (o: boolean) => void; unitId: string; unitName: string; servico: ServicoFila }` | Base-ui `Dialog` ancorado embaixo; 4 `OptionButton`s; POST; 201 → toast de agradecimento; 429 → mensagem; erro → "Não conseguimos enviar agora." | `DialogTitle` presente; foco no primeiro botão; Esc fecha |
| `SummarySheet` | result/SummarySheet.tsx | `{ open: boolean; onOpenChange: (o: boolean) => void; request: SummaryRequest }` | POST `/api/summary`; mostra texto em 20px; "Copiar" (clipboard) e "Compartilhar" (só se `navigator.share` existir); falha → resumo local por template | Texto em `<pre className="whitespace-pre-wrap font-sans">`; "Copiado" em `aria-live` |
| `WarningSigns` | result/WarningSigns.tsx | `{ servico: Servico }` | Bloco "Ligue 192 se tiver" (borda e título `--alarm`, ícone telefone) e, se `servico === "usf"`, bloco "Vá à UPA hoje se tiver" (`--warn`) | Títulos com texto; listas `<ul>` |
| `ResultView` | result/ResultView.tsx | `{}` (lê o flow store) | Orquestra a tela de resultado (ver §3) | Foco no `h1` ao carregar |

---

## 3. Microcopy final (pt-BR)

Princípios: frases curtas; descrever o **lugar**, nunca a gravidade; nunca nome de doença; a palavra "triagem" não aparece na interface (use "orientação"); toda tela de decisão termina com "Em caso de piora, ligue 192."

### Comuns
- Header: "GeoSUS" · Voltar: "Voltar"
- Call192Bar: botão "Ligar 192" · legenda "Para qualquer emergência. A ligação é grátis."
- Rodapé de decisão: "Orientação, não diagnóstico. Em caso de piora, ligue 192."
- DemoBanner demo: "Modo demonstração: respostas prontas, sem IA." · mock: "Dados de exemplo: o servidor ainda não respondeu."
- Loading triagem: "Pensando na melhor orientação…" → após 6 s: "Está demorando um pouco. Aguarde mais alguns segundos."

### `/` Relato
- h1: "Para onde ir?"
- Subtítulo: "Conte o que está sentindo. Indicamos a unidade do SUS certa, perto de você."
- Label do campo: "O que você está sentindo?"
- Placeholder: "Ex.: febre de 39 há 3 dias e dor no corpo"
- Mic: "Falar" · ouvindo: "Ouvindo… toque para parar" · indisponível: "Seu navegador não permite falar aqui. Escreva no campo acima." · erro: "Não conseguimos ouvir. Escreva no campo acima."
- Botão: "Continuar"
- Erro curto: "Escreva um pouco mais sobre o que está sentindo."
- Limite: "Máximo de 1000 letras." (contador aparece a partir de 900)
- Localização (compacto): "Onde você está?" · "Usar minha localização" · "Escolher bairro" · escolhido: "Perto de: Bancários · Trocar" / "Perto de: sua localização · Trocar"
- Privacidade: "Sem cadastro. O que você escreve não fica guardado."

### Localização (detalhes)
- Pedindo: "Procurando sua localização…"
- Negado: "Sem acesso à localização. Escolha seu bairro."
- Timeout/sem sinal: "Não achamos sua localização. Escolha seu bairro."
- Select: label "Seu bairro em João Pessoa", primeira opção "Escolha o bairro"

### `/triagem` Perguntas
- Progresso: "Pergunta 1 de até 3"
- h1: texto da pergunta vindo da API
- Opção extra sempre presente: "Não tenho certeza"
- Resposta livre: link-botão "Responder com minhas palavras" → label "Sua resposta" · botão "Enviar resposta"
- Rodapé de decisão (comum)

### `/resultado`
Título por `servico` (h1):
| servico | h1 | subtítulo |
|---|---|---|
| usf | "Procure um posto de saúde (USF)" | "Pelo que você contou, o posto de saúde pode atender você." |
| upa | "Vá a uma UPA hoje" | "Pelo que você contou, é melhor ser atendido hoje." |
| hospital | "Vá a um hospital" | "Pelo que você contou, o hospital é o lugar mais indicado." |
| pediatria | "Leve a criança para atendimento hoje" | "Indicamos um lugar que atende crianças." |
| maternidade | "Vá a uma maternidade" | "Indicamos uma maternidade aberta." |

- Resultado seguro (fallback de erro): h1 "Vá a uma UPA hoje" · subtítulo "Não conseguimos avaliar com segurança agora. Por precaução, procure uma UPA."
- "Por que esta orientação": texto de `justificativa` (rótulo "Por que esta orientação")
- WarningSigns: "Ligue 192 se tiver" — itens: "Dor ou aperto no peito"; "Falta de ar forte"; "Boca torta, fala enrolada ou braço fraco"; "Desmaio, convulsão ou muita sonolência"; "Sangramento que não para". Para USF também "Vá à UPA hoje se tiver": "Febre alta que não baixa"; "Vômito que não para ou não consegue beber água"; "Dor forte que piora"; "Você ficar em dúvida". (Se `src/lib/redflags.ts` exportar rótulos, usar os de lá; senão, esta lista fica em `src/lib/ui/result-copy.ts` com comentário apontando `docs/red-flags.md`.)
- Ordem fixa: h1 → WarningSigns → fallback (se houver) → mapa → cartões → resumo → "Já fui atendido".
- Lista: "Unidades perto de você" (2) / "Unidade perto de você" (1)
- Cartão: "1 · UPA · Aberta 24h" / "2 · Posto de saúde · Aberto até 17h" / fechado: "Fechado agora · abre seg. às 7h"; "2,1 km daqui"; "Como chegar"; fonte: "Fonte: OpenStreetMap · lista conferida em 27/11/2026" (constante `LIST_CHECKED_AT`, papel D confirma a data); `verificado=false`: "Dados de fonte pública. Se puder, confirme por telefone antes de ir."
- Fila (rótulos de `NivelFila`): curta → "Pouca gente" · media → "Normal" · longa → "Muito cheia"
  - recente: "Movimento: Normal · 4 relatos nos últimos 30 min"
  - histórico: "Movimento: geralmente Normal neste horário"
  - indisponível: "Movimento: sem dados suficientes agora"
  - simulação (etiqueta): "Simulação"
  - linha fixa: "Caso grave é atendido primeiro, mesmo com a unidade cheia."
- Nenhuma unidade: "Não achamos uma unidade compatível aberta perto de você." · botão "Procurar UPA no Google Maps"
- Erro de unidades: "Não conseguimos carregar as unidades." · "Tentar de novo"
- Resumo: botão "Resumo para a recepção" · título "Mostre este resumo na recepção" · "Copiar" → "Copiado" · "Compartilhar" · nota "Não é diagnóstico." · erro: "Não conseguimos gerar o resumo pela internet. Este foi montado com o que você contou."
- Relato de movimento: botão secundário "Já fui atendido" · título "Como estava o movimento na {unidade}?" · opções "Pouca gente" / "Normal" / "Muito cheia" / "Agora não" · ok: "Obrigado. Sua resposta ajuda outras pessoas." · 429: "Você já contou sobre esta unidade há pouco. Obrigado!" · erro: "Não conseguimos enviar agora."
- Recomeçar: "Começar de novo" (limpa o estado)

### `/alarme`
- Faixa: h1 "Ligue 192 agora" · linha "SAMU · ligação grátis"
- Corpo: "O que você contou pode ser grave. Não espere melhorar."
- Motivo: "Motivo: {sinal}" (se houver)
- Botão: "Ligar 192"
- Aviso: "Não vá dirigindo sozinho."
- Saúde mental: "Você não está sozinho. Ligue também para o CVV: 188, 24 horas, grátis." · botão "Ligar 188"
- Se não conseguir ligar: "Se não conseguir ligar, vá ao {hospital}, a {x} km." + "Como chegar" · sem origem: "Se não conseguir ligar, vá à UPA ou ao hospital mais perto."
- Link: "Voltar e corrigir o que escrevi"

---

## 4. Contrato de dados do front

### 4.1 `src/lib/ui/contracts.ts` (Frente 1, commit 1) — só tipos, espelho do `docs/api.md`

Copiar literalmente os tipos de `docs/api.md` (`Urgencia`, `Servico`, `TipoUnidade`, `Perfil`, `NivelFila`, `ServicoFila`, `Turno`, `TriageRequest`, `TriageResponse`, `Unidade`, `UnitsResponse`, `QueueStatus`, `SummaryRequest`, `SummaryResponse`) e acrescentar:

```ts
// Espelho de docs/api.md. Quando src/lib/triage/schema.ts existir, trocar por re-export
// (`export type { ... } from "../triage/schema"`) — não manter duas fontes.
export type TriageResultado = Extract<TriageResponse, { tipo: "resultado" }>;
export type TriagePergunta = Extract<TriageResponse, { tipo: "pergunta" }>;
export type TriageAlarme = Extract<TriageResponse, { tipo: "alarme" }>;
export type Origem = { tipo: "gps"; lat: number; lng: number } | { tipo: "bairro"; bairro: string };
export type DataSource = "api" | "mock" | "fallback_seguro";
export interface ApiResult<T> { value: T; source: DataSource }
export interface QueueReportRequest { unitId: string; servico: ServicoFila; nivel: NivelFila; deviceId: string }
export type QueueReportOutcome = "ok" | "limite" | "erro";
export interface FlowState {
  relato: string; turnos: Turno[];
  pergunta: TriagePergunta | null; resultado: TriageResultado | null; alarme: TriageAlarme | null;
  origem: Origem | null; source: DataSource; demo: boolean;
}
```

### 4.2 `src/lib/ui/api-client.ts` (Frente 1, commit 1)

Funções (todas recebem `fetchImpl: typeof fetch = fetch` por último, para teste com `FakeFetch`):
- `postTriage(req: TriageRequest): Promise<ApiResult<TriageResponse>>` — timeout 20 s
- `getUnits(servico: Servico, origem: Origem): Promise<ApiResult<UnitsResponse | null>>` — timeout 8 s; `null` = 404 JSON (nenhuma)
- `getQueue(unitId: string, servico: ServicoFila): Promise<ApiResult<QueueStatus>>` — timeout 8 s
- `postQueueReport(r: QueueReportRequest): Promise<QueueReportOutcome>`
- `postSummary(req: SummaryRequest): Promise<ApiResult<SummaryResponse>>` — timeout 15 s
- `SAFE_TRIAGE_FALLBACK: TriageResultado` = `{ tipo: "resultado", urgencia: "urgente", servico: "upa", justificativa: "Não conseguimos avaliar com segurança agora. Por precaução, procure uma UPA.", demo: false }`

Política de fallback (marcar no código com `// MOCK-FALLBACK:` e `// SAFE-FALLBACK:` para grep):

| Resposta | triage | units | queue GET | summary |
|---|---|---|---|---|
| 2xx com JSON válido (guard de tipo) | `api` | `api` | `api` | `api` |
| 404 **sem** `content-type: application/json` (rota ainda não existe) | `mock` | `mock` | `mock` | `mock` |
| 404 JSON | — | `value: null` (nenhuma) | `indisponivel` | template local |
| 429 (POST queue) | — | — | `"limite"` | — |
| outro 4xx/5xx, timeout, rede, JSON inválido | `SAFE_TRIAGE_FALLBACK` (`fallback_seguro`) | lança `UnitsLoadError` (tela de erro) | `{estado:"indisponivel"}` | template local (`fallback_seguro`) |

Nunca rebaixar: se a resposta for `resultado` com `urgencia: "emergencia"` ou `servico: "samu"`, o front trata como alarme. Guards de tipo mínimos em `src/lib/ui/guards.ts` (`isTriageResponse`, `isUnitsResponse`, `isQueueStatus`, `isSummaryResponse`), testados.

### 4.3 `src/lib/ui/mocks.ts` (Frente 1, commit 1)

Baseado em `docs/triage-test-cases.md` e `../drafts/units.csv`:
- `mockTriage(req)`: normaliza o relato (minúsculas, sem acento). Contém "febre" → caso 7: pergunta 1 "Tem manchas na pele ou sangramento?" `["Sim", "Não"]`; pergunta 2 "Está conseguindo beber líquido?" `["Bem", "Pouco", "Nada"]`; depois `resultado` urgente/upa, justificativa "Febre alta há dias com vômito precisa de avaliação hoje.", `demo: true`. Contém "nariz"/"garganta" → caso 4: "Está com febre?" `["Sim","Não"]` → nao_urgente/usf. Qualquer outro → 1 pergunta "Há quanto tempo começou?" `["Hoje","Há 1 a 3 dias","Mais de 3 dias"]` → urgente/upa.
- `MOCK_UNITS: Record<"usf" | "upa" | "hospital", UnitsResponse>` com dados reais do CSV: UPA → **UPA Bancários** (-7.14829, -34.84237, 24h) + alternativa **UPA Valentina** (-7.19854, -34.84621); USF → **USF Colibris I** (seg–sex 08–16, `verificado: false`) + **USF Vila Saúde**; hospital → **Hospital de Emergência e Trauma Senador Humberto Lucena** (`verificado: false`). `comoChegarUrl` montado com `https://www.google.com/maps/dir/?api=1&destination=LAT,LNG`. `pediatria`/`maternidade` mapeiam para hospital no mock (Arlinda Marques / Cândida Vargas se couber em 2 min; senão hospital geral).
- `MOCK_QUEUE: QueueStatus = { estado: "recente", nivel: "media", relatos: 4, simulacao: true }` (bate com o roteiro da demo).
- `mockSummary(req)`: o mesmo template do `summary-fallback` (Frente 2 faz o template; o mock de commit 1 devolve texto fixo curto e é trocado pelo import depois — ver §5).

### 4.4 `src/lib/ui/flow-store.ts` (Frente 1, commit 1)

- `readFlow(storage: StorageLike): FlowState | null`, `writeFlow(storage, patch: Partial<FlowState>)`, `clearFlow(storage)`; `StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">`; try/catch em tudo (Safari privado) com fallback em memória.
- `useFlowState(): FlowState | null` com `useSyncExternalStore(subscribe, getSnapshot /* string bruta */, () => null)`; parse com `useMemo` sobre a string (snapshot estável evita loop). `writeFlow` dispara `window.dispatchEvent(new Event("geosus:flow"))`.

### 4.5 Sinais de alarme no cliente — `src/lib/ui/redflags-client.ts` (Frente 1)

`detectAlarm(text: string): { sinal: string; motivo: string } | null`.
- Se `src/lib/redflags.ts` já existir na `master` quando a Frente 1 chegar aqui: só re-exporta/adapta `checkRedFlags` de lá.
- Se não: stub mínimo marcado `// STUB-REDFLAGS: trocar por import de ../redflags quando o papel C publicar` cobrindo os casos 1–3 (dor no peito, boca torta/fala enrolada, convulsão/se debatendo/olho revirado), "cobra" e "me matar/suicid". Teste com esses casos. O servidor continua sendo a fonte de verdade.
- `isMentalHealthSignal(sinal: string): boolean` (contém "mental", "suic" ou "matar") para o CVV.

---

## 5. Divisão em duas frentes

### Setup (cada agente, uma vez)
```bash
cd /Users/allejandro/Projetos/hackia-brasil-2026/geosus
git worktree add ../geosus-f1 -b ui/f1-foundation   # Frente 1
git worktree add ../geosus-f2 -b ui/f2-result       # Frente 2
cd ../geosus-fN && corepack pnpm install
```
Integração: AGENTS.md manda integrar pela `master` com build passando. Cada frente faz `git fetch origin && git merge origin/master` antes de cada push; push para `master` só com `lint`, `test` e `build` verdes. `git add` por nome de arquivo. Mensagens em português (`feat:`, `fix:`, `test:`), conforme AGENTS.md.

**Nenhum arquivo é editado pelas duas frentes.** Se a Frente 2 precisar mudar algo da Frente 1 (ex.: um tipo), pede à Frente 1 (ou ao humano) em vez de editar.

### Frente 1 — fundação + relato + perguntas + alarme

| Commit | Arquivos | Tempo |
|---|---|---|
| **1 — fundação (push na master o quanto antes, ~15–20 min)** | `src/app/globals.css`, `src/app/layout.tsx` (lang pt-BR, `metadata` com título/descrição/`appleWebApp: { capable: true, title: "GeoSUS" }`, `viewport` com `themeColor: "#164A68"`, `viewportFit: "cover"`, **sem `maximumScale`**, fonte do sistema, `<Toaster theme="light" />`, `DemoBanner` quando `DEMO_MODE==="true"` ou sem `GROQ_API_KEY` — só booleano, nada de valor de chave), `src/lib/ui/contracts.ts`, `src/lib/ui/guards.ts`, `src/lib/ui/api-client.ts`, `src/lib/ui/mocks.ts`, `src/lib/ui/flow-store.ts`, `src/components/base/{PageShell,AppHeader,BrandMark,Call192Bar,PrimaryButton,OptionButton,LoadingState,DemoBanner}.tsx`, `tests/ui/fakes.ts` (`FakeFetch`, `FakeStorage`), `tests/ui/api-client.test.ts`, `tests/ui/guards.test.ts`, `tests/ui/flow-store.test.ts` | 15–20 min |
| 2 — relato | `src/app/page.tsx` (substitui o template), `src/components/flow/RelatoForm.tsx`, `src/components/flow/MicButton.tsx`, `src/lib/ui/speech.ts` (interface fina sobre `SpeechRecognition`/`webkitSpeechRecognition`, tipos locais), `tests/ui/speech.test.ts` | 25 min |
| 3 — localização | `src/components/flow/LocationPicker.tsx`, `src/lib/ui/bairros.ts` (34 nomes copiados de `../drafts/neighborhoods.csv`, comentário: trocar por `lib/data/neighborhoods.json` quando B publicar), `src/lib/ui/geolocation.ts` (wrapper com timeout e mapeamento de erro), `tests/ui/geolocation.test.ts` | 20 min |
| 4 — perguntas | `src/app/triagem/page.tsx`, `src/components/flow/TriageQuestion.tsx`, `src/lib/ui/options.ts` (`withUnsureOption(opcoes)` acrescenta "Não tenho certeza" uma vez; `nextRoute(resp)`), `src/lib/ui/redflags-client.ts`, `tests/ui/options.test.ts`, `tests/ui/redflags-client.test.ts` | 30 min |
| **→ 11h20: caso 4 e caso 1 no celular** (resultado ainda pode estar com a tela da Frente 2 parcial) | | |
| 5 — alarme | `src/app/alarme/page.tsx`, `src/components/flow/AlarmScreen.tsx`, `src/lib/ui/alarm-copy.ts` (`isMentalHealthSignal`), `tests/ui/alarm-copy.test.ts` | 20 min |
| 6 — PWA | `src/app/manifest.ts` (`name: "GeoSUS"`, `short_name: "GeoSUS"`, `lang: "pt-BR"`, `start_url: "/"`, `display: "standalone"`, `background_color: "#F5FAF9"`, `theme_color: "#164A68"`, ícones 192/512 `purpose: "any"` e 512 `maskable`), `public/icons/geosus-mark.svg`, `public/icons/icon-192.png`, `public/icons/icon-512.png`, `src/app/apple-icon.png` (180), `src/app/icon.svg`; remover `src/app/favicon.ico` e `public/{next,vercel,file,globe,window}.svg` | 15 min |
| 7 — polimento | foco no `h1` ao trocar de tela (`useFocusHeading` em `src/components/base/useFocusHeading.ts`), revisão de copy, ajustes de a11y | resto |

PNG dos ícones sem dependência nova: `qlmanage -t -s 512 -o "$TMPDIR" public/icons/geosus-mark.svg` (gera `geosus-mark.svg.png`) e `sips -z 192 192` para o menor; conferir com `file`. Se falhar, usar `src/app/icon.tsx`/`apple-icon.tsx` com `ImageResponse` de `next/og` (convenção de arquivo do Next, já instalada).

### Frente 2 — resultado + mapa + fila + resumo

**Antes do merge do commit 1 (começa já, só arquivos sem dependência de contrato):**

| Ordem | Arquivos |
|---|---|
| A1 | `src/lib/ui/maps-url.ts` (`directionsUrl(lat, lng)`, `searchUrl(query)`), `tests/ui/maps-url.test.ts` |
| A2 | `src/components/result/UnitMap.tsx` (`"use client"`, `import "leaflet/dist/leaflet.css"`, `divIcon` numerado, atribuição OSM), `src/components/result/UnitMapLazy.tsx` (`"use client"` + `dynamic(() => import("./UnitMap"), { ssr: false, loading })`) |
| A3 | `src/lib/ui/share.ts` (`copyText(text, clipboard)`, `shareText(text, nav)`: retornam `"ok" \| "indisponivel" \| "erro"`), `tests/ui/share.test.ts` (fakes locais no arquivo de teste até o merge) |

**Depois de `git merge origin/master` com o commit 1:**

| Commit | Arquivos |
|---|---|
| B1 | `src/lib/ui/queue-display.ts` (`queueLevelLabel`, `queueLine(status)`, `toServicoFila(servico, perfil)`: usf/upa/hospital-geral → `clinica_geral`, pediatria → `pediatria`, maternidade → `obstetricia`, perfil trauma → `trauma`), `src/components/result/QueueBadge.tsx`, `tests/ui/queue-display.test.ts` |
| B2 | `src/lib/ui/result-copy.ts` (títulos por `servico`, listas de WarningSigns, `LIST_CHECKED_AT`, `openingLine(unidade, abertaAgora, agora)`), `src/components/result/UnitCard.tsx`, `src/components/result/WarningSigns.tsx`, `tests/ui/result-copy.test.ts` |
| B3 | `src/app/resultado/page.tsx` (server, só renderiza `<PageShell back={{href:"/"}}><ResultView /></PageShell>`), `src/components/result/ResultView.tsx` (lê flow; redireciona para `/alarme` se emergência/samu; usa `LocationPicker` da Frente 1 se faltar origem — se ainda não estiver na master, mostra botão "Escolher bairro" provisório e troca depois; busca units + fila em paralelo; sincroniza pino ↔ cartão via `activeId`) |
| B4 | `src/lib/ui/summary-fallback.ts` (`buildLocalSummary(req)` no formato do api.md, sem diagnóstico), `src/components/result/SummarySheet.tsx`, `tests/ui/summary-fallback.test.ts` |
| B5 | `src/lib/ui/device-id.ts` (`getDeviceId(storage, randomUUID)` em `localStorage["geosus.device"]`; o servidor faz o hash), `src/components/result/QueueReportSheet.tsx`, `tests/ui/device-id.test.ts` |

Ajuste cruzado único: depois que B4 estiver na master, a Frente 1 troca o corpo de `mockSummary` em `mocks.ts` por `buildLocalSummary` (dono de `mocks.ts` continua sendo a Frente 1).

### Resumo de arquivos por frente

**Frente 1**: `src/app/globals.css`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/triagem/page.tsx`, `src/app/alarme/page.tsx`, `src/app/manifest.ts`, `src/app/icon.svg`, `src/app/apple-icon.png`, `public/icons/*`, `src/components/base/*` (PageShell, AppHeader, BrandMark, Call192Bar, PrimaryButton, OptionButton, LoadingState, DemoBanner, useFocusHeading), `src/components/flow/*` (RelatoForm, MicButton, LocationPicker, TriageQuestion, AlarmScreen), `src/lib/ui/{contracts,guards,api-client,mocks,flow-store,speech,geolocation,bairros,options,redflags-client,alarm-copy}.ts`, `tests/ui/{fakes,api-client,guards,flow-store,speech,geolocation,options,redflags-client,alarm-copy}.test.ts` (fakes sem `.test`).

**Frente 2**: `src/app/resultado/page.tsx`, `src/components/result/*` (ResultView, UnitCard, UnitMap, UnitMapLazy, QueueBadge, QueueReportSheet, SummarySheet, WarningSigns), `src/lib/ui/{maps-url,share,queue-display,result-copy,summary-fallback,device-id}.ts`, `tests/ui/{maps-url,share,queue-display,result-copy,summary-fallback,device-id}.test.ts`.

**Fora das duas frentes (não tocar)**: `src/lib/triage/*`, `src/lib/redflags.ts`, `src/lib/units/*`, `src/lib/queue/*`, `src/lib/data/*`, `src/app/api/*`, `src/components/ui/*`, `package.json`, `next.config.ts`, `supabase/*`.

---

## 6. Critérios de aceite

### Comuns (cada commit que vai para a master)
- [ ] `corepack pnpm lint` sem erro; `corepack pnpm test` verde (colar a saída real); `corepack pnpm build` verde.
- [ ] `git diff --cached` sem segredo; nenhum `console.log` com relato/resposta.
- [ ] `grep -rnE "text-(xs|sm)\b" src/app src/components/base src/components/flow src/components/result` → vazio.
- [ ] `grep -rn "useSearchParams" src` → vazio.
- [ ] Toda função nova em `src/lib/ui` tem teste; I/O externo simulado com classes nomeadas (`FakeFetch`, `FakeStorage`, `FakeClipboard`), nada de rede real.
- [ ] Screenshot em 390×844 e 360×780 de cada tela tocada (Chrome DevTools ou extensão do Chrome), salvos em `$TMPDIR`, caminho no relatório do commit/PR. Sem rolagem horizontal.

### Frente 1
- [ ] `/` funciona com zero env vars: digitar o caso 4 → perguntas → `/resultado` (mesmo que parcial). Digitar o caso 1 → `/alarme` **sem chamada de rede** (verificar na aba Network).
- [ ] Resposta de pergunta com sinal de alarme ("ele desmaiou") → `/alarme`.
- [ ] Toda pergunta mostra "Não tenho certeza"; todas as opções com o mesmo estilo e altura ≥ 56px.
- [ ] Forçar erro (`/api/triage` retornando 500 ou desligar a rede no DevTools) → resultado UPA com o texto de fallback seguro, nunca tela de erro.
- [ ] Mic: no Chrome Android ditado preenche o campo; no Firefox desktop o botão some e aparece a linha de texto alternativa.
- [ ] Geolocalização só é pedida após toque; negar → select de bairro aberto com foco nele.
- [ ] `Call192Bar` idêntica em `/`, `/triagem`, `/resultado`; `tel:192`; não cobre conteúdo (rolar até o fim).
- [ ] `/alarme` abre direto pela URL sem estado e mostra versão genérica; com sinal de saúde mental mostra "Ligar 188".
- [ ] Lighthouse (DevTools) em `/`: Acessibilidade ≥ 95; manifest válido e "instalável" (aba Application → Manifest sem erros).
- [ ] `<html lang="pt-BR">`; zoom do navegador não bloqueado.

### Frente 2
- [ ] Com zero env vars (mocks): `/resultado` mostra 2 cartões numerados e 2 pinos com os mesmos números; tocar no pino destaca o cartão e vice-versa.
- [ ] Mapa não quebra o build (`ssr: false` dentro de Client Component) e mostra "© OpenStreetMap contributors".
- [ ] "Como chegar" abre `https://www.google.com/maps/dir/?api=1&destination=…` em nova aba.
- [ ] Ordem: h1 → "Ligue 192 se tiver" → fallback → mapa → cartões. Para USF, "Vá à UPA hoje se tiver" aparece antes do cartão.
- [ ] Fila: os 3 estados renderizam com texto (testar trocando `MOCK_QUEUE`); "Simulação" visível quando `simulacao`; unidade fechada sem fila; linha "Caso grave é atendido primeiro…" sempre presente com fila.
- [ ] 1 unidade e nenhuma unidade (404 JSON) renderizam os estados de §1.
- [ ] Resumo: abre, mostra texto ≥ 20px, "Copiar" funciona; sem `/api/summary` usa template local e avisa.
- [ ] "Já fui atendido" → sheet com 4 opções; 2º envio em 30 min mostra a mensagem do 429 (com a rota do B) ou "Não conseguimos enviar agora" (sem rota).
- [ ] Nada de fila nem "Já fui atendido" quando o fluxo veio de alarme.

### Roteiro de verificação de UX por personas (390px, ~3 min cada, 13h–14h30)
1. **Idosa hipertensa, baixa visão** — zoom do navegador em 200%: sem texto cortado nem sobreposição; "Ligar 192" sempre visível; contraste ok. Relato "dor de cabeça forte e tontura, pressão alta" → deve escalar (alarme ou UPA), nunca "posto".
2. **Mãe, filho febril às 22h40** — caso 7 com `agora` à noite: resultado UPA; "Ligue 192 se tiver" aparece antes do cartão; nenhuma dose de remédio; "Não tenho certeza" disponível em toda pergunta.
3. **Agricultor, pouca leitura, picado por cobra** — usar só voz: "fui picado por uma cobra" → `/alarme` instantâneo; aviso "Não vá dirigindo sozinho"; nenhuma lotação nem pedido de relato.
4. **Enfermeira de classificação de risco** — conferir que a interface nunca diz "pouco urgente/triagem/diagnóstico"; descreve o lugar; resumo segue o formato do api.md e diz "não é diagnóstico"; erro da IA vira UPA.
5. **Designer iOS** — Safari iPhone: área segura (notch e barra inferior), alvos ≥ 48px, foco visível com teclado, um cartão por unidade, degradê só no header, vermelho só no 192.

---

## 7. Riscos e ordem de corte

| Risco | Mitigação |
|---|---|
| B/C atrasam as rotas | Mocks por 404 não-JSON, marcados com `DemoBanner kind="mock"` |
| Web Speech falha no iPhone (principalmente no PWA instalado) | Testar às 11h20 no iPhone real; se falhar, texto (o roteiro já prevê colar) |
| `cacheComponents` quebra páginas client | Sem `useSearchParams`; estado via `useSyncExternalStore`; rodar `build` a cada commit |
| Leaflet no SSR (`window is not defined`) | Só via `UnitMapLazy` (`ssr: false` em Client Component) |
| Testes não resolvem `@/` | Imports relativos em `src/lib/ui` e `tests/ui` |
| Dialog do base-ui difere do Radix | Ler `src/components/ui/dialog.tsx` antes; usar `open`/`onOpenChange` |
| Teste no celular pela rede local sem HTTPS | Usar preview da Vercel ou `--experimental-https` |
| Fallback de mock mascarar falha real em produção | Só 404 **não-JSON** vira mock; qualquer outro erro de triagem vira UPA |

Cortar nesta ordem se atrasar:
1. Dark mode (já fora) e botão "Ouvir" (leitura em voz alta; só se sobrar tempo após 14h).
2. "Compartilhar" no resumo (fica "Copiar").
3. Segunda unidade (fica 1 cartão).
4. Mapa (fica "Como chegar").
5. `QueueReportSheet` (fica só a leitura da fila).
6. Polimento de ícones PWA (manifest mínimo com o SVG).

**Nunca cortar**: `Call192Bar`, `/alarme` com redflags no cliente, fallback seguro UPA, "Não tenho certeza", resumo (com template local), "Simulação" visível, "Em caso de piora, ligue 192".

---

## 8. Skills sugeridas (só listadas, nada instalado — decisão do humano)

Busca em skills.sh em 28/11/2026 (`/api/search`), contagens de instalação no momento:

| Skill | Fonte | Instalações | Para quê |
|---|---|---|---|
| `vercel-react-best-practices` | vercel-labs/agent-skills | 940.603 | Padrões React/Next de performance; fonte oficial da Vercel |
| `web-design-guidelines` | vercel-labs/agent-skills | 917.203 | Revisão de UI contra guidelines web (inclui acessibilidade) |
| `accessibility` | addyosmani/web-quality-skills | 75.318 | Auditoria WCAG focada em web |

Instalação (se aprovado): `npx skills add vercel-labs/agent-skills@vercel-react-best-practices`. Observação: nenhuma cobre especificamente Next 16 com `cacheComponents`; a referência confiável continua sendo `node_modules/next/dist/docs`. Já disponíveis sem instalar: `design:accessibility-review`, `design:ux-copy`, `frontend-design`.
