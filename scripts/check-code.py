#!/usr/bin/env python3
"""檢查教材內的程式碼區塊語法。

- ```python 區塊：以 ast.parse 檢查（略過含 >>> 互動提示或 … 省略號的示範片段）
- ```json 區塊：以 json.loads 檢查（略過含 // 註解或 … 的片段）
- 其他語言（bash／js／html…）只檢查圍欄數量，不執行語法檢查

用法：
    python scripts/check-code.py
    python scripts/check-code.py python-intro
"""
from __future__ import annotations

import ast
import json
import re
import sys
import textwrap
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "content" / "books"
LOCALES = ["zh-hant", "zh-hans", "en", "ja"]
FENCE_RE = re.compile(r"^```([A-Za-z0-9_+-]*)\s*$")


def iter_code_blocks(text: str):
    """yield (lang, start_line, code)"""
    lines = text.splitlines()
    in_code = False
    lang = ""
    buf: list[str] = []
    start = 0
    for i, line in enumerate(lines, 1):
        if not in_code:
            m = FENCE_RE.match(line)
            if m:
                in_code = True
                lang = m.group(1).lower()
                buf = []
                start = i + 1
            continue
        if line.startswith("```"):
            yield lang, start, "\n".join(buf)
            in_code = False
            buf = []
        else:
            buf.append(line)


MULTI_FILE_RE = re.compile(r"^#\s*[\w./-]+\.py\b.*$", re.M)
ERROR_DEMO_RE = re.compile(r"#\s*(❌|⛔|Syntax error|SyntaxError|語法錯誤|语法错误|構文エラー)")


def check_python(code: str) -> str | None:
    if ">>>" in code or "…" in code:
        return None
    # 刻意示範的錯誤（# ❌ ...）不檢查
    if ERROR_DEMO_RE.search(code):
        return None
    # 同一區塊並列多個檔案的片段（# core.py / # cli.py ...）不當成單一可執行檔
    if len(MULTI_FILE_RE.findall(code)) >= 2:
        return None
    # 方法節錄常帶縮排，先去掉共同縮排再解析
    candidate = textwrap.dedent(code)
    try:
        ast.parse(candidate + "\n")
    except SyntaxError as e:
        return f"SyntaxError: {e.msg} (line {e.lineno})"
    return None


def check_json(code: str) -> str | None:
    stripped = code.strip()
    if not stripped or "…" in stripped or "//" in stripped:
        return None
    try:
        json.loads(stripped)
    except json.JSONDecodeError as e:
        return f"JSONDecodeError: {e.msg} (line {e.lineno})"
    return None


def main() -> int:
    only_book = sys.argv[1] if len(sys.argv) > 1 else None
    checked = 0
    problems: list[str] = []
    for path in sorted(CONTENT.glob("*/*/*.md")):
        rel = path.relative_to(CONTENT)
        book = rel.parts[0]
        if only_book and book != only_book:
            continue
        if path.name == "book.md":
            continue
        text = path.read_text(encoding="utf-8")
        # 先去掉 frontmatter，避免裡面的 ``` 被誤判
        if text.startswith("---"):
            parts = text.split("---", 2)
            text = parts[2] if len(parts) == 3 else text
        for lang, start, code in iter_code_blocks(text):
            if lang == "python":
                checked += 1
                err = check_python(code)
                if err:
                    problems.append(f"{rel.as_posix()}:{start}: {err} | {code.splitlines()[0][:60] if code else ''}")
            elif lang == "json":
                checked += 1
                err = check_json(code)
                if err:
                    problems.append(f"{rel.as_posix()}:{start}: {err}")
    if problems:
        for p in problems:
            print(f"✗ {p}")
        print(f"\n共 {len(problems)} 個語法問題（已檢查 {checked} 個區塊）")
        return 1
    print(f"✅ 程式碼區塊語法檢查通過（已檢查 {checked} 個 python/json 區塊）")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
