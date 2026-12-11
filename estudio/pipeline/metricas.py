#!/usr/bin/env python3
"""Desempenho dos Reels publicados: junta as métricas do Buffer ao historico.json.

Uso (a partir da raiz do repositório):
  python3 estudio/pipeline/metricas.py <saida_list_posts.json> [mais arquivos...] \
      --canal <channelId>=fin --canal <channelId>=f1 --canal <channelId>=gta

<saida_list_posts.json> é a resposta de `list_posts` (status sent, includeMetrics true),
em qualquer destes formatos: o arquivo que a ferramenta salva quando a resposta é grande
([{"type":"text","text":"{...}"}]), o JSON com "edges", ou uma lista de posts.

O script:
  1. atualiza metricas.json (raiz) com as métricas mais recentes de cada post;
  2. imprime, por perfil, o resumo que orienta o dia: retenção, salvamentos, compartilhamentos,
     alcance, e os melhores e piores posts, com tema, gancho e hashtags.
Posts com menos de 24 h de publicados ficam fora do ranking (métrica ainda imatura).
"""
import argparse
import json
import os
import sys
from datetime import datetime, timezone

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
HIST = os.path.join(RAIZ, "historico.json")
METR = os.path.join(RAIZ, "metricas.json")
ROTEIROS = os.path.join(RAIZ, "estudio", "roteiros")
CAMPOS = ["views", "reach", "reactions", "comments", "shares", "saves",
          "averageTimeWatched", "totalTimeWatched", "engagementRate"]


def carregar_posts(caminho):
    with open(caminho, encoding="utf-8") as f:
        d = json.load(f)
    if isinstance(d, list) and d and isinstance(d[0], dict) and d[0].get("type") == "text":
        blocos = []
        for x in d:
            try:
                blocos.append(json.loads(x["text"]))
            except (json.JSONDecodeError, KeyError):
                pass  # bloco de rate limit etc.
        d = next((b for b in blocos if isinstance(b, dict) and "edges" in b), {})
    if isinstance(d, dict) and "edges" in d:
        return [e["node"] for e in d["edges"]]
    if isinstance(d, dict) and "node" in d:
        return [d["node"]]
    if isinstance(d, list):
        return [x.get("node", x) for x in d]
    return []


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("entradas", nargs="*")
    ap.add_argument("--canal", action="append", default=[], help="channelId=perfil")
    ap.add_argument("--dias", type=int, default=14, help="janela do resumo (padrão 14)")
    a = ap.parse_args()

    canais = dict(c.split("=", 1) for c in a.canal)
    hist = {x.get("post_id"): x for x in json.load(open(HIST, encoding="utf-8")) if x.get("post_id")}
    metr = json.load(open(METR, encoding="utf-8")) if os.path.exists(METR) else {}
    agora = datetime.now(timezone.utc)

    for ent in a.entradas:
        for n in carregar_posts(ent):
            if n.get("status") != "sent" or not n.get("metrics"):
                continue
            m = {x["type"]: x["value"] for x in n["metrics"]}
            h = hist.get(n["id"], {})
            dur = None
            for asset in n.get("assets") or []:
                v = (asset.get("video") or {}).get("durationMs")
                if v:
                    dur = v / 1000
            metr[n["id"]] = {
                "perfil": h.get("perfil") or canais.get(n.get("channelId"), "?"),
                "publicado": n.get("sentAt") or n.get("dueAt"),
                "duracao_s": dur,
                "metricas": {k: m.get(k) for k in CAMPOS},
                "metricas_em": n.get("metricsUpdatedAt"),
            }
    if a.entradas:
        with open(METR, "w", encoding="utf-8") as f:
            json.dump(dict(sorted(metr.items(), key=lambda kv: kv[1]["publicado"] or "")),
                      f, ensure_ascii=False, indent=2)
        print(f"metricas.json atualizado: {len(metr)} posts\n")

    linhas = []
    for pid, r in metr.items():
        pub = datetime.fromisoformat(r["publicado"].replace("Z", "+00:00"))
        idade_h = (agora - pub).total_seconds() / 3600
        if idade_h < 24 or idade_h > a.dias * 24:
            continue
        m, h = r["metricas"], hist.get(pid, {})
        gancho = ""
        rot = os.path.join(ROTEIROS, f"{h.get('data', '')}-{r['perfil']}.json")
        if h and os.path.exists(rot):
            gancho = json.load(open(rot, encoding="utf-8"))["hook"].get("legenda", "")
        avg = m.get("averageTimeWatched") or 0
        ret = avg / r["duracao_s"] if r.get("duracao_s") else None
        alerta = "views=0 com tempo assistido>0 (dado do Buffer inconsistente)" if not m.get("views") and avg else ""
        linhas.append(dict(pid=pid, perfil=r["perfil"], data=h.get("data") or r["publicado"][:10],
                           tema=h.get("tema", "(fora do histórico)"), gancho=gancho,
                           hashtags=h.get("hashtags", ""), ret=ret, avg=avg, dur=r.get("duracao_s"),
                           alerta=alerta, **{k: m.get(k) or 0 for k in CAMPOS if k != "averageTimeWatched"}))

    for perfil in ["fin", "f1", "gta"]:
        ps = sorted([l for l in linhas if l["perfil"] == perfil], key=lambda l: l["data"])
        print(f"=== {perfil}: {len(ps)} posts entre 24 h e {a.dias} dias ===")
        if not ps:
            print("sem dados\n")
            continue
        med = lambda k: sum(p[k] for p in ps) / len(ps)
        rets = [p["ret"] for p in ps if p["ret"] is not None]
        print(f"médias: views {med('views'):.0f} | alcance {med('reach'):.0f} | tempo médio {med('avg'):.1f} s"
              f" | retenção {100*sum(rets)/len(rets):.0f}% | salvos {med('saves'):.2f}"
              f" | compart. {med('shares'):.2f} | coment. {med('comments'):.2f} | curtidas {med('reactions'):.1f}")
        for p in ps:
            r = f"{100*p['ret']:.0f}%" if p["ret"] is not None else "?"
            print(f"  {p['data']} views {p['views']:>4} alc {p['reach']:>4} tempo {p['avg']:>5.1f}s/{(p['dur'] or 0):.0f}s ({r})"
                  f" salv {p['saves']} comp {p['shares']} com {p['comments']} curt {p['reactions']}"
                  f"{'  ⚠ ' + p['alerta'] if p['alerta'] else ''}")
        boa = [p for p in ps if not p["alerta"]]
        nota = lambda p: (p["ret"] or 0) * 100 + 5 * (p["saves"] + p["shares"]) + 2 * p["comments"] + p["reach"] / 20
        rank = sorted(boa, key=nota, reverse=True)
        for titulo, grupo in [("MELHORES", rank[:2]), ("PIORES", rank[-2:][::-1] if len(rank) > 2 else [])]:
            for p in grupo:
                print(f"  {titulo}: {p['data']} | gancho: {p['gancho'] or '?'} | tema: {p['tema'][:110]} | {p['hashtags']}")
        print()


if __name__ == "__main__":
    sys.exit(main())
