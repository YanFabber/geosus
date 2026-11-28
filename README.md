# GeoSUS

**Conte o que está sentindo e descubra a qual porta do SUS ir agora — em João Pessoa.**

Web app instalável no celular (PWA) que, a partir de um relato em texto ou voz, indica se o caso é para a **USF/UBS**, **UPA**, **hospital** ou **SAMU 192**, e mostra a unidade certa **aberta e mais próxima**, com mapa, rota, situação de lotação e um resumo pronto para entregar na recepção.

🔗 **Demo:** https://geosus.vercel.app (abra no celular e use "Adicionar à tela inicial")
🎥 **Vídeo:** _[link do vídeo — preencher no envio]_ · 📄 **Documento:** _[link — preencher no envio]_

> ⚠️ **Orientação, não diagnóstico.** O GeoSUS não substitui avaliação profissional. Em emergência, **ligue 192**. Dados de lotação e fila marcados como **"Simulação"** são fictícios.

<!-- TODO no fim: print ou GIF das telas (relato → perguntas → resultado → 192) -->

---

## O problema

Quem sente algo precisa decidir, antes de ser atendido, **para onde ir**. Casos leves lotam UPAs e hospitais; casos graves perdem tempo indo à unidade errada. A rede tem várias portas (USF, UPA, hospital, SAMU) e a população nem sempre sabe qual é a certa — nem qual está aberta agora.

## Como funciona

```
Relato (texto ou voz)
   │
   ├─► Sinais de alarme (regras, sem IA, instantâneo) ──► tela "Ligue 192"
   │
   ▼
IA (Groq · openai/gpt-oss-120b) faz até 3 perguntas
   │   saída estruturada: { urgencia, servico, justificativa }
   ▼
O CÓDIGO escolhe a unidade: tipo certo + aberta agora + mais próxima (Haversine)
   │
   ▼
Resultado: unidade, distância, mapa, "Como chegar", lotação, resumo para a recepção
```

Três camadas, de propósito:
1. **Regras determinísticas** checam sinais de alarme (dor no peito, AVC, convulsão, sangramento grave…) **antes** de qualquer IA.
2. **IA** entende o relato coloquial, faz as perguntas certas e classifica a urgência em formato estruturado e validado (Zod, JSON Schema strict). Também escreve o resumo para a recepção.
3. **Código** escolhe a unidade. A IA nunca inventa endereço, horário ou distância.

## Funcionalidades

- Relato por **texto ou voz** (Web Speech API, pt-BR), com exemplos tocáveis.
- **Triagem conversacional** com no máximo 3 perguntas e respostas rápidas.
- **Tela "Ligue 192"** com botão de ligar, disparada por regra ou por classificação de emergência.
- **Unidade recomendada** aberta agora, por GPS (com consentimento) ou por bairro; mapa (Leaflet/OpenStreetMap) e botão **"Como chegar"**.
- **Resumo para a recepção**: sintomas, início e respostas, sem diagnóstico; copiar ou compartilhar.
- **Mapa das unidades** (`/mapa`) com filtro por tipo.
- **Lotação** informada pela unidade e por relatos de usuários (simulação), com **tela do funcionário** (`/unidade`) e **painel do gestor** (`/gestor`).
- **PWA**: instalável, tela cheia, ícone próprio.
- **Modo demonstração** (DEMO_MODE): funciona sem nenhuma chave.

## Rodar em 1 minuto (sem chaves)

Requisitos: **Node.js ≥ 22.12** e **pnpm** (a versão vem do `packageManager` do `package.json`; ative com `corepack enable`).

```bash
git clone https://github.com/YanFabber/geosus.git
cd geosus
pnpm install
pnpm dev
```

Abra http://localhost:3000. Sem variáveis de ambiente, o app roda em **modo demonstração**: respostas da triagem pré-definidas para os casos do roteiro, unidades e bairros de `src/lib/data/` e lotação em memória.

### Casos para testar

| Digite (ou fale) | Esperado |
|---|---|
| "Febre de 39 há 3 dias, dor no corpo e atrás dos olhos" | Urgente → **UPA** |
| "Nariz escorrendo e garganta arranhando faz dois dias, sem febre" | Não urgente → **USF** |
| "Dor forte no peito que desce pro braço" | **Ligue 192** na hora |
| "Minha mãe tá com a boca torta e a fala enrolada" | **Ligue 192** |
| Negue a localização e escolha o bairro "Mangabeira" | Unidade a partir do bairro |

Os 10 casos completos (incluindo ambíguos) estão em [docs/triage-test-cases.md](docs/triage-test-cases.md).

## Rodar com IA real

1. Crie uma chave gratuita em https://console.groq.com/keys.
2. Copie `.env.example` para `.env.local` e preencha:

```
GROQ_API_KEY=gsk_...
GROQ_MODEL=openai/gpt-oss-120b
DEMO_MODE=false
```

3. `pnpm dev`. Para forçar o modo demonstração mesmo com chave, use `DEMO_MODE=true`.

Opcional — Supabase para persistir os relatos de lotação: preencha `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` e `SUPABASE_SERVICE_ROLE_KEY` (esta só no servidor) e aplique `supabase/migrations/` (`npx supabase db push` ou SQL Editor). Sem Supabase, a lotação fica em memória.

> `.env.local` nunca vai para o repositório (está no `.gitignore`). Não commite chaves.

## Testes

```bash
pnpm test    # 279 testes: sinais de alarme, triagem (DEMO_MODE), escolha de unidade, fila, UI
pnpm lint
pnpm build
pnpm eval    # opcional: roda os 10 casos de triagem contra a IA real (precisa de GROQ_API_KEY)
```

Critério dos casos de triagem: **nunca classificar abaixo do esperado**; escalar é aceitável.

## Segurança e privacidade

- Sinais de alarme checados por regra **antes** da IA; a regra roda de novo a cada resposta.
- **Na dúvida, escala:** erro, timeout ou resposta inválida da IA vira "urgente → UPA". A urgência da IA nunca é rebaixada.
- **Nunca diagnostica:** prompt e resumo proíbem nomes de doença.
- **Sem login e sem guardar a conversa:** nada do relato vai para banco, log ou analytics.
- CPF, telefone e e-mail são removidos do texto antes de ir para a IA.
- Relato de lotação anônimo: identificador aleatório do aparelho, enviado só como hash, limitado a 1 relato por unidade a cada 30 minutos.
- Geolocalização só depois que a pessoa toca no botão; alternativa por bairro.

## Stack, modelos e APIs

| Item | Uso |
|---|---|
| Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui | App e PWA |
| [Groq](https://groq.com) · `openai/gpt-oss-120b` | Perguntas, classificação estruturada, resumo |
| Vercel AI SDK (`ai`, `@ai-sdk/groq`) + Zod | Saída estruturada tipada |
| Web Speech API | Voz em pt-BR |
| Leaflet + OpenStreetMap | Mapa |
| Google Maps (link) | Rotas |
| Supabase (Postgres) | Relatos de lotação (opcional) |
| Vitest, GitHub Actions | Testes e CI |
| Vercel | Deploy |

## Dados

- **24 unidades** em João Pessoa (4 UPAs, 7 hospitais, 13 USFs) e **33 bairros**, em [`src/lib/data/`](src/lib/data/) e [`supabase/data/`](supabase/data/).
- Coordenadas: **OpenStreetMap** (© contribuidores do OpenStreetMap, licença ODbL). Endereços cruzados com a imprensa local. Itens incertos marcados como **"verificar"** — confirme por telefone antes de ir.
- Lotação, fila e histórico exibidos com selo **"Simulação"** são fictícios.

## Estrutura

```
src/app/            páginas (/, /triagem, /resultado, /alarme, /mapa, /unidade, /gestor) e rotas /api/*
src/lib/redflags.ts sinais de alarme (determinístico)
src/lib/triage/     prompt, schema, cliente Groq, DEMO_MODE
src/lib/units/      escolha da unidade (tipo, horário, distância)
src/lib/queue/      regra e armazenamento da lotação
src/lib/data/       unidades e bairros (fallback local)
docs/               arquitetura, contrato de API, casos de teste, decisões
tests/, evals/      testes automatizados e avaliação com IA real
```

Mais detalhes: [docs/architecture.md](docs/architecture.md) · [docs/api.md](docs/api.md) · [docs/red-flags.md](docs/red-flags.md) · [docs/DECISIONS.md](docs/DECISIONS.md)

## Limitações e próximos passos

- Só João Pessoa; horários das USFs são o padrão assumido onde não havia fonte.
- Lotação ainda simulada; próximo passo é integrar dados oficiais da Secretaria Municipal de Saúde.
- Protocolo de sinais de alarme não é validado clinicamente; próximo passo é validar com profissionais da regulação (Classificação de Risco do SUS).
- Expandir para a Paraíba usando o CNES.

## Time

Feito no **Hack IA Brasil** (João Pessoa, 28/11/2026).

| Papel | Pessoa |
|---|---|
| Frontend | _[nome]_ |
| Backend e dados | _[nome]_ |
| IA | _[nome]_ |
| Integração e entrega | Yan Fabber |

<!-- TODO no fim: confirmar nomes/papéis e GitHub de cada um -->
