# Rotina diária de Reels — manual de operação

Este arquivo é a fonte de verdade da tarefa agendada. Siga na ordem.

## Perfis (Buffer, organização "My organization")

| Perfil | Nicho | `perfil` no roteiro | Horário do post (America/Sao_Paulo) |
|---|---|---|---|
| opilotof1br | Fórmula 1 | `f1` | 19:00 |
| invest.now.1b | Finanças (FIIs e ações BR) | `fin` | 12:00 |
| on.play.gta.vi | GTA 6 | `gta` | 20:00 |

Os IDs dos canais mudam quando o usuário reconecta: **sempre** pegue com `list_channels`
(use `get_account` para o `organizationId`). Plano gratuito: máx. 10 posts agendados — agende só o dia.

## Regras inegociáveis

1. **Só fatos com fonte verificável e atual.** Pesquise na web no dia. Cada número que aparece no vídeo
   precisa de fonte citada na cena (`source`). Estimativas de terceiros levam selo (`stamp`) dizendo que
   não são oficiais. Na dúvida, não use o número. Nunca invente.
2. **Direitos autorais:** nada de imagens/vídeos de transmissão, trailers, logos, fotos de pilotos ou de
   pessoas reais, música de terceiros. Os modelos já são 100% originais (texto animado + trilha própria).
   Não imitar marca da Rockstar, da F1/FOM ou de equipes.
3. **Finanças:** só conteúdo educativo; nunca "compre X", promessa de retorno ou recomendação de ativo
   específico (regras da CVM). O outro (`outro.aviso`) sempre traz:
   "Conteúdo educativo. Não é recomendação de investimento."
4. **Sempre Reel** (`metadata.instagram.type = "reel"`, `shouldShareToFeed: true`), `isAiGenerated: true`
   (narração é voz sintética), `schedulingType: "automatic"`.
5. **Hashtags:** sempre, no fim da legenda, **no máximo 5** (limite do Instagram). Obrigatórias (pedido do usuário), nesta ordem:
   - Finanças: `#reels #viral #financas` + até 2 do tema do dia (ex.: `#educacaofinanceira`, `#selic`).
   - F1: `#reels #viral #f1` + até 2 do tema do dia (ex.: `#formula1`, `#gpdocatar`).
   - GTA: exatamente `#reels #viral #gta #gta6 #gamer`.
   - Nas vagas livres (finanças e F1), escolha as hashtags **com maior número de publicações** no Instagram entre as que
     combinam com o tema: pesquise com o Firecrawl o volume de posts de 3–5 candidatas (ex.: sites de ranking de hashtags) e fique
     com as maiores. Não use hashtag genérica sem relação com o vídeo.
6. Não repita tema já postado: confira `historico.json` antes de escolher.
7. Voz: Kokoro `pm_santa` (já configurada no gerador). O usuário não quer gravar a própria voz.
8. **Pesquisa na web sempre com o Firecrawl** (pedido do usuário): temas, checagem de fatos, horários e volume de
   hashtags. Buscar com `firecrawl_search` (`sources: ["web"]` ou `["news"]`, `domainTools: false`); ler página com
   `firecrawl_scrape` (`formats: ["markdown"]`, `onlyMainContent: true`, `maxAge: 0` para notícia do dia).
   `firecrawl_agent` só se busca + scrape não resolverem. Não use WebSearch/WebFetch enquanto o Firecrawl funcionar.
   Fallback só se as ferramentas não aparecerem na sessão ou falharem 2 vezes seguidas; aí avise no resumo.

## Passo a passo

1. `bash estudio/setup.sh`
1b. **Leia o desempenho dos posts anteriores (antes de escolher os temas).**
   - Buffer `list_posts`: `organizationId`, `status: ["sent"]`, `includeMetrics: true`, `first: 50`,
     `sort: [{field: "dueAt", direction: "desc"}]`. A resposta é grande e a ferramenta costuma salvá-la num
     arquivo (o caminho vem na mensagem); se ela vier na conversa, grave o JSON num arquivo do scratchpad.
   - Rode, da raiz: `python3 estudio/pipeline/metricas.py <arquivo> --canal <id_fin>=fin --canal <id_f1>=f1 --canal <id_gta>=gta`
     (IDs do `list_channels` do dia). Isso atualiza `metricas.json` e imprime, por perfil, médias de views, alcance,
     tempo médio assistido, **retenção** (tempo médio ÷ duração), salvamentos, compartilhamentos, comentários e curtidas,
     além dos 2 melhores e 2 piores posts (com gancho, tema e hashtags). Posts com menos de 24 h ficam de fora.
   - Use o resumo assim, **sem nunca abrir mão das regras de fatos verificados**:
     - **Tema:** entre os temas atuais e verificáveis do dia, prefira o *tipo* que foi melhor (ex.: atualização/correção
       de jogo, dinheiro em jogo na F1, conta prática no bolso) e evite o tipo que foi pior.
     - **Gancho:** imite a estrutura dos ganchos dos melhores posts; evite a dos piores. A nota do hookscore continua valendo.
     - **Duração:** se a retenção média do perfil estiver abaixo de 25%, faça o vídeo mais curto (3 cenas, falas curtas,
       alvo de 30–40 s) e ponha o número mais forte no gancho e na 1ª cena.
     - **Hashtags:** nas vagas livres, entre as candidatas de maior volume e ligadas ao tema, desempate pela que apareceu
       nos posts de maior alcance.
     - **CTA:** se um tipo de pergunta gerou comentários, repita o formato.
   - Linhas marcadas com ⚠ (views 0 com tempo assistido > 0) são dado inconsistente do Buffer: não tire conclusão delas.
     Com amostra pequena (poucas views), trate tudo como tendência, não como regra.
   - Registre no `historico.json` de cada post do dia o campo `aprendizado`: uma frase dizendo o que das métricas
     orientou a escolha (ou "sem dados suficientes").
2. Para cada perfil, escolha o tema do dia (pesquisando com o Firecrawl, regra 8): algo **recente** (últimos dias) e com dados concretos.
   - F1: resultados, classificação, recordes, calendário, estatísticas. (Use o calendário: véspera de GP = prévia; pós-GP = resumo.)
   - Finanças: Selic/Copom, IPCA, IFIX, dividendos, Ibovespa, Tesouro, contas práticas (ex.: quanto investir para X por mês).
   - GTA 6: números oficiais da Take-Two/Rockstar, atualizações, curiosidades confirmadas.
3. Escreva o roteiro em `estudio/roteiros/AAAA-MM-DD-<perfil>.json` no formato de
   `estudio/roteiros/exemplos/*.json`: hook + 3 a 5 cenas + outro.
   - `falado`: números por extenso (a voz lê melhor). `legenda`: com algarismos.
   - Hook até ~8 palavras; use `python3 estudio/skills-ptbr/hookscore_ptbr.py --nicho <f1|gta|financas> --hook "..."`
     e prefira nota ≥ 70.
   - Textos curtos nas cenas: `kicker` ≤ 28 caracteres, número/`bigText` ≤ 11, `label` ≤ 40.
   - Confira toda conta com Python antes de usar.
4. `cd estudio && python3 pipeline/gerar.py roteiros/<arquivo>.json ../videos/<perfil>/<AAAA-MM-DD>-<slug>.mp4`
5. **Confira o vídeo:** abra `<saida>.mp4.contato.jpg` com a ferramenta de leitura de imagens. Texto cortado,
   sobreposto ou saindo da tela = ajuste o roteiro (encurte) e gere de novo. Apague o `.contato.jpg` depois.
6. Legenda do post: 1ª linha forte (aparece antes do "mais"), 2–4 frases com os fatos, 1 pergunta/CTA,
   as hashtags da regra 5. Passe por `python3 estudio/skills-ptbr/caption_ptbr.py`.
7. `git add` o MP4 + roteiro + `historico.json` e `metricas.json` atualizados, commit e `git push origin main`.
8. Agende no Buffer com `create_post`: vídeo em
   `https://raw.githubusercontent.com/RenildoPaesJob/reels-automaticos/main/videos/<perfil>/<arquivo>.mp4`,
   `mode: customScheduled`, `dueAt` no horário da tabela (fuso -03:00, sempre no futuro; se já passou, próximo horário cheio).
9. Confira com `get_post` que não há `error` e que o vídeo foi lido (duração aparece).
10. Atualize `historico.json` (data, perfil, tema, fontes, post_id, aprendizado) e envie um resumo final ao usuário
    com os 3 temas, as fontes, os horários e, por perfil, 1 linha do que as métricas mostraram e o que mudou por causa delas.

## Se algo falhar

- Um perfil falhou? Siga com os outros e relate o erro no resumo. Não poste vídeo com fato não verificado.
- Buffer recusou o vídeo? Confira se o push terminou e se o link raw abre (HTTP 200).
