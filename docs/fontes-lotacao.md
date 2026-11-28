# Fontes de lotação das unidades: oficial, equipe e presença

Data: 28/11/2026. Pesquisa de cerca de 30 minutos (Claude, papel A) para o GeoSUS (Hack IA Brasil, trilha Saúde).
Complementa a pesquisa anterior (ver pesquisa-movimento-p2p.md), que já cobriu: por que relato voluntário é frágil, como Google e Waze medem movimento, viés e fraude em crowdsensing, e a lista inicial de painéis brasileiros. Aqui só entra o que faltava.

Legenda:
- [V] verificado na fonte primária (página oficial, documentação, lei), lida por mim ou por agente de leitura em 28/11/2026.
- [NV] não verificado na fonte primária: vem de notícia, de trecho de busca ou é inferência minha.

Hierarquia adotada pelo app, em ordem de confiança: (1) API oficial da secretaria, simulada na demo e marcada "Simulação"; (2) equipe da unidade, um toque na recepção; (3) presença por localização, derivada da permanência.

---

## 1. Painéis e APIs oficiais de espera

### 1.1 Tabela

| Local | API aberta? | O que publica | Atualização | Precisa de convênio/chave? | Fonte |
|---|---|---|---|---|---|
| Distrito Federal (IgesDF, 13 UPAs) | Não. Power BI "publicar na web" em iframe, sem JSON aberto [V, lido no Chrome em 28/11/2026] | Pacientes na unidade; aguardando regulação; aguardando atendimento médico; aguardando abertura de atendimento (GAE) e aguardando classificação de risco, cada um com tempo máximo; por cor (azul, verde presencial, verde teleconsulta, amarelo, laranja, vermelho) pacientes aguardando e "Tempo Máximo para Atendimento" em HH:MM:SS, vermelho como "IMEDIATO"; % por cor nas últimas 24 h; capacidade e atendimentos por mês; filtro por UPA [V, lido no Chrome em 28/11/2026] | Carimbo "Atualizado em 28/11/2026 14:0…" lido às 14:08 [V]. A notícia oficial diz só "constantemente atualizados, em tempo real", sem intervalo [V] | Para ler o painel, não. Para obter dado estruturado, sim, na prática (convênio ou pedido via LAI) [NV] | indicadores.igesdf.org.br/pagina-inicial/filasupa/; Agência Brasília, 07/05/2024 |
| Campo Grande-MS (SiGS, Sesau/Agetec) | Não encontrada. Site público com páginas PHP; nenhum link de API ou dados abertos na página inicial [V] | Menu com "Visão Geral das Unidades", "Ocupação de Leitos", "Dashboard Automático" e "Dashboard Público"; nota de rodapé sobre "Média de Tempo de Espera de Atendimento Médico" por classificação de risco [V]. Valores carregados por script, não aparecem no HTML estático [V]. Notícia cita espera média por cor, escala médica, leitos e equipamentos [NV, notícia 29/08/2025] | Sem carimbo visível no HTML [V]. "Atualizadas constantemente" [NV, notícia] | Não para ver; área de gestor exige login [V] | sigs.campogrande.ms.gov.br (sigs-cg.com.br redireciona para lá, 301) |
| Londrina-PR | Não encontrado | Previsão de espera por cor, também pelo Portal da Transparência [NV, só trecho de notícia; página da notícia deu 403] | Não encontrado | Não encontrado | Bem Paraná (403) |
| Araucária-PR | Não encontrado | Tempo médio de espera, pessoas aguardando por cor, profissionais de plantão, no Portal da Transparência [NV, trecho de notícia; página deu 403] | "Atualizados automaticamente ao longo do dia" [NV, site de notícia de qualidade incerta] | Não encontrado | Bem Paraná (403) |
| Porto Velho-RO ("UPA em Tempo Real") | Não encontrado | Não encontrei painel com esse nome nem página oficial. A Semusa publica a "Lista Transparente Agenda SUS" (consultas agendadas) e um relatório de emergência de 2025 com média de 4 dias de permanência indevida em UPA [NV, trechos] | Não encontrado | Não encontrado | semusa.portovelho.ro.gov.br |
| Lajeado-RS | Não encontrado | Nenhum painel de espera encontrado; só portaria estadual de custeio da UPA 24h | Não encontrado | Não encontrado | saude.rs.gov.br (portaria 451/2014) |
| Porto Alegre-RS (Gerint) | Não encontrada | Ocupação de leitos e níveis de ocupação das emergências; não mostra espera (já descrito em pesquisa-movimento-p2p.md) | 8 vezes ao dia (idem) | Não | prefeitura.poa.br |
| Campina Grande-PB ("Veja +Saúde") | Não se aplica | Projeto acadêmico (TCC IFPB) de sistema com ocupação e espera de UPAs; não é ferramenta oficial [NV, trecho] | Não se aplica | Não se aplica | repositorio.ifpb.edu.br |
| João Pessoa (SMS-JP) | Não encontrado | Nenhum painel de espera ou lotação de UPA encontrado. Portal de dados abertos municipal não apareceu na busca | Não encontrado | Não encontrado | buscas em 28/11/2026 |
| Paraíba (SES-PB) | Não encontrado | Nenhum painel estadual em tempo real de UPA ou Trauma encontrado. Um projeto de lei estadual de 2020 previa informar ocupação de leitos em tempo real à ALPB, MP e Defensoria; não achei prova de que virou lei [NV, trecho] | Não encontrado | Não encontrado | sapl.al.pb.leg.br |

Santo André (WhatsApp) e Jundiaí (painel físico) já estão em pesquisa-movimento-p2p.md.

### 1.2 O que isso significa para o GeoSUS

Nenhum dos painéis que achei oferece API documentada. O padrão é painel web para leitura humana (Power BI no DF, PHP com script em Campo Grande). Consumir isso por raspagem seria frágil e, sem acordo, discutível. O caminho realista para João Pessoa é um termo de cooperação com a SMS-JP para receber um feed estruturado do sistema que gera as senhas e a classificação de risco.

O formato simulado da demo pode copiar os campos do DF, que é o painel mais detalhado encontrado. Um detalhe importa: o DF mostra tempo máximo de espera, não médio. Tempo máximo é sensível a um único paciente parado há horas e tende a assustar. O GeoSUS deve dizer qual dos dois está exibindo.

### 1.3 Lei de Acesso à Informação como ponte

A Lei 12.527/2011 dá base para pedir o dado mesmo sem convênio:
- art. 8º: divulgação de informações de interesse coletivo "independentemente de requerimentos" [V];
- art. 8º, §3º, III: sites devem "possibilitar o acesso automatizado por sistemas externos em formatos abertos, estruturados e legíveis por máquina" [V];
- art. 11, §1º: resposta "em prazo não superior a 20 (vinte) dias", prorrogável por mais 10 com justificativa (§2º) [V].

O art. 8º, §4º dispensa municípios com até 10 mil habitantes da divulgação obrigatória na internet [NV, não conferido nesta leitura]; João Pessoa está muito acima disso. Na prática, a LAI serve para pedir série histórica e o layout dos dados. Ela não garante um feed em tempo real.

---

## 2. Equipe da unidade como fonte

### 2.1 De onde vem o dado dos painéis oficiais

A notícia oficial do DF não diz se o painel lê o prontuário, o sistema de senhas ou digitação manual. Diz só que foi implantado pela Superintendência de Tecnologia da Informação do IgesDF e que há uma "central de comando" [V, Agência Brasília]. A minha hipótese é que os campos GAE e "aguardando classificação de risco" saem dos registros de abertura de ficha e de triagem no sistema de gestão hospitalar, porque um campo como "tempo máximo" exige horário de entrada por paciente, o que ninguém digita à mão [NV, inferência]. Não encontrei documento que confirme qual sistema o IgesDF usa para isso.

Em Campo Grande, o próprio site do SiGS lista no menu "Portfólio" os módulos "Abertura de Ficha", "Classificação de Risco", "Atendimento Médico" e "Exames" [V]. Isso indica que o painel público é um subproduto do sistema em que a equipe já registra o atendimento [NV, inferência a partir do menu].

Conclusão: não encontrei precedente de painel público alimentado por digitação manual da recepção. Os precedentes usam o registro clínico que já existe. A fonte "equipe" do GeoSUS deve ser apresentada como ponte para unidades sem sistema integrado, não como substituta do dado oficial.

### 2.2 Como identificar a equipe sem login pesado

Opções, da mais simples para a mais segura:

1. Link ou QR por unidade com código secreto longo (por exemplo, 128 bits na URL). Quem tem o link informa. Simples, mas o link vaza se for fotografado ou repassado.
2. Código CNES mais PIN de turno. O CNES identifica a unidade (é público, então não autentica nada sozinho). O PIN de 4 a 6 dígitos é trocado a cada turno pelo coordenador e vale só naquele turno.
3. QR fixo na recepção mais PIN de turno. O QR leva à tela da unidade certa; o PIN prova que a pessoa está de plantão. É a combinação que recomendo para o piloto.
4. Login individual (gov.br ou conta da secretaria). Mais rastreável, mas é o "login pesado" que a recepção não vai usar num pico.

### 2.3 Riscos e mitigação simples

| Risco | Mitigação |
|---|---|
| Fraude externa (alguém com o link marca "vazio") | PIN por turno; limite de uma atualização a cada 10 min por unidade; registro de horário e aparelho de cada toque; aviso automático ao coordenador quando o status oscila muito |
| Viés interno (equipe marca "lotado" para desestimular procura) | Cruzar com a presença por localização e, quando houver, com o dado oficial; mostrar ao público quem informou e quando |
| Esquecimento | Validade curta: status da equipe expira em 60 min e volta para "sem informação recente"; lembrete na troca de turno |
| Sobrecarga da recepção | Um toque, três botões (vazio, normal, lotado), sem campo de texto |

Esses limites (10 min, 60 min) são premissas para o piloto, não números medidos.

---

## 3. Presença por localização

### 3.1 O que dá para medir em cada plataforma

| Plataforma | Mede em segundo plano? | Requisitos e limites | Fonte |
|---|---|---|---|
| PWA no navegador | Não. Posição só para documento visível [V, conferido pelo Devin] | W3C Geolocation | w3.org/TR/geolocation |
| W3C Geofencing API | Não existe na prática. É uma Working Group Note de 30/05/2017 com o aviso "This specification is no longer in active maintenance and the Geolocation Working Group does not intend to maintain it further" [V] | Nenhum navegador a implementa como padrão [NV] | w3.org/TR/geofencing |
| TWA (PWA embrulhado em app Android) | Não, pelo que consegui verificar. O conteúdo é "rendered by the user's browser, in exactly the same way as a user would see it in their browser" [V]. O app hospedeiro não acessa o estado da página [V]. A biblioteca android-browser-helper tem delegação de localização, que passa a permissão do Android ao navegador [NV, README via busca]. Isso continua sendo a Geolocation API da página, portanto sem segundo plano [NV, inferência] | Para geofence de verdade seria preciso escrever código nativo no app hospedeiro, e aí já não é só uma TWA [NV, inferência] | developer.chrome.com/docs/android/trusted-web-activity |
| App nativo Android | Sim, com Geofencing API do Google Play services | Até 100 geofences por app por usuário do aparelho [V]. Exige ACCESS_FINE_LOCATION e, a partir do Android 10 (API 29), ACCESS_BACKGROUND_LOCATION [V]. No Android 11+ o diálogo não oferece "Allow all the time"; o usuário precisa ativar nas configurações [V]. Latência usual abaixo de 2 min, média de 2 a 3 min com limites de segundo plano, até 6 min parado [V]. Raio mínimo recomendado de 100 a 150 m [V]. A política do Google Play restringe localização em segundo plano a apps que precisam dela para a função principal [V] | developer.android.com |
| App nativo iOS | Sim, com Core Location (CLMonitor; a API antiga de região está marcada como obsoleta) [V] | No máximo 20 condições monitoradas ao mesmo tempo por app [V]. Relançar o app encerrado num evento de região exige autorização "Always"; com "When in Use" o usuário precisa abrir o app [V]. O pedido de "Always" só pode ser feito uma vez [V]. Exige as chaves NSLocationWhenInUseUsageDescription e NSLocationAlwaysAndWhenInUseUsageDescription no Info.plist [V]. A documentação não dá latência mínima [V] | developer.apple.com |

Consequências para o desenho:
- Na PWA da demo, presença só pode ser "check-in ativo": a pessoa abre o app na unidade e toca "cheguei" e depois "fui atendido" ou "saí". A posição confirma que ela está no raio da unidade naquele momento. Isso é relato com confirmação de presença, não sensor passivo.
- Medir permanência sem o usuário abrir o app exige app nativo com permissão de segundo plano. No Android 11+ isso passa por uma tela de configurações, o que derruba a adesão [NV, premissa]. No iOS, só 20 regiões: dá para monitorar as unidades mais próximas, não todas.
- Raio de 100 a 150 m e latência de minutos servem para permanência de dezenas de minutos ou horas, que é o caso de UPA. Não servem para distinguir duas unidades vizinhas.

### 3.2 LGPD

Texto da Lei 13.709/2018 conferido no Planalto [V]:
- art. 5º, II: dado pessoal sensível inclui "dado referente à saúde" [V].
- art. 11, I: dado sensível só com consentimento "de forma específica e destacada, para finalidades específicas" [V], salvo as hipóteses do inciso II. A alínea "f" (tutela da saúde) vale "exclusivamente, em procedimento realizado por profissionais de saúde, serviços de saúde ou autoridade sanitária" [V]. Um app de terceiros orientando o cidadão não se encaixa nisso; um app operado pela própria SMS talvez se encaixe [NV, interpretação].
- art. 6º, I e III: finalidade ("propósitos legítimos, específicos, explícitos e informados") e necessidade ("limitação do tratamento ao mínimo necessário") [V].
- art. 12: dado anonimizado não é dado pessoal, salvo se puder ser revertido "com esforços razoáveis" [V]; §2º: pode ser tratado como pessoal se usado para "formação do perfil comportamental" de pessoa identificada [V].
- art. 13: estudos em saúde pública por órgãos de pesquisa, com anonimização ou pseudonimização "sempre que possível" [V].

A localização vira dado sensível? A lei não lista localização como sensível. Mas "esteve na UPA X das 14h às 17h" revela que a pessoa procurou atendimento de urgência, o que é informação sobre saúde. Tratar como sensível é a leitura prudente [NV, interpretação minha; não achei manifestação da ANPD específica sobre isso].

O que a ANPD diz. O "Estudo Preliminar: Anonimização e Pseudonimização para a proteção de dados pessoais" (consulta pública aberta em 30/01/2024 [NV, data via notícia]; não achei versão final do guia) traz [V]:
- um caso de "Dados agregados de localização" para uma Secretaria de Saúde: as operadoras suprimem IMSI e IMEI e entregam só o "quantitativo de usuários conectados em cada ERB em certo marco temporal";
- k-anonimização como métrica: cada registro deve compartilhar atributos com "ao menos K - 1 outros registros"; se não, anonimiza-se de novo;
- hash é pseudonimização e está "sujeita à ataques de força bruta e de dicionário";
- "não há técnica de anonimização com eficácia plena".

Ou seja, guardar hash do aparelho é pseudonimização, e dado pseudonimizado continua sendo dado pessoal (art. 13, §4º da LGPD define pseudonimização [NV, não citado nesta leitura]).

### 3.3 Agregação mínima proposta

1. Consentimento separado, em tela própria, só para "contribuir com a lotação", desligado por padrão e revogável a qualquer momento (art. 11, I). Sem ele, o app funciona igual.
2. No aparelho: comparar a posição com o raio da unidade e descartar a coordenada. Para o servidor só sobe "chegou na unidade U" ou "saiu da unidade U", com horário arredondado para 5 min.
3. Identificador: hash com sal secreto que gira a cada 24 h, só para casar chegada com saída no mesmo dia. Depois de casar, apagar o par e guardar só a duração. Assim não se forma histórico por pessoa (art. 12, §2º).
4. Publicar só contagem e mediana de permanência por unidade por janela de 30 min, e só quando a janela tiver pelo menos 5 pessoas (k ≥ 5). Abaixo disso, "dados insuficientes".
5. Apagar eventos brutos em até 24 h. Guardar só os agregados.
6. Daí sai o rótulo: vazio, normal ou lotado, comparando a mediana de permanência com o histórico daquela unidade e faixa horária. Os cortes serão calibrados no piloto.

Limite honesto: com k ≥ 5 por janela de 30 min, a presença só aparece em unidades com bastante usuário do app. A conta de participação em pesquisa-movimento-p2p.md (seção 3.2) vale aqui também.

---

## 4. O que é real na demo, o que é simulação, o que é piloto

| Fonte | Real na demo | Simulação na demo | Roteiro de piloto |
|---|---|---|---|
| (1) API oficial | Formato dos campos copiado do painel do IgesDF; selo de fonte e horário | Os valores, marcados "Simulação" | Termo de cooperação com a SMS-JP; pedido via LAI do layout e da série histórica; feed do sistema de senhas e classificação |
| (2) Equipe da unidade | Tela de um toque (vazio/normal/lotado), QR por unidade, PIN de turno, expiração do status | As unidades e os PINs são fictícios; não há recepção real usando | 2 ou 3 unidades de João Pessoa, coordenador gerando PIN por turno, medir quantas atualizações por turno acontecem de fato |
| (3) Presença | Check-in ativo na PWA (abrir o app e tocar "cheguei"/"saí") com conferência de raio; regra k ≥ 5 por 30 min | Histórico de permanência usado para rotular | App nativo com geofence (Android 100 regiões, iOS 20), consentimento destacado, RIPD antes de coletar |

---

## 5. Frases para o pitch

1. "O Distrito Federal já publica a fila de 13 UPAs, por cor de risco, atualizada ao vivo. Mas é um painel para ler, sem API. O GeoSUS usa o mesmo formato e pede à secretaria o dado estruturado." (Fonte: painel IgesDF, lido em 28/11/2026; Agência Brasília, 07/05/2024.)
2. "A Lei de Acesso à Informação pede que órgãos públicos publiquem dados legíveis por máquina. É esse o pedido que vamos fazer à Secretaria de Saúde de João Pessoa." (Fonte: Lei 12.527/2011, art. 8º, §3º, III.)
3. "A localização é opcional e não sai do celular. Só enviamos 'chegou' e 'saiu', e só mostramos a lotação quando há pelo menos cinco pessoas na mesma meia hora, a técnica de k-anonimato que a ANPD descreve." (Fonte: LGPD, art. 11, I; ANPD, Estudo Preliminar de Anonimização e Pseudonimização, 2024, caso "Dados agregados de localização".)

---

## 6. Fontes (acesso em 28/11/2026)

Painéis e dados oficiais
- Painel IgesDF, Fila das UPAs: https://indicadores.igesdf.org.br/pagina-inicial/filasupa/
- Agência Brasília, painel das filas das UPAs, 07/05/2024: https://agenciabrasilia.df.gov.br/w/painel-permite-visualizacao-em-tempo-real-das-filas-de-atendimento-nas-upas
- Jornal de Brasília, 07/05/2024 (notícia, apoio): https://jornaldebrasilia.com.br/brasilia/painel-mostra-em-tempo-real-filas-de-upas/
- SiGS Campo Grande: http://sigs.campogrande.ms.gov.br/
- Campo Grande News, SiGS, 29/08/2025 (notícia, apoio): https://www.campograndenews.com.br/cidades/capital/populacao-passa-a-ter-acesso-em-tempo-real-a-fila-de-espera-em-unidades-de-saude
- Bem Paraná, Araucária (notícia, 403 ao abrir): https://www.bemparana.com.br/noticias/regiao-metropolitana/araucaria-passa-a-mostrar-fila-da-upa-em-tempo-real-pela-internet/
- Bem Paraná, Londrina (notícia, 403 ao abrir): https://www.bemparana.com.br/noticias/parana/cidadesdoparana/londrina-abre-novos-leitos-do-sus-e-tenta-reduzir-lotacao-nas-upas/
- Semusa Porto Velho, relatório de situação de emergência, 2025: https://semusa.portovelho.ro.gov.br/uploads/arquivos/2025/02/72344/1739796175relatorio-de-situacao-de-emergencia.pdf
- RS, Portaria 451/2014 (custeio UPA Lajeado): https://saude.rs.gov.br/upload/arquivos/202301/23143104-portaria-451-2014-daha.pdf
- IFPB, TCC "Veja +Saúde" (Campina Grande): https://repositorio.ifpb.edu.br/jspui/bitstream/177683/5073/1/Gislany%20Dias%20Formiga%20-%20TCC.pdf
- ALPB, projeto de lei de 2020 sobre leitos em tempo real: https://sapl.al.pb.leg.br/media/sapl/public/materialegislativa/2020/73426/73426_texto_integral.pdf

Leis e ANPD
- Lei 13.709/2018 (LGPD): http://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm
- Lei 12.527/2011 (LAI): https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2011/lei/l12527.htm
- ANPD, Estudo Preliminar: Anonimização e Pseudonimização: https://www.gov.br/anpd/pt-br/assuntos/regulacao/agenda-regulatoria-1/cp-estudo-preliminar_anonimizacao_e_pseudon.pdf/@@display-file/file

Localização
- W3C Geolocation: https://www.w3.org/TR/geolocation/
- W3C Geofencing API (Note de 30/05/2017, sem manutenção): https://www.w3.org/TR/geofencing/
- Android, Create and monitor geofences: https://developer.android.com/develop/sensors-and-location/location/geofencing
- Android, Request background location: https://developer.android.com/develop/sensors-and-location/location/permissions/background
- Android, Background location best practices (política do Play): https://developer.android.com/training/location/background
- Apple, Monitoring the user's proximity to geographic regions: https://developer.apple.com/documentation/corelocation/monitoring-the-user-s-proximity-to-geographic-regions
- Apple, Requesting authorization to use location services: https://developer.apple.com/documentation/corelocation/requesting-authorization-to-use-location-services
- Chrome, Trusted Web Activity overview: https://developer.chrome.com/docs/android/trusted-web-activity/overview
- Chrome, TWA integration guide: https://developer.chrome.com/docs/android/trusted-web-activity/integration-guide

## Lacunas

- Não confirmei de qual sistema o IgesDF tira os campos do painel.
- Páginas de Araucária e Londrina deram 403; os dados delas vêm de trechos.
- Não achei painel "UPA em Tempo Real" de Porto Velho nem nada em Lajeado.
- Não achei manifestação da ANPD que classifique localização ligada a serviço de saúde como dado sensível.
- Não li o artigo do Play Console sobre localização em segundo plano nem o código da delegação de localização da TWA.
