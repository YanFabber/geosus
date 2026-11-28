# Sinais de alarme (checagem determinística, antes da IA)

Qualquer correspondência → tela **"Ligue 192"** (SAMU). Implementação em `lib/redflags.ts`:
- normalizar: minúsculas, sem acento, espaços colapsados;
- casar por expressões (regex) com variações coloquiais e erros comuns de digitação/voz;
- **sem tratamento de negação** de propósito: "não sei se é dor no peito" também escala (na dúvida, escalar);
- rodar no relato e em cada resposta;
- devolver `{ sinal, motivo }` para mostrar "Por que estamos pedindo para ligar".

Lista abaixo é ponto de partida — o papel C revisa e cobre com testes. **Não é protocolo clínico validado**; inspirada nos discriminadores gerais de classificação de risco (Manchester/Acolhimento com Classificação de Risco do SUS).

| Sinal | Como as pessoas falam (exemplos para regex) |
|---|---|
| Dor no peito | dor/aperto/pressão/queimação no peito; "peito apertado"; dor que vai/desce pro braço, queixo, costas; "infarto"; "coração disparado com dor" |
| Falta de ar grave | não consigo respirar; falta de ar forte; "puxando o ar"; "ficando sem ar"; lábios/boca roxa; "chiado e não consegue falar" |
| AVC | boca torta; rosto caído/torto; fala enrolada/embolada; não consegue falar; braço/perna fraca/dormente de um lado só; "derrame"; perdeu a visão de repente |
| Desmaio / inconsciência | desmaiou; apagou; não acorda; não responde; "caiu e não levanta"; muito sonolento/mole sem acordar |
| Convulsão | convulsão; convulsionando; "ataque"; se debatendo; tremendo e babando; olho revirado |
| Sangramento grave | sangrando muito; sangue não para; vomitando sangue; tossindo sangue; fezes pretas com tontura; hemorragia |
| Trauma grave | acidente de moto/carro; atropelado; caiu de altura/do telhado/da laje; bateu a cabeça e vomitou/desmaiou; tiro; facada; esfaqueado; osso pra fora |
| Queimadura grave | queimadura grande; queimou o rosto; queimadura com fogo/álcool/choque elétrico |
| Alergia grave | inchou a boca/língua/garganta; garganta fechando; "empolou tudo e falta de ar" |
| Intoxicação | tomou muitos remédios; overdose; envenenamento; bebeu veneno/água sanitária/chumbinho |
| Picada/mordida | picada de cobra; escorpião em criança; mordida de cobra |
| Saúde mental | quero me matar; pensando em suicídio; tentou se matar; "não quero mais viver" → **192 e CVV 188** |
| Gestante | grávida + sangramento; perdeu líquido/estourou a bolsa; convulsão; bebê parou de mexer; dor de cabeça forte com visão embaçada/inchaço |
| Bebê / criança | bebê (< 3 meses) com febre; criança mole/molinha; não acorda; roxinha; "parou de respirar"; engasgado sem conseguir respirar |
| Dor de cabeça súbita | "pior dor de cabeça da vida"; dor de cabeça de repente muito forte; com nuca dura/rígida |
| Febre com manchas | febre com manchas roxas/vermelhas que não somem; nuca dura |
| Confusão súbita | ficou confuso de repente; não fala coisa com coisa; não reconhece ninguém |

## Texto da tela de alarme
> **Ligue 192 agora (SAMU).** O que você descreveu pode ser grave. Não vá dirigindo sozinho.
> [ Ligar 192 ] (tel:192) · Motivo: "<sinal>" · Se não conseguir ligar: vá ao hospital mais próximo — <nome, distância>.
> (saúde mental: também "CVV 188, 24h, gratuito")

## Pós-checagem da IA
Mesmo sem sinal de alarme, se a IA responder `urgencia: "emergencia"` → mesma tela.
