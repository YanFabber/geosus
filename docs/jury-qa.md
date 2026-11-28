# Crítica do projeto e perguntas prováveis dos jurados

## Crítica contra os 4 critérios

**Impacto — forte, mas precisa de número.** O problema (porta errada no SUS) é real e entendível em 10 s. Fraqueza: falta dado local. *Ação (D):* levar 1–2 números com fonte e data (ex.: lotação/atendimento suspenso em UPA de JP; % de atendimentos de baixa complexidade em UPAs, se encontrar fonte oficial). Sem fonte, não citar número.

**Inovação — média; o risco é parecer "mais um chatbot de sintomas".** Diferenciais que precisam aparecer explicitamente: (1) alarmes determinísticos antes da IA, (2) IA não escolhe unidade, (3) horário "aberto agora" + distância, (4) resumo para a recepção, (5) voz. A fila colaborativa é diferencial mas é simulada — não vender como pronta.

**Aplicação real — boa, com dois pontos frágeis.** Dados das unidades têm itens "verificar" (horário das USFs é padrão assumido); fila não tem usuários reais. *Ação (B):* antes do envio, ligar ou checar ao menos as 4 UPAs e 3 hospitais da demo. Mostrar coluna "fonte" e aviso "confirme por telefone".

**Execução técnica — depende da demo não falhar.** Pontos de risco: Web Speech no iPhone (Safari tem suporte parcial; testar cedo), latência da IA, Leaflet com SSR, Wi-fi. *Ações:* DEMO_MODE, link de backup, vídeo, testes automatizados rodando no README, celular Android para a demo.

**Cortes recomendados agora:** fila por texto livre (IA) e histórico rebuscado; focar o tempo em segurança, demo e dados verificados.

**Risco ético a antecipar:** responsabilidade por erro de triagem. Resposta pronta abaixo.

## 10 perguntas mais prováveis

1. **E se a IA errar e mandar alguém grave pra USF?**
   Três travas: regras de alarme antes da IA; a IA nunca rebaixa (falha → urgente); testamos que nenhum caso fica abaixo do esperado. E sempre exibimos "em caso de piora, ligue 192".
2. **Isso é diagnóstico? Precisa de registro na Anvisa/CFM?**
   Não diagnosticamos: só orientamos a porta de entrada, como uma cartilha da Secretaria faria. Para piloto oficial, validaríamos o protocolo com médicos reguladores e avaliaríamos enquadramento regulatório.
3. **Onde a IA é realmente central?**
   Entender relato coloquial falado, decidir as perguntas certas, classificar em formato estruturado e escrever o resumo para a recepção. Regras sozinhas não fazem isso; IA sozinha não é segura — usamos as duas.
4. **De onde vêm os dados das unidades? Estão certos?**
   24 unidades curadas: coordenadas do OpenStreetMap, endereços cruzados com imprensa local, itens incertos marcados "verificar". Próximo passo: CNES e Secretaria.
5. **E a fila? É real?**
   Hoje é simulação, marcada na tela. A regra é pronta para dados reais: 3 relatos em 30 min ou histórico ≥ 10; senão dizemos "indisponível" em vez de inventar.
6. **E a LGPD? Vocês guardam dados de saúde?**
   Não guardamos conversa, não há login, removemos CPF/telefone antes da IA; só a fila guarda nível + unidade + hash anônimo do aparelho.
7. **Qual modelo e quanto custa?**
   GPT-OSS 120B (modelo aberto) rodando na Groq, via Vercel AI SDK com saída estruturada em modo strict; poucas chamadas curtas por triagem, resposta em fração de segundo. Trocamos para o 20B por variável de ambiente se precisar de menos custo/latência. Modelo aberto = possibilidade de hospedar no próprio SUS no futuro. (D: levar estimativa de custo por triagem com base nos tokens medidos.)
8. **Funciona sem internet / para quem não sabe ler?**
   Precisa de internet (mostrar dados desatualizados offline seria perigoso). Voz ajuda quem tem dificuldade de leitura; próximo passo: leitura em voz alta da resposta.
9. **Por que alguém usaria isso em vez de ir direto à UPA?**
   Porque mostra a unidade aberta mais próxima, quanto tempo de fila e evita viagem perdida; e o resumo agiliza a recepção.
10. **Como escalar para outras cidades?**
    Unidades e bairros são tabelas; trocar o seed (CNES) e os horários. O resto do código é independente da cidade.
