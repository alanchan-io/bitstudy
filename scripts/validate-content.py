#!/usr/bin/env python3
"""教材內容驗證腳本：檢查 frontmatter、章節結構、例題／小測／大測數量。

用法：
    python3 scripts/validate-content.py            # 檢查全部語系
    python3 scripts/validate-content.py zh-hant    # 只檢查某語系
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "content" / "books"
LOCALES = ["zh-hant", "zh-hans", "en", "ja"]

CHAPTER_RE = re.compile(r"^(\d+)-.+\.md$")
SECTION_RE = re.compile(r"^## (\d+)-(\d+)\s")
CALLOUT_OPEN_RE = re.compile(r"^:::(note|tip|warning|danger|info|try|challenge|key|example|quiz|exam)\b", re.M)


def split_frontmatter(text: str):
    if not text.startswith("---"):
        return None, text
    parts = text.split("---", 2)
    if len(parts) < 3:
        return None, text
    return parts[1], parts[2]


def parse_scalar(fm: str, key: str) -> str | None:
    m = re.search(rf"^{key}:\s*(.+)$", fm, re.M)
    if not m:
        return None
    v = m.group(1).strip()
    if (v.startswith("'") and v.endswith("'")) or (v.startswith('"') and v.endswith('"')):
        v = v[1:-1]
    return v


def sections_of(body: str):
    """回傳 [(heading, [section text...])]，依 ## 標題切開。"""
    lines = body.splitlines()
    out, cur, cur_head = [], [], None
    for ln in lines:
        if ln.startswith("## "):
            if cur_head is not None:
                out.append((cur_head, "\n".join(cur)))
            cur_head = ln.strip()
            cur = []
        else:
            cur.append(ln)
    if cur_head is not None:
        out.append((cur_head, "\n".join(cur)))
    return out


def count_questions(block: str) -> int:
    """計算 callout 區塊內以 **1. ...** 開頭的題目數（也接受其他數字）。"""
    return len(re.findall(r"^\*\*\d+\.", block, re.M))


def check_callout_balance(text: str) -> list[str]:
    errs = []
    in_fence = False
    fences = 0
    opened = 0
    for i, ln in enumerate(text.splitlines(), 1):
        if ln.startswith("```"):
            in_fence = not in_fence
            fences += 1
            continue
        if in_fence:
            continue
        if ln.startswith(":::"):
            if ln.strip() == ":::":
                opened -= 1
                if opened < 0:
                    errs.append(f"第 {i} 行：多出的 ::: 結尾")
                    opened = 0
            elif "[" in ln or ln.strip() != ":::":
                opened += 1
    if fences % 2:
        errs.append("程式碼圍欄 ``` 沒有成對")
    if opened != 0:
        errs.append(f"::: callout 沒有閉合（剩 {opened} 個）")
    return errs


def check_chapter(path: Path, locale: str) -> list[str]:
    errs: list[str] = []
    text = path.read_text(encoding="utf-8")
    fm, body = split_frontmatter(text)
    if fm is None:
        return [f"{path}: 缺少 frontmatter"]

    name = path.name
    m = CHAPTER_RE.match(name)
    order = parse_scalar(fm, "order")
    if m and order:
        if int(order) != int(m.group(1)):
            errs.append(f"frontmatter order={order} 與檔名編號 {m.group(1)} 不一致")

    for key in ("title", "order", "level", "minutes", "summary"):
        if parse_scalar(fm, key) is None:
            errs.append(f"frontmatter 缺少 {key}")

    errs += check_callout_balance(text)

    secs = sections_of(body)
    if not secs:
        errs.append("找不到任何 ## 節")
        return errs

    for head, bodytext in secs:
        sm = SECTION_RE.match(head)
        if not sm:
            errs.append(f"節標題格式不是「## N-M 標題」：{head}")
        elif order and sm.group(1) != order:
            errs.append(f"節號 {sm.group(1)}-{sm.group(2)} 與章號 {order} 不一致：{head}")
        ex = len(re.findall(r"^:::example\b", bodytext, re.M))
        qz = re.findall(r"^:::quiz\b.*$", bodytext, re.M)
        if ex < 2:
            errs.append(f"{head}: 例題只有 {ex} 個（建議至少 2 個）")
        if not qz:
            errs.append(f"{head}: 缺少 :::quiz")
        for q in re.findall(r"^:::quiz.*?\n(.*?)^:::", bodytext, re.M | re.S):
            nq = count_questions(q)
            if nq < 3:
                errs.append(f"{head}: 小測只有 {nq} 題（建議至少 3 題）")
            if nq and "- [x]" not in q:
                errs.append(f"{head}: 小測沒有標記正確答案 - [x]")

    exam = re.search(r"^:::exam\b.*?\n(.*?)^:::", body, re.M | re.S)
    if not exam:
        errs.append("缺少 :::exam 大測")
    else:
        nq = count_questions(exam.group(1))
        if nq < 10:
            errs.append(f"大測只有 {nq} 題（建議 10–15 題）")

    has_try = bool(re.search(r"^:::try\b", body, re.M))
    has_challenge = bool(re.search(r"^:::challenge\b", body, re.M))
    has_key = bool(re.search(r"^:::key\b", body, re.M))
    if not has_try:
        errs.append("缺少 :::try")
    if not has_challenge:
        errs.append("缺少 :::challenge")
    if not has_key:
        errs.append("缺少 :::key")
    return errs


def main() -> int:
    wanted = sys.argv[1:] or LOCALES
    total = 0
    for book_dir in sorted(p for p in CONTENT.iterdir() if p.is_dir()):
        for locale in wanted:
            loc_dir = book_dir / locale
            if not loc_dir.is_dir():
                continue
            for path in sorted(loc_dir.glob("*.md")):
                if path.name == "book.md":
                    continue
                errs = check_chapter(path, locale)
                if errs:
                    total += len(errs)
                    print(f"\n✗ {path.relative_to(ROOT)}")
                    for e in errs:
                        print(f"   - {e}")
    if total == 0:
        print("✅ 內容結構檢查通過")
        return 0
    print(f"\n共 {total} 個問題")
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
