#!/usr/bin/env python3
"""跨檔案內容與介面一致性檢查（CI 用）。

檢查項目：
  1. 每本書四語齊全、book.md 必要欄位、track／type 合法、cover 檔案存在
  2. prereq 指向存在的書、不可指向自己
  3. 四語章節檔名集合一致；章節數與 10 章建議值相差時提出警告
  4. src/i18n/ui.ts 四語 key 一致、同一 key 的 {placeholder} 一致
  5. markdown 內文（程式碼與行內程式碼以外）不可出現未加反引號的 __dunder__
  6. markdown 內部連結（以 / 開頭）指向存在的章節／頁面

用法：
    python scripts/check-content.py            # 全部檢查
    python scripts/check-content.py --strict   # 警告也算失敗
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "content" / "books"
UI_FILE = ROOT / "src" / "i18n" / "ui.ts"
TRACKS_FILE = ROOT / "src" / "data" / "tracks.ts"
PUBLIC = ROOT / "public"
LOCALES = ["zh-hant", "zh-hans", "en", "ja"]
TYPES = {"language", "systems", "devdata", "security", "ai", "literacy"}
CHAPTER_RE = re.compile(r"^(\d+)-.+\.md$")
BOOK_FIELDS = ["title", "summary", "track", "type", "level", "order", "minutes", "prereq", "status", "translation"]
INTERNAL_LINK_RE = re.compile(r"\]\((/[^)\s]+)\)")
DUNDER_RE = re.compile(r"(?<![A-Za-z0-9_])__[A-Za-z][A-Za-z0-9_]*__(?![A-Za-z0-9_])")


def split_frontmatter(text: str):
    if not text.startswith("---"):
        return None, text
    parts = text.split("---", 2)
    if len(parts) < 3:
        return None, text
    return parts[1], parts[2]


def parse_meta(fm: str) -> dict[str, str]:
    out: dict[str, str] = {}
    for line in fm.splitlines():
        if ":" not in line or line.startswith((" ", "\t", "#")):
            continue
        k, v = line.split(":", 1)
        v = v.strip()
        if len(v) >= 2 and v[0] == v[-1] and v[0] in "'\"":
            v = v[1:-1].replace("''", "'")
        out[k.strip()] = v
    return out


def parse_list(value: str) -> list[str]:
    value = (value or "").strip()
    if not (value.startswith("[") and value.endswith("]")):
        return [x.strip() for x in value.split(",") if x.strip()] if value else []
    inner = value[1:-1].strip()
    if not inner:
        return []
    return [x.strip().strip("'\"") for x in inner.split(",") if x.strip()]


def read_tracks() -> set[str]:
    text = TRACKS_FILE.read_text(encoding="utf-8")
    return set(re.findall(r"^\s*id:\s*'([a-z0-9-]+)'", text, re.M))


def parse_ui_blocks() -> dict[str, dict[str, str]]:
    text = UI_FILE.read_text(encoding="utf-8")
    blocks: dict[str, dict[str, str]] = {}
    for name in ["zhHant", "zhHans", "en", "ja"]:
        m = re.search(rf"^const {name} = \{{(.*?)^\}};", text, re.M | re.S)
        if not m:
            continue
        entries: dict[str, str] = {}
        cur = None
        for line in m.group(1).splitlines():
            km = re.match(r"^  ([A-Za-z0-9_]+):\s*(.*)$", line)
            if km:
                cur = km.group(1)
                entries[cur] = km.group(2)
            elif cur is not None:
                entries[cur] += "\n" + line
        blocks[name] = entries
    return blocks


def check_ui(errors: list[str], warnings: list[str]) -> None:
    blocks = parse_ui_blocks()
    if len(blocks) != 4:
        errors.append(f"ui.ts：只解析到 {len(blocks)} 個語系區塊")
        return
    base = blocks["zhHant"]
    for name in ["zhHans", "en", "ja"]:
        other = blocks[name]
        missing = sorted(set(base) - set(other))
        extra = sorted(set(other) - set(base))
        if missing:
            errors.append(f"ui.ts {name} 缺少 key：{', '.join(missing)}")
        if extra:
            errors.append(f"ui.ts {name} 多出 key：{', '.join(extra)}")

    def placeholders(val: str) -> set[str]:
        return set(re.findall(r"(?<!\$)\{([A-Za-z_][A-Za-z0-9_]*)\}", val))

    for key, val in base.items():
        expected = placeholders(val)
        for name in ["zhHans", "en", "ja"]:
            if key in blocks[name]:
                got = placeholders(blocks[name][key])
                if got != expected:
                    errors.append(
                        f"ui.ts {name}.{key} 佔位符不一致：預期 {sorted(expected)}，實際 {sorted(got)}"
                    )


def strip_inline_code(line: str) -> str:
    # 去掉行內程式碼（支援一個或多個反引號）；未閉合的反引號保留原樣
    return re.sub(r"(`+)(?:(?!\1).)*?\1", "", line)


def check_markdown_links(path: Path, rel: str, errors: list[str]) -> None:
    text = path.read_text(encoding="utf-8")
    in_fence = False
    for i, raw in enumerate(text.splitlines(), 1):
        if raw.startswith("```"):
            in_fence = not in_fence
            continue
        if in_fence:
            continue
        for m in INTERNAL_LINK_RE.finditer(raw):
            target = m.group(1)
            path_part, _, frag = target.partition("#")
            if not path_part or not path_part.startswith("/"):
                continue
            clean = path_part.split("?")[0]
            segs = [s for s in clean.split("/") if s]
            # 只驗證 /<locale>/... 的站內路徑
            if not segs or segs[0] not in LOCALES:
                continue
            if segs[1:2] == ["books"] and len(segs) >= 4:
                book, chapter = segs[2], segs[3]
                target_file = CONTENT / book / segs[0] / f"{chapter}.md"
                if not target_file.exists():
                    errors.append(f"{rel}:{i}: 內部連結指向不存在的章節 {target}")
        # dunder 檢查（略過 frontmatter 與連結目標）
        if raw.startswith("title:") or raw.startswith("summary:"):
            continue
        cleaned = strip_inline_code(raw)
        cleaned = re.sub(r"\]\([^)]*\)", "]", cleaned)
        if DUNDER_RE.search(cleaned) and not raw.lstrip().startswith("<!--"):
            errors.append(f"{rel}:{i}: 未加反引號的雙下劃線術語（請用 `__name__`）：{raw.strip()[:80]}")


def main() -> int:
    strict = "--strict" in sys.argv
    errors: list[str] = []
    warnings: list[str] = []

    if not CONTENT.is_dir():
        print("找不到 content/books")
        return 1

    tracks = read_tracks()
    book_dirs = sorted(p for p in CONTENT.iterdir() if p.is_dir())
    book_slugs = {p.name for p in book_dirs}

    for book_dir in book_dirs:
        slug = book_dir.name
        present = [loc for loc in LOCALES if (book_dir / loc).is_dir()]
        if present != LOCALES:
            missing = [loc for loc in LOCALES if loc not in present]
            errors.append(f"{slug}: 缺少語系資料夾 {', '.join(missing)}")
        meta_by_loc: dict[str, dict[str, str]] = {}
        chapter_sets: dict[str, set[str]] = {}
        for loc in LOCALES:
            loc_dir = book_dir / loc
            book_md = loc_dir / "book.md"
            if not book_md.exists():
                errors.append(f"{slug}/{loc}: 缺少 book.md")
                continue
            fm, _ = split_frontmatter(book_md.read_text(encoding="utf-8"))
            if fm is None:
                errors.append(f"{slug}/{loc}/book.md: frontmatter 格式錯誤")
                continue
            meta = parse_meta(fm)
            meta_by_loc[loc] = meta
            for field in BOOK_FIELDS:
                if field not in meta:
                    errors.append(f"{slug}/{loc}/book.md: 缺少欄位 {field}")
            if meta.get("track") and meta["track"] not in tracks:
                errors.append(f"{slug}/{loc}/book.md: track={meta['track']!r} 不在 tracks.ts")
            if meta.get("type") and meta["type"] not in TYPES:
                errors.append(f"{slug}/{loc}/book.md: type={meta['type']!r} 不合法")
            reviewed = meta.get("reviewedAt")
            if reviewed and not re.fullmatch(r"\d{4}-\d{2}-\d{2}", reviewed):
                errors.append(f"{slug}/{loc}/book.md: reviewedAt={reviewed!r} 應為 YYYY-MM-DD")
            cover = meta.get("cover", "")
            if cover:
                if not cover.startswith("/"):
                    errors.append(f"{slug}/{loc}/book.md: cover 應以 / 開頭：{cover}")
                elif not (PUBLIC / cover.lstrip("/")).exists():
                    errors.append(f"{slug}/{loc}/book.md: 封面檔案不存在 public{cover}")
            for pre in parse_list(meta.get("prereq", "")):
                if pre == slug:
                    errors.append(f"{slug}/{loc}/book.md: prereq 不可指向自己")
                elif pre not in book_slugs:
                    errors.append(f"{slug}/{loc}/book.md: prereq={pre!r} 不存在（找不到 content/books/{pre}）")

            chapters = sorted(p.name for p in loc_dir.glob("*.md") if CHAPTER_RE.match(p.name))
            chapter_sets[loc] = set(chapters)
            if len(chapters) == 0:
                errors.append(f"{slug}/{loc}: 沒有任何章節檔案")
            elif len(chapters) != 10:
                warnings.append(f"{slug}/{loc}: 章節數為 {len(chapters)}（規劃建議 10 章）")

        # 四語章節檔名集合一致
        if len(chapter_sets) > 1:
            base_set = chapter_sets.get("zh-hant") or next(iter(chapter_sets.values()))
            for loc, files in chapter_sets.items():
                if files != base_set:
                    miss = sorted(base_set - files)
                    extra = sorted(files - base_set)
                    detail = []
                    if miss:
                        detail.append(f"缺少 {', '.join(miss)}")
                    if extra:
                        detail.append(f"多出 {', '.join(extra)}")
                    errors.append(f"{slug}/{loc}: 章節檔名與 zh-hant 不一致（{'；'.join(detail)}）")

    check_ui(errors, warnings)

    for md in sorted(CONTENT.glob("*/*/*.md")):
        rel = str(md.relative_to(ROOT)).replace("\\", "/")
        check_markdown_links(md, rel, errors)

    # 輸出
    for w in warnings:
        print(f"⚠️  {w}")
    if errors:
        print()
        for e in errors:
            print(f"✗ {e}")
        print(f"\n共 {len(errors)} 個錯誤、{len(warnings)} 個警告")
        return 1
    if strict and warnings:
        print(f"\n--strict：有 {len(warnings)} 個警告")
        return 1
    print(f"✅ 內容一致性檢查通過（{len(book_dirs)} 本書、{len(LOCALES)} 語、{len(warnings)} 個警告）")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
