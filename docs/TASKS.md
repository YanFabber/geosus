# TASKS — Hack IA Brasil, 28/11

Marcos: **09:20 começa · 11:20 ponta a ponta no celular (feio, mas funcionando) · 13:00 almoço escalonado · 14:50 congelar features · 15:45 enviar · 16:00 prazo · 16:30 pitch**

Regra: cada um trabalha em arquivos próprios (ver AGENTS.md › Pastas). Todo código entra por PR com CI verde e preview testado; branches curtos (≤ 1 h), merge pelo próprio autor (squash). Depois das 14:50, só o Yan faz merge. Detalhes em AGENTS.md › Fluxo de Git.

## 09:20–09:50 — Setup (D lidera, todos assistem 5 min)
- **D**: executar RUNBOOK-0920 (repo, scaffold, drafts, env, primeiro deploy). Link público no grupo às 09:50.
- **A**: shadcn init + componentes (button, card, textarea, badge, dialog, select, sonner); layout mobile base.
- **B**: projeto Supabase, rodar `schema.sql`; converter `drafts/units.csv`/`neighborhoods.csv` → `seed.sql` + `lib/data/*.json`.
- **C**: `lib/triage/schema.ts` (tipos do api.md) **primeiro** e push — todos dependem disso.

## 09:50–11:20 — Esqueleto ponta a ponta
- **A**: tela relato (textarea + botão mic com Web Speech pt-BR, esconder se indisponível) → tela perguntas (opções rápidas + texto) → tela resultado (dados mockados) → tela alarme (tel:192). Botão "Usar minha localização" + seletor de bairro.
- **B**: `haversine.ts`, `units/select.ts` + testes (casos 4/5 extras de horário/bairro); `/api/units`.
- **C**: `redflags.ts` + testes dos casos 1–3 e robustez; `/api/triage` com DEMO_MODE funcionando primeiro, depois IA real.
- **D**: `.env` na Vercel, checar deploy a cada push, testar no celular real (Android e iPhone); começar README.
- **11:20 CHECK (todos, 10 min)**: caso 4 e caso 1 no celular pelo link da Vercel. Se falhar: tudo para até funcionar.

## 11:20–13:00 — Funcionalidade real
- **A**: mapa Leaflet (dynamic import, ssr:false) + "Como chegar"; PWA (manifest, ícones, standalone); estados de loading/erro.
- **B**: `/api/queue` GET/POST, `queue/rule.ts` + testes; limite 30 min por device_hash; seed de histórico simulado (8 semanas, ~400 relatos `simulado=true`).
- **C**: prompt final + 3 perguntas; pós-checagem (emergencia→alarme, falha→urgente); `/api/summary` + template DEMO; rodar os 10 casos contra a IA real e ajustar prompt.
- **D**: documento do projeto (rascunho), roteiro da demo ensaiado 1x, lista de perguntas dos jurados.

## 13:00–14:50 — Polimento e casos
- **A**: UI fila (badge + "Simulação" + botões curta/média/longa); "Resumo para a recepção" (copiar/compartilhar, fonte grande); acessibilidade (contraste, foco, tamanho).
- **B**: validação de dados (marcar `verificado`), alternativas (2 próximas), parâmetro `agora` para demo; ajudar A na integração.
- **C**: testes automatizados dos 10 casos em DEMO_MODE (CI local); opcional *texto livre → categoria de fila* — **cortar primeiro se atrasar**.
- **D**: README completo (rodar sem chave), documento final, slides/roteiro do pitch, gravar vídeo de backup **às 14:30** com a versão atual.

- **A/B**: resultado com mapa ampliado, referência de GPS ou centro do bairro, distância em linha reta e motivo da sugestão. A interface preserva a ordem por movimento quando a API fornece dados comparáveis. GPS acompanha a posição na tela de resultado e identifica o bairro pelo [arquivo de bairros do IBGE, Censo 2022](https://geoftp.ibge.gov.br/organizacao_do_territorio/malhas_territoriais/malhas_de_setores_censitarios__divisoes_intramunicipais/censo_2022/bairros/gpkg/UF/PB/).
- **A/B**: cartões mostram a faixa estimada de deslocamento de carro. A mensagem de localização indica se o navegador negou o acesso, se a posição demorou ou se está indisponível.

## 14:50 — CONGELAR
Só correções de bug. Nenhuma dependência nova. D faz tag `v1.0-demo` e confere deploy.

## 14:50–15:45 — Ensaio e entrega
- Todos: 2 ensaios do pitch cronometrados (3 min) + rodada de perguntas (jury-qa.md).
- **D**: regravar vídeo se a versão mudou; conferir checklist; **15:45 enviar** (repo, link público, README, documento, vídeo).
- **A/B/C**: testar o link num celular "limpo" (aba anônima), modo avião→hotspot, DEMO_MODE ligado como plano B.

## Ordem de corte (se atrasar)
1. Fila por texto livre (IA) · 2. Alternativas de unidade · 3. Histórico "Geralmente" (mostrar só recente/indisponível) · 4. Mapa (manter "Como chegar") · **Nunca cortar**: sinais de alarme, DEMO_MODE, resumo, escolha por código.
