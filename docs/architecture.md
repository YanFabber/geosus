# Arquitetura — GeoSUS

## Fluxo
```
[Relato texto/voz] ──► redflags (cliente) ──bateu──► /alarme (Ligue 192)
        │
        ▼
POST /api/triage  ── redflags (servidor) ──bateu──► {tipo:"alarme"}
        │ limpa PII
        ▼
   IA (Groq, saída estruturada)
        ├─► {tipo:"pergunta"}  (até 3; o código força o fim na 3ª resposta)
        └─► {tipo:"resultado", urgencia, servico, justificativa}
                 │  pós-checagem: emergencia → alarme; erro → urgente
                 ▼
GET /api/units?servico&lat&lng|bairro  (CÓDIGO escolhe)
   tipos compatíveis → aberta agora (America/Recife) → Haversine → mais próxima
        ▼
/resultado: nome, endereço, distância, motivo, mapa Leaflet, "Como chegar",
            fila (GET /api/queue), botão "Resumo para a recepção" (POST /api/summary)
```

## Mapeamento serviço → tipos de unidade (código)
| `servico` da IA | Unidades candidatas | Se nenhuma aberta |
|---|---|---|
| `usf` | `usf` | `upa` + aviso "USF fechada agora" |
| `upa` | `upa` | `hospital` perfil `geral` |
| `hospital` | `hospital` perfil `geral`/`trauma` | `upa` |
| `pediatria` | `hospital` perfil `pediatria`, depois `upa` | `upa` |
| `maternidade` | `hospital` perfil `obstetricia` | `hospital` geral |
| `samu` | — (tela 192) | — |

Regras: `emergencia` sempre leva a `/alarme` (mostra também o hospital mais próximo, como informação secundária). `nao_urgente` + `servico` ≠ `usf` é aceito (a IA pode escalar), nunca o contrário.

## Componentes
- **Cliente (Next.js/React)**: estado do fluxo em memória (React state + `sessionStorage` só para sobreviver a refresh; apagado ao concluir). Nada da conversa vai pra banco.
- **Rotas API (Node runtime na Vercel)**: stateless. Timeout de IA 15 s.
- **IA**: modelo padrão `openai/gpt-oss-120b` na Groq (variável `GROQ_MODEL`; trocar para `openai/gpt-oss-20b` se bater limite de taxa ou latência). Temperatura baixa. Duas chamadas: triagem (por passo) e resumo.
- **Dados**: Supabase Postgres. Se as env vars do Supabase não existirem, `lib/data/*.json` (mesmo conteúdo do seed) e fila em memória.
- **Mapa**: Leaflet + tiles OSM, atribuição "© OpenStreetMap contributors" visível. "Como chegar": `https://www.google.com/maps/dir/?api=1&destination=LAT,LNG`.
- **PWA**: `app/manifest.ts` (nome, ícones 192/512, `display: "standalone"`, `theme_color`), meta `apple-mobile-web-app-capable`. Sem service worker de cache (sem offline), só o necessário para "instalar".

## Modelo de dados
```sql
units(id uuid pk, nome text, tipo text check (tipo in ('usf','upa','hospital')),
      perfil text check (perfil in ('geral','trauma','pediatria','obstetricia')),
      endereco text, bairro text, lat double precision, lng double precision,
      horario jsonb,        -- {"24h":true} ou {"seg-sex":["07:00","17:00"]}
      fonte text, verificado boolean default false)
neighborhoods(id serial pk, nome text unique, lat double precision, lng double precision)
queue_reports(id bigserial pk, unit_id uuid fk, servico text, nivel text check (nivel in ('curta','media','longa')),
      device_hash text, simulado boolean default false, created_at timestamptz default now())
-- índice (unit_id, servico, created_at desc)
```
RLS ligado em todas. `select` público em `units` e `neighborhoods`. `queue_reports` sem acesso público: só pela rota API com service role.

## Regra da fila (`lib/queue/rule.ts`, função pura)
1. Relatos reais+simulados da unidade/serviço nos últimos 30 min ≥ 3 → nível predominante (empate → o pior) + "N relatos nos últimos 30 min".
2. Senão, histórico do mesmo dia da semana e faixa de 2 h (últimas 8 semanas) ≥ 10 → "Geralmente: <nível>".
3. Senão → "Fila indisponível".
Se algum relato usado for `simulado`, mostrar selo "Simulação".
Limite: 1 relato por `device_hash`/unidade/30 min (checado na rota; 429 se repetir).

## Escolha da unidade (`lib/units/select.ts`, função pura)
`select(units, servico, origem, agora) → {unidade, distanciaKm, motivo, fallback?}`. Testável sem rede.

## Riscos técnicos e mitigação
| Risco | Mitigação |
|---|---|
| Latência da IA no palco | DEMO_MODE pronto; modelo menor via env; spinner com texto |
| Web Speech ausente (iOS/Firefox) | detectar `webkitSpeechRecognition`; senão esconder mic |
| Geolocalização negada | seletor de bairro |
| Dados de unidade errados | coluna `verificado`, aviso "confirme por telefone"; fonte exibida |
| Wi-fi do evento | hotspot do celular + vídeo de backup |
