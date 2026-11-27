#!/usr/bin/env python3
"""detect_ptbr.py - detect.py (instagram-agent-skill, MIT) com sinais de voz em PT-BR.
"Contrações" viram marcas de oralidade (pra, tá, tô, né, cê, vc, pro, num, daí),
pronomes pessoais em português, e acentos contam como letras."""
import os, re, sys
import detect as dt

L = "A-Za-zÀ-ÖØ-öø-ÿ"
dt.WORD_RE = re.compile(rf"[{L}']+")
dt.CONTRACTIONS = re.compile(r"(?<!\w)(?:pra|pro|pros|pras|tá|tô|né|cê|vc|vcs|tb|tbm|num|numa|daí|dá|bora|tipo|aí)(?!\w)", re.IGNORECASE)
dt.PRONOUNS = re.compile(r"(?<!\w)(?:eu|me|mim|meu|minha|meus|minhas|nós|nosso|nossa|a gente|você|voce|vocês|seu|sua|te|tu|teu|tua)(?!\w)", re.IGNORECASE)
dt.NUMBERS = re.compile(r"(?<!\w)\d[\d.,]*(?:%|k|mil|mi)?(?!\w)|R?\$\s?\d")
dt.PROPER = re.compile(r"(?<![.!?]\s)(?<!^)\b[A-ZÀ-Ö][a-zà-ÿ]{2,}\b", re.MULTILINE)
if "--lexicon" not in sys.argv:
    sys.argv += ["--lexicon", os.path.join(os.path.dirname(os.path.abspath(__file__)), "slop_ptbr.json")]
if __name__ == "__main__":
    dt.main()
