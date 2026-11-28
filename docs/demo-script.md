# Roteiro da demo (75–90 s, no celular, espelhado no telão)

Preparação: app instalado na tela inicial (ícone GeoSUS), localização permitida, volume alto, brilho máximo, notificações em silêncio, hotspot próprio. Plano B: DEMO_MODE já ligado na Vercel de backup (`<link-backup>`) e vídeo gravado.

| Tempo | Ação na tela | Fala |
|---|---|---|
| 0–8 s | Toca no ícone GeoSUS na tela inicial (abre em tela cheia) | "Esse é o GeoSUS, instalado como app. Sem login, sem cadastro." |
| 8–22 s | Toca no microfone e **fala**: "Tô com febre de 39 há três dias, dor no corpo e atrás dos olhos" | "A pessoa só conta o que sente, falando." |
| 22–40 s | IA faz 2–3 perguntas com botões ("Tem manchas ou sangramento?" → Não; "Está conseguindo beber líquido?" → Pouco) | "A IA faz no máximo três perguntas, como um acolhimento." |
| 40–58 s | Resultado: **Urgente → UPA**. Nome, 2,1 km, aberta 24h, mapa, motivo. Mostra selo de fila "Média · 4 relatos nos últimos 30 min · Simulação" | "A IA classifica a urgência; **o código** escolhe a UPA aberta mais próxima — a IA nunca inventa endereço." |
| 58–66 s | Toca "Resumo para a recepção" → texto pronto | "E entrega um resumo para mostrar na recepção — sem diagnóstico." |
| 66–80 s | Volta, digita: "dor forte no peito que desce pro braço" | "Agora um caso grave." |
| 80–90 s | Tela vermelha **Ligue 192** instantânea, botão de ligar | "Sinais de alarme são checados por regra, antes da IA, em milissegundos. Na dúvida, o GeoSUS sempre escala." |

Notas:
- Se o microfone falhar em 3 s: "vou digitar" e cola o texto (ter no clipboard).
- Se a IA demorar > 6 s: continuar falando sobre o problema; se travar, abrir link de backup em DEMO_MODE.
- Não tocar em "Ligar 192" de verdade.
