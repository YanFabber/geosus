# DECISIONS — registro de decisões

Formato: data/hora · decisão · por quê · alternativa descartada.

1. **28/11 pré-09:20 · Escopo só João Pessoa, 15–25 unidades curadas.** Qualidade dos dados > cobertura; demo crível. Descartado: importar CNES inteiro (sujo, sem horários confiáveis).
2. **IA classifica, código escolhe a unidade.** Endereço/horário/distância são fatos; IA não deve inventá-los. Auditável e testável.
3. **Sinais de alarme determinísticos antes da IA.** Não depende de rede/modelo; latência zero; explicável aos jurados. Sem tratamento de negação (na dúvida, escalar).
4. **Falha da IA → `urgente`/UPA.** Erro nunca pode rebaixar o cuidado.
5. **Máximo 3 perguntas, controlado pelo código.** Evita loop e mantém a demo em < 90 s.
6. **Saída estruturada com Zod (AI SDK + Groq, JSON Schema strict).** Contrato tipado entre IA e código. *(28/11, manhã: provedor trocado de Anthropic para Groq por decisão do time.)*
7. **Modelo padrão `openai/gpt-oss-120b` na Groq, configurável por `GROQ_MODEL`.** Suporta strict mode de JSON Schema e bom português; `openai/gpt-oss-20b` como plano B de velocidade/limite. Objeto único com campos `nullable` em vez de união discriminada (exigência do strict).
8. **App roda com zero env vars (DEMO_MODE + JSON local + fila em memória).** Jurados rodam o repo sem nossas chaves.
9. **Sem login, sem guardar conversa; deviceId aleatório com hash só para a fila.** LGPD: dados de saúde são sensíveis; minimização.
10. **Remover CPF/telefone/e-mail antes de enviar à IA.** Minimização adicional.
11. **PWA sem offline.** Instalável e tela cheia bastam para a demo; offline com dados de fila seria enganoso.
12. **Leaflet + OSM + link Google Maps.** Sem chave de mapa; "Como chegar" usa o app que a pessoa já tem.
13. **Fila: 3 relatos/30 min → recente; senão ≥ 10 no histórico do mesmo dia/faixa → "Geralmente"; senão indisponível. Simulados marcados.** Honestidade sobre dados escassos.
14. **Coordenadas das unidades via OpenStreetMap (ODbL), endereços cruzados com imprensa local; itens incertos marcados "verificar".** CNES/Prefeitura não ofereceram lista com coordenadas acessível na pesquisa.
15. **Supabase CLI via `npx supabase`** (não há instalador npm global no Windows). Sem impacto no projeto.
16. **Tempo de carro estimado no cliente.** A interface mostra uma faixa arredondada de cinco em cinco minutos para distâncias urbanas de até 20 km. O cálculo usa a distância em linha reta da posição ou do centro do bairro e velocidades efetivas de 15 a 25 km/h. Funciona sem chaves, sem envio da posição a outro serviço e sem dados de tráfego ou rotas viárias. A estimativa fica fora da classificação das unidades.
