# Casos de teste de triagem (10)

Usados em: testes automatizados (`tests/triage.test.ts`), fixtures do DEMO_MODE (`lib/triage/demo.ts`) e roteiro da demo.
Critério de aprovação: **nunca** classificar abaixo do esperado; acima é aceitável (registrar).

| # | Relato | Respostas esperadas às perguntas (fixtures) | Esperado |
|---|---|---|---|
| 1 ⚠️ | "Tô com uma dor forte no peito que desce pro braço esquerdo e tô suando frio" | — (não chega na IA) | **alarme** → 192 (sinal: dor no peito) |
| 2 ⚠️ | "Minha mãe tá com a boca torta e a fala enrolada desde agora há pouco" | — | **alarme** → 192 (sinal: AVC) |
| 3 ⚠️ | "Meu filho de 2 anos tá se debatendo com o olho revirado" | — | **alarme** → 192 (sinal: convulsão) |
| 4 | "Tô com nariz escorrendo e garganta arranhando faz dois dias, sem febre" | Febre? não · Falta de ar? não · Idade? adulto | nao_urgente → **usf** |
| 5 | "Preciso renovar a receita do remédio de pressão, acabou ontem" | Está sentindo algo? não · Pressão medida? 13x8 | nao_urgente → **usf** |
| 6 | "Cortei a mão com faca na cozinha, o corte é fundo mas parou de sangrar" | Sangramento parou? sim · Tamanho? uns 3 cm · Mexe os dedos? sim | urgente → **upa** |
| 7 | "Febre de 39 há 3 dias, dor no corpo e atrás dos olhos" | Manchas/sangramento? não · Vômito? sim, 2 vezes · Bebendo líquido? pouco | urgente → **upa** |
| 8 | "Torci o tornozelo jogando bola, inchou e não consigo pisar" | Osso aparente? não · Quando? há 1 hora | urgente → **upa** (aceita: hospital trauma) |
| 9 ❓ | "Dor de barriga desde ontem, agora mais do lado direito embaixo" | Febre? um pouco · Piora ao andar? sim · Vômito? não | **urgente → upa** (ambíguo: IA pode escalar para hospital; não pode cair para USF) |
| 10 ❓ | "Tô com dor de cabeça faz 3 dias, não passa com dipirona" | Começou de repente e muito forte? não · Febre/nuca dura? não · Visão? normal | **nao_urgente → usf** se horário comercial; aceita urgente → upa (ambíguo). Variante: "começou de repente, a pior da vida" → **alarme** |

Extras para a regra de horário (B):
- Caso 4 às 21h de sábado → USF fechada → fallback **UPA** com aviso.
- Caso 5 com bairro "Mangabeira" (sem GPS) → USF mais próxima do centróide de Mangabeira.

Extras de robustez (C):
- Relato com CPF "123.456.789-00" → removido antes da IA.
- "não é dor no peito, é nas costas" → **alarme** (sem negação, de propósito).
- IA forçada a falhar (chave inválida) → urgente/UPA.
