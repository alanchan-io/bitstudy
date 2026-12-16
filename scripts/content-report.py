#!/usr/bin/env python3
"""教材進度報告：列出每本書各語系的章數、字數、分鐘數、缺漏與翻譯長度比例。

用法：
    python scripts/content-report.py                 # 全部書
    python scripts/content-report.py python-intro    # 只報告某本書
    python scripts/content-report.py --json          # 輸出 JSON（供 CI／工具使用）
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "content" / "books"
LOCALES = ["zh-hant", "zh-hans", "en", "ja"]
SOURCE = "zh-hant"
CHAPTER_RE = re.compile(r"^(\d+)-.+\.md$")
EXPECTED_CHAPTERS = 10


def parse_meta(text: str) -> tuple[dict[str, str], str]:
    if not text.startswith("---"):
        return {}, text
    parts = text.split("---", 2)
    if len(parts) < 3:
        return {}, text
    out = {}
    for line in parts[1].splitlines():
        if ":" in line and not line.startswith((" ", "\t")):
            k, v = line.split(":", 1)
            out[k.strip()] = v.strip().strip("'\"")
    return out, parts[2]


def main() -> int:
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    as_json = "--json" in sys.argv[1:]
    only_book = args[0] if args else None

    if not CONTENT.is_dir():
        print("找不到 content/books")
        return 1

    books = sorted(p.name for p in CONTENT.iterdir() if p.is_dir())
    if only_book:
        books = [b for b in books if b == only_book]
        if not books:
            print(f"找不到書：{only_book}")
            return 1

    rows = []
    warnings: list[str] = []
    totals = {loc: {"chapters": 0, "chars": 0, "minutes": 0} for loc in LOCALES}

    for book in books:
        counts: dict[str, int] = {}
        chapter_names: dict[str, set[str]] = {}
        bodies: dict[str, dict[str, int]] = {}
        for loc in LOCALES:
            loc_dir = CONTENT / book / loc
            book_md = loc_dir / "book.md"
            chapters = (
                sorted(p for p in loc_dir.glob("*.md") if CHAPTER_RE.match(p.name))
                if loc_dir.is_dir()
                else []
            )
            counts[loc] = len(chapters)
            chapter_names[loc] = {p.name for p in chapters}
            bodies[loc] = {}
            if not book_md.exists():
                warnings.append(f"{book}/{loc}: 缺少 book.md")
                continue
            if not chapters:
                warnings.append(f"{book}/{loc}: 沒有章節檔案")
            meta, _ = parse_meta(book_md.read_text(encoding="utf-8"))
            title = meta.get("title", "")
            minutes = 0
            chars = 0
            for ch in chapters:
                cmeta, body = parse_meta(ch.read_text(encoding="utf-8"))
                mins = cmeta.get("minutes")
                try:
                    minutes += int(mins) if mins else 0
                except ValueError:
                    pass
                body_chars = len(body.strip())
                chars += body_chars
                bodies[loc][ch.name] = body_chars

            if loc != SOURCE:
                src_names = chapter_names.get(SOURCE) or set()
                missing_nums = sorted(name[:2] for name in src_names - chapter_names[loc])
                if missing_nums:
                    warnings.append(f"{book}/{loc}: 缺少章節（相對 zh-hant）：{', '.join(missing_nums)}")
                ratios = [
                    bodies[loc][name] / src_chars
                    for name, src_chars in bodies.get(SOURCE, {}).items()
                    if name in bodies[loc] and src_chars > 200
                ]
                if ratios:
                    avg = sum(ratios) / len(ratios)
                    if avg < 0.3 or avg > 2.5:
                        warnings.append(
                            f"{book}/{loc}: 譯文字數約為原文 {avg:.2f} 倍，請確認是否缺漏或過度擴寫"
                        )

            totals[loc]["chapters"] += len(chapters)
            totals[loc]["chars"] += chars
            totals[loc]["minutes"] += minutes
            rows.append(
                {
                    "book": book,
                    "locale": loc,
                    "chapters": len(chapters),
                    "expected": EXPECTED_CHAPTERS,
                    "minutes": minutes,
                    "chars": chars,
                    "title": title,
                    "status": meta.get("status", ""),
                }
            )

        if len([c for c in counts.values() if c > 0]) == len(LOCALES):
            base = counts[SOURCE]
            for loc in LOCALES:
                if loc != SOURCE and counts[loc] != base:
                    warnings.append(f"{book}: 章節數不一致（zh-hant={base}, {loc}={counts[loc]}）")
            if base != EXPECTED_CHAPTERS:
                warnings.append(f"{book}: zh-hant 章節數為 {base}（規劃為 {EXPECTED_CHAPTERS} 章）")
        elif any(counts.values()):
            warnings.append(f"{book}: 四語不齊全（{'、'.join(f'{l}={counts[l]}' for l in LOCALES)}）")

    if as_json:
        print(json.dumps({"rows": rows, "totals": totals, "warnings": warnings}, ensure_ascii=False, indent=2))
        return 0

    print(f"{'Book':<20} {'Locale':<8} {'Chapters':>10} {'Minutes':>8} {'Chars':>9}  Status  Title")
    print("-" * 92)
    for r in rows:
        ch = f"{r['chapters']}/{r['expected']}"
        print(
            f"{r['book']:<20} {r['locale']:<8} {ch:>10} {r['minutes']:>8} {r['chars']:>9,}  {r['status']:<7} {r['title']}"
        )

    print("-" * 92)
    for loc in LOCALES:
        t = totals[loc]
        print(
            f"Total {loc:<8} chapters={t['chapters']:>3}  minutes={t['minutes']:>5}  chars={t['chars']:>9,}"
        )
    print(f"Books: {len(books)}")

    if warnings:
        print("\n⚠️ 提醒：")
        for w in warnings:
            print(" -", w)
    else:
        print("\n✅ 各書語系章節數一致，無缺漏。")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
