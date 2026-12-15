#!/usr/bin/env python3
"""檢查各語系譯文與 zh-hant 原文的結構是否一致。

用法：python3 scripts/validate-translations.py [locale ...]
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "content" / "books"
SOURCE = "zh-hant"
TARGETS = ["zh-hans", "en", "ja"]
KINDS = ["note", "tip", "warning", "danger", "info", "try", "challenge", "key", "example", "quiz", "exam"]


def fm(text: str) -> dict:
    out = {}
    m = re.match(r"^---\n(.*?)\n---\n", text, re.S)
    if not m:
        return out
    for line in m.group(1).splitlines():
        if ":" in line:
            k, v = line.split(":", 1)
            out[k.strip()] = v.strip().strip("'\"")
    return out


def structure(text: str):
    sections = re.findall(r"^## (\d+-\d+)", text, re.M)
    kinds = {k: len(re.findall(rf"^:::{k}\b", text, re.M)) for k in KINDS}
    fences = len(re.findall(r"^```", text, re.M))
    # 每個 callout 內的題目數
    questions = []
    for m in re.finditer(r"^:::(quiz|exam)\b.*?\n(.*?)^:::", text, re.M | re.S):
        questions.append(len(re.findall(r"^\*\*\d+\.", m.group(2), re.M)))
    return sections, kinds, fences, questions


def main() -> int:
    targets = sys.argv[1:] or TARGETS
    problems = 0
    for src in sorted(CONTENT.glob(f"*/{SOURCE}/*.md")):
        if src.name == "book.md":
            continue
        src_text = src.read_text(encoding="utf-8")
        s_sec, s_kind, s_fence, s_q = structure(src_text)
        s_fm = fm(src_text)
        for loc in targets:
            dst = src.parent.parent / loc / src.name
            if not dst.exists():
                print(f"✗ 缺少譯文：{dst.relative_to(ROOT)}")
                problems += 1
                continue
            text = dst.read_text(encoding="utf-8")
            f = fm(text)
            errs = []
            for key in ("order", "level", "minutes"):
                if f.get(key) != s_fm.get(key):
                    errs.append(f"frontmatter {key}: 原文 {s_fm.get(key)!r} vs 譯文 {f.get(key)!r}")
            if not f.get("title"):
                errs.append("缺少 title")
            if not f.get("summary"):
                errs.append("缺少 summary")
            sec, kind, fence, q = structure(text)
            if sec != s_sec:
                errs.append(f"節號不一致：原文 {s_sec} vs 譯文 {sec}")
            for k in KINDS:
                if kind[k] != s_kind[k]:
                    errs.append(f":::{k} 數量不一致：原文 {s_kind[k]} vs 譯文 {kind[k]}")
            if fence != s_fence:
                errs.append(f"``` 數量不一致：原文 {s_fence} vs 譯文 {fence}")
            if q != s_q:
                errs.append(f"quiz/exam 題數不一致：原文 {s_q} vs 譯文 {q}")
            if errs:
                problems += len(errs)
                print(f"✗ {dst.relative_to(ROOT)}")
                for e in errs:
                    print("   -", e)
    if problems == 0:
        print("✅ 譯文結構與原文一致")
        return 0
    print(f"\n共 {problems} 個問題")
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
