#!/usr/bin/env python3
"""
beats_ptbr.py - versão PT-BR do beats.py (instagram-agent-skill, MIT).

Diferenças: acentos contam como letras, números com sufixo ("40k", "R$ 2 mil")
contam como concretos, stopwords em português e velocidade padrão de 150 ppm
(português falado tem palavras mais longas que inglês).

Uso:
  python3 beats_ptbr.py roteiro.txt --target 30
  python3 beats_ptbr.py roteiro.txt --wpm 170
"""
import re
import sys

import beats as bt

L = "A-Za-zÀ-ÖØ-öø-ÿ"
bt.WORD_RE = re.compile(rf"[{L}0-9$%'’-]+")
bt.CONCRETE_RE = re.compile(
    r"R?\$\s?\d|\b\d[\d.,]*(?:k|mil|mi|bi|%)?(?!\w)"
    r"|(?<!^)\b[A-ZÀ-Ö][a-zà-ÿ]{2,}\b|\b[A-Z]{2,}\d*\b",
    re.MULTILINE)
bt.STOPWORDS = {
    "o", "a", "os", "as", "um", "uma", "e", "ou", "mas", "se", "de", "do", "da",
    "dos", "das", "em", "no", "na", "nos", "nas", "por", "pra", "para", "com",
    "que", "isso", "esse", "essa", "este", "esta", "é", "são", "foi", "era",
    "ser", "você", "vc", "seu", "sua", "eu", "meu", "minha", "me", "nós", "a gente",
    "eles", "elas", "ele", "ela", "então", "só", "não", "sim", "tem", "ter",
    "vai", "vou", "pode", "já", "mais", "muito", "tudo", "todo", "toda",
}

if __name__ == "__main__":
    if not any(a.startswith("--wpm") for a in sys.argv):
        sys.argv += ["--wpm", "150"]
    bt.main()
