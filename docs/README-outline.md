# Esboço do README.md (final no repo)

1. **GeoSUS** — uma linha + link público (Vercel) + badge "Hack IA Brasil 2026" + screenshot/GIF do celular.
2. **Aviso**: orientação, não diagnóstico. Em emergência, ligue 192. Dados de fila são simulados.
3. **Rodar em 1 minuto (sem chaves)**
   ```
   git clone <repo> && cd geosus
   pnpm install
   pnpm dev   # abre em http://localhost:3000 em modo demonstração
   ```
   Requisitos: Node 22+, pnpm 10+.
4. **Rodar com IA real e Supabase**: copiar `.env.example` → `.env.local`, preencher; `npx supabase db push` ou colar `supabase/schema.sql` e `seed.sql` no SQL Editor.
5. **Testar**: `pnpm test` (sinais de alarme, escolha de unidade, regra da fila, 10 casos de triagem em DEMO_MODE).
6. **Roteiro para jurados** (casos para digitar): febre → UPA; resfriado → USF; dor no peito → 192; usar bairro "Mangabeira" sem GPS.
7. **Como funciona** (diagrama curto de architecture.md) — destacar: alarmes antes da IA, IA estruturada, código escolhe unidade.
8. **Stack e modelos**: Next.js, TS, Tailwind, shadcn/ui, Vercel AI SDK, Groq (`openai/gpt-oss-120b`), Supabase, Leaflet/OSM, Web Speech API, Vercel.
9. **Privacidade**: sem login, sem armazenar conversa, deviceId com hash só para a fila, PII removida antes da IA.
10. **Dados**: fontes das unidades (OpenStreetMap © contributors, ODbL; imprensa local; marcação "verificar").
11. **Limitações conhecidas** e próximos passos.
12. **Time** (papéis A–D) e licença (MIT).
