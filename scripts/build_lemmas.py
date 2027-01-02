#!/usr/bin/env python3
"""
Sinh bảng tra dạng biến đổi → từ gốc và kiểm tra hình thái bằng pymorphy3 (chạy lúc build).

Đầu vào : content/_generated/tokens.json   (do scripts/collect-tokens.ts tạo)
Đầu ra  : content/_generated/morph.json    (được commit; validate và build-content đọc file này)

- tokens: mỗi dạng từ (chữ thường, không trọng âm, ё→е) → các cách phân tích {lemma, tags}.
- yo: dạng từ mà MỌI cách phân tích đều có ё → gợi ý viết ё.
- formChecks: so sánh các dạng ghi trong từ điển (cách 2, số nhiều, chia ngôi…) với pymorphy3.

Từ điển pymorphy3 dựa trên OpenCorpora (CC BY-SA 3.0) — xem CREDITS.md.
"""
import json
import sys
from pathlib import Path

import pymorphy3

ROOT = Path(__file__).resolve().parent.parent
GEN = ROOT / "content" / "_generated"

STRESS = "́"


def plain(s: str) -> str:
    return s.replace(STRESS, "").replace("̀", "").lower()


def key(s: str) -> str:
    return plain(s).replace("ё", "е")


FORM_GRAMMEMES = {
    "genSg": ({"gent", "sing"}, "NOUN"),
    "nomPl": ({"nomn", "plur"}, "NOUN"),
    "genPl": ({"gent", "plur"}, "NOUN"),
    "pastM": ({"past", "masc", "sing"}, "VERB"),
    "pastF": ({"past", "femn", "sing"}, "VERB"),
    "pastPl": ({"past", "plur"}, "VERB"),
    "fem": ({"femn", "sing", "nomn"}, "ADJF"),
    "neut": ({"neut", "sing", "nomn"}, "ADJF"),
    "plural": ({"plur", "nomn"}, "ADJF"),
    "comp": ({"COMP"}, "ADJF"),
}
# Từ gốc cổ mà OpenCorpora dùng làm dạng từ điển, khác dạng hiện đại ghi trong nội dung.
LEMMA_ALIASES = {"счастие": "счастье"}


def norm_lemma(s: str) -> str:
    return LEMMA_ALIASES.get(s, s)


def parse_lemma(p) -> str:
    """Từ gốc để tra: OpenCorpora gộp so sánh cao nhất (лу́чший, ху́дший) vào хоро́ший, плохо́й; app coi chúng là mục riêng."""
    if "Supr" in p.tag and p.tag.POS == "ADJF":
        # inflect() trả «наихоро́ший»; chọn dạng giống đực cách 1 cùng gốc trong bảng dạng.
        for f in p.lexeme:
            if "Supr" in f.tag and {"sing", "masc", "nomn"} <= f.tag.grammemes and f.word[:3] == p.word[:3]:
                return f.word
    # Dạng ngắn до́лжен, должна́, должны́ (= phải) là một mục riêng; OpenCorpora gộp vào до́лжный (= thích đáng).
    if p.tag.POS == "ADJS" and p.normal_form == "должный":
        return "должен"
    return norm_lemma(p.normal_form)


CASES = ["nomn", "gent", "datv", "accs", "ablt", "loct"]

PERSON_FORMS = {"pres1sg": {"1per", "sing"}, "pres2sg": {"2per", "sing"}, "pres3pl": {"3per", "plur"}}


def lemma_parses(morph, lemma: str, pos: str, gender: str | None = None, aspect: str | None = None):
    """Mọi phân tích của từ gốc (từ đồng âm: стул «cái ghế» và стул «phân» có bảng dạng khác nhau)."""
    first = lemma_parse(morph, lemma, pos, gender, aspect)
    if first is None:
        return []
    want = {"noun": {"NOUN"}, "name": {"NOUN"}, "verb": {"INFN"}, "adj": {"ADJF"}}.get(pos)
    rest = [
        p
        for p in morph.parse(lemma)
        if parse_lemma(p) == parse_lemma(first) and (not want or p.tag.POS in want)
    ]
    return [first] + [p for p in rest if p.methods_stack != first.methods_stack or str(p.tag) != str(first.tag)]


def lemma_parse(morph, lemma: str, pos: str, gender: str | None = None, aspect: str | None = None):
    want = {"noun": {"NOUN"}, "name": {"NOUN"}, "verb": {"INFN"}, "adj": {"ADJF"}}.get(pos)
    parses = morph.parse(lemma)
    # So sánh không phân biệt е / ё: OpenCorpora đôi khi ghi е (вахтер) ở từ viết ё.
    cands = [p for p in parses if parse_lemma(p).replace("ё", "е") == lemma.replace("ё", "е")]
    if not cands and pos == "noun" and gender == "pl":
        # Mục từ ghi ở số nhiều (де́ньги, о́вощи, выходны́е): pymorphy3 coi là số nhiều của деньга́, о́вощ,
        # выходно́й. Lấy đúng dạng số nhiều cách 1 đó; inflect() vẫn cho các cách số nhiều.
        cands = [p for p in parses if p.tag.POS == "NOUN" and {"plur", "nomn"} <= p.tag.grammemes]
    if not cands:
        # Biến thể chuẩn mà OpenCorpora gộp dưới một từ gốc khác: дости́чь (INFN của дости́гнуть),
        # гуля́нье (V-be của гуля́ние), потряса́ющий (phân từ dùng như tính từ, Adjx, của потряса́ть).
        # Chỉ nhận khi chính từ đó là dạng từ điển: nguyên thể, cách 1 số ít, giống đực.
        if pos == "verb":
            cands = [p for p in parses if p.tag.POS == "INFN"]
        elif pos == "noun":
            cands = [
                p
                for p in parses
                if p.tag.POS == "NOUN" and {"sing", "nomn"} <= p.tag.grammemes and "V-be" in p.tag.grammemes
            ]
        elif pos == "adj":
            cands = [
                p
                for p in parses
                if p.tag.POS == "PRTF" and {"Adjx", "masc", "sing", "nomn"} <= p.tag.grammemes
            ]
    if want:
        cands = [p for p in cands if p.tag.POS in want] or cands
    if aspect:
        # Đồng âm khác thể (нареза́ть НСВ / наре́зать СВ): lấy phân tích cùng thể với mục từ.
        tag = {"ipf": "impf", "pf": "perf"}[aspect]
        cands = [p for p in cands if tag in p.tag.grammemes] or cands
    return cands[0] if cands else None


def main() -> int:
    data = json.loads((GEN / "tokens.json").read_text(encoding="utf-8"))
    morph = pymorphy3.MorphAnalyzer()
    tokens = {}
    yo = {}
    # Danh từ chỉ ghi ở số nhiều (роди́тели, выходны́е): pymorphy3 quy các dạng số nhiều về số ít (роди́тель,
    # выходно́й), không có trong từ điển. Thêm một phân tích trỏ về mục số nhiều để tra được роди́телям, по выходны́м.
    pl_alias = {}
    for e in data["entries"]:
        if e.get("pos") == "noun" and e.get("gender") == "pl":
            lemma = plain(e["ru"])
            p = lemma_parse(morph, lemma, "noun", "pl")
            if p is not None and parse_lemma(p) != lemma:
                pl_alias[parse_lemma(p)] = lemma
    for t in data["tokens"]:
        parses = morph.parse(t)
        seen = set()
        lst = []
        for p in parses:
            if p.score < 0.0001 and lst:
                continue
            tags = sorted(str(p.tag).replace(" ", ",").split(","))
            sig = (parse_lemma(p), tuple(tags))
            if sig in seen:
                continue
            seen.add(sig)
            nf = parse_lemma(p)
            lst.append({"lemma": nf.replace("ё", "е"), "lemmaYo": nf, "tags": tags, "score": round(p.score, 4)})
            alias = pl_alias.get(nf) if "plur" in p.tag.grammemes else None
            if alias and (alias, tuple(tags)) not in seen:
                seen.add((alias, tuple(tags)))
                lst.append({"lemma": alias.replace("ё", "е"), "lemmaYo": alias, "tags": tags, "score": round(p.score, 4)})
        tokens[t] = lst
        words = {p.word for p in parses}
        if words and all("ё" in w for w in words) and "ё" not in t:
            yo[t] = sorted(words)[0]

    checks = {}
    for e in data["entries"]:
        forms = e.get("forms") or {}
        cases = e.get("cases") or {}
        if not forms and not cases:
            continue
        lemma = plain(e["ru"])
        p = lemma_parse(morph, lemma, e["pos"], e.get("gender"), e.get("aspect"))
        res = {}
        # Bảng 6 cách (trường `cases`): sg1…sg6, pl1…pl6.
        for num, gnum in (("sg", "sing"), ("pl", "plur")):
            for i, value in enumerate(cases.get(num) or []):
                gr = {CASES[i], gnum}
                got = None
                ok = None
                if p is not None:
                    f = p.inflect(gr)
                    got = f.word if f else None
                    variants = {
                        key(x.word)
                        for q in lemma_parses(morph, lemma, e["pos"], e.get("gender"))
                        for x in q.lexeme
                        if gr <= set(x.tag.grammemes)
                    }
                    if got is not None:
                        variants.add(key(got))
                    ok = (key(value) in variants) if variants else None
                res[f"{num}{i + 1}"] = {"given": value, "pymorphy": got, "ok": ok}
        for field, value in forms.items():
            got = None
            if p is not None:
                if field in FORM_GRAMMEMES:
                    gr, _ = FORM_GRAMMEMES[field]
                    f = p.inflect(gr)
                    got = f.word if f else None
                elif field in PERSON_FORMS:
                    tense = "futr" if "perf" in p.tag else "pres"
                    f = p.inflect(PERSON_FORMS[field] | {tense})
                    got = f.word if f else None
            if got is None and field == "comp" and p is not None:
                # pymorphy3 xếp một số dạng so sánh hơn vào trạng từ (вы́ше → высоко́, ни́же → низко́), nên bảng
                # dạng của tính từ không có. Chấp nhận khi chính dạng đó được phân tích là COMP của từ cùng gốc.
                stem = key(lemma)[:4]
                if any("COMP" in q.tag and key(q.normal_form)[:4] == stem for q in morph.parse(plain(value))):
                    got = plain(value)
            ok = None if got is None else key(got) == key(value)
            if ok is False and field in FORM_GRAMMEMES:
                # Chấp nhận biến thể chuẩn khác mà pymorphy3 cũng có trong bảng dạng (учители / учителя́).
                gr, _ = FORM_GRAMMEMES[field]
                variants = {key(f.word) for f in p.lexeme if gr <= set(f.tag.grammemes)}
                ok = key(value) in variants
            res[field] = {"given": value, "pymorphy": got, "ok": ok}
        checks[e["id"]] = {"known": p is not None, "forms": res}

    out = {
        "generator": f"pymorphy3 {pymorphy3.__version__}",
        "tokens": tokens,
        "yo": yo,
        "formChecks": checks,
    }
    (GEN / "morph.json").write_text(json.dumps(out, ensure_ascii=False, indent=1, sort_keys=True) + "\n", encoding="utf-8")
    print(f"morph.json: {len(tokens)} dạng từ, {len(checks)} mục có bảng dạng.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
