#!/usr/bin/env python3
"""
Gera um Reel completo a partir de um roteiro em JSON.

Uso:
  python3 pipeline/gerar.py roteiros/2026-11-28-f1.json saida/2026-11-28-f1.mp4

Formato do roteiro (todos os textos em pt-BR; "falado" = como a voz deve ler,
com números por extenso; "legenda" = como aparece escrito):
{
  "perfil": "f1" | "gta" | "fin",
  "hook":  {"kicker": "...", "big": "...", "sub": "...", "ask": "...", "source": "...",
            "falado": "...", "legenda": "..."},
  "cenas": [  // 3 a 6 cenas
    {"kicker": "...", "to": 98, "decimals": 0, "prefix": "+", "suffix": " pts",   // número animado
     "bigText": "PC?",                                                            // OU texto fixo
     "label": "...", "stamp": "opcional", "source": "fonte: ...",
     "falado": "...", "legenda": "..."}
  ],
  "outro": {"titulo": "LINHA 1\\nLINHA 2", "pill": "...", "aviso": "opcional", "falado": "...", "legenda": "..."},
  "bpm": 120, "tom": 0
}
Saída: o MP4 + <saida>.contato.jpg (frames do meio de cada cena para conferência).
"""
import json, os, re, shutil, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROME = os.environ.get("CHROME", shutil.which("google-chrome") or "/usr/bin/google-chrome")
KOKORO = os.environ.get("KOKORO_DIR", os.path.join(ROOT, "tts"))
VOZ, SPEED = "pm_santa", 1.1
LEAD, TAIL = 0.35, 0.9
THEMES = {
    "gta": dict(BG="#0d0620", BG2="#3a0d5c", LIME="#2ee6d6", CYAN="#ff3d7f", INK="#fff7ee", bpm=118, tom=0),
    "f1": dict(BG="#0a0f1c", BG2="#141c33", LIME="#c6ff3d", CYAN="#4cc9f0", INK="#f4f7ff", bpm=140, tom=2),
    "fin": dict(BG="#06120d", BG2="#0f2a1e", LIME="#2ee59d", CYAN="#ffc857", INK="#f2fff8", bpm=110, tom=5),
}
ENC = ["-an", "-r", "30", "-c:v", "libx264", "-preset", "veryfast", "-crf", "18",
       "-pix_fmt", "yuv420p", "-profile:v", "high", "-g", "60"]


def run(cmd, cwd=ROOT):
    r = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True)
    if r.returncode != 0:
        sys.exit(f"FALHOU: {' '.join(map(str, cmd[:6]))}\n{r.stdout[-1500:]}\n{r.stderr[-1500:]}")
    return r.stdout


def dur(p):
    return float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]))


def esc(t):
    return (t or "").replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\n", "<br />")


def narrar(itens, work):
    import soundfile as sf
    from kokoro_onnx import Kokoro
    k = Kokoro(os.path.join(KOKORO, "kokoro-v1.0.onnx"), os.path.join(KOKORO, "voices-v1.0.bin"))
    out = []
    for i, it in enumerate(itens):
        a, sr = k.create(it["falado"], voice=VOZ, speed=SPEED, lang="pt-br")
        path = os.path.join(work, f"voz_{i:02d}.wav")
        sf.write(path, a, sr)
        fala = len(a) / sr
        minimo = 5.0 if i == 0 else 3.5
        out.append({"wav": path, "fala": round(fala, 3), "segundos": round(max(minimo, LEAD + fala + TAIL), 2)})
        print(f"  voz {i}: {fala:.1f}s -> cena {out[-1]['segundos']}s", flush=True)
    return out


def hook(spec, th, segundos, work):
    d = os.path.join(work, "hook")
    shutil.rmtree(d, ignore_errors=True)
    shutil.copytree(os.path.join(ROOT, "pipeline", "hook_template"), d)
    h = spec["hook"]
    big = h["big"]
    n = len(big)
    vals = {
        **{k: th[k] for k in ("BG", "BG2", "LIME", "CYAN", "INK")},
        "KICKER": esc(h["kicker"]), "BIG": esc(big), "SUB": esc(h.get("sub", "")),
        "ASK": esc(h.get("ask", "")), "SOURCE": esc(h.get("source", "")),
        "BIGSIZE": str(330 if n <= 4 else 300 if n <= 6 else 230 if n <= 8 else 180 if n <= 11 else 140),
        "KICKSIZE": str(58 if len(h["kicker"]) <= 24 else 46),
        "SUBSIZE": str(56 if len(h.get("sub", "")) <= 30 else 48),
        "ASKSIZE": str(70 if len(h.get("ask", "")) <= 22 else 56),
        "DUR": f"{segundos:.2f}", "REPEAT": str(int(segundos // 1.2) + 1),
        "ASKAT": f"{min(segundos * 0.55, segundos - 1.2):.2f}", "DRIFT": f"{max(1.0, segundos - 1.4):.2f}",
    }
    p = os.path.join(d, "index.html")
    s = open(p, encoding="utf-8").read()
    for k, v in vals.items():
        s = s.replace("{{" + k + "}}", v)
    assert "{{" not in s, re.findall(r"\{\{\w+\}\}", s)
    open(p, "w", encoding="utf-8").write(s)
    raw = os.path.join(work, "raw-00.mp4")
    run(["npx", "hyperframes", "render", ".", "-o", raw, "--fps", "30", "--quality", "delivery"], cwd=d)
    return raw


def remotion(comp, props, frames, work, i):
    pf = os.path.join(work, f"props-{i:02d}.json")
    json.dump({**props, "frames": frames}, open(pf, "w", encoding="utf-8"), ensure_ascii=False)
    tmp, raw = os.path.join(work, f"tmp-{i:02d}.mp4"), os.path.join(work, f"raw-{i:02d}.mp4")
    run(["npx", "remotion", "render", "src/index.ts", comp, tmp, f"--props={pf}", "--codec=h264", "--crf=16",
         "--pixel-format=yuv420p", f"--browser-executable={CHROME}", "--log=error"])
    os.replace(tmp, raw)
    return raw


def main(spec_path, saida):
    spec = json.load(open(spec_path, encoding="utf-8"))
    th = THEMES[spec["perfil"]]
    saida = os.path.abspath(saida)
    work = saida + ".work"
    shutil.rmtree(work, ignore_errors=True)
    os.makedirs(work)
    itens = [spec["hook"], *spec["cenas"], spec["outro"]]
    total = len(itens)
    print(f"[1/4] narração ({total} falas)", flush=True)
    vozes = narrar(itens, work)

    print("[2/4] cenas", flush=True)
    raws = [hook(spec, th, vozes[0]["segundos"], work)]
    for i, c in enumerate(spec["cenas"], 1):
        props = {"theme": spec["perfil"], "kicker": c["kicker"], "from": 0, "to": c.get("to", 0),
                 "decimals": c.get("decimals", 0), "prefix": c.get("prefix", ""), "suffix": c.get("suffix", ""),
                 "label": c["label"], "source": c["source"], "index": i, "total": total,
                 "legenda": c["legenda"], "lead": LEAD, "fala": vozes[i]["fala"]}
        if c.get("bigText"):
            props["bigText"] = c["bigText"]
        if c.get("stamp"):
            props["stamp"] = c["stamp"]
        raws.append(remotion("reel-stat", props, round(vozes[i]["segundos"] * 30), work, i))
    o = spec["outro"]
    raws.append(remotion("reel-outro", {"theme": spec["perfil"], "titulo": o["titulo"], "pill": o["pill"],
                                        "aviso": o.get("aviso"), "index": total - 1, "total": total,
                                        "legenda": o["legenda"], "lead": LEAD, "fala": vozes[-1]["fala"]},
                         round(vozes[-1]["segundos"] * 30), work, total - 1))

    print("[3/4] montagem", flush=True)
    lista = os.path.join(work, "list.txt")
    cortes, t = [], 0.0
    with open(lista, "w") as fl:
        for i, r in enumerate(raws):
            n = os.path.join(work, f"norm-{i:02d}.mp4")
            run(["ffmpeg", "-y", "-v", "error", "-i", r, *ENC, n])
            fl.write(f"file '{n}'\n")
            cortes.append(round(t, 3))
            t += dur(n)
    mudo = os.path.join(work, "mudo.mp4")
    run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", lista, "-c", "copy", mudo])
    ins, parts = [], []
    for i, v in enumerate(vozes):
        ins += ["-i", v["wav"]]
        parts.append(f"[{i}:a]aresample=48000,aformat=channel_layouts=mono,adelay={int((cortes[i] + LEAD) * 1000)}:all=1[v{i}]")
    fc = ";".join(parts) + ";" + "".join(f"[v{i}]" for i in range(len(vozes))) + \
        f"amix=inputs={len(vozes)}:normalize=0,apad=whole_dur={t}[out]"
    voz = os.path.join(work, "voz.wav")
    run(["ffmpeg", "-y", "-v", "error", *ins, "-filter_complex", fc, "-map", "[out]", "-t", str(t), voz])
    trilha = os.path.join(work, "trilha.wav")
    run(["python3", os.path.join(ROOT, "pipeline", "trilha.py"), str(t), ",".join(map(str, cortes)), trilha,
         str(spec.get("bpm", th["bpm"])), str(spec.get("tom", th["tom"]))])
    mix = os.path.join(work, "mix.wav")
    run(["ffmpeg", "-y", "-v", "error", "-i", trilha, "-i", voz, "-filter_complex",
         "[0:a]volume=0.35[m];[1:a]asplit=2[v][sc];[m][sc]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=350[md];"
         "[v]equalizer=f=3000:t=q:w=1:g=2,acompressor=threshold=-18dB:ratio=3:attack=5:release=100[vv];"
         "[md][vv]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=9[a]", "-map", "[a]", "-ar", "48000", mix])
    os.makedirs(os.path.dirname(saida), exist_ok=True)
    run(["ffmpeg", "-y", "-v", "error", "-i", mudo, "-i", mix, "-map", "0:v", "-map", "1:a", "-c:v", "copy",
         "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", saida + ".tmp.mp4"])
    os.replace(saida + ".tmp.mp4", saida)

    print("[4/4] folha de conferência", flush=True)
    frames = [int((cortes[i] + (vozes[i]["segundos"] * 0.75)) * 30) for i in range(len(vozes))]
    sel = "+".join(f"eq(n\\,{f})" for f in frames)
    run(["ffmpeg", "-y", "-v", "error", "-i", saida, "-vf", f"select='{sel}',scale=300:533,tile={len(frames)}x1",
         "-frames:v", "1", "-update", "1", saida + ".contato.jpg"])
    shutil.rmtree(work, ignore_errors=True)
    print(f"OK {saida} {t:.1f}s")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
