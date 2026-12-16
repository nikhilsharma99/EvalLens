import re
import unicodedata
from collections import Counter


def tokens(s):
    return re.findall(r"\w+|[^\w\s]", unicodedata.normalize("NFC", s).casefold())


def numbers(s):
    return sorted(
        re.findall(
            r"[+\u2212-]?\d+(?:[.,:/-]\d+)*|[$€₹£]|\b(?:usd|eur|inr|gbp|pln|zł)\b",
            s.lower().replace("\u2212", "-"),
        )
    )


def overlap(a, b, recall=False):
    if not a:
        return None
    n = sum((Counter(a) & Counter(b)).values())
    return round(100 * n / len(a) if recall else 200 * n / (len(a) + len(b)), 2)


def score(d):
    x = d.get("reference") or d.get("expected", "")
    y = d["actual"]
    a, b = tokens(x), tokens(y)

    def grams(t, n):
        return [tuple(t[i : i + n]) for i in range(len(t) - n + 1)]

    fs = [overlap(grams(" ".join(a), i), grams(" ".join(b), i)) for i in range(1, 7)]
    nums = numbers(x) != numbers(y)
    entities = re.findall(r"\b[A-Z][a-zA-Z]+\b", x)
    m = {
        "Exact": 100 * int(x == y),
        "Normalized": 100 * int(a == b),
        "Coverage": overlap(a, b, True),
        "ROUGE-1 F1": overlap(a, b),
        "Character F1": round(
            sum(v or 0 for v in fs) / max(1, sum(v is not None for v in fs)), 2
        ),
        "Numbers": 100 * int(not nums) if numbers(x) or numbers(y) else None,
        "Names": overlap(entities, y.split(), True),
    }
    if not a:
        m = dict.fromkeys(m)
    # chrF beta 2, averaged character n-gram precision and recall
    if a and b:
        p, r = [], []
        for i in range(1, 7):
            u, v = grams("".join(a), i), grams("".join(b), i)
            if u and v:
                h = sum((Counter(u) & Counter(v)).values())
                p.append(h / len(v))
                r.append(h / len(u))
        P, R = sum(p) / len(p), sum(r) / len(r)
        m["chrF"] = round(500 * P * R / (4 * P + R), 2) if P * R else 0
    w = d.get("weights") or {
        "ROUGE-1 F1": 4,
        "Coverage": 2,
        "Numbers": 4,
        "chrF": 4 if d.get("feature") == "Translation" else 1,
    }
    used = {k: v for k, v in w.items() if m.get(k) is not None and v}
    value = (
        round(sum(m[k] * v for k, v in used.items()) / sum(used.values()), 1)
        if used
        else None
    )
    missing = list((Counter(a) - Counter(b)).elements())
    extra = list((Counter(b) - Counter(a)).elements())
    reason = []
    strict_format = d.get("feature") == "Instruction following"
    if strict_format and a and a == b and x != y:
        reason.append("Check capitalization and spacing against the instruction")
    if nums and a:
        reason.append("Number, date or currency mismatch")
    if missing:
        reason.append("Missing: " + " ".join(missing[:20]))
    if extra:
        reason.append("Added: " + " ".join(extra[:20]))
    status = (
        "Needs Review"
        if value is None or d.get("review")
        else "Fail"
        if nums or value < float(d.get("threshold", 80))
        else "Pass"
        if a == b and (not strict_format or x == y)
        else "Needs Review"
    )
    return dict(
        metrics=m,
        used=used,
        score=value,
        status=status,
        notes=" · ".join(reason)
        or ("Reference match" if a else "Reference unavailable"),
        method="Lexical v2.1" if strict_format else "Lexical v2",
    )
