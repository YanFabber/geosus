# AGENTS.md — GeoSUS

Assistente web (PWA mobile-first) que ajuda pessoas com sintomas a decidir **a qual unidade do SUS ir em João Pessoa** (USF/UBS, UPA, hospital ou SAMU 192). A IA classifica urgência e escreve o resumo; **o código** escolhe a unidade.

## Stack
- Next.js (App Router) + TypeScript estrito + Tailwind + shadcn/ui
- Vercel AI SDK + `@ai-sdk/groq` (Groq), saída estruturada com Zod (`generateObject` ou `generateText` + `Output.object`, conforme a versão instalada — confirme com Context7). Modelo com *strict mode* de JSON Schema: `openai/gpt-oss-120b` (plano B rápido: `openai/gpt-oss-20b`). Strict exige todos os campos `required` e `additionalProperties: false` — por isso o schema da IA é um objeto único com campos `nullable` (ver api.md)
- Supabase (Postgres): `units`, `neighborhoods`, `queue_reports`
- Leaflet + OpenStreetMap (`react-leaflet`, carregado só no cliente)
- Web Speech API (pt-BR) com fallback para texto
- Vitest para testes de regras puras
- Deploy: Vercel via GitHub (merge na `master` = produção; cada PR ganha um link de preview)

## Pastas
```
src/
  app/
    page.tsx                 # relato (texto/voz) + localização
    triagem/page.tsx         # perguntas da IA (máx. 3)
    resultado/page.tsx       # unidade, mapa, "Como chegar", fila, resumo
    alarme/page.tsx          # "Ligue 192" (tela cheia, botão tel:192)
    api/triage/route.ts      # POST: sinais de alarme -> IA -> pergunta|resultado
    api/summary/route.ts     # POST: resumo para a recepção
    api/units/route.ts       # GET: unidade recomendada (código, não IA)
    api/queue/route.ts       # GET status / POST relato de fila
    manifest.ts              # PWA
  components/                # UI (shadcn em components/ui)
  lib/
    redflags.ts              # checagem determinística (sem rede)
    triage/schema.ts         # Zod: TriageStep, TriageResult
    triage/prompt.ts         # system prompt
    triage/demo.ts           # respostas DEMO_MODE
    units/select.ts          # filtro por tipo + aberto agora + Haversine
    geo/haversine.ts
    queue/rule.ts            # regra 30 min / histórico / indisponível
    data/                    # units.json, neighborhoods.json (fallback local)
    supabase/server.ts       # cliente server-only
supabase/schema.sql, supabase/seed.sql
tests/                       # *.test.ts (redflags, select, queue, casos de triagem)
public/icons/                # ícones PWA 192/512
```

## Comandos
```
pnpm install        # requer Node >= 22.12 (vitest/rolldown)
pnpm dev            # http://localhost:3000
pnpm test           # vitest run
pnpm lint
pnpm build
```

## Variáveis de ambiente (nunca commitar; só `.env.example` vai pro repo)
| Nome | Onde | Obrigatória |
|---|---|---|
| `GROQ_API_KEY` | servidor | não (sem ela → DEMO_MODE) |
| `GROQ_MODEL` | servidor | não (padrão `openai/gpt-oss-120b`) |
| `DEMO_MODE` | servidor | não (`true` força respostas pré-definidas) |
| `NEXT_PUBLIC_SUPABASE_URL` | cliente+servidor | não (sem ela → dados locais) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | cliente+servidor | não |
| `SUPABASE_SERVICE_ROLE_KEY` | **só servidor** | não |

O app **tem que rodar com zero variáveis** (`pnpm dev` → DEMO_MODE + unidades de `lib/data` + fila em memória). Jurados rodam o repositório.

## Regras de segurança (inegociáveis)
1. `lib/redflags.ts` roda **antes** de qualquer chamada à IA, no servidor e também no cliente (para resposta instantânea). Bateu → `/alarme`. Roda de novo em cada resposta do usuário.
2. **Na dúvida, escalar**: erro/timeout da IA, JSON inválido ou campos faltando → tratar como `urgente` (UPA). Nunca rebaixar a urgência que a IA deu.
3. **Nunca diagnosticar.** Prompt e resumo proíbem nomes de doença; a UI diz "orientação, não diagnóstico".
4. A IA **não escolhe unidade**: só devolve `{urgencia, servico, justificativa}`. Endereço, distância e horário vêm do código.
5. Não armazenar conversa: nada de relato em banco, log ou analytics. `console.log` de corpo de requisição é proibido.
6. Anônimo: sem login. `deviceId` aleatório no `localStorage`, enviado só como hash SHA-256 para o limite da fila.
7. Remover CPF/telefone/e-mail (regex) do texto antes de mandar à IA.
8. Fila fictícia sempre marcada **"Simulação"**.
9. Geolocalização só após toque do usuário (consentimento); alternativa: escolher bairro.
10. Chaves só em variáveis de ambiente. Nunca em arquivo versionado, nunca em código cliente (exceto `NEXT_PUBLIC_*` do Supabase anon).

## DEMO_MODE
- Ativo se `DEMO_MODE=true` **ou** `GROQ_API_KEY` ausente.
- `lib/triage/demo.ts` casa o relato (normalizado, sem acento) com os casos de `triage-test-cases.md` por palavras-chave e devolve as mesmas perguntas/resultados roteirizados; sem correspondência → 1 pergunta genérica e resultado `urgente`/UPA (escalar).
- Resumo em DEMO_MODE: template determinístico com relato + respostas.
- Banner discreto "Modo demonstração" na UI.

## Padrões
- Componentes server por padrão; `"use client"` só onde precisa (voz, mapa, geolocalização).
- Tipos compartilhados em `lib/triage/schema.ts` (ver `api.md`). Validar toda entrada de API com Zod.
- Texto da UI em português simples, frases curtas, botões grandes (≥ 48px), contraste AA.
- Fuso: `America/Recife` para "aberto agora".
- Commits pequenos e frequentes, mensagem em português (`feat:`, `fix:`, `docs:`, `chore:`).

## Fluxo de Git (obrigatório)
A `master` é protegida: **ninguém dá push direto**. Todo código entra por pull request.
1. Atualize: `git switch master && git pull`.
2. Crie um branch curto por tarefa: `git switch -c <papel>/<tarefa>` — prefixos `ux/` (A), `feat/` (B e C), `docs/` (D), `fix/` (qualquer um).
3. Antes de abrir o PR, rode `pnpm lint && pnpm test && pnpm build` e traga a `master`: `git pull origin master`.
4. `git push -u origin HEAD` e `gh pr create --fill`. A Vercel comenta o **link de preview** no PR — teste no celular.
5. CI verde (lint + testes + build) + preview ok → **o próprio autor faz o merge** (squash). O branch é apagado automaticamente.
6. Branch vive no máximo ~1 h. Integre cedo e várias vezes; os marcos (11:20, 13:00) são checagens no celular, não o momento de juntar código.
7. A partir das **14:50 (congelamento)**, só o Yan (papel D) faz merge, e só de `fix/`.
8. Conflito em arquivo de outra frente: chame o dono do arquivo antes de resolver.
- Não adicionar dependências sem avisar o papel D.

## Divisão por papel
- **A — Frontend**: telas, microfone, mapa, PWA (manifest, ícones, `display: standalone`), estados de carregando/erro.
- **B — Backend/dados**: Supabase (schema, seed, RLS), `units/select.ts`, Haversine, horário, `queue/rule.ts`, `/api/units`, `/api/queue`.
- **C — IA**: `redflags.ts`, prompt, perguntas, schema Zod, `/api/triage`, `/api/summary`, `demo.ts`, 10 casos de teste automatizados.
- **D — Integração/entrega**: repo, Vercel, env vars, README, documento, roteiro, pitch, vídeo de backup, revisão final.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
