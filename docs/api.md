# Contrato de API — GeoSUS

Todos os corpos JSON, validados com Zod no servidor. Os tipos da triagem ficam com o papel C. As rotas de unidades e fila usam os tipos em `src/lib/units/types.ts` e `src/lib/queue/types.ts`.

## Tipos
```ts
export type Urgencia = "nao_urgente" | "urgente" | "emergencia";
export type Servico = "usf" | "upa" | "hospital" | "pediatria" | "maternidade" | "samu";
export interface Turno { pergunta: string; resposta: string }

export interface TriageRequest {
  relato: string;            // 3..1000 chars
  turnos: Turno[];           // 0..3
  idade?: "bebe" | "crianca" | "adulto" | "idoso";
  gestante?: boolean;
}

export type TriageResponse =
  | { tipo: "alarme"; motivo: string; sinal: string; cvv?: boolean; cuidados?: string[] } // sinais de alarme (determinístico); cvv → mostrar também "CVV 188"
  | { tipo: "pergunta"; pergunta: string; opcoes?: string[] }            // opcoes: 2..4 respostas rápidas
  | { tipo: "resultado"; urgencia: Urgencia; servico: Servico; justificativa: string; cuidados?: string[]; demo: boolean };
// cuidados: orientações fixas de `lib/triage/cuidados.ts` (a IA só escolhe a categoria; nunca escreve o texto)

export interface SummaryRequest { relato: string; turnos: Turno[]; urgencia: Urgencia }
export interface SummaryResponse { resumo: string; demo: boolean } // texto curto, sem diagnóstico
```

## Rotas

### `POST /api/triage`
Entrada `TriageRequest` → saída `TriageResponse`.
- Roda `checkRedFlags(relato + respostas)` primeiro; bateu → `alarme` (200).
- Se `turnos.length >= 3`, a IA é instruída a devolver `resultado` obrigatoriamente.
- Falha/timeout da IA → `{tipo:"resultado", urgencia:"urgente", servico:"upa", justificativa:"Não foi possível avaliar com segurança; procure uma UPA."}`.
- `urgencia === "emergencia"` → servidor converte para `alarme`.
- 400 se entrada inválida.

### `GET /api/neighborhoods`
Retorna `{ bairros: [{ id, nome, lat, lng }], precisao: "aproximada" }`. As coordenadas representam o centro do bairro.

### `GET /api/units?tipo=upa&bairroId=bancarios`
Exploração do mapa. Os filtros são opcionais. Tipos aceitos: `usf`, `upa`, `hospital`, `caps`.
Retorna `{ unidades: [...] }`. Cada unidade tem `id`, `nome`, `tipo`, `naturezaJuridica` (`publica`, `privada` ou `null`), `endereco`, `bairro`, `bairroId`, `lat`, `lng`, `fonte`, `dadosPendentes`, `comoChegarUrl` e `ofertas`. Uma oferta traz `id`, `servico`, `perfil`, `acesso`, `atendeSUS`, `bairrosCobertos`, `horario`, `fonte` e `verificadaEm`. Campos ainda desconhecidos podem vir como `null`. O horário pode ser `{ "24h": true }` ou `{ faixas: [{ dias, abre, fecha }] }` (dias 0=domingo). Filtro inválido ou bairro desconhecido retorna 400.

### `GET /api/units/recommendations?servico=upa&bairroId=bancarios`
Aceita `usf`, `upa`, `hospital`, `trauma`, `pediatria`, `maternidade`, `caps` e `samu`. Considera somente ofertas SUS verificadas, abertas e compatíveis com o acesso. USF exige cobertura confirmada para o bairro.

Retorna `{ motivo, limiteDestaques: 2, criterioOrdenacao, candidatos: [{ unidade, distanciaKm, movimentoRecente }] }`. Cada unidade inclui somente suas ofertas elegíveis. Com bairro válido, `distanciaKm` é aproximada a partir do centróide. Sem bairro, vem `null` e o navegador pode calcular a distância com o GPS consentido. O cliente destaca até duas unidades. Busca válida sem oferta retorna 200 com candidatos vazios e um motivo: `bairro_necessario`, `sem_oferta_confirmada` ou `fluxo_alarme` para `samu`. Filtros inválidos retornam 400. Para `usf` com bairro informado e sem oferta confirmada, a resposta inclui `confirmacaoTerritorial: { titulo, mensagem, url }` com a orientação oficial da Prefeitura.

`movimentoRecente` é `null` ou `{ ofertaId, fonte: "relatos_usuarios", agregado }`. Quando pelo menos duas unidades elegíveis têm categorias recentes diferentes, `criterioOrdenacao` é `movimento_recente`. As opções com amostra ficam em ordem de movimento, com distância no desempate. As opções sem amostra aparecem a seguir, mantendo a ordem por distância. Se a comparação não for possível, a ordem usa `proximidade` quando há distância ou `sem_dados_para_ordenar` quando o cliente ainda precisa determinar a distância. O serviço `samu` segue para o alarme, sem consulta da fila.

### `POST /api/routes`

Recebe `{ origem: { lat, lng }, ofertas: [ofertaId, ...] }` com até duas ofertas do catálogo. O backend resolve os destinos e consulta o serviço Table do OSRM com perfil de carro. Retorna `{ rotas: [{ ofertaId, distanciaMetros, duracaoSegundos }] }`; pode retornar apenas as ofertas para as quais encontrou um trajeto.

Responde 400 para entrada inválida, 404 para oferta desconhecida, 204 quando o roteador está desativado ou a origem está a mais de 20 km dos destinos e 503 quando o roteador falha. O cliente mantém a estimativa em linha reta quando falta rota. A ordem das opções é definida pela busca de unidades.

Configure `OSRM_BASE_URL` no servidor para uma instância da equipe com o extrato OSM de João Pessoa. O serviço recebe somente coordenadas arredondadas da origem e das unidades, sem relato de saúde. Use a instância privada, sem registrar as coordenadas em logs. [Preparação do extrato e execução do OSRM](https://github.com/Project-OSRM/osrm-backend#quick-start)

### `GET /api/queue?ofertaId=…`
Retorna `{ agregado, relatos }`. O agregado inclui `estado` (`recente`, `historico`, `indisponivel`), `categoria` (ou `null`), `amostra`, `janela` (`ultimos_30_min` ou `mesma_faixa_8_semanas`), `atualizadoEm` e `simulacao`. O feed inclui até 20 relatos dos últimos 30 minutos, cada um com `id`, `ofertaId`, `apelido`, `categoria`, `statusAtendimento`, `tempoNaUnidade`, `criadoEm` e `statusAtualizadoEm`. Horários estão em ISO 8601. Oferta desconhecida retorna 404.

### `POST /api/queue`
Recebe o cabeçalho `Idempotency-Key` (UUID) e o corpo `{ ofertaId, categoria, statusAtendimento?, tempoNaUnidade?, deviceHash }`.

- `categoria`: `pouca_gente`, `normal` ou `muito_cheia`.
- `statusAtendimento`: `aguardando`, `atendido` ou `nao_informado` (padrão).
- `tempoNaUnidade`: `menos_de_30_min`, `30_a_59_min`, `1_a_2_horas`, `2_horas_ou_mais` ou `null` (padrão).
- `deviceHash`: SHA-256 em hexadecimal minúsculo de um identificador aleatório mantido no navegador.

Retorna `{ relato, agregado, relatos }` com 201 na publicação ou 200 no reenvio da mesma tentativa. A chave é vinculada à oferta, ao dispositivo e ao ambiente. Mudança no conteúdo original com a mesma chave retorna 409. Nova tentativa do mesmo dispositivo para a oferta em 30 minutos retorna 429. Dados inválidos retornam 400. Oferta desconhecida retorna 404.

### `PATCH /api/queue/:relatoId`
Recebe `{ statusAtendimento: "atendido", deviceHash }` e devolve `{ relato, agregado, relatos }` com 200. Requer o mesmo hash usado para publicar. A atualização preserva o voto e a hora de publicação. Retorna 404 se o relato não for encontrado para esse dispositivo e ambiente, ou 400 se os dados forem inválidos.

As rotas de fila retornam 503 se o armazenamento estiver indisponível. Ao reenviar um POST após falha de rede, reutilize a chave original.

### `POST /api/summary`
Entrada `SummaryRequest` → `SummaryResponse`.
Formato do resumo (máx. ~8 linhas):
```
Queixa principal: …
Início: …
Informações relatadas: • … • …
Classificação sugerida pelo app: urgente (não é diagnóstico)
```

## Integração do cliente

A fundação do frontend na master (`0e733b3`) usa o contrato anterior. Para conectar às rotas atuais:

| Operação | Contrato atual |
|---|---|
| Destinos sugeridos | Usar `GET /api/units/recommendations` com `servico` e `bairroId` opcional. O navegador mantém o GPS. Se calcular distâncias com `haversineKm`, pode reaplicar `orderCandidates` de `src/lib/units/rank.ts` para preservar a prioridade do movimento. Uma lista vazia com status 200 representa busca sem oferta. |
| Consulta de movimento | Usar o ID de `unidade.ofertas` em `GET /api/queue?ofertaId=…`. O cartão usa `agregado` para o indicador e `relatos` para o histórico curto do pino. |
| Publicação e atualização | Enviar o hash do identificador local com uma chave UUID por tentativa, reutilizada em reenvios. Atualizar o mesmo relato com `PATCH` para preservar o voto. |

O cliente pode importar apenas os tipos de resposta de `src/lib/units/types.ts` (`BairrosResponse`, `CatalogoResponse`, `BuscaOfertasResponse`) e `src/lib/queue/types.ts` (`ConsultaFilaResponse`, `MutacaoFilaResponse`) com `import type`. O fluxo de alarme segue direto para 192. A ordenação usa somente o movimento recente das ofertas já elegíveis.

## Schema Zod da saída da IA (triagem) — Groq strict mode
Strict mode da Groq (`openai/gpt-oss-120b`) exige **todos os campos `required`** e `additionalProperties: false`; por isso: objeto único, campos ausentes como `null` (não `.optional()`), sem união na raiz. O servidor converte para `TriageResponse` depois.
```ts
export const TriageAiOutput = z.object({
  tipo: z.enum(["pergunta", "resultado"]),
  pergunta: z.string().max(160).nullable(),
  opcoes: z.array(z.string().max(40)).nullable(),           // 2..4 quando houver
  urgencia: z.enum(["nao_urgente", "urgente", "emergencia"]).nullable(),
  servico: z.enum(["usf", "upa", "hospital", "pediatria", "maternidade", "samu"]).nullable(),
  justificativa: z.string().max(280).nullable(),
  cuidado: z.enum(["resfriado", "febre", "corte", "torcao", "dor_abdominal", "dor_cabeca", "vomito_diarreia"]).nullable(),
});
// Na implementação os `.max()` saíram do schema (limites aplicados no servidor) para não arriscar rejeição no strict mode.
// Pós-validação no servidor:
// tipo "pergunta" sem pergunta → tratar como falha → urgente/UPA
// tipo "resultado" sem urgencia/servico → falha → urgente/UPA
```
Chamada (confirmar a API exata com Context7 após instalar): `generateObject({ model: groq(process.env.GROQ_MODEL ?? "openai/gpt-oss-120b"), schema: TriageAiOutput, providerOptions: { groq: { structuredOutputs: true, strictJsonSchema: true } }, ... })`.
