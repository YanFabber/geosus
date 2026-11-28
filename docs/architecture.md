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
GET /api/units/recommendations?servico&bairroId
   oferta SUS verificada → acesso e território → horário em America/Recife → movimento comparável → distância
        ▼
/resultado: até duas unidades destacadas, distância, mapa, rota e relatos por oferta
```

O mapa explora o catálogo por tipo e bairro em `GET /api/units`. A seleção orientada pelo chat opera somente sobre ofertas confirmadas que aceitam o acesso daquela pessoa. O navegador mantém o GPS e calcula a distância em linha reta. Quando o bairro é informado, a API calcula a distância aproximada ao centróide. Entre ofertas elegíveis, movimento recente comparável determina o destaque e a distância desempata. Sem oferta confirmada, a API retorna um motivo para o chat tratar. O serviço `samu` segue o fluxo de alarme.

## Componentes
- **Cliente (Next.js/React)**: estado do fluxo em memória (React state + `sessionStorage` só para sobreviver a refresh; apagado ao concluir). Nada da conversa vai pra banco.
- **Rotas API (Node runtime na Vercel)**: stateless. Timeout de IA 15 s.
- **IA**: modelo padrão `openai/gpt-oss-120b` na Groq (variável `GROQ_MODEL`; trocar para `openai/gpt-oss-20b` se bater limite de taxa ou latência). Temperatura baixa. Duas chamadas: triagem (por passo) e resumo.
- **Dados**: catálogo versionado em `src/lib/data/*.json`. A fila persiste no Supabase Postgres quando a URL e a credencial de servidor estiverem configuradas. Sem essas variáveis, a fila fica em memória e marcada como simulação.
- **Mapa**: Leaflet + tiles OSM, atribuição "© OpenStreetMap contributors" visível. "Como chegar": `https://www.google.com/maps/dir/?api=1&destination=LAT,LNG`.
- **PWA**: `app/manifest.ts` (nome, ícones 192/512, `display: "standalone"`, `theme_color`), meta `apple-mobile-web-app-capable`. Sem service worker de cache (sem offline), só o necessário para "instalar".

## Modelo de dados

- Unidade tem tipo, natureza jurídica, localização e várias ofertas. A oferta tem serviço, perfil, atendimento SUS, acesso, território, horário e fonte de verificação.
- Bairro tem ID, nome e centróide aproximado. O bairro do endereço de uma USF e seus bairros cobertos são informações distintas.
- `queue_reports` persiste relatos por oferta e ambiente. A migration habilita RLS e reserva o acesso à credencial de servidor. A transação de gravação serializa a verificação de limite e idempotência por oferta e dispositivo.

## Regra da fila

1. Nos últimos 30 minutos, pelo menos 4 relatos e maioria estrita publicam a categoria recente. Sem maioria, o estado é indisponível.
2. Com menos de 4 recentes, o histórico consulta o mesmo dia da semana e bloco local de 2 horas nas 8 semanas anteriores. Exige pelo menos 8 relatos em 3 datas e maioria estrita.
3. O feed público mostra relatos individuais anônimos enquanto forem recentes. A pessoa pode atualizar o status do mesmo relato e informar a faixa de tempo que estava na unidade. Essas informações descrevem o momento do relato ou da atualização.
4. Ambientes de simulação e real são separados. O limite é de 1 nova publicação por oferta e dispositivo a cada 30 minutos. Reenvios idempotentes e atualizações não criam outros votos.

## Riscos técnicos e mitigação
| Risco | Mitigação |
|---|---|
| Latência da IA no palco | DEMO_MODE pronto; modelo menor via env; spinner com texto |
| Web Speech ausente (iOS/Firefox) | detectar `webkitSpeechRecognition`; senão esconder mic |
| Geolocalização negada | seletor de bairro |
| Dados de unidade errados | coluna `verificado`, aviso "confirme por telefone"; fonte exibida |
| Wi-fi do evento | hotspot do celular + vídeo de backup |
