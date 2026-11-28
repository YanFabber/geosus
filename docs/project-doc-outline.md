# Esboço do documento de entrega

## 1. O que é (½ página)
GeoSUS: assistente web instalável que, a partir do relato de sintomas (texto ou voz), indica a porta certa do SUS em João Pessoa — USF, UPA, hospital ou SAMU 192 — com endereço, distância, mapa, situação de fila e um resumo para a recepção.

## 2. Problema e impacto
- Uso inadequado das portas de urgência (casos de baixa complexidade em UPA/hospital) e atraso em casos graves.
- Lotação de UPAs em João Pessoa (citar notícias com data).
- Público: qualquer cidadão com celular; foco em quem não conhece a rede.
- Impacto esperado: redirecionar não urgentes para a atenção primária, acelerar o 192 nos graves, reduzir tempo de recepção com o resumo.
- Métricas de piloto propostas: % de usuários direcionados à USF; tempo até ligar 192; avaliação da recepção sobre o resumo.

## 3. Inovação
- IA conversacional com saída estruturada **combinada** com regras determinísticas e escolha por código (IA onde ajuda, regra onde precisa ser certo).
- Voz em português coloquial; resumo para a recepção.
- Fila colaborativa com regras de confiança explícitas.

## 4. Aplicação real
- Funciona hoje no celular via link; instalável.
- Caminho de adoção: Secretaria Municipal de Saúde (dados oficiais/horários), integração com Classificação de Risco, divulgação nas USFs.
- Custo estimado por triagem (tokens) e escala via Vercel/Supabase.
- Riscos e mitigação: segurança clínica (escalar na dúvida, sem diagnóstico), LGPD (minimização), dados desatualizados (marcação e fonte).

## 5. Ferramentas, modelos e APIs
| Item | Uso |
|---|---|
| Groq — `openai/gpt-oss-120b` (modelo aberto) | perguntas, classificação estruturada, resumo |
| Vercel AI SDK + Zod | saída estruturada tipada |
| Next.js, TypeScript, Tailwind, shadcn/ui | app PWA |
| Supabase (Postgres, RLS) | unidades, bairros, relatos de fila |
| Web Speech API | voz pt-BR |
| Leaflet + OpenStreetMap | mapa; coordenadas das unidades |
| Google Maps (link) | rotas |
| Vercel | deploy |
| Claude Code (plugins superpowers, feature-dev, frontend-design; MCPs Playwright, Context7, Supabase) | desenvolvimento assistido |

## 6. Arquitetura (diagrama de architecture.md)
## 7. Segurança e ética (lista das regras do AGENTS.md)
## 8. Testes (10 casos e resultados reais da IA — tabela esperado × obtido)
## 9. Limitações e próximos passos
## 10. Time e links (repo, demo, vídeo)
