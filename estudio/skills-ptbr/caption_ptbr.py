#!/usr/bin/env python3
"""caption_ptbr.py - caption.py (instagram-agent-skill, MIT) com CTAs, números e hashtags de enchimento em PT-BR."""
import re
import caption as cp

cp.HASHTAG_RE = re.compile(r"(?:^|\s)(#[\wÀ-ÿ]+)")
cp.CONCRETE_RE = re.compile(
    r"R?\$\s?\d|\b\d[\d.,]*(?:k|mil|mi|bi|%)?(?!\w)|(?<!^)\b[A-ZÀ-Ö][a-zà-ÿ]{2,}\b|\b[A-Z]{2,}\d*\b",
    re.MULTILINE)
cp.ASKS = [
    (re.compile(r"(?i)\bcomenta(?:r|e)? (?:a palavra |\")?[A-Z0-9]{2,}\b"), "comentar palavra-chave"),
    (re.compile(r"(?i)\b(?:me )?(?:chama|manda|mande) (?:no |na |uma? )?(?:direct|dm|inbox)\b|\bme chama\b"), "chamar no direct"),
    (re.compile(r"(?i)\b(?:salva|salve|guarda) (?:esse|este|isso|o post|o vídeo)\b"), "salvar"),
    (re.compile(r"(?i)\b(?:manda|mande|envia|compartilha) (?:pra|para|pro|esse|este|isso)\b"), "compartilhar"),
    (re.compile(r"(?i)\b(?:me )?segue\b|\bsiga (?:o perfil|a página)\b"), "seguir"),
    (re.compile(r"(?i)\blink (?:na|da) bio\b"), "link na bio"),
    (re.compile(r"(?i)\b(?:arrasta|desliza) (?:pro lado|pra (?:esquerda|direita))\b"), "arrastar"),
    (re.compile(r"(?i)\b(?:me (?:fala|conta|diz)|comenta (?:aí|qual|o que)|qual (?:você|vc) )"), "responder uma pergunta"),
    (re.compile(r"(?i)\b(?:deixa|deixe|manda|mande|solta) (?:o |teu |seu )?palpite\b|\bpalpite nos coment"), "deixar palpite"),
]
cp.FILLER_TAGS |= {"#viralizar", "#viralizou", "#explorar", "#fy", "#foryouBR", "#brasil",
                   "#instabrasil", "#reelsbrasil", "#tiktokbrasil", "#games", "#gamer"}

if __name__ == "__main__":
    cp.main()
