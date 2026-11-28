# Pitch — 3 min (+2 min perguntas)

## 0:00–0:30 · Problema
- Quem sente algo no SUS enfrenta uma pergunta antes do atendimento: **"pra onde eu vou?"**
- Ir à UPA/hospital com caso leve lota a urgência; ficar em casa ou ir à USF com caso grave atrasa o cuidado.
- A rede tem várias portas — USF, UPA, hospital, SAMU — e a população não sabe qual é a certa (gancho: notícia de UPA de João Pessoa com atendimento suspenso por lotação).
- Uma frase: "O GeoSUS responde, em menos de um minuto, a qual porta do SUS você deve ir agora."

## 0:30–2:00 · Demo (ver demo-script.md)
Caso de febre por voz → UPA → resumo → caso de dor no peito → 192.

## 2:00–2:30 · Como a IA funciona (e onde ela NÃO decide)
- Camada 1: regras de sinais de alarme, determinísticas, antes da IA.
- Camada 2: GPT-OSS 120B na Groq via Vercel AI SDK com **saída estruturada** {urgência, serviço, justificativa} e no máximo 3 perguntas.
- Camada 3: código escolhe a unidade (tipo certo, aberta agora, mais próxima — Haversine).
- A IA também escreve o resumo para a recepção. Nunca diagnostica; na dúvida, escala; não guarda conversa.
- Testado com 10 casos, incluindo alarmes e ambíguos; funciona sem chave em modo demonstração.

## 2:30–3:00 · Aplicação real e próximos passos
- Pronto para piloto em João Pessoa: 24 unidades mapeadas; expandir via CNES para a Paraíba.
- Parceria com a Secretaria Municipal de Saúde: horários oficiais e fila real (painéis das UPAs).
- Validação clínica do protocolo com profissionais (Classificação de Risco do SUS).
- Integração com o 192 / Disque Saúde; acessibilidade (leitor de tela, linguagem simples).
- Fechamento: "Menos gente na porta errada. Mais gente atendida a tempo."
