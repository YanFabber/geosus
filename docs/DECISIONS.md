# DECISIONS — registro de decisões

Formato: data/hora · decisão · por quê · alternativa descartada.

1. **28/11 pré-09:20 · Escopo só João Pessoa, 15–25 unidades curadas.** Qualidade dos dados > cobertura; demo crível. Descartado: importar CNES inteiro (sujo, sem horários confiáveis).
2. **IA classifica, código escolhe a unidade.** Endereço/horário/distância são fatos; IA não deve inventá-los. Auditável e testável.
3. **Sinais de alarme determinísticos antes da IA.** Não depende de rede/modelo; latência zero; explicável aos jurados. Sem tratamento de negação (na dúvida, escalar).
4. **Falha da IA → `urgente`/UPA.** Erro nunca pode rebaixar o cuidado.
5. **Máximo 10 perguntas (mínimo 4 antes de concluir sem emergência), controlado pelo código.** Evita loop e mantém a demo em < 90 s.
6. **Saída estruturada com Zod (AI SDK + Groq, JSON Schema strict).** Contrato tipado entre IA e código. *(28/11, manhã: provedor trocado de Anthropic para Groq por decisão do time.)*
7. **Modelo padrão `openai/gpt-oss-120b` na Groq, configurável por `GROQ_MODEL`.** Suporta strict mode de JSON Schema e bom português; `openai/gpt-oss-20b` como plano B de velocidade/limite. Objeto único com campos `nullable` em vez de união discriminada (exigência do strict).
8. **App roda com zero env vars (DEMO_MODE + JSON local + fila em memória).** Jurados rodam o repo sem nossas chaves.
9. **Sem login, sem guardar conversa; deviceId aleatório com hash só para a fila.** LGPD: dados de saúde são sensíveis; minimização.
10. **Remover CPF/telefone/e-mail antes de enviar à IA.** Minimização adicional.
11. **PWA sem offline.** Instalável e tela cheia bastam para a demo; offline com dados de fila seria enganoso.
12. **Leaflet + OSM + link Google Maps.** Sem chave de mapa; "Como chegar" usa o app que a pessoa já tem.
13. **Regra original de fila (substituída pela decisão 17).** Mínimos de 3 relatos recentes e 10 históricos.
14. **Coordenadas das unidades via OpenStreetMap (ODbL), endereços cruzados com imprensa local; itens incertos marcados "verificar".** CNES/Prefeitura não ofereceram lista com coordenadas acessível na pesquisa.
15. **Supabase CLI via `npx supabase`** (não há instalador npm global no Windows). Sem impacto no projeto.
16. **28/11 · Catálogo por unidade e oferta.** Natureza jurídica na unidade. Vínculo SUS, acesso, território e horário por oferta. A busca filtra ofertas confirmadas e o mapa pode exibir dados pendentes.
17. **28/11 · Relato no pino aparece imediatamente.** O agregado é recente com pelo menos 4 votos em 30 min e maioria estrita. Com amostra recente insuficiente, o histórico exige pelo menos 8 votos em 3 datas. Um relato pode informar situação de atendimento e tempo aproximado na unidade. Reenvio e atualização preservam o voto original.
18. **28/11 · Bairro opcional e GPS local ao navegador.** A busca por oferta retorna candidatos e até duas unidades são destacadas no cliente. O servidor calcula distância aproximada quando dispõe do centróide do bairro.

19. **28/11 · Movimento decide entre destinos elegíveis quando há dados recentes comparáveis.** A origem inicial é o relato de usuários por oferta, com distância no desempate e quando falta amostra suficiente. O histórico continua no cartão. Dados oficiais da Secretaria poderão ser adicionados quando houver acesso.

20. **28/11 · Tempo de carro estimado no cliente.** A interface mostra uma faixa arredondada de cinco em cinco minutos para distâncias urbanas de até 20 km. O cálculo usa a distância em linha reta da posição ou do centro do bairro e velocidades efetivas de 15 a 25 km/h. Funciona sem chaves, sem envio da posição a outro serviço e sem dados de tráfego ou rotas viárias. A estimativa fica fora da classificação das unidades.

21. **28/11 · OSRM para estimar o tempo pelas ruas.** O resultado consulta uma instância da equipe após encontrar as unidades. Até dois destinos são consultados juntos, com coordenadas arredondadas e sem dados da triagem. A faixa em linha reta da decisão 20 serve como alternativa quando o serviço não está disponível. A posição continua no navegador para o cálculo de proximidade. O tempo de carro informa a escolha e fica fora da ordenação por movimento.

22. **28/11 · Escolha do app de navegação.** Os cartões oferecem Google Maps e Apple Maps. A pessoa escolhe o provedor, e cada link informa o destino da unidade. O aplicativo escolhido determina a origem.

23. **28/11 · Google Maps em 2D nos cartões.** O link conserva o destino e solicita o modo 2D, que exibiu a rota no Safari durante o teste da falha de renderização. [Modo 2D do Google Maps](https://support.google.com/maps/answer/3031966)
