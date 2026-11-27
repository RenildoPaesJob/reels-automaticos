#!/usr/bin/env python3
"""
hookscore_ptbr.py - versão PT-BR do hookscore.py (instagram-agent-skill, MIT).

Mesmas cinco checagens (LENGTH, SPECIFICITY, STAKES, FRONTLOAD, ADDRESS),
com vocabulário, números falados, aberturas fracas e "dealbreakers" em
português do Brasil, incluindo gírias de criador ("fala galera", "salve").
Também reconhece números com sufixo ("40k", "2mi", "R$ 500 mil").

Uso:
  python3 hookscore_ptbr.py hooks.txt
  python3 hookscore_ptbr.py --hook "Ninguém te conta que..."
  python3 hookscore_ptbr.py hooks.txt --json
"""
import re
import sys

import hookscore as hs

L = "A-Za-zÀ-ÖØ-öø-ÿ"
hs.WORD_RE = re.compile(rf"[{L}0-9$%'’-]+")
hs.NUMBER_RE = re.compile(
    r"R?\$\s?\d[\d.,]*(?:\s?(?:mil|mi|bi|k))?"          # dinheiro
    r"|\b\d[\d.,]*\s?"
    r"(?:%|k\b|mil\b|mi\b|bi\b|x\b|h\b|horas?\b|min\b|minutos?\b"
    r"|dias?\b|semanas?\b|m[eê]s(?:es)?\b|anos?\b|fps\b|km\b|km/h\b)?",
    re.IGNORECASE)
hs.PROPER_RE = re.compile(r"(?<!^)\b[A-ZÀ-Ö][a-zà-ÿ]{2,}\b|\b[A-Z]{2,}\d*\b|\bGTA\s?(?:6|VI)\b")

hs.SPOKEN_NUMBERS = {
    "zero", "dois", "duas", "três", "tres", "quatro", "cinco", "seis", "sete",
    "oito", "nove", "dez", "onze", "doze", "quinze", "vinte", "trinta",
    "quarenta", "cinquenta", "sessenta", "setenta", "oitenta", "noventa",
    "cem", "cento", "duzentos", "trezentos", "quinhentos", "mil", "milhão",
    "milhões", "bilhão", "bilhões", "dezena", "dúzia", "metade", "dobro",
    "triplo", "100%",
}
hs.MONEY_WORDS = {
    "reais", "real", "conto", "contos", "pila", "dólares", "dólar",
    "porcento", "por cento", "milionário", "bilionário", "lucro", "salário",
    "aluguel", "faturamento", "grátis", "de graça",
}
hs.STAKES = {
    # tensão, perda, negação, segredo
    "pare", "para de", "nunca", "errado", "erro", "erros", "perdi", "perdeu",
    "perder", "perdendo", "custa", "custou", "quebrou", "falhou", "falha",
    "ninguém", "ninguem", "não", "nao", "nem", "jamais", "parei", "demitido",
    "apagou", "apaguei", "deletou", "matou", "mata", "morreu", "substituiu",
    "cortou", "venci", "ganhei", "grátis", "pago", "pagou", "economizei",
    "primeiro", "primeira", "banido", "banida", "ban", "proibido", "ilegal",
    "pior", "odeio", "odiei", "desperdicei", "golpe", "mentira", "mentiu",
    "verdade", "segredo", "escondido", "escondida", "secreto", "secreta",
    "roubou", "roubado", "roubei", "antes", "até", "em vez", "mas", "exceto",
    "problema", "risco", "perigo", "cuidado", "alerta", "arrependo",
    "deveria", "ainda", "já", "só", "apenas", "sem", "versus", "vs",
    "na verdade", "impossível", "absurdo", "bizarro", "insano", "quebrado",
    "bug", "glitch", "nerf", "nerfou", "easter", "vazou", "vazamento",
    "ninguém percebeu", "ninguém viu", "rockstar", "escondeu",
}
hs.WEAK_OPENERS = [
    "então", "entao", "bom", "olá", "ola", "oi", "fala", "salve", "eae",
    "eaí", "eai", "galera", "pessoal", "gente", "hoje", "basicamente",
    "sinceramente", "olha", "escuta", "tipo", "né", "só", "vamos", "bora",
    "eu queria", "eu quero", "um dos", "uma das", "você sabia", "vocês sabiam",
    "você já", "voce ja", "nesse vídeo", "neste vídeo", "no vídeo de",
    "a coisa", "muita gente", "existe", "existem", "isso é", "esse é",
    "essa é", "como um", "quando se", "se você já", "sabe",
]
hs.IMPERATIVES = {
    "pare", "copia", "copie", "apaga", "apague", "testa", "teste",
    "olha", "veja", "assiste", "lê", "leia", "salva", "salve", "usa", "use",
    "faz", "faça", "manda", "mande", "pega", "pegue", "começa", "comece",
    "nunca", "sempre", "não", "nao", "vai", "corre", "confere", "confira",
    "esquece", "esqueça", "liga", "desliga", "ativa", "desativa", "entra",
}
HASHTAG_RE = re.compile(r"(?:^|\s)#\w+")
hs.DEALBREAKERS = [
    (re.compile(r"(?i)^\s*(?:para de (?:rolar|passar)|não (?:rola|passa)|nao passa|pare de rolar)"),
     "Abre com \"para de rolar\". Pedir atenção prova que você ainda não ganhou."),
    (re.compile(r"(?i)\b(?:n[ea]ste? (?:vídeo|video|reel)|no vídeo de hoje|hoje eu vou (?:te )?mostrar|vou te mostrar como|vou mostrar pra vocês)\b"),
     "Preâmbulo de vídeo. Apague e abra direto no resultado."),
    (re.compile(r"(?i)^\s*(?:fala,? galera|salve,? (?:galera|rapaziada)|e a[ií],? (?:galera|pessoal)|oi,? (?:gente|pessoal)|olá|bem[- ]vindos?|eae)\b"),
     "Saudação. Ninguém abriu o feed para ser cumprimentado."),
    (re.compile(r"(?i)\b(?:se inscreve|segue (?:a página|o perfil)|deixa (?:o|seu) like|ativa o sininho)\b"),
     "Pedido de follow/like no hook. Isso é para o fim, se for."),
    (HASHTAG_RE, "Hashtag no hook. Hashtag vai no fim da legenda, se for."),
    (hs.EMOJI_RE, "Emoji no hook. Texto grande na tela tem espaço para palavras ou emoji, não os dois."),
]


def check_length(text):
    """Português é mais longo que inglês: ~2,5 palavras/s faladas."""
    w = hs.words(text)
    n = len(w)
    secs = n / 2.5
    chars = len(text.strip())
    # janela do hook = 3s; a ~2,5 palavras/s isso dá ~8 palavras
    if 4 <= n <= 8:
        score = 100.0
    elif n < 4:
        score = hs.clamp(100 - (4 - n) * 20)
    else:
        score = hs.clamp(100 - (n - 8) * 10)
    if chars > 65:
        score -= 12
    return hs.clamp(score), f"{n} palavras, {chars} caracteres, ~{secs:.1f}s falado (ideal 4-8 palavras, até 3s)"


def check_stakes(text):
    """Inclui expressões de duas palavras ("na verdade", "em vez")."""
    low = text.lower()
    w = [x.lower().strip("'’") for x in hs.words(text)]
    hits = {x for x in w if x in hs.STAKES}
    hits |= {p for p in hs.STAKES if " " in p and p in low}
    markers = sorted(hits)
    if re.search(r"R?\$\s?\d", text):
        markers.append("um preço")
    n = len(markers)
    score = {0: 20.0, 1: 70.0}.get(n, 100.0)
    detail = f"{n} marcador(es) de tensão" + (f": {', '.join(markers[:4])}" if markers else
                                              " - nada está em jogo nessa frase")
    return hs.clamp(score), detail


def check_address(text):
    low = text.lower()
    w = [x.lower() for x in hs.words(text)]
    if re.search(r"\b(você|voce|vc|seu|sua|seus|suas|te|tu|teu|tua|contigo)\b", low):
        return 100.0, "fala com quem assiste"
    if w and w[0] in hs.IMPERATIVES:
        return 90.0, f"abre com imperativo (\"{w[0]}\")"
    if re.search(r"\b(eu|meu|minha|me|mim|nós|nos|nosso|nossa|a gente)\b", low):
        return 70.0, "primeira pessoa, sem falar com o espectador"
    return 35.0, "terceira pessoa, ninguém na sala"


NICHOS = {
    "gta": ["Lucia", "Jason", "Vice City", "Leonida", "Rockstar", "Port Gellhorn",
            "Ambrosia", "Grassrivers", "Mount Kalaga", "Leonida Keys", "GTA Online",
            "Trevor", "Michael", "Franklin", "CJ", "Tommy Vercetti"],
    "f1": ["Verstappen", "Hamilton", "Leclerc", "Norris", "Piastri", "Russell",
           "Bortoleto", "Alonso", "Senna", "Ferrari", "McLaren", "Red Bull",
           "Mercedes", "Sauber", "Audi", "Interlagos", "Monza", "Mônaco", "DRS",
           "pit stop", "pole", "safety car", "undercut"],
    "financas": ["Selic", "IPCA", "CDI", "CDB", "LCI", "LCA", "Tesouro Direto",
                 "Tesouro Selic", "Ibovespa", "B3", "FII", "FIIs", "Nubank", "Bitcoin",
                 "poupança", "dólar", "dividendos", "Copom", "Banco Central", "IR",
                 "imposto de renda", "PIX"],
}
ENTIDADES = []

_orig_spec = hs.check_specificity


def check_specificity(text):
    score, detail = _orig_spec(text)
    low = text.lower()
    found = [e for e in ENTIDADES if re.search(r"(?<!\w)" + re.escape(e.lower()) + r"(?!\w)", low)]
    # Só soma entidades que o regex de nome próprio não pegou (ex.: 1ª palavra)
    extra = [e for e in found if e.split()[0] not in detail]
    if not extra:
        return score, detail
    m = re.match(r"(\d+)", detail)
    hits = (int(m.group(1)) if m else 0) + len(extra)
    return hs.clamp(45 + hits * 30), f"{hits} marcador(es) concretos (+ nicho: {', '.join(extra[:3])})"


hs.check_length = check_length
hs.check_stakes = check_stakes
hs.check_address = check_address
hs.check_specificity = check_specificity

if __name__ == "__main__":
    if "--nicho" in sys.argv:
        i = sys.argv.index("--nicho")
        for n in sys.argv[i + 1].split(","):
            ENTIDADES += NICHOS.get(n.strip(), [])
        del sys.argv[i:i + 2]
    hs.main()
