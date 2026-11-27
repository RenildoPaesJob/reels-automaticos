# instagram-agent-skill — versão PT-BR

Adaptação para português do Brasil das ferramentas do
[instagram-agent-skill](https://github.com/Jakeschincariol/instagram-agent-skill)
(MIT, Jake Schincariol). Os scripts `*_ptbr.py` importam os originais e trocam só
o que depende do idioma, então atualizações do upstream continuam funcionando.

Tudo roda local, só com a biblioteca padrão do Python. Sem rede, sem chaves.

| Script | O que faz | Mudou em relação ao original |
|---|---|---|
| `hookscore_ptbr.py` | Nota do hook (0–100) em 5 checagens | Vocabulário de tensão, aberturas fracas ("fala galera", "salve"), dealbreakers em PT, números como `40k`/`R$ 2 mil`/`2 milhões`, acentos, janela de 4–8 palavras (3s em PT), `--nicho gta,f1,financas` |
| `beats_ptbr.py` | Roteiro → beat sheet com tempo | Acentos (o original quebrava "missão" em "miss"+"o"), números com sufixo, 150 ppm padrão |
| `humanize_ptbr.py` | Remove clichê de IA e de criador | Léxico PT-BR (`slop_ptbr.json`) com trocas que mantêm o gênero, limpeza de sobras ("! 🔥" no início, "e!" no fim) |
| `detect_ptbr.py` | Painel de 5 sinais de "texto de IA" | Voz mede oralidade (pra, tá, né, vc) e pronomes em PT, não contrações inglesas |
| `caption_ptbr.py` | Linter de legenda + o que o feed mostra | CTAs em PT ("me fala", "salva esse", "link na bio"), hashtags de enchimento BR |
| `build_slop_ptbr.py` | Gera `slop_ptbr.json` | Edite as listas aqui e rode de novo |

## Uso

```bash
python3 hookscore_ptbr.py hooks.txt --nicho gta      # um hook por linha, ranqueados
python3 hookscore_ptbr.py --hook "Você perde 40k por missão sem saber" --nicho gta
python3 beats_ptbr.py roteiro.txt --target 25
python3 humanize_ptbr.py legenda.txt --report -o legenda_limpa.txt
python3 detect_ptbr.py legenda.txt legenda_limpa.txt   # antes/depois
python3 caption_ptbr.py legenda_limpa.txt --keywords "gta 6,vice city"
```

## Limites (do próprio autor original, valem aqui também)

- O avaliador **elimina hooks fracos**; ele **não escolhe vencedores** entre dois
  hooks decentes (AUC 0,56 no teste do autor). Quem decide é a retenção medida.
- Os pesos foram calibrados em inglês. Ainda não há corpus de hooks PT-BR
  medidos — o próximo passo é coletar views + primeira fala de Shorts BR de GTA,
  F1 e finanças e recalibrar.
- As mensagens de saída do beat sheet e do detector ainda estão em inglês.
