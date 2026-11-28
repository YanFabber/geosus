# Pesquisa: "movimento" das unidades por relato P2P

Data: 28/11/2026. Pesquisa feita em cerca de 25 minutos para o GeoSUS (Hack IA Brasil, trilha Saúde).
Escopo: responder à crítica "o usuário ser o responsável por dizer se o local está vazio/meio/lotado é frágil".

Legenda de confiança usada no texto:
- **[primária]** documento oficial, norma, paper ou documentação do fabricante, lido por mim.
- **[notícia]** reportagem com data, vale como evidência local, não como dado estatístico.
- **[não verificado]** número que vi só em trecho de busca ou citado por terceiros; não abri o original.

---

## 1. Resumo para o pitch

1. **A crítica procede.** Não encontrei nenhum estudo revisado por pares que mostre relato voluntário de usuários funcionando para estimar lotação ou espera em emergência. Os sistemas de "movimento" que funcionam em escala (Google Maps, Waze) dependem principalmente de **sinal passivo de localização** de milhões de aparelhos, não de relato manual.
2. **A regra atual do GeoSUS quase nunca vai disparar "recente" num piloto.** Com participação típica de 1% a 10% (regra 90-9-1), uma UPA precisaria de centenas de usuários do app por hora para gerar 3 relatos em 30 min (conta na seção 3).
3. **Já existe fonte melhor: o próprio sistema de classificação de risco das UPAs.** DF (13 UPAs), Campo Grande-MS, Araucária-PR e Londrina-PR publicam espera por cor de Manchester em tempo real. Não encontrei painel equivalente em João Pessoa. Essa é a lacuna que o GeoSUS pode preencher num piloto com a SMS-JP.
4. **O problema real que o GeoSUS ataca não é "mostrar lotação", é tirar baixa complexidade da UPA.** Estudos brasileiros mostram 65% a 80% de atendimentos verde/azul em UPAs e PAs (Porto Alegre 2025, Ijuí 2025). A Prefeitura de João Pessoa pede publicamente que sintomas leves procurem a USF.
5. **Reformulação recomendada:** a orientação por sintoma (porta certa) é o produto; o "movimento" vira sinal secundário, com hierarquia de fontes: dado oficial > sinal passivo opt-in > relato, sempre com incerteza explícita e nunca desestimulando caso grave.

---

## 2. Dados do problema

### 2.1 Superlotação em João Pessoa e Paraíba

| Evidência | Data | Tipo | O que diz |
|---|---|---|---|
| TCE-PB, Auditoria Coordenada UPA 2026 (apresentação de primeiros resultados) | abr/2026 | [primária] | 18 UPAs auditadas em 13 municípios (4 estaduais, 14 municipais), 156 itens de verificação. No dia da inspeção, **17 pacientes estavam há mais de 24 h na ala vermelha e 54 na ala amarela**. "A observação concentra a maior pressão assistencial e o maior volume de permanência prolongada." Recomenda atacar "fluxos de saída, regulação e giro de leitos". Pediatra presente em só 5 das 18 unidades. Registra desgaste físico na UPA Oceania (João Pessoa). |
| Resolução CFM 2.079/2014, art. 12 | 16/09/2014 | [primária] | Tempo máximo de permanência na UPA é 24 h; depois disso, internação, com o gestor garantindo a referência hospitalar. Ou seja, os 71 pacientes acima de 24 h do TCE-PB estavam fora da norma. |
| Jornal da Paraíba, "UPA Oceania é fechada por algumas horas por causa de superlotação" | 17/03/2021 | [notícia] | Secom-JP: "a capacidade de atendimento está no limite". Cada UPA da capital tem em média 15 leitos e fila média de ~20 pessoas. A gestão pede que sintomas leves procurem a USF. |
| Jornal da Paraíba (UPA Bancários suspende atendimento a novos pacientes) | fev/2022 | [notícia, data só no trecho de busca] | Suspensão temporária por superlotação. |
| Jornal da Paraíba, nota da SMS-JP | 17/03/2026 | [notícia, só trecho] | Secretaria atribui o aumento do tempo de espera nas unidades, entre fevereiro e março, à sazonalidade respiratória. |
| Jornal da Paraíba | 02/04/2026 | [notícia, só trecho] | Prefeitura de João Pessoa decreta emergência em saúde pública pelo avanço de síndromes respiratórias; cerca de 80% dos leitos de UTI da rede pública estadual ocupados por esses casos. SMS orienta sintomas leves (coriza, tosse, febre baixa) a procurar USF. |
| CFM/CRM-PB, fiscalização do Hospital de Trauma de João Pessoa | 08/09/2011 | [primária, antiga] | Área vermelha anexa com capacidade 4 tinha 14 pacientes; macas a 10 cm uma da outra. Serve como histórico, não como dado atual. |

**O que não achei:** tempo médio de espera nas UPAs de João Pessoa, distribuição por cor de Manchester em João Pessoa, e qualquer painel público de fila da SMS-JP. Há um estudo de 2019 (Revista Mineira de Enfermagem) sobre classificação de risco nas UPAs de João Pessoa, mas ele entrevistou 63 enfermeiros, não traz volume por cor. O relatório consolidado do TCE-PB ainda não estava publicado nas fontes que encontrei.

### 2.2 Proporção de baixa complexidade (verde/azul)

| Local | Período | Tipo | Número |
|---|---|---|---|
| Porto Alegre (PAs Lomba do Pinheiro, Bom Jesus e UPA Moacyr Scliar) | 2025 (notícia de 10/03/2026) | [primária, prefeitura] | "Cerca de 65%" dos atendimentos de baixa gravidade (azul + verde). Lomba do Pinheiro: verde "se aproxima de 80%". Bom Jesus: vermelho + laranja "menos de 1%". |
| Ijuí-RS, UPA Dr. Martin Cesar Agnoletto | jan-jun/2025 | [não verificado: resumo expandido Unijuí, li só trechos] | 49.642 atendimentos; verde 57,0% (28.287), azul 22,9%. Cerca de 80% de baixa prioridade. Os autores citam surto de dengue no período. |
| UPA não identificada, citada na introdução de Pícoli, Cazola e Maurer, Cogitare Enferm. 2016 (estudo feito em Campo Grande-MS) | 2012 | [não verificado: dado citado de terceiro] | 72.359 atendimentos: azul 47,5%, verde 43,6%, amarelo 8,7%, vermelho 0,2%. O próprio estudo achou 23,3% dos "azuis" com CID Z00 (exame sem queixa). |
| Oeste do Paraná | 2019 | [não verificado] | 144.459 atendimentos; maioria verde e amarelo. |

Leitura honesta: os números variam muito entre cidades e anos (de ~50% a ~90%), mas todos os que achei mostram baixa prioridade como maioria. Não achei número nacional oficial (DATASUS/SIA não registra cor de Manchester de forma padronizada; não confirmei isso a fundo).

### 2.3 Tempo de espera típico

| Estudo | Tipo | Número |
|---|---|---|
| Chianca et al., REME 2017, hospital público de urgência (MG) | [não verificado, trechos] | Classificação em média 12,2 min após registro; espera média até o médico 52 min. Só 32,3% dos laranjas atendidos em até 10 min; 41,8% dos amarelos esperaram mais que o tempo-alvo. |
| REME 2019, hospital público de grande porte, 52.657 atendimentos | [não verificado, trechos] | Mediana classificação→médico: amarelo 58,2 min, verde 92,7 min. |
| SiGS Campo Grande, exemplo publicado na notícia | [notícia, 29/08/2025] | UPA Coronel Antonino: amarelo 1h06, verde 2h39, azul sem fila. UPA Vila Almeida: amarelo 25 min, verde 1h28. |

Gargalo recorrente: a triagem é rápida, a espera está entre a classificação e o médico, e na saída (leito de retaguarda), como mostrou o TCE-PB.

---

## 3. O que a evidência diz sobre relatos P2P

### 3.1 Como os sistemas grandes realmente medem "movimento"

**Google Maps, Popular times e Live busyness** [primária]
- Fonte: "aggregated and anonymized Location History data from people who have opted to turn this setting on". Não é relato manual. (Google Blog, 15/10/2020.)
- Live busyness compara o sinal em tempo real com o padrão histórico; durante a COVID passou a privilegiar as últimas 4 a 6 semanas.
- Privacidade diferencial e limiar mínimo: sem dados suficientes, "we don't publish it".
- O dono do estabelecimento não pode editar; tempo de espera e duração da visita são estimados de "patterns of customer visits over the last several weeks" e só aparecem com dados suficientes (Google Business Profile Help).
- Em agosto/2026 houve relatos de Popular times sumindo no app Android (Android Authority) [notícia]. Não verifiquei se a mudança da Linha do Tempo para o aparelho, em 2024, afetou o cálculo. É um risco para quem pensa em "usar o Google".

**Google Maps, lotação de transporte público** [primária]
- Este é o caso mais próximo do GeoSUS: o Google **pergunta** ao passageiro "quão cheio estava?" depois de detectar que ele está num veículo. Lançado em jun/2019 em ~200 cidades, com modelo treinado em relatos de out/2018 a jun/2019.
- Dois pontos de desenho: (1) o pedido só é feito para quem a localização confirma que está no veículo; (2) a saída é uma **previsão histórica** ("usually standing room only"), não um "ao vivo". Quando a agência de transporte fornece ocupação em tempo real (GTFS), ela entra como fonte separada.
- Ou seja, nem o Google usa relato manual cru como "ao vivo"; usa como dado de treino, com escala de bilhões de usuários.

**Waze** [primária parcial: documentação de parceiros e USDOT]
- Congestionamento vem do GPS passivo: segmento abaixo da velocidade usual para aquele dia/horário vira lentidão. Relatos (acidente, buraco, obra) são uma camada por cima, e ainda se somam dados de órgãos públicos.
- Limitação descrita: eficácia cai em áreas com poucos usuários.

### 3.2 Participação: a conta que derruba a regra atual

- Regra 90-9-1 (Nielsen, 2006) [primária, heurística]: ~1% cria conteúdo, ~9% contribui pouco, ~90% só lê. O próprio Nielsen trata como padrão empírico, não lei; outras medições acham distribuições diferentes.
- **Conta (premissas explícitas, não medidas):** suponha uma UPA de João Pessoa recebendo 20 pessoas por hora (a notícia de 2021 fala em fila média de ~20 pessoas; o fluxo horário real eu não achei). Para ter 3 relatos em 30 min é preciso 6 relatos/hora. Se 10% dos pacientes usam o GeoSUS e 10% desses respondem, são 0,2 relato/hora. Faltam 30 vezes. Mesmo com 50% de adoção e 50% de resposta, seriam 5 relatos/hora, ainda abaixo de 6.
- O fallback "Geralmente" (≥10 relatos no mesmo dia da semana e faixa de 2 h) com 0,2 relato/hora leva cerca de 25 semanas para encher uma única faixa.
- Conclusão: com o desenho atual, quase toda unidade vai mostrar "indisponível" num piloto real. Isso não é motivo para esconder, é motivo para mudar a fonte principal.

### 3.3 Viés, manipulação e o risco clínico

- **Viés de quem relata:** em 20 milhões de chamados do 311 de Nova York, status socioeconômico, características do domicílio e proficiência no idioma afetam de forma "não trivial" a propensão a reclamar (Kontokosta, Hong e Korsberg, arXiv 2017; versão publicada em Sustainable Cities and Society, 2021) [primária, li só o resumo]. Transposto para cá: bairros com menos smartphone e menos letramento digital terão menos relatos, justamente onde a USF talvez seja a melhor porta.
- **Manipulação:** literatura de mobile crowdsensing documenta GPS falso (apps tipo FakeLocation) e propõe pesos por reputação acumulada; esquemas baseados só em localização ou voto da maioria são fáceis de enganar (arXiv 1804.11147; Sensors 2014, PMC4004008) [primária, não li os experimentos].
- **Percepção individual é ruidosa:** pacientes subestimam o próprio tempo na emergência, erro mediano de ~7 min com intervalo interquartil de -29 a +12 min (West J Emerg Med 2014) [não verificado, trecho]. "Muito cheia" é ainda mais subjetivo que minutos.
- **Até o dado oficial erra:** em hospitais dos EUA, o método mais comum para publicar espera (média móvel) foi "extremely unreliable", errando até 1h30 na maior parte do tempo; um modelo melhor (Q-Lasso) reduziu o erro em até 33%, mas ainda errava de 17 min a 1 h (Bayati, Plambeck et al., MSOM; resumo Stanford GSB de 07/08/2017) [primária, resumo institucional].
- **Risco clínico de mostrar espera:** em Ottawa, 81,3% dos pacientes queriam saber a espera antes de chegar, 60% iriam ao hospital com menor espera e **19,2% disseram que teriam mais chance de ir embora sem atendimento diante de espera longa** (Calder-Sprackman et al., Emerg Med Int, 2021) [primária]. Em Ontário, um médico emergencista alertou que mostrar espera pode mandar a mensagem de "fique longe" de emergências cheias (Healthy Debate, sem data) [notícia].
- **Efeito de publicar espera na demanda:** não achei estudo que mostre que painéis públicos de espera mudaram o comportamento dos pacientes. Um estudo em London, Ontário (2012) achou baixa consciência de que os dados existiam; menores de 40 anos usavam mais [não verificado, trecho].

### 3.4 Relato voluntário funciona para fila de saúde?

Resposta curta: **não encontrei evidência de que funcione**, e também não encontrei estudo que mostre que falhou, porque quase ninguém tentou publicar avaliação. A busca por "crowdsourced emergency department wait times" não retornou nenhum estudo revisado por pares sobre relato de usuários. O que existe é sobre espera publicada pelo hospital (dado do sistema) e estimativa do próprio paciente. É uma lacuna, e o time deve tratá-la como hipótese a testar, não como premissa.

---

## 4. Alternativas e desenho recomendado

### 4.1 Exemplos brasileiros reais de painel oficial

| Onde | Desde | O que mostra | Fonte |
|---|---|---|---|
| Distrito Federal (IgesDF), 13 UPAs | notícia de 07/05/2024 | Pacientes na unidade, atendimentos nas últimas 24 h, pacientes aguardando por classificação de risco, tempo médio de espera por classificação. "Atualizados em tempo real". URL: indicadores.igesdf.org.br/filasupa (não consegui abrir: erro de certificado em 28/11/2026). | [primária, Agência Brasília] |
| Campo Grande-MS (SiGS) | notícia de 29/08/2025 | Espera média por cor em UPAs e CRSs, escala médica, leitos e equipamentos. URL: sigs-cg.com.br | [notícia] |
| Porto Alegre (Gerint, Power BI) | 24/03/2025 | Ocupação de leitos e níveis de ocupação das emergências hospitalares, atualizado 8 vezes ao dia. Não mostra espera. | [primária, prefeitura] |
| Araucária-PR | sem data confirmada | Movimento da UPA em tempo real no Portal da Transparência. | [notícia, só trecho] |
| Londrina-PR | sem data confirmada | Previsão de espera por cor de classificação de risco. | [notícia, só trecho; página 403] |
| Santo André-SP | sem data confirmada | Estimativa de espera pelo WhatsApp da prefeitura (enviar "UPA"). | [notícia, só trecho] |
| Jundiaí-SP, UPA Novo Horizonte | 24/07/2023 | Painel físico com estimativa por Manchester. | [primária, prefeitura, só trecho] |

O padrão: quem publica espera confiável usa o **registro de senha e classificação de risco** que a unidade já gera. Não é sensor novo nem relato. João Pessoa, até onde encontrei, não publica.

### 4.2 Hierarquia de fontes proposta para o GeoSUS

1. **Dado oficial (piloto):** integração com o sistema de senhas/classificação da SMS-JP. Mostra "X pessoas aguardando, verde ~Y min". No hackathon: protótipo com dado simulado no mesmo formato do painel do DF, marcado "Simulação".
2. **Sinal passivo opt-in:** check-in por geofence (o app detecta que a pessoa entrou e saiu do raio da unidade, com permissão explícita). Mede duração da permanência, que é um proxy de espera mais objetivo que "cheio/vazio". Mesma lógica do Google, em escala pequena. Exige LGPD em ordem: dado de saúde é sensível, então agregar, não guardar trilha, e publicar só acima de um mínimo de pessoas.
3. **Relato, reformulado:**
   - Pedir a quem **já foi atendido** e com geofence confirmando presença, como o Google faz no transporte.
   - Perguntar coisas observáveis: "quanto tempo da chegada até ser chamado pelo médico?" (faixas: <30 min, 30-60, 1-2 h, >2 h) e "qual cor você recebeu na triagem?". A cor permite separar "verde esperou 3 h" de "vermelho foi direto", que é o que importa.
   - Peso por recência (decaimento exponencial, por exemplo meia-vida de 30 a 60 min) e por confiança (presença confirmada pesa mais; dispositivo com histórico consistente pesa mais).
   - Anti-fraude: 1 relato por dispositivo por unidade a cada N horas, descartar outliers (relato muito distante da mediana recente), exigir presença na geofence, limitar taxa por IP.

### 4.3 Como exibir

- Sempre mostrar fonte e incerteza: "Dado oficial, atualizado há 5 min", "Baseado em 2 relatos na última hora, pouca confiança", "Sem dados agora".
- "Geralmente" só a partir de histórico real; senão, "sem histórico".
- **Regra de segurança clínica:** se a triagem por sintoma do GeoSUS indicar sinal de alarme (dor no peito, falta de ar, AVC etc.), não exibir movimento algum; mostrar SAMU 192 ou a porta de emergência. O movimento só aparece para casos que o próprio app classificou como baixa complexidade, onde a decisão é USF agora vs. UPA. Isso responde ao risco dos 19,2% que desistiriam diante de espera longa.

### 4.4 O que medir no piloto

- Proporção de usuários com sintoma leve que foram orientados à USF e foram de fato (autorrelato pós-visita + geofence).
- Erro absoluto médio do relato/passivo contra o dado oficial da unidade, nas unidades que tiverem os dois.
- Taxa de participação real (relatos por visita), para recalibrar os limiares de 3/30 min e 10/2 h.

---

## 5. Recomendação final (10 bullets)

1. **Trocar a promessa.** De "veja a lotação das unidades" para "vá à porta certa e chegue sabendo o que esperar". O impacto na superlotação vem de desviar verde/azul para USF (65% a 80% dos atendimentos nos estudos achados), não de redistribuir pacientes entre UPAs cheias.
2. **Assumir a crítica no palco.** Dizer que relato manual sozinho é frágil e mostrar a hierarquia: oficial > passivo > relato.
3. **Ancorar a aplicação real em precedentes brasileiros:** DF, Campo Grande, Londrina e Araucária já publicam espera por cor. O pedido à SMS-JP é integrar um dado que o sistema de senhas já produz.
4. **Usar o TCE-PB 2026 como prova local:** 71 pacientes acima de 24 h nas alas vermelha/amarela das 18 UPAs paraibanas, contra o limite de 24 h da Resolução CFM 2.079/2014.
5. **Reformular o relato:** só de quem esteve lá (geofence), sobre tempo até o médico e cor recebida, com peso por recência e confiança.
6. **Mostrar incerteza sempre.** "Poucos relatos" e "sem dados" são respostas válidas; esconder isso seria o verdadeiro ponto fraco.
7. **Trava clínica:** sinal de alarme nunca vê movimento, vê SAMU. Isso transforma o risco de deixar a pessoa desistir num argumento de segurança.
8. **Recalibrar os limiares com a conta da seção 3.2** e dizer no pitch que eles serão ajustados com dados do piloto. Hoje 3 relatos em 30 min é inalcançável na escala de um piloto.
9. **Inovação defensável:** juntar orientação por sintoma + dado oficial de classificação + sinal passivo opt-in, no nível de uma capital do Nordeste sem painel público. Relato P2P não é inovador sozinho (Google já faz no transporte).
10. **Execução honesta:** o demo usa dado simulado no formato do painel oficial do DF, marcado "Simulação"; o caminho de produção é um termo de cooperação com a SMS-JP, não crowdsourcing.

---

## 6. Frases para o pitch

1. **"Vocês estão certos: relato manual sozinho é frágil. Nem o Google usa: o 'movimento' do Maps vem de localização agregada e anônima, e o relato do usuário só entra como dado de treino quando o GPS confirma que a pessoa estava lá."**
   Fonte: Google Blog, "Behind the scenes: popular times and live busyness information", 15/10/2020; Google Transit Partners Help, ocupação por GTFS e feedback de usuários.

2. **"O dado bom já existe dentro da UPA: é a senha e a cor da triagem. O Distrito Federal publica isso ao vivo nas 13 UPAs; João Pessoa ainda não. O GeoSUS é a vitrine pronta para esse dado, e o relato vira só um complemento com selo de confiança."**
   Fonte: Agência Brasília, "Painel permite visualização em tempo real das filas de atendimento nas UPAs", 07/05/2024.

3. **"O problema não é saber qual UPA está cheia, é que a maioria de quem está lá não precisava estar: em Porto Alegre, cerca de 65% dos atendimentos de 2025 foram de baixa gravidade. Nosso foco é mandar essa pessoa para a USF antes de ela sair de casa, e quem tem sinal de alarme nunca vê fila, vê o 192."**
   Fonte: Prefeitura de Porto Alegre, SMS, notícia de 10/03/2026 ("Cerca de 65% dos casos nos pronto atendimentos e na UPA de Porto Alegre são de baixa gravidade").

Alternativa local para a frase 3, se quiserem Paraíba: "Na auditoria de 2026 do TCE-PB, 71 pacientes estavam há mais de 24 horas nas alas vermelha e amarela das UPAs paraibanas, acima do limite do CFM. Cada atendimento leve que vai para a USF libera esse fluxo." (TCE-PB, abr/2026; Resolução CFM 2.079/2014.)

---

## 7. Fontes (acesso em 28/11/2026)

Dados do problema
- TCE-PB, Auditoria Coordenada 2026, UPAs paraibanas, primeiros resultados (versão revisada 18/04): https://tce.pb.gov.br/wp-content/uploads/2026/04/Auditoria_Coordenada-UPA_2026_revisado_18.04.pdf
- CFM, Resolução 2.079/2014 (UPAs): https://sistemas.cfm.org.br/normas/arquivos/resolucoes/BR/2014/2079_2014.pdf
- CFM, Resolução 2.077/2014 (emergência hospitalar): https://sistemas.cfm.org.br/normas/arquivos/resolucoes/BR/2014/2077_2014.pdf
- Jornal da Paraíba, UPA Oceania fechada por superlotação, 17/03/2021: https://jornaldaparaiba.com.br/_/134303
- Jornal da Paraíba, UPA Bancários suspende atendimento (fev/2022): https://jornaldaparaiba.com.br/saude/upa-bancarios-tem-atendimento-suspenso-para-novos-pacientes
- Jornal da Paraíba, nota da SMS-JP sobre espera e sazonalidade, 17/03/2026: https://jornaldaparaiba.com.br/_/216909 (li só o trecho de busca)
- CFM, fiscalização do Hospital de Trauma de João Pessoa, 08/09/2011: https://portal.cfm.org.br/noticias/problemas-no-hospital-de-trauma-se-agravam-e-colocam-em-risco-a-vida-de-pacientes/
- REME 2019, classificação de risco nas UPAs de João Pessoa (enfermeiros): https://periodicos.ufmg.br/index.php/reme/article/download/49760/40212/180085
- Prefeitura de Porto Alegre, 65% de baixa gravidade, 10/03/2026: https://prefeitura.poa.br/sms/noticias/cerca-de-65-dos-casos-nos-pronto-atendimentos-e-na-upa-de-porto-alegre-sao-de-baixa
- Unijuí, Salão do Conhecimento 2025, UPA de Ijuí: https://publicacoeseventos.unijui.edu.br/index.php/salaoconhecimento/article/view/28261/26732
- Pícoli, Cazola, Maurer. Usuários de classificação de risco azul em uma UPA. Cogitare Enferm. 2016;21(1). DOI 10.5380/ce.v21i1.43044: https://revistas.ufpr.br/cogitare/article/view/43044
- Chianca et al., REME 2017 (tempos de espera por cor): https://periodicos.ufmg.br/index.php/reme/article/download/49999/40926/180893

Como Google e Waze medem
- Google Blog, Behind the scenes: popular times and live busyness, 15/10/2020: https://blog.google/products/maps/maps101-popular-times-and-live-busyness-information/
- Google Maps Help, busy areas: https://support.google.com/maps/answer/11323117?hl=en
- Google Business Profile Help, popular times, wait times & visit duration: https://support.google.com/business/answer/6263531?hl=en
- Google Blog, transit crowdedness: https://blog.google/products-and-platforms/products/maps/transit-crowdedness-trends-around/
- Google Transit Partners Help, occupancy data with GTFS: https://support.google.com/transitpartners/answer/10106342?hl=en
- Waze Partners, Waze Data Feed: https://support.google.com/waze/partners/answer/10618035?hl=en
- USDOT, FAQ Waze data: https://www.transportation.gov/office-policy/transportation-policy/faq-waze-data
- Android Authority, Popular times sumindo do app, ago/2026: https://androidauthority.com/google-maps-popular-times-2-3698496

Participação, viés, manipulação, espera publicada
- Nielsen Norman Group, Participation Inequality (2006): https://www.nngroup.com/articles/participation-inequality/
- Kontokosta, Hong, Korsberg. Equity in 311 Reporting (arXiv 2017): https://arxiv.org/abs/1710.02452
- Kontokosta, Hong. Bias in smart city governance, Sustainable Cities and Society 64 (2021): https://marroninstitute.nyu.edu/papers/bias-in-smart-city-governance-how-socio-spatial-disparities-in-311-complaint-behavior-impact-the-fairness-of-data-driven-decisions
- FIRST, information quality in mobile crowdsensing (GPS falso): https://arxiv.org/pdf/1804.11147
- Accumulated Reputation Model in Participatory Sensing, Sensors 2014: https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4004008/
- Stanford GSB, Why Hospital ER Wait Times Are Often Wrong, 07/08/2017: https://www.gsb.stanford.edu/insights/why-hospital-er-wait-times-are-often-wrong
- Calder-Sprackman et al., Availability of ED Wait Times Information, Emerg Med Int 2021: https://pmc.ncbi.nlm.nih.gov/articles/PMC8084678/
- Healthy Debate, espera pública em emergências de Ontário (sem data): https://healthydebate.ca/?p=4944
- Penn State, ED length of stay: accuracy of patient estimates: https://pure.psu.edu/en/publications/emergency-department-length-of-stay-accuracy-of-patient-estimates/

Painéis oficiais no Brasil
- Agência Brasília, painel de filas das UPAs do DF, 07/05/2024: https://agenciabrasilia.df.gov.br/w/painel-permite-visualizacao-em-tempo-real-das-filas-de-atendimento-nas-upas
- Painel IgesDF (não abriu em 28/11/2026, erro de certificado): https://indicadores.igesdf.org.br/filasupa/
- Campo Grande News, SiGS, 29/08/2025: https://www.campograndenews.com.br/cidades/capital/populacao-passa-a-ter-acesso-em-tempo-real-a-fila-de-espera-em-unidades-de-saude
- Prefeitura de Porto Alegre, dashboard de ocupação, 24/03/2025: https://prefeitura.poa.br/sms/noticias/capital-lanca-novo-dashboard-para-acompanhar-ocupacao-hospitalar-e-emergencias-do-sus
- Bem Paraná, Araucária mostra fila da UPA em tempo real: https://www.bemparana.com.br/noticias/regiao-metropolitana/araucaria-passa-a-mostrar-fila-da-upa-em-tempo-real-pela-internet/
- Bem Paraná, Londrina, painel de espera por cor (403 ao abrir): https://www.bemparana.com.br/noticias/parana/cidadesdoparana/londrina-abre-novos-leitos-do-sus-e-tenta-reduzir-lotacao-nas-upas/
- DGABC, Santo André, espera da UPA por WhatsApp: https://www.dgabc.com.br/Noticia/4351393/santo-andre-cria-sistema-para-consultar-espera-nas-upas
- Prefeitura de Jundiaí, painel na UPA Novo Horizonte, 24/07/2023: https://jundiai.sp.gov.br/noticias/2023/07/24/upa-novo-horizonte-conta-com-painel-de-tempo-de-espera/

## Lacunas e o que não foi feito

- Não abri os PDFs dos estudos de Ijuí, Campo Grande e REME (texto em fonte CID, ilegível na extração); os números vêm de trechos e estão marcados.
- Não consultei DATASUS/SIA/CNES diretamente (tempo). Uma consulta ao CNES daria o número de UPAs e leitos de observação em João Pessoa.
- Não achei estudo sobre relato voluntário de espera em emergência.
- Este texto não passou pelo skill `humanizar`.
