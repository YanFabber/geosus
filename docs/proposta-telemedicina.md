# GeoSUS: teleatendimento como alternativa (proposta, 28/11/2026)

Legenda: **[V]** verificado na fonte primária em 28/11/2026 · **[NV]** não verificado (fonte secundária, página antiga ou status atual desconhecido) · **não encontrado** = procurei em fonte oficial e não achei.

## Resumo

1. Não achei nenhum teleatendimento médico público **ativo em 2026** que um morador de João Pessoa acesse **sozinho** (por telefone, app ou link). Na capital, a telessaúde do SUS que encontrei começa na **USF**: é o médico da USF quem pede a teleconsulta.
2. A lei e o CFM permitem teleconsulta, mas ela exige médico com CRM, prontuário (NGS2), consentimento e assinatura ICP-Brasil. O GeoSUS não tem nada disso, então só pode **apontar para um serviço que já exista**.
3. Recomendação para hoje: (a) slide de roadmap, mais uma linha de texto fixa no `/resultado` da USF (sem mudar contrato nem dados) apontando para o **Agendamento Online do Meu SUS Digital**, sempre com "se a sua USF oferecer". Teleatendimento simulado na demo, não.

## 1. Serviços que um morador de João Pessoa consegue usar

| Serviço | Para quê | Quem usa | Como entra / horário | Status |
|---|---|---|---|---|
| Teleoncologia SMS-JP (desde 24/03/2025) | Suspeita de câncer (mama e próstata no começo) | **Só por encaminhamento**: "o médico assistente da atenção primária deverá realizar a solicitação de teleconsulta". O paciente fica sabendo da data pela USF | Sem telefone ou link público. Horário não informado | [V] [notícia SMS-JP, 25/03/2025](https://www.joaopessoa.pb.gov.br/noticias/secretarias-e-orgaos/sms/secretaria-de-saude-inicia-servico-de-teleatendimento-para-pacientes-com-suspeita-de-cancer/) |
| Telemedicina do Instituto Cândida Vargas (2021) | Gestantes e mulheres em idade fértil (pré-natal de alto risco, cardiopediatria, psiquiatria etc.) | **Só via USF**: a paciente procura a USF, que faz a ligação com o ICV | Consulta remota, "até quatro pacientes por dia". Sem canal direto | [V] para 2021 ([notícia](https://www.joaopessoa.pb.gov.br/noticias/servico-de-telemedicina-comeca-a-ser-oferecido-na-rede-municipal-de-joao-pessoa/)); [NV] se ainda funciona |
| Teleatendimento de síndrome gripal SMS-JP (02/2022) | Sintomas gripais leves; urgência vai para UPA ou hospital | Cidadão direto | Tel. 3218-9214 / WhatsApp 98654-6340. Horário não informado | [V] só para 03/02/2022 ([notícia](https://www.joaopessoa.pb.gov.br/noticias/prefeitura-orienta-populacao-a-procurar-usf-ou-servico-de-telemedicina-em-casos-de-sindromes-gripais/)). **Não encontrado** nada mostrando que segue ativo em 2026. **Não usar no app** |
| TelessaúdeJP / Telessaúde Brasil Redes | Teleconsultoria e tele-educação | **Só profissionais** de APS (eSF, NASF, Consultório na Rua...). **Não serve ao cidadão** | n/a | [V] ficha [ITU WSIS](https://www.itu.int/net4/wsis/stocktaking/Prizes/2025/Details/15428947823875591) (programa do MS, Portaria 35/2007) |
| Apoio em telessaúde (MS) | Qualificação em telessaúde | **Gestores** das redes do SUS | e-mail saudedigital@saude.gov.br | [V] [gov.br](https://www.gov.br/pt-br/servicos/obter-apoio-e-qualificacao-do-telessaude) (modif. 06/02/2026) |
| SES-PB: telecardiologia, Policlínica Virtual, teleodontologia | Atenção especializada | Pelo título, telecardiologia é "protocolo de encaminhamento de pacientes", ou seja, profissional ou regulação | Canal direto ao cidadão: **não encontrado** | [NV] [Resolução CIB-PB 18/2024](https://paraiba.pb.gov.br/diretas/saude/arquivos-1/cib-2024/resolucao-cib-pb-no-18-2024-protocolo-de-telemedicina-em-cardiologia-na-pb.pdf) (não consegui ler o PDF) e [apresentação SES-PB/CONASS 2026](https://www.conass.org.br/wp-content/uploads/2026/03/2.2-Conselho-Nacional-de-Secretarios-de-Saude-Conass-–-Transformacao-Digital-na-Saude-da-Paraiba.pdf) |
| Meu SUS Digital: **Agendamento Online** | Pedir consulta **presencial** à equipe da USF e receber os agendamentos. Não é teleconsulta | Cidadão com conta gov.br e vínculo à equipe. Depende de a equipe usar PEC e-SUS APS ≥ 3.1 e de a gestão local configurar | App ou [meususdigital.saude.gov.br](https://meususdigital.saude.gov.br). A NT diz que o recurso "não substitui o agendamento presencial" | [V] [NT Conjunta 48/2026-SEIDIGI/SAPS/MS](https://www.gov.br/saude/pt-br/composicao/seidigi/notas-tecnicas-e-informativas/nota-tecnica-conjunta-no-48-2026-seidigi-saps-ms) ("mais de 500 municípios"). **Se João Pessoa está habilitada: não encontrado** |
| Meu SUS Digital: teleconsulta | "Para os municípios que oferecem telessaúde" | Cidadão | App | [NV] (só em notícia de 2024). Oferta em João Pessoa: **não encontrado** |
| Agora Tem Especialistas (MS, 2025) | Reduzir a espera por especialista. Telessaúde é uma das ações | Fluxo de acesso **não informado** na página | A página só indica o 136 | [V] [gov.br](https://www.gov.br/saude/agora-tem-especialistas); canal de teleconsulta ao cidadão: **não encontrado** |
| Disque Saúde / OuvSUS 136 | **Ouvidoria** do SUS. A página não fala em orientação clínica | Cidadão | Tel. 136, seg-sex 8h-20h, sáb 8h-18h | [V] [canais de atendimento MS](https://www.gov.br/saude/pt-br/canais-de-atendimento). **Não é teleatendimento médico** |
| TeleSUS (COVID, 2020) | Pré-atendimento por telefone | Cidadão | Pelo 136 | **Encerrado** segundo imprensa [NV]. Comunicado oficial do encerramento: **não encontrado** |
| CVV 188 (referência) | Apoio emocional e prevenção do suicídio, por voluntários | Cidadão | 188, 24h, gratuito (acordo com o MS) | [V] [relatório CVV](https://cvv.org.br/wp-content/uploads/2026/08/RelatorioCVV_2Tri_2026.pdf) (fonte da própria entidade). Página gov.br: não encontrada |
| SAMU 192 (referência) | Emergência | Cidadão | 192, 24h | Já está no app. Não é alternativa ao teleatendimento |

Leitura: em João Pessoa, **a porta de entrada da telessaúde pública é a USF**. Não existe um "0800 do médico" municipal ativo comprovado.

## 2. Regulação

- **Lei 14.510/2022** [V] ([Planalto](https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2022/lei/l14510.htm)) inclui os arts. 26-A a 26-H na Lei 8.080. Telessaúde é a "prestação de serviços de saúde a distância" (26-B) e vale para todas as profissões de saúde (26-A). Princípios: autonomia do profissional, "consentimento livre e informado" e direito de recusar a modalidade, com atendimento presencial garantido (26-A, I-III). O profissional decide, inclusive na primeira consulta (26-C). Os conselhos normatizam a ética (26-D) e o gestor do SUS, o funcionamento (26-E). O consentimento livre e esclarecido aparece também no 26-G, I, e a Lei 13.787/2018 (prontuário eletrônico) no 26-G, II.
- **Resolução CFM 2.314/2022** [V] ([PDF CFM](https://sistemas.cfm.org.br/normas/arquivos/resolucoes/BR/2022/2314_2022.pdf); conteúdo lido na [cópia do CONASS](https://www.conass.org.br/?p=31238); DOU de 05/05/2022). Define as modalidades: teleconsulta (art. 6), teleinterconsulta (7), telediagnóstico (8), telecirurgia (9), telemonitoramento (10), **teletriagem** (11, avaliação de sintomas para regulação, que deve registrar que é "apenas uma impressão diagnóstica") e teleconsultoria (12).
  - Quem atende: médico com CRM. Empresa intermediadora precisa de sede no Brasil, inscrição no CRM e responsável técnico (art. 17).
  - Primeira consulta: pode ser virtual, com seguimento presencial. Em doença crônica, consulta presencial a cada no máximo 180 dias (art. 6, §§ 2-3).
  - Consentimento: livre e esclarecido, registrado no SRES (art. 15).
  - Prontuário: físico ou SRES com NGS2/ICP-Brasil (art. 3).
  - Prescrição e atestado: identificação do médico e do paciente, assinatura digital ICP-Brasil e menção a telemedicina (art. 13). Autonomia médica: art. 4.
- **Portaria GM/MS 1.348/2022** [V] ([Saúde Legis](https://bvsms.saude.gov.br/bvs/saudelegis/gm/2022/prt1348_03_06_2022.html)): o atendimento é entre profissionais e pacientes (art. 2), feito por profissionais inscritos no conselho e plataformas com responsável técnico (art. 4, I-II), com consentimento informado (art. 4, IV) e registro em prontuário com data, hora, tecnologia usada e número no conselho (art. 5). **Portaria GM/MS 3.691/2024** (institui a Ação Estratégica SUS Digital-Telessaúde): [NV], só vi a ementa em cópia secundária.
- **LGPD** [V] ([Planalto](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm)): dado de saúde é sensível (art. 5, II). Pede finalidade e necessidade (art. 6, I e III), consentimento "específico e destacado" ou tutela da saúde por profissional ou serviço de saúde (art. 11, I e II-f), e veda compartilhar dado de saúde para vantagem econômica (art. 11, § 4º).

**O que o GeoSUS pode fazer:** informar e encaminhar para um serviço oficial que exista, com link `tel:` ou externo, e sem mandar relato a terceiros. **O que não pode:** fazer ou intermediar teleconsulta, se apresentar como teletriagem médica (art. 11 da Res. CFM exige médico), emitir receita ou atestado, guardar prontuário, ou repassar o relato ao serviço sem consentimento específico.

## 3. Opções (da mais barata à mais cara)

| Opção | O que é | Esforço | Papéis | Risco |
|---|---|---|---|---|
| (a) Slide e roadmap | "Piloto com a SMS-JP: da orientação USF para o agendamento ou teleconsulta da própria USF (Meu SUS Digital / PEC e-SUS APS)" | 0,5-1 h | D (texto), A (mockup, 20 min) | Nenhum para o código |
| (b-lite) Texto fixo no `/resultado` da USF | Uma linha em `result-copy`: "Você também pode pedir consulta na sua USF pelo app Meu SUS Digital, se a sua unidade oferecer." Link para meususdigital.saude.gov.br. Só quando `servico==="usf"` e `urgencia==="nao_urgente"` | 0,75-1 h + teste | A (UI), C (revisão e teste do gating, 15 min), D (confirmar texto) | Baixo. Não muda contrato nem dados. Não é teleatendimento |
| (b) "Porta" de teleatendimento com lista de serviços | Novo tipo de serviço ou lista de serviços remotos com telefone, horário e fonte; card no `/resultado` | 3-5 h | B (dados, schema, seed), C (gating, testes, `api.md`), A (card), D (verificar cada número) | **Alto hoje**: não há serviço ativo verificado para listar, e mexe no contrato `Servico` a 2 h do congelamento |
| (c) Simulação na demo | Botão "Falar com profissional (Simulação)" com tela fake | 2-3 h | A, C, D | Parece promessa de serviço que não existe. O jurado pode perguntar "quem atende?". Não recomendo |

## 4. Recomendação até o congelamento (14:50; agora ~12:35)

1. **Fazer (a)** com D até 13:30: um slide e uma resposta no `jury-qa.md` ("Por que não teleconsulta?").
2. **Fazer (b-lite) só se A tiver folga** depois do marco de 13:00: PR `ux/` curto, merge até ~14:15, com teste que garante que o texto **não aparece** para `urgente`, `emergencia`, fallback ou `/alarme`.
3. **Não fazer (b) completo nem (c) hoje.** Os dois exigem um serviço verificado que não existe e mexem em contrato e dados envolvendo B, C e D na reta final.
4. **Não colocar no app** o telefone 3218-9214 nem o WhatsApp de 2022. Se D quiser, pode ligar para confirmar e citar isso só no pitch, como próximo passo.

## 5. Limites de segurança

- O teleatendimento ou o texto do Meu SUS Digital **nunca** aparece com sinal de alarme, `urgente`, `emergencia`, resultado seguro (fallback) ou `/alarme`. Só como alternativa para `nao_urgente` → USF.
- Não rebaixa a urgência, não substitui nem enfraquece o "Ligue 192", e o bloco "Ligue 192 se tiver" continua na ordem fixa acima.
- O app não diagnostica. A IA não escolhe destino nem alternativa: a regra fica no código (`servico` + `urgencia`).
- Qualquer coisa fictícia leva o rótulo "Simulação". Na recomendação não há nada fictício.
- Não prometemos o que não existe: o texto diz "se a sua unidade oferecer", nunca "fale com um médico agora".
- Nenhum relato é enviado ao serviço externo (LGPD, art. 11). O link só abre o site oficial.

## 6. Pitch (com fonte)

- "Em João Pessoa, a teleconsulta do SUS começa na USF: a teleoncologia municipal, desde março de 2025, é pedida pelo médico da atenção primária ([SMS-JP](https://www.joaopessoa.pb.gov.br/noticias/secretarias-e-orgaos/sms/secretaria-de-saude-inicia-servico-de-teleatendimento-para-pacientes-com-suspeita-de-cancer/)). Quando o GeoSUS manda o caso leve para a USF, ele leva a pessoa para a porta da telessaúde, e não para a UPA."
- "O Ministério da Saúde já liga o prontuário da USF ao Meu SUS Digital para pedir consulta pelo celular em mais de 500 municípios ([NT 48/2026](https://www.gov.br/saude/pt-br/composicao/seidigi/notas-tecnicas-e-informativas/nota-tecnica-conjunta-no-48-2026-seidigi-saps-ms)). O próximo passo do piloto com a SMS-JP é o GeoSUS terminar a orientação nesse pedido."
- "Não fazemos teleconsulta porque a lei exige médico, prontuário e consentimento ([Lei 14.510/2022](https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2022/lei/l14510.htm), [CFM 2.314/2022](https://sistemas.cfm.org.br/normas/arquivos/resolucoes/BR/2022/2314_2022.pdf)). Encaminhamos para quem já faz isso dentro do SUS."

## Não encontrado (em 28/11/2026)

- Teleatendimento médico municipal ativo em 2026 com acesso direto do cidadão, e o status atual do 3218-9214 / WhatsApp de 2022.
- Canal de teleconsulta da SES-PB aberto ao cidadão.
- Se João Pessoa habilitou o Agendamento Online ou a teleconsulta no Meu SUS Digital.
- Fluxo de acesso do cidadão à telessaúde do Agora Tem Especialistas.
- Comunicado oficial do encerramento do TeleSUS e página gov.br do CVV 188.
- Texto integral lido da Portaria GM/MS 3.691/2024 e da Resolução CIB-PB 18/2024.
