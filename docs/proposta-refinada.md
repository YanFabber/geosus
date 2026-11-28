# GeoSUS: proposta refinada (28/11/2026)

Base: `docs/pesquisa-movimento-p2p.md`. Este texto é uma sugestão para o time discutir. Não muda nenhuma decisão já registrada em `DECISIONS.md`.

## O problema, dito com dados

As UPAs ficam lotadas porque nelas se misturam casos graves e casos que a USF resolveria.

- No Brasil, a maior parte dos atendimentos de UPA e pronto-atendimento é de baixa prioridade (verde ou azul). Porto Alegre informa cerca de 65% em 2025, segundo a prefeitura. Outros estudos ficam entre 50% e 90%.
- Na Paraíba, a auditoria do TCE-PB de abril de 2026 inspecionou 18 UPAs e encontrou, no dia, 71 pacientes nas alas vermelha e amarela há mais de 24 h. Esse é o limite da Resolução CFM 2.079/2014.
- A própria Prefeitura de João Pessoa pede, sempre que há pico, que quem tem sintomas leves procure a USF. Falta uma ferramenta que diga isso para cada pessoa, no momento em que ela decide para onde ir.

## O que muda na proposta

1. **O produto é a porta certa, e o "movimento" é um sinal secundário.** O impacto sobre a superlotação vem de mandar o caso leve para a USF e o caso grave para o 192 mais cedo. Mostrar a lotação ajuda, mas sozinha não reduz a lotação.
2. **Hierarquia de fontes para o movimento, da mais forte para a mais fraca:**
   1. Dado oficial do sistema de senhas e da classificação de risco. DF, Campo Grande, Londrina e Araucária já publicam a espera por cor em tempo real. João Pessoa não tem esse painel, e propô-lo à SMS-JP é o caminho do piloto.
   2. Presença passiva com consentimento (check-in por geofence, anônimo, agregado). É o que o Google Maps faz, sem pedir relato manual.
   3. Relato voluntário de quem já foi atendido. Fica como última fonte e sempre mostra a incerteza.
3. **O relato fica mais difícil de manipular e mais útil:**
   - só é pedido depois que a pessoa confirma que foi atendida;
   - em vez de "cheio ou vazio", pergunta quanto tempo levou até o médico;
   - pesa mais quando é recente;
   - tem limite por aparelho;
   - mostra "Poucos dados" e o número de relatos, em vez de inventar um estado.
4. **Ninguém com sinal de alarme vê o movimento.** Num estudo de Ottawa (2021), 19,2% dos pacientes disseram que, vendo uma espera longa, teriam mais chance de ir embora sem atendimento. Para caso grave, a tela é só 192.
5. **Na demo, o movimento é sempre "Simulação"**, e a regra é explicada aos jurados como pronta para receber dado oficial.

## Resposta pronta à crítica "relato de usuário é frágil"

- "Concordamos, e por isso o relato não é a nossa fonte principal. Nenhum app que mostra movimento em escala depende de relato manual: o Google usa localização agregada e anônima."
- "O dado mais confiável já existe dentro da UPA: o sistema de senhas da classificação de risco. O DF publica isso em tempo real para 13 UPAs. Em João Pessoa ninguém publica, e o GeoSUS está pronto para receber esse dado no dia em que a Secretaria quiser."
- "Enquanto o dado oficial não chega, usamos o relato só de quem já foi atendido, com limite por aparelho, peso pela recência, e dizemos 'poucos dados' quando não há relatos suficientes."

## Métricas de piloto propostas

- Porcentagem de orientações para USF entre os casos sem sinal de alarme.
- Tempo entre abrir o app e ligar para o 192 nos casos com alarme.
- Concordância entre a orientação do app e a cor dada na classificação de risco, numa amostra revisada pela enfermagem.
- Cobertura do movimento: porcentagem de horas com dado (oficial, passivo ou relato) por unidade.
