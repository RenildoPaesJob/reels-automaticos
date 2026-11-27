#!/usr/bin/env python3
"""humanize_ptbr.py - humanize.py (instagram-agent-skill, MIT) com léxico PT-BR por padrão."""
import os, re, sys
import humanize as hz
if "--lexicon" not in sys.argv:
    sys.argv += ["--lexicon", os.path.join(os.path.dirname(os.path.abspath(__file__)), "slop_ptbr.json")]
_orig = hz.pass_lexical
def pass_lexical(text, lex):
    text, hits = _orig(text, lex)
    # sobras de frases apagadas: "! 🔥 vamos..." no começo da linha, "e!" no fim
    text = re.sub(r"(?m)^[\s!?.,;:]*(?:[\U0001F300-\U0001FAFF\u2600-\u27BF]\s*)*[!?.,;:]*\s*", "", text)
    text = re.sub(r"\s+(?:e|ou|mas)\s*([!?.])", r"\1", text)
    text = re.sub(r"(?m)^([a-zà-ÿ])", lambda m: m.group(1).upper(), text)
    return text, hits
hz.pass_lexical = pass_lexical
if __name__ == "__main__":
    hz.main()
