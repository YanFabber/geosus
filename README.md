# GeoSUS

**Conte o que está sentindo e descubra a qual porta do SUS ir agora — em João Pessoa.**

O GeoSUS é um web app instalável no celular (PWA). A pessoa descreve os sintomas por texto ou voz, a IA faz perguntas curtas para entender a gravidade (até 10) e o app indica se o caso é para a **USF/UBS (posto de saúde)**, **UPA**, **hospital** ou **SAMU 192**. Em seguida mostra a unidade do tipo certo que está **aberta agora e mais perto**, com mapa, rota, lotação e um **resumo pronto para mostrar na recepção**.

| | |
|---|---|
| 🔗 **Demo pública** | https://geosus.vercel.app — abra no celular |
| 🎥 **Vídeo** | _[preencher no envio]_ |
| 📄 **Documento** | _[preencher no envio]_ |
| 💻 **Repositório** | https://github.com/YanFabber/geosus |

> ⚠️ **Orientação, não diagnóstico.** O GeoSUS não substitui avaliação profissional. Em emergência, **ligue 192**. Tudo o que aparece com o selo **"Simulação"** (lotação, tempos, movimento da unidade) é fictício.

<!-- TODO no envio: print ou GIF das telas (relato → resultado → 192) -->

## Sumário

1. [O que é](#1-o-que-é)
2. [Impacto](#2-impacto)
3. [O que é inovador](#3-o-que-é-inovador)
4. [Aplicação na vida real](#4-aplicação-na-vida-real)
5. [Ferramentas, modelos e APIs](#5-ferramentas-modelos-e-apis)
6. [Como rodar do zero](#6-como-rodar-do-zero)
7. [Variáveis de ambiente](#7-variáveis-de-ambiente)
8. [Passo a passo para testar](#8-passo-a-passo-para-testar)
9. [Testes automatizados](#9-testes-automatizados)
10. [Segurança e privacidade](#10-segurança-e-privacidade)
11. [Dados](#11-dados)
12. [Estrutura do código](#12-estrutura-do-código)
13. [Limitações e próximos passos](#13-limitações-e-próximos-passos)
14. [Problemas comuns](#14-problemas-comuns)
15. [Time](#15-time)

---

## 1. O que é

Quem sente algo precisa decidir, antes de ser atendido, **para onde ir**. A rede pública tem várias portas, cada uma para um tipo de caso:

| Porta | Para quê |
|---|---|
| **USF/UBS** (posto de saúde) | Casos que não são urgentes: gripe leve, renovar receita, acompanhamento |
| **UPA** | Urgências que precisam de atendimento hoje, 24 horas |
| **Hospital** | Casos graves, trauma, pediatria e maternidade |
| **SAMU 192** | Risco de vida imediato |

O GeoSUS responde a essa pergunta em menos de um minuto:

```
Relato (texto ou voz)
   │
   ├─► Sinais de alarme (regras, sem IA, instantâneo) ──► tela "Ligar 192"
   │
   ▼
IA (Groq · openai/gpt-oss-120b, reserva gpt-oss-20b): até 10 perguntas
   │   saída estruturada e validada: { urgencia, servico, justificativa }
   ▼
O CÓDIGO escolhe a unidade: tipo certo + aberta agora + mais próxima
   │
   ▼
Resultado: unidade, distância, mapa, "Como chegar", lotação e resumo para a recepção
```

Funcionalidades:

- **Conversa** por texto ou **voz** (pt-BR), com exemplos prontos para tocar ("Febre", "Tosse ou gripe", "Dor de barriga", "Criança doente").
- **Triagem** com até 10 perguntas curtas (no mínimo 4 antes de concluir que não é emergência) e respostas rápidas em botões.
- **Tela "Ligar 192"**, disparada por regra (sem esperar a IA) ou por classificação de emergência.
- **Unidade recomendada** a partir do GPS (só depois que a pessoa toca no botão) ou do bairro, com distância, tempo de trajeto pelas ruas (quando o roteador está configurado), horário, fonte dos dados, mapa e botão **"Como chegar"** (Google Maps ou Apple Maps).
- **Resumo para a recepção**: queixa, início e respostas, sem diagnóstico, com botões para copiar ou compartilhar.
- **Mapa da cidade** (`/mapa`) com todas as unidades, filtro por tipo e por bairro.
- **Lotação com três fontes**: secretaria (no formato do painel público do IgesDF), equipe da unidade e presença por localização com consentimento.
- **Lotação informada pela unidade**: tela da equipe (`/unidade`) e **ficha da unidade** (ao tocar no pino do mapa), com dados em simulação.
- **PWA**: instalável na tela inicial e abre em tela cheia.
- **Modo demonstração**: o app funciona sem nenhuma chave de API.

## 2. Impacto

- **Menos gente na porta errada.** Casos leves encaminhados à USF deixam a UPA e o hospital para quem precisa. Casos graves vão direto para o 192 ou para a urgência, sem perder tempo num posto que não atende urgência.
- **Menos viagem perdida.** O app só indica unidade **aberta agora**, mostra a distância e avisa quando a informação vem de fonte pública e deve ser confirmada por telefone.
- **Recepção mais rápida.** O resumo organiza o que a pessoa contou (o que sente, desde quando, respostas às perguntas) para mostrar no balcão.
- **Acesso para quem tem dificuldade de ler ou digitar**, com voz e exemplos tocáveis, em linguagem simples e com botões grandes.
- **Informação para a gestão.** A ficha de cada unidade no mapa mostra, de forma agregada e anônima, a lotação, o movimento por horário e o tempo médio de permanência. Hoje esses números são simulados.

Público: qualquer pessoa com celular em João Pessoa, principalmente quem não conhece a rede ou não sabe se o caso é urgente.

## 3. O que é inovador

- **IA no meio, regra e código nas pontas.** A IA faz o que regra não faz: entender relato coloquial, falado e com erros, escolher as perguntas certas, classificar a urgência e escrever o resumo. Já o que precisa ser certo fica fora da IA:
  - os **sinais de alarme** são regras determinísticas que rodam **antes** dela;
  - a **escolha da unidade** é código, que nunca inventa endereço, horário ou distância.
- **Saída estruturada e validada.** A IA responde em JSON Schema no modo *strict* e a resposta é validada com Zod. Qualquer inconsistência, erro ou demora **escala** para "urgente → UPA". O app nunca rebaixa a urgência dada pela IA.
- **Unidade aberta agora, não só a mais próxima**, com fuso de João Pessoa, horários por unidade e a fonte de cada dado na tela.
- **Resumo para a recepção** gerado pela IA, sem diagnóstico.
- **Lotação com regra de confiança explícita.** Os dados recentes são mostrados com a data de quando foram informados. Sem informação suficiente, o app diz "sem informação recente" em vez de inventar.
- **Funciona sem chave** (modo demonstração), o que facilita testar e manter um plano B na apresentação.

## 4. Aplicação na vida real

- **Hoje:** funciona no celular pelo link público, instalável, cobrindo 24 unidades reais de João Pessoa.
- **Piloto com a Secretaria Municipal de Saúde:** substituir os dados curados por horários oficiais e pela lotação real das UPAs (ou pela informada pelas equipes na tela `/unidade`), e divulgar o link e um QR code nas USFs, nas UPAs e em campanhas.
- **Validação clínica:** revisar os sinais de alarme e o prompt com médicos da regulação, tomando como base o Acolhimento com Classificação de Risco do SUS.
- **Escala:** unidades e bairros são tabelas. Para levar a outras cidades da Paraíba, basta carregar os dados do CNES e os horários; o restante do código não depende da cidade.
- **Custo:** poucas chamadas curtas à IA por triagem, num modelo aberto (GPT-OSS). Por ser aberto, ele pode futuramente rodar em infraestrutura própria do poder público.

## 5. Ferramentas, modelos e APIs

| Ferramenta | Para que usamos |
|---|---|
| **Groq** · modelo **`openai/gpt-oss-120b`** (modelo aberto) | Perguntas, classificação de urgência (saída estruturada) e resumo para a recepção |
| **Vercel AI SDK** (`ai`, `@ai-sdk/groq`) + **Zod** | Chamada à IA com saída estruturada tipada e validada |
| **Next.js** (App Router), **React**, **TypeScript** | App web e rotas de API |
| **Tailwind CSS**, **shadcn/ui** | Interface |
| **Web Speech API** (navegador) | Reconhecimento de voz em pt-BR |
| **Leaflet** + **OpenStreetMap** | Mapas; coordenadas das unidades |
| **Google Maps** / **Apple Maps** (links) | Rota até a unidade |
| **OSRM** (opcional) | Distância e tempo de carro pelas ruas |
| **Supabase** (Postgres) | Relatos de lotação (opcional; sem ele, os dados ficam em memória) |
| **Vitest** | Testes automatizados |
| **GitHub Actions** | CI: lint, testes e build em cada pull request |
| **Vercel** | Deploy (produção e preview por pull request) |
| **Claude Code**, **Devin** | Assistentes de IA usados no desenvolvimento |

## 6. Como rodar do zero

### 6.1 Pré-requisitos

| Programa | Versão | Como instalar |
|---|---|---|
| **Git** | qualquer recente | https://git-scm.com/downloads |
| **Node.js** | **22.12 ou mais nova** (recomendado: LTS atual) | https://nodejs.org (botão "LTS") |
| **pnpm** | 12.23.0 | depois do Node: `npm install -g pnpm@12.23.0` |

Confira no terminal (PowerShell no Windows; Terminal no macOS/Linux):

```bash
git --version
node --version     # precisa ser v22.12.0 ou maior
pnpm --version     # 12.23.0
```

> Node abaixo de 22.12 instala, mas os testes não rodam (o Vitest precisa de um binário nativo que exige 22.12+).

### 6.2 Baixar e instalar

```bash
git clone https://github.com/YanFabber/geosus.git
cd geosus
pnpm install
```

### 6.3 Rodar em modo demonstração (sem nenhuma chave)

```bash
pnpm dev
```

Abra **http://localhost:3000**. Sem variáveis de ambiente, o app entra em **modo demonstração**:

- a triagem usa respostas prontas para os casos do roteiro (seção 8), e aparece o aviso **"Modo demonstração: respostas prontas, sem IA."**;
- unidades e bairros vêm de `src/lib/data/`;
- a lotação fica em memória.

Isso basta para testar o fluxo completo.

### 6.4 Rodar com a IA real (recomendado)

1. Crie uma chave gratuita da Groq em https://console.groq.com/keys. Ela começa com `gsk_`.
2. Na pasta `geosus`, copie o arquivo de exemplo:
   ```bash
   # macOS / Linux
   cp .env.example .env.local
   # Windows (PowerShell)
   Copy-Item .env.example .env.local
   ```
3. Abra o `.env.local` e preencha a chave:
   ```
   GROQ_API_KEY=gsk_sua_chave_aqui
   GROQ_MODEL=openai/gpt-oss-120b
   DEMO_MODE=false
   ```
4. Pare o servidor (Ctrl+C) e rode `pnpm dev` de novo. O aviso de modo demonstração some.

### 6.5 (Opcional) Supabase para guardar os relatos de lotação

Sem Supabase, tudo funciona com os relatos em memória (eles se perdem ao reiniciar). Para persistir:

1. Crie um projeto em https://supabase.com/dashboard.
2. Aplique a migração `supabase/migrations/20261128000000_queue_reports.sql`. Cole o conteúdo no **SQL Editor** do painel ou use `npx supabase link --project-ref <ref>` seguido de `npx supabase db push`.
3. Em **Project Settings → API Keys**, copie a **Project URL** e a **secret key** para o `.env.local` (seção 7).

### 6.6 Build de produção (opcional)

```bash
pnpm build
pnpm start      # http://localhost:3000
```

### 6.7 Testar no celular

- **O mais simples:** use o link público https://geosus.vercel.app.
- Para instalar como app, abra o link no celular e escolha **"Adicionar à tela inicial"** (Chrome/Android: menu ⋮; Safari/iPhone: botão Compartilhar).
- Para usar o servidor local no celular, rode `pnpm dev -H 0.0.0.0` e abra `http://IP-DO-COMPUTADOR:3000` na mesma rede Wi-Fi. Nesse caso, **microfone e GPS não funcionam**, porque o navegador só libera esses recursos em HTTPS ou em `localhost`. Use "Escolher bairro manualmente" e digite o relato.

## 7. Variáveis de ambiente

Todas são **opcionais**: sem nenhuma, o app roda em modo demonstração. Coloque-as em `.env.local`, que já está no `.gitignore` e **nunca deve ser commitado**.

| Variável | Onde é usada | Valor | Sem ela |
|---|---|---|---|
| `GROQ_API_KEY` | servidor | chave da Groq (`gsk_...`) | modo demonstração |
| `GROQ_MODEL` | servidor | `openai/gpt-oss-120b` (alternativa mais rápida: `openai/gpt-oss-20b`) | usa `openai/gpt-oss-120b` |
| `DEMO_MODE` | servidor | `true` força o modo demonstração mesmo com chave; `false` usa a IA | `false` |
| `NEXT_PUBLIC_SUPABASE_URL` | servidor | Project URL do Supabase (`https://xxxx.supabase.co`) | lotação em memória |
| `SUPABASE_SERVICE_ROLE_KEY` | **só servidor** | secret key do Supabase (`sb_secret_...`) | lotação em memória |
| `OSRM_BASE_URL` | servidor | servidor de rotas OSRM (ex.: `https://router.project-osrm.org`) | mostra só a distância em linha reta, sem tempo de carro |

> O `.env.example` também lista `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Ela não é usada pelo código atual e pode ficar vazia.
>
> Para rodar `pnpm eval` (seção 9), há também `EVAL_PAUSA_MS`, opcional: a pausa entre chamadas, para não esbarrar no limite de uso da Groq.

## 8. Passo a passo para testar

Use o celular (https://geosus.vercel.app) ou o computador (http://localhost:3000). Antes de cada caso, toque em **"Começar de novo"** se ainda houver uma conversa na tela.

### Caso 1 — Urgência → UPA (fluxo completo)

1. Na tela inicial (aba **Chat**), escreva no campo **"Escreva o que está sentindo"**:
   `Febre de 39 há 3 dias, dor no corpo e atrás dos olhos`
   Também dá para tocar no 🎤 e falar a frase (Chrome, Edge ou Safari).
2. Toque em **Enviar**. Se a IA fizer perguntas, responda tocando nos botões (ex.: "Não").
3. Resultado esperado: **"Vá a uma UPA hoje"**, com a justificativa.
4. Em **"Onde você está?"**, toque em **"Escolher bairro manualmente"** e selecione **Mangabeira**. Também pode tocar em **"Usar minha localização"** e permitir o acesso.
5. Toque em **"Ver unidade e mapa"**. Esperado:
   - UPAs abertas com nome, endereço, **distância** ("2,8 km daqui", por exemplo), "Aberta agora", fonte dos dados e o mapa;
   - os botões **"Como chegar"** (abre o Google Maps) e **"Copiar endereço"**.
6. Toque em **"Resumo para a recepção"**. Esperado: um texto com "Queixa principal", "Início" e "Informações relatadas", a frase "Não é diagnóstico" e os botões **Copiar** e compartilhar.

### Caso 2 — Emergência → 192 (sem IA)

1. Toque em **"Começar de novo"** e escreva: `dor forte no peito que desce pro braço`.
2. Toque em **Enviar**. Esperado: a tela **"Ligar 192"** aparece imediatamente, com o motivo ("Dor ou aperto no peito"), orientações ("Não vá dirigindo sozinho") e o botão de ligar.

Outros alarmes para testar: `minha mãe tá com a boca torta e a fala enrolada` (AVC) e `meu filho de 2 anos tá se debatendo com o olho revirado` (convulsão).

### Caso 3 — Não urgente → posto de saúde

1. Escreva: `nariz escorrendo e garganta arranhando faz dois dias, sem febre`.
2. Responda às perguntas. Esperado: orientação para o **posto de saúde (USF)**, não para a UPA.

### Caso 4 — Mapa das unidades

1. Toque na aba **Mapa** no rodapé, ou abra `/mapa`.
2. Escolha um bairro. Esperado: as unidades próximas no mapa.

### Caso 5 — Tela da equipe da unidade e ficha da unidade (simulação)

1. Em `/mapa`, toque em **"Sou da unidade"** (ou abra `/unidade`). Escolha uma unidade e toque em **Tranquilo**, **Moderado** ou **Lotado**.
2. Volte ao `/mapa` e toque no pino dessa unidade. Esperado: a ficha com a lotação "informado pela unidade agora", o tempo estimado, o tempo médio de permanência e o "Movimento hoje", com o selo **"Simulação"** nos números fictícios.

### Caso 6 — Instalar como app

No celular, abra o link e escolha **"Adicionar à tela inicial"**. Esperado: o ícone do GeoSUS na tela inicial, abrindo em tela cheia.

Os 10 casos de triagem com o resultado esperado, incluindo os ambíguos, estão em [docs/triage-test-cases.md](docs/triage-test-cases.md). A regra é que **o app nunca classifica abaixo do esperado**; classificar acima é aceitável.

## 9. Testes automatizados

```bash
pnpm test     # 279 testes: sinais de alarme, triagem (modo demonstração), escolha de unidade, lotação e interface
pnpm lint     # ESLint
pnpm build    # build de produção
pnpm eval     # opcional: roda os 10 casos de triagem contra a IA real (precisa de GROQ_API_KEY no .env.local)
```

Os três primeiros rodam no CI (GitHub Actions) em cada pull request.

## 10. Segurança e privacidade

- **Sinais de alarme antes da IA:** checados por regras determinísticas no relato e em cada resposta.
- **Na dúvida, escala:** erro, demora ou resposta inválida da IA vira "urgente → UPA".
- **Nunca diagnostica:** o prompt e o resumo proíbem nomes de doença, e a tela lembra "Orientação, não diagnóstico".
- **A IA não escolhe a unidade:** endereço, horário e distância vêm do código e dos dados.
- **Sem login e sem guardar a conversa:** o relato não vai para banco, log ou analytics.
- **Dados pessoais removidos:** CPF, telefone e e-mail são retirados do texto antes de ir para a IA.
- **Lotação anônima:** um identificador aleatório do aparelho, enviado só como hash, com limite de 1 relato por unidade a cada 30 minutos.
- **Localização só com consentimento:** o GPS só é pedido depois que a pessoa toca no botão; a alternativa é o bairro.
- **Chaves só em variáveis de ambiente**, nunca no código.

## 11. Dados

- **24 unidades** em João Pessoa (4 UPAs, 7 hospitais, 13 USFs) e **33 bairros**: [`src/lib/data/`](src/lib/data/), com as planilhas de origem em [`supabase/data/`](supabase/data/).
- **Coordenadas:** OpenStreetMap (© contribuidores do OpenStreetMap, licença ODbL).
- **Endereços:** cruzados com a imprensa local.
- **Dados incertos:** marcados como "verificar"; a tela pede para confirmar por telefone.
- **Simulação:** lotação, tempos de atendimento e movimento da unidade com o selo **"Simulação"** são fictícios.

## 12. Estrutura do código

```
src/app/                 páginas: / (chat), /triagem, /resultado, /alarme, /mapa, /unidade
src/app/api/             triage, summary, units, units/recommendations, neighborhoods, queue
src/lib/redflags.ts      sinais de alarme (determinístico)
src/lib/triage/          prompt, schema Zod, cliente Groq, modo demonstração, pós-checagem
src/lib/units/           escolha da unidade (tipo, horário, distância)
src/lib/queue/           regra e armazenamento da lotação
src/lib/data/            unidades e bairros
src/components/          interface (chat, resultado, mapa, lotação)
supabase/                migração e planilhas de origem
tests/, evals/           testes automatizados e avaliação com IA real
docs/                    arquitetura, contrato de API, sinais de alarme, casos de teste, decisões
```

Documentação técnica: [arquitetura](docs/architecture.md) · [contrato de API](docs/api.md) · [sinais de alarme](docs/red-flags.md) · [casos de teste](docs/triage-test-cases.md) · [decisões](docs/DECISIONS.md)

## 13. Limitações e próximos passos

- **Cobertura:** só João Pessoa, com 24 unidades curadas. Nas USFs sem fonte, o horário é o padrão assumido (seg–sex).
- **Lotação e movimento da unidade:** ainda são simulados. Próximo passo: integrar dados oficiais e a lotação informada pelas equipes.
- **Sinais de alarme:** ainda não foram validados clinicamente. Próximo passo: validar com a regulação médica.
- **Internet:** o app precisa de conexão. Não há modo offline, de propósito, para não mostrar lotação desatualizada.
- **Próximos recursos:** leitura da resposta em voz alta e expansão para a Paraíba via CNES.

## 14. Problemas comuns

| Problema | Solução |
|---|---|
| `pnpm: command not found` | `npm install -g pnpm@12.23.0` e abra um terminal novo |
| `pnpm install` mostra "Packages awaiting approval" | É só um aviso do pnpm sobre scripts de pós-instalação; pode ignorar, o app roda normalmente |
| `pnpm test` falha com "Cannot find native binding" | Node abaixo de 22.12. Atualize o Node e rode `pnpm install --force` |
| O botão 🎤 não aparece | O navegador não tem reconhecimento de voz (ex.: Firefox). Use Chrome, Edge ou Safari, ou digite |
| "Usar minha localização" não funciona | Permita a localização no navegador ou use "Escolher bairro" (no celular via IP local o GPS é bloqueado; veja 6.7) |
| Aparece "Modo demonstração" mesmo com a chave | Confira `GROQ_API_KEY` no `.env.local` (sem aspas nem espaços), `DEMO_MODE=false`, e reinicie o `pnpm dev` |
| Erro de limite da Groq (429) | Espere alguns segundos ou use `GROQ_MODEL=openai/gpt-oss-20b` |
| Porta 3000 ocupada | `pnpm dev -p 3001` |

## 15. Time

Feito no **Hack IA Brasil** (João Pessoa, 28/11/2026).

| Papel | Pessoa |
|---|---|
| Frontend | _[nome]_ |
| Backend e dados | _[nome]_ |
| IA | _[nome]_ |
| Integração e entrega | Yan Fabber |

<!-- TODO no envio: confirmar nomes, papéis e GitHub de cada um -->
