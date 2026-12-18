#!/usr/bin/env python3
"""Importa a exportação CSV do SPL Online (Câmara Municipal de Santo André).

Uso:
    python3 scripts/import_spl_csv.py data/raw/<arquivo>.csv [--verified AAAA-MM-DD]

Origem do arquivo: https://santoandre.splonline.com.br/consulta-producao.aspx?autor=235
(botão DOWNLOAD > CSV). O CSV vem em Windows-1252 e algumas ementas trazem
quebras de linha sem aspas; este script reconstrói os registros, normaliza os
campos, classifica tema e bairro por regras explícitas e grava
data/legislative_records.json. Nada é inventado: campos que não existem na
fonte ficam vazios e a interface exibe "Informação não localizada na fonte oficial".
"""
import csv
import io
import json
import re
import sys
import unicodedata
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MAJOR = "Ver. Major Vitor Santos"
SOURCE_BASE = "https://santoandre.splonline.com.br/processo.aspx?id="

TYPE_MAP = {
    "Indicação": ("indicacao", "Indicação"),
    "Requerimento": ("requerimento", "Requerimento"),
    "Requerimento de Informações (art. 58)": ("requerimento", "Requerimento de Informações"),
    "Requerimento de Inclusão": ("requerimento_inclusao", "Requerimento de Inclusão na Ordem do Dia"),
    "Requerimento de Sessão Solene": ("requerimento", "Requerimento de Sessão Solene"),
    "Requerimento de Votos - Pesar": ("voto", "Voto de Pesar"),
    "Requerimento de Votos - Aplauso": ("voto", "Voto de Aplauso"),
    "Requerimento de Votos - Congratulações": ("voto", "Voto de Congratulações"),
    "Moção": ("mocao", "Moção"),
    "Projeto de Lei Ordinária": ("projeto_lei", "Projeto de Lei"),
    "Projeto de Lei Substitutivo de Comissão": ("projeto_lei", "Projeto de Lei Substitutivo de Comissão"),
    "Projeto de Decreto Legislativo": ("projeto_decreto", "Projeto de Decreto Legislativo"),
    "Projeto de Resolução": ("projeto_resolucao", "Projeto de Resolução"),
    "Proposta de Emenda a Lei Orgânica": ("emenda_lom", "Proposta de Emenda à Lei Orgânica"),
    "Emenda": ("emenda", "Emenda"),
}

# Regras de tema: primeira regra que casar vence. Ordem importa.
CATEGORY_RULES = [
    ("seguranca", r"policiamento|seguran[cç]a p[uú]blica|guarda civil|gcm|pol[ií]cia|viol[eê]ncia|sono tranquilo|monitoramento|c[aâ]mera|escudo"),
    ("saude", r"sa[uú]de|hospital|ubs|unidade de sa[uú]de|medicamento|m[eé]dic|enfermagem|vacina|escorpi|dengue|fast track|pr[eé]-hospitalar|neoplasia|c[aâ]ncer|autis"),
    ("educacao", r"escola|educa[cç][aã]o|emeief|creche|ensino|aluno|professor|c[ií]vico-militar"),
    ("fiscalizacao", r"fiscaliza|sabesp|enel|semasa|abastecimento de [aá]gua|energia el[eé]trica|contrato|transpar[eê]ncia|loca[cç][aã]o"),
    ("mobilidade", r"[oô]nibus|linha |tr[aâ]nsito|sem[aá]foro|redutor de velocidade|sinaliza[cç][aã]o|faixa de pedestre|patinete|estacionamento|m[aã]o [uú]nica|passarela|viaduto|pedestre"),
    ("zeladoria", r"tapa-buraco|tapa buraco|poda|[aá]rvore|limpeza|capina|bueiro|desobstru|lixo|lixeira|res[ií]duo|desratiza|ilumina[cç][aã]o|recapeamento|pavimento|nivelamento|cal[cç]ada|pra[cç]a|rua nova|revitaliza|destoca|galhos|entulho"),
    ("infraestrutura", r"obra|drenagem|enchente|alagamento|ac[uú]mulo de [aá]gua|infraestrutura|asfalt|plano diretor|urban"),
    ("assistencia_social", r"assist[eê]ncia social|vulnerab|idoso|pessoa com defici[eê]ncia|pcd|inclus[aã]o|mulher|crian[cç]a|fam[ií]lia|fome|morador de rua|situa[cç][aã]o de rua"),
    ("desenvolvimento_economico", r"emprego|econ[oô]m|com[eé]rcio|empreend|trabalho|servidor|carreira|tribut|imposto|or[cç]amento"),
    ("tecnologia", r"tecnolog|inova[cç][aã]o|digital|intelig[eê]ncia|smart|aplicativo|internet|wi-?fi"),
    ("homenagens", r"voto de pesar|falecimento|aplauso|congratula|sess[aã]o solene|homenag|t[ií]tulo de cidad|medalha"),
    ("processo_legislativo", r"ordem do dia|projeto de lei|veto|decreto legislativo|resolu[cç][aã]o|emenda"),
]

CATEGORY_LABELS = {
    "seguranca": "Segurança pública",
    "saude": "Saúde",
    "educacao": "Educação",
    "fiscalizacao": "Fiscalização",
    "mobilidade": "Mobilidade e trânsito",
    "zeladoria": "Zeladoria urbana",
    "infraestrutura": "Infraestrutura",
    "assistencia_social": "Assistência social",
    "desenvolvimento_economico": "Desenvolvimento econômico",
    "tecnologia": "Tecnologia e inovação",
    "homenagens": "Homenagens e votos",
    "processo_legislativo": "Processo legislativo",
    "outros": "Outros temas",
}

RECORD_START = re.compile(r"^\d+,\d+,\d{4},")


def read_rows(path: Path):
    text = path.read_bytes().decode("cp1252")
    lines = text.splitlines()
    header, body = lines[0], lines[1:]
    fixed, cur = [], None
    for ln in body:
        if RECORD_START.match(ln):
            if cur is not None:
                fixed.append(cur)
            cur = ln
        elif cur is not None:
            cur += " " + ln
    if cur is not None:
        fixed.append(cur)
    reader = csv.reader(io.StringIO("\n".join(fixed)))
    cols = [c.strip() for c in next(csv.reader([header]))]
    # Colunas duplicadas "Ano": a 1ª é do processo, a 2ª da proposição.
    cols[2], cols[5] = "AnoProcesso", "AnoProposicao"
    for row in reader:
        if len(row) != len(cols):
            # Ementa com vírgulas fora de aspas: recompõe pelo número de colunas fixas.
            head, tail = row[:6], row[-7:]
            row = head + [",".join(row[6:-7])] + tail
        yield dict(zip(cols, row))


def clean(s: str) -> str:
    s = (s or "").replace("\x96", "–").replace("\u0096", "–")
    s = re.sub(r"\s+", " ", s).strip()
    return s


def strip_accents(s: str) -> str:
    return "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn")


def classify(ementa: str, tipo: str) -> str:
    low = (tipo + " " + ementa).lower()
    if tipo.startswith("Requerimento de Inclusão"):
        return "processo_legislativo"
    for key, rx in CATEGORY_RULES:
        if re.search(rx, low):
            return key
    return "outros"


BAIRRO_RX = re.compile(r"[–\-]\s*([A-ZÁÉÍÓÚÂÊÔÃÕÇa-záéíóúâêôãõç' .]{3,60}?)\s*[.,;]?\s*(?:conforme inciso.*)?$", re.IGNORECASE)
NOT_BAIRRO = {"sp", "santo andré", "santo andré sp", "santo andre"}


def extract_bairro(ementa: str):
    e = re.sub(r",?\s*conforme inciso.*$", "", ementa, flags=re.IGNORECASE).strip().rstrip(".")
    m = re.search(r"[–\-]\s*([^–\-]{3,60})$", e)
    if not m:
        m = re.search(r"\bno bairro\s+([^,.;]{3,50})", e, re.IGNORECASE)
    if not m:
        return None
    b = clean(m.group(1)).strip(" .\"”")
    b = re.sub(r"\s+no\s+“?programa rua nova”?.*$", "", b, flags=re.IGNORECASE)
    b = re.sub(r"\s*\(.*$", "", b)  # "Vila Pires (Avenida ...)" -> "Vila Pires"
    b = re.sub(r",.*$", "", b)  # "Cidade São Jorge, em Santo André"
    b = re.sub(r"^.*localizada no bairro\s+", "", b, flags=re.IGNORECASE)
    b = re.sub(r"^bairro\s+", "", b, flags=re.IGNORECASE).strip(" .")
    if re.match(r"^(rua|avenida|travessa|alameda|unidade|lom$|buraco|cdhu$)", b, re.IGNORECASE):
        return None
    if len(b) < 3 or len(b) > 45 or re.search(r"\d", b) or b.lower() in NOT_BAIRRO:
        return None
    if re.search(r"\b(sp|s\.p\.)$", b.lower()) and "santo andré" in b.lower():
        return None
    if b.isupper() or b.islower():
        b = b.title().replace(" Da ", " da ").replace(" De ", " de ").replace(" Do ", " do ").replace(" Dos ", " dos ").replace(" Das ", " das ")
    return ALIASES.get(strip_accents(b.lower()), b)


# Grafias equivalentes encontradas nas ementas -> forma canônica.
ALIASES = {
    "vila valparaiso": "Vila Valparaíso",
    "vila camilopolis": "Vila Camilópolis",
    "vila humaita": "Vila Humaitá",
    "vila eldizia": "Vila Eldízia",
    "vila cecilia maria": "Vila Cecília Maria",
    "jardim paraiso": "Jardim Paraíso",
    "bangu": "Bangú",
    "jacatuba": "Parque Jaçatuba",
    "parque erasmo": "Parque Erasmo Assunção",
    "vila santa maria": "Santa Maria",
    "marajoara": "Parque Marajoara",
    "jardim cambui": "Jardim Cambuí",
    "jardim alvorada / vila palmares": "Jardim Alvorada",
    "jardim santo antonio de padua": "Jardim Santo Antônio",
}


def slug(s: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", strip_accents(s.lower())).strip("-")


def main():
    src = Path(sys.argv[1])
    verified = date.today().isoformat()
    if "--verified" in sys.argv:
        verified = sys.argv[sys.argv.index("--verified") + 1]
    out = []
    for r in read_rows(src):
        tipo_raw = clean(r["Tipo"])
        kind, label = TYPE_MAP.get(tipo_raw, ("outro", tipo_raw))
        ementa = clean(r["Ementa"])
        authors = [clean(a) for a in r["Autor"].split(",") if clean(a)]
        d, m, y = clean(r["Data"]).split("/")
        bairro = extract_bairro(ementa) if kind in ("indicacao", "requerimento") else None
        out.append({
            "id": int(r["ID"]),
            "kind": kind,
            "type": label,
            "typeOfficial": tipo_raw,
            "number": int(r["Nº"]) if r["Nº"].isdigit() else None,
            "year": int(r["AnoProposicao"]),
            "process": f'{clean(r["Processo"])}/{clean(r["AnoProcesso"])}',
            "protocol": clean(r["Protocolo"]) or None,
            "date": f"{y}-{m}-{d}",
            "summary": ementa,
            "authors": authors,
            "authorship": "individual" if authors == [MAJOR] else "coletiva",
            "situation": clean(r["Situação"]),
            "phase": clean(r["Fase"]) or None,
            "sector": clean(r["Setor"]) or None,
            "category": classify(ementa, tipo_raw),
            "neighborhood": bairro,
            "neighborhoodSlug": slug(bairro) if bairro else None,
            "sourceUrl": SOURCE_BASE + clean(r["ID"]),
            "verifiedAt": verified,
        })
    out.sort(key=lambda x: (x["date"], x["id"]), reverse=True)
    dest = ROOT / "data" / "legislative_records.json"
    dest.write_text(json.dumps(out, ensure_ascii=False, indent=0))
    (ROOT / "data" / "categories.json").write_text(json.dumps(CATEGORY_LABELS, ensure_ascii=False, indent=2))
    print(f"{len(out)} registros gravados em {dest}")


if __name__ == "__main__":
    main()
