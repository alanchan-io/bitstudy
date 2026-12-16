#!/usr/bin/env python3
"""教材進度報告：列出每本書各語系的章數、字數、分鐘數與缺漏。

用法：
    python scripts/content-report.py
"""
from __future__ import annotations

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "content" / "books"
LOCALES = ["zh-hant", "zh-hans", "en", "ja"]
CHAPTER_RE = re.compile(r"^(\d+)-.+\.md$")


def parse_scalar(fm: str, key: str):
    m = re.search(rf"^{key}:\s*(.+)$", fm, re.M)
    if not m:
        return None
    return m.group(1).strip().strip("'\"")


def main() -> int:
    if not CONTENT.is_dir():
        print("找不到 content/books")
        return 1

    books = sorted(p.name for p in CONTENT.iterdir() if p.is_dir())
    print(f"{'Book':<18} {'Locale':<8} {'Chapters':>8} {'Minutes':>8} {'Chars':>9}  Title")
    print("-" * 78)

    warnings: list[str] = []
    totals = {loc: {"chapters": 0, "chars": 0} for loc in LOCALES}

    for book in books:
        counts = {}
        for loc in LOCALES:
            loc_dir = CONTENT / book / loc
            book_md = loc_dir / "book.md"
            chapters = sorted(p for p in loc_dir.glob("*.md") if CHAPTER_RE.match(p.name)) if loc_dir.is_dir() else []
            counts[loc] = len(chapters)
            if not book_md.exists():
                warnings.append(f"{book}/{loc}: 缺少 book.md")
                continue
            if not chapters:
                warnings.append(f"{book}/{loc}: 沒有章節檔案")
            text = book_md.read_text(encoding="utf-8")
            fm = text.split("---", 2)[1] if text.startswith("---") else ""
            title = parse_scalar(fm, "title") or ""
            minutes = 0
            chars = 0
            for ch in chapters:
                ch_text = ch.read_text(encoding="utf-8")
                mins = parse_scalar(ch_text.split("---", 2)[1] if ch_text.startswith("---") else "", "minutes")
                try:
                    minutes += int(mins) if mins else 0
                except ValueError:
                    pass
                chars += len(ch_text)
            totals[loc]["chapters"] += len(chapters)
            totals[loc]["chars"] += chars
            print(f"{book:<18} {loc:<8} {len(chapters):>8} {minutes:>8} {chars:>9,}  {title}")

        present = [loc for loc in LOCALES if counts[loc] > 0]
        if present:
            base = counts[present[0]]
            for loc in LOCALES:
                if counts[loc] != base:
                    warnings.append(f"{book}: 章節數不一致（{present[0]}={base}, {loc}={counts[loc]}）")

    print("-" * 78)
    for loc in LOCALES:
        print(f"Total {loc:<8} chapters={totals[loc]['chapters']:>3}  chars={totals[loc]['chars']:>9,}")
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
