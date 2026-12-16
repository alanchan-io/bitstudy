---
title: プロジェクト実装：コマンドラインツールとパッケージ公開
order: 10
level: 4
minutes: 26
summary: これまでに学んだことをすべてつなげます：argparse で CLI を作り、JSON でデータを保存し、プログラムをモジュールに分け、pytest テストを書き、最後に pyproject.toml でパッケージ化してインストールします。
---

:::note[📌 この節のポイント]
これは総仕上げです：私たちは **TaskBox** というコマンドラインの ToDo リストツールを作ります。モジュール、`pathlib`、JSON、例外、型ヒント、テストを使い、最後に `pip install` できるパッケージにまとめます。
:::

## 10-1 プロジェクト計画と argparse

### 何を作る？

```text
$ taskbox add "牛乳を買う"
追加しました #1：牛乳を買う

$ taskbox add "コードを書く" --priority high
追加しました #2：コードを書く

$ taskbox list
○ #1 [mid] 牛乳を買う
○ #2 [high] コードを書く

$ taskbox done 1
完了 #1

$ taskbox list
○ #2 [high] コードを書く
```

### プロジェクト構成

```text
taskbox/
├─ pyproject.toml
├─ src/
│  └─ taskbox/
│     ├─ __init__.py
│     ├─ storage.py      # JSON の読み書き
│     ├─ core.py         # 中核ロジック（追加、完了、検索）
│     └─ cli.py          # コマンドラインインターフェース
└─ tests/
   └─ test_core.py
```

「ロジック」と「インターフェース」を分けます：`core.py` はデータだけを扱い、`cli.py` はコマンドライン引数の解析だけを担当します。こうすると `core.py` はテストしやすくなります。

`pyproject.toml` の内容は 10-4 で詳しく説明します。10-2 と 10-3 の時点で `python -m taskbox.cli` や `pytest` を実行したい場合は、10-4 の `pyproject.toml` を先に作り、`python -m pip install -e .` を 1 回実行しておくと、Python が `src/taskbox/` のパッケージを見つけられます。インストールしたくない場合は、実行のたびに `PYTHONPATH=src` を設定する（Windows PowerShell では `$env:PYTHONPATH="src"`）か、`pyproject.toml` の `[tool.pytest.ini_options]` に `pythonpath = ["src"]` を追加します。

### argparse：コマンドライン引数を解析する

```python
import argparse

parser = argparse.ArgumentParser(description="TaskBox — シンプルな ToDo リスト")
sub = parser.add_subparsers(dest="command", required=True)

p_add = sub.add_parser("add", help="タスクを追加")
p_add.add_argument("title")
p_add.add_argument("--priority", choices=["low", "mid", "high"], default="mid")

p_list = sub.add_parser("list", help="未完了のタスクを一覧表示")

p_done = sub.add_parser("done", help="タスクを完了にする")
p_done.add_argument("id", type=int)

args = parser.parse_args()
print(args)
```

- `add_argument("title")`：位置引数。
- `--priority`：省略可能な引数。`choices` で選べる値を限定し、`default` で既定値を与えます。
- `type=int`：自動で整数に変換します。
- `sub.add_parser(...)`：`git add` や `git commit` のようなサブコマンドを作ります。
- 上のプログラムを `demo.py` として保存し、`python demo.py add "牛乳を買う"` を実行すると `Namespace(command='add', title='牛乳を買う', priority='mid')` が出力されます。正式な `cli.py` は `build_parser()` で同じ parser を作りますが、`Namespace` は出力せず、`args.command` に応じて対応する処理を実行します。

:::tip[💡 小ワザ]
`argparse` は `--help` を自動で生成します。`prog="taskbox"`、`help="..."`、`description="..."` を明確に書けば、ユーザーは推測しなくて済みます。
:::

:::warning[⚠️ よくある間違い]
`add_subparsers(required=True)` は Python 3.7 以降で使えます。`required=True` を付け忘れると、ユーザーがサブコマンドを指定しなかったとき `args.command` が `None` になり、あとの `if args.command == ...` がすべて空振りします。
:::

:::example[📝 例題 1：2 つの数を解析する]
**問題**：2 つの整数 `a`、`b` を受け取り、その和を出力する argparse プログラムを書きましょう。

**手順**：

1. `parser.add_argument("a", type=int)`、`parser.add_argument("b", type=int)`。
2. `args = parser.parse_args()`。
3. `print(args.a + args.b)`。

**答え**：

```python
import argparse

parser = argparse.ArgumentParser()
parser.add_argument("a", type=int)
parser.add_argument("b", type=int)
args = parser.parse_args()
print(args.a + args.b)
```
:::

:::example[📝 例題 2：省略可能な引数]
**問題**：`--upper` フラグ（`action="store_true"`）を追加しましょう：付けたら大文字の文字列を出力します。

**手順**：

1. `parser.add_argument("text")`。
2. `parser.add_argument("--upper", action="store_true")`。
3. `if args.upper: print(args.text.upper())`。

**答え**：

```python
import argparse

parser = argparse.ArgumentParser()
parser.add_argument("text")
parser.add_argument("--upper", action="store_true")
args = parser.parse_args()

print(args.text.upper() if args.upper else args.text)
```
:::

:::try[🧪 やってみよう]
例の argparse を `demo.py` として保存し、`python demo.py add "牛乳を買う" --priority high` と `python demo.py --help` を実行して出力を見てみましょう。
:::

:::quiz[🧠 小テスト 10-1]
**1. `add_argument("id", type=int)` の効果は？**
- [x] 入力を自動で整数に変換する
- [ ] 整数でないとプログラムを実行できない
- [ ] 引数を文字列として保存する

**2. `choices=["low", "mid", "high"]` は何を表す？**
- [x] この引数はそのうちの 1 つの値しか取れない
- [ ] たくさん選べる
- [ ] 順番を並べ替える

**3. `git add` のようなサブコマンドを作るには？**
- [x] `add_subparsers()`
- [ ] `add_command()`
- [ ] `subprocess`

**4. `action="store_true"` の引数は？**
- [x] 指定されたときは True、指定されないときは False になるフラグ
- [ ] 必ず値を与えなければならない
- [ ] ファイルパスを保存する
:::

## 10-2 データの保存とモジュール化

### storage.py：JSON の読み書き

```python
from __future__ import annotations

import json
from pathlib import Path

DEFAULT_PATH = Path.home() / ".taskbox.json"


def load_tasks(path: Path | None = None) -> list[dict]:
    if path is None:
        path = DEFAULT_PATH
    if not path.exists():
        return []
    with path.open(encoding="utf-8") as f:
        return json.load(f)


def save_tasks(tasks: list[dict], path: Path | None = None) -> None:
    if path is None:
        path = DEFAULT_PATH
    path.write_text(json.dumps(tasks, ensure_ascii=False, indent=2), encoding="utf-8")
```

- ファイルが存在しないときは空のリストを返すので、呼び出し側が先に確認する必要はありません。
- `Path.home()` はユーザーのホームディレクトリです。ここにデータを置けば、プロジェクトのファイルと混ざりません。
- 既定のパスは `path=None` と書き、関数の中で `DEFAULT_PATH` を読むようにしています。`DEFAULT_PATH` をそのまま既定引数の値にはしません：既定引数は**関数の定義時**に束縛されるため、あとから `monkeypatch.setattr(storage, "DEFAULT_PATH", ...)` でモジュール変数を書き換えても反映されません。`None` にしておけば、更新後の `DEFAULT_PATH` を読めます。

### core.py：中核ロジック

```python
from __future__ import annotations


def next_id(tasks: list[dict]) -> int:
    return max((t["id"] for t in tasks), default=0) + 1


def add_task(tasks: list[dict], title: str, priority: str = "mid") -> dict:
    task = {
        "id": next_id(tasks),
        "title": title,
        "priority": priority,
        "done": False,
    }
    tasks.append(task)
    return task


def find_task(tasks: list[dict], task_id: int) -> dict | None:
    for t in tasks:
        if t["id"] == task_id:
            return t
    return None


def complete_task(tasks: list[dict], task_id: int) -> bool:
    task = find_task(tasks, task_id)
    if task is None:
        return False
    task["done"] = True
    return True


def pending(tasks: list[dict]) -> list[dict]:
    return [t for t in tasks if not t["done"]]
```

### cli.py：インターフェースをつなぐ

```python
import argparse

from . import core, storage


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(prog="taskbox", description="シンプルな ToDo リスト")
    sub = parser.add_subparsers(dest="command", required=True)

    p_add = sub.add_parser("add", help="タスクを追加")
    p_add.add_argument("title")
    p_add.add_argument("--priority", choices=["low", "mid", "high"], default="mid")

    sub.add_parser("list", help="未完了のタスクを一覧表示")

    p_done = sub.add_parser("done", help="タスクを完了にする")
    p_done.add_argument("id", type=int)
    return parser


def main(argv: list[str] | None = None) -> None:
    args = build_parser().parse_args(argv)
    tasks = storage.load_tasks()

    if args.command == "add":
        task = core.add_task(tasks, args.title, args.priority)
        storage.save_tasks(tasks)
        print(f"追加しました #{task['id']}：{task['title']}")
    elif args.command == "list":
        for t in core.pending(tasks):
            print(f"○ #{t['id']} [{t['priority']}] {t['title']}")
    elif args.command == "done":
        if core.complete_task(tasks, args.id):
            storage.save_tasks(tasks)
            print(f"完了 #{args.id}")
        else:
            print(f"見つかりません #{args.id}")
```

:::tip[💡 小ワザ]
`main(argv=None)` とすることで、`argv` をテストから渡せます（たとえば `main(["add", "牛乳を買う"])`）。実際にコマンドラインを動かす必要はありません。
:::

:::warning[⚠️ よくある間違い]
`from . import core, storage` のドットは「同じパッケージ」を表します。`python cli.py` で直接実行すると `ImportError: attempted relative import` が出ます——`python -m taskbox.cli` を使ってください。
:::

:::example[📝 例題 1：「削除」コマンドを追加する]
**問題**：core に `delete_task(tasks, task_id) -> bool` を追加し、cli に `delete` サブコマンドを追加しましょう。

**手順**：

1. `delete_task`：インデックスを探し、見つかれば `pop` して `True` を返し、見つからなければ `False` を返す。
2. `sub.add_parser("delete")` に `id`（`type=int`）を加える。
3. `elif args.command == "delete":` で処理し、保存する。

**答え**：

```python
# core.py
def delete_task(tasks: list[dict], task_id: int) -> bool:
    for i, t in enumerate(tasks):
        if t["id"] == task_id:
            tasks.pop(i)
            return True
    return False

# cli.py（build_parser の中）
p_del = sub.add_parser("delete", help="タスクを削除")
p_del.add_argument("id", type=int)

# cli.py（main の中）
elif args.command == "delete":
    if core.delete_task(tasks, args.id):
        storage.save_tasks(tasks)
        print(f"削除しました #{args.id}")
    else:
        print(f"見つかりません #{args.id}")
```
:::

:::example[📝 例題 2：次の番号が重複しないようにする]
**問題**：#2 を削除した場合、次に追加するタスクは何番になるでしょう？`next_id` の書き方は妥当でしょうか？

**手順**：

1. `next_id` は `max(…, default=0) + 1` を返すので、現在の最大番号 + 1 になります。
2. #2 を削除したあとは最大が #1 なので、次は #2 になります（番号の再利用）。
3. 番号が二度と重複しないようにしたいなら、`next_id` というカウンターを別に保存できます。

**答え**：現在の書き方では、削除した番号を**再利用**します。小さなツールとしては許容できるでしょう。重複しないことを保証するには、「次の番号」もファイルに保存する必要があります。
:::

:::try[🧪 やってみよう]
`core.py`、`storage.py`、`cli.py` を `src/taskbox/` に入れ、空の `__init__.py` を加え、まず 10-1 の説明に従って `python -m pip install -e .` を実行し（またはコマンドの前に `PYTHONPATH=src` を付けて）、`python -m taskbox.cli add "最初のタスク"` を実行してみましょう。
:::

:::quiz[🧠 小テスト 10-2]
**1. `load_tasks` はファイルが存在しないとき何を返しますか？**
- [x] 空のリスト `[]`
- [ ] エラーを送出する
- [ ] `None`

**2. `from . import core, storage` の `.` は何を表す？**
- [x] 同じパッケージ
- [ ] 親フォルダ
- [ ] システムフォルダ

**3. なぜロジックと CLI を分けるのでしょうか？**
- [x] ロジックを単独でテストでき、再利用もしやすいから
- [ ] そのほうが速いから
- [ ] そうしないと import できないから

**4. `main(argv: list[str] | None = None)` という設計のメリットは？**
- [x] テストのときに偽の引数リストを渡せる
- [ ] 必ず引数を渡さなければならない
- [ ] 自動でファイルを読む
:::

## 10-3 テストを書く

### core.py をテストする

```python
# tests/test_core.py
from taskbox import core


def test_add_task():
    tasks = []
    task = core.add_task(tasks, "牛乳を買う")
    assert task["id"] == 1
    assert task["done"] is False
    assert tasks == [{"id": 1, "title": "牛乳を買う", "priority": "mid", "done": False}]


def test_next_id():
    tasks = [{"id": 1, "title": "a", "priority": "mid", "done": False}]
    assert core.next_id(tasks) == 2


def test_complete_task():
    tasks = [{"id": 1, "title": "a", "priority": "mid", "done": False}]
    assert core.complete_task(tasks, 1) is True
    assert tasks[0]["done"] is True


def test_complete_missing():
    assert core.complete_task([], 99) is False


def test_pending():
    tasks = [
        {"id": 1, "title": "a", "priority": "mid", "done": True},
        {"id": 2, "title": "b", "priority": "mid", "done": False},
    ]
    assert [t["id"] for t in core.pending(tasks)] == [2]
```

### storage.py を tmp_path でテストする

```python
# tests/test_storage.py
from taskbox import storage


def test_save_and_load(tmp_path):
    path = tmp_path / "tasks.json"
    tasks = [{"id": 1, "title": "テスト", "priority": "mid", "done": False}]

    storage.save_tasks(tasks, path)
    assert storage.load_tasks(path) == tasks


def test_load_missing_file(tmp_path):
    assert storage.load_tasks(tmp_path / "nope.json") == []
```

実行：

```text
python -m pip install pytest
python -m pip install -e .      # まだインストールしていない場合（pytest が src/taskbox を見つけられるように）
pytest -q
```

→ `7 passed in 0.05s`

:::tip[💡 小ワザ]
`tmp_path` でファイルに関わるコードをテストすると、テストごとにきれいなフォルダが用意され、互いに影響し合うことも、本当の `~/.taskbox.json` に触れることもありません。
:::

:::warning[⚠️ よくある間違い]
`storage` をテストするとき、`save_tasks(tasks)` をそのまま（既定のパスで）呼ぶと、本当のホームディレクトリに書き込んでしまいます。**必ず `tmp_path` を渡してください**。
:::

:::example[📝 例題 1：delete_task のテストを書く]
**問題**：10-2 の `delete_task` に対して、存在するタスクを削除するテストと、存在しないタスクを削除するテストの 2 つを書きましょう。

**手順**：

1. `tasks` リストを用意する。
2. `assert core.delete_task(tasks, 1) is True` を実行し、リストの長さを確認する。
3. `assert core.delete_task(tasks, 99) is False`。

**答え**：

```python
def test_delete_task():
    tasks = [{"id": 1, "title": "a", "priority": "mid", "done": False}]
    assert core.delete_task(tasks, 1) is True
    assert tasks == []


def test_delete_missing():
    assert core.delete_task([], 99) is False
```
:::

:::example[📝 例題 2：CLI の main をテストする]
**問題**：`tmp_path` と `monkeypatch` で `storage.DEFAULT_PATH` を一時ファイルに置き換え、`cli.main(["add", "牛乳を買う"])` を呼び出して、ファイルが作成されることを確認しましょう。

**手順**：

1. `monkeypatch.setattr(storage, "DEFAULT_PATH", tmp_path / "tasks.json")`。
2. `cli.main(["add", "牛乳を買う"])`。
3. ファイルが存在し、`load_tasks` にデータが 1 件あることを確認する。

**答え**：

```python
from taskbox import cli, storage

def test_cli_add(tmp_path, monkeypatch):
    path = tmp_path / "tasks.json"
    monkeypatch.setattr(storage, "DEFAULT_PATH", path)
    cli.main(["add", "牛乳を買う"])
    assert path.exists()
    assert len(storage.load_tasks(path)) == 1
```
:::

:::try[🧪 やってみよう]
以上のテストを `tests/` フォルダに入れ、プロジェクトのルートディレクトリで `pytest -q` を実行して（前に `python -m pip install -e .` を実行するか、`PYTHONPATH=src` を設定）、すべて合格する画面を見てみましょう。
:::

:::quiz[🧠 小テスト 10-3]
**1. storage をテストするとき、どのパスを使うべき？**
- [x] pytest の `tmp_path`
- [ ] 本当の `~/.taskbox.json`
- [ ] `C:\Windows`
- [ ] デスクトップに適当に書く

**2. なぜ `main(argv)` は `argv` 引数を受け取るのでしょうか？**
- [x] テストから偽のコマンドライン引数を渡せるようにするため
- [ ] 必ずこう書かなければならないから
- [ ] プログラムを速くするため

**3. `tmp_path` とは？**
- [x] テストごとに独立した一時フォルダ
- [ ] システムの一時ディレクトリ
- [ ] 1 つのファイル
:::

## 10-4 パッケージ化、インストール、公開

### pyproject.toml

```toml
[build-system]
requires = ["setuptools>=68"]
build-backend = "setuptools.build_meta"

[project]
name = "taskbox-demo"
version = "0.1.0"
description = "A tiny todo-list command line tool"
readme = "README.md"
requires-python = ">=3.10"

[project.scripts]
taskbox = "taskbox.cli:main"

[tool.setuptools.packages.find]
where = ["src"]
```

- `[project]`：パッケージ名、バージョン、説明。
- `[project.scripts]`：コマンド `taskbox` を作り、実行時に `taskbox.cli:main` を呼び出します。
- `[tool.setuptools.packages.find]`：setuptools にパッケージが `src/` の下にあることを伝えます。
- `readme = "README.md"`：パッケージ化のときにプロジェクトルートの `README.md` を読み込みます。10-4 の冒頭でこのファイルを先に作成してください（1 行の `# TaskBox` だけでも構いません）。ないとインストールやビルドに失敗します。

### インストールと実行

```text
python -m pip install -e .
taskbox add "牛乳を買う"
taskbox list
```

- `-e` は **editable install** です。ソースコードを変更したあと、再インストールしなくてもすぐに反映されます。
- インストールすると、`taskbox` はいつでも入力できるコマンドになります。

### ファイルにパッケージ化する

```text
python -m pip install build
python -m build
```

`dist/taskbox_demo-0.1.0-py3-none-any.whl` と `.tar.gz` が生成されます。さらにインストールして確認できます：

```text
python -m pip install dist/taskbox_demo-0.1.0-py3-none-any.whl
```

### PyPI への公開（概念）

```text
python -m pip install twine
twine upload dist/*
```

アップロードする前に TestPyPI に送って試せます。公開する前に忘れないようにしましょう：

- `README.md` にインストール方法と使い方を明確に書く。
- `LICENSE` にライセンスを選んで書く（たとえば MIT）。
- バージョン番号は**セマンティックバージョニング**を使う：`メジャー.マイナー.パッチ`。

:::tip[💡 小ワザ]
`python -m pip install -e .` は「コマンド」と「ソースコード」をつなぎます。コードを変更すれば、`taskbox` コマンドにすぐ最新版が反映され、再インストールは不要です。
:::

:::warning[⚠️ よくある間違い]
`[project.scripts]` を間違えると「command が見つかりません」となります。書式は `コマンド名 = "モジュール.モジュール:関数"` です。たとえば `taskbox = "taskbox.cli:main"` です。
:::

:::example[📝 例題 1：バージョン情報のコマンドを追加する]
**問題**：`pyproject.toml` の `[project.scripts]` に 2 つ目のコマンド `taskbox-version = "taskbox.cli:version"` を追加し、`cli.py` に `"taskbox 0.1.0"` を出力する `version()` を書きましょう。

**手順**：

1. `pyproject.toml` の `[project.scripts]` に 1 行加える。
2. `cli.py`：`def version() -> None: print("taskbox 0.1.0")`。
3. もう一度 `pip install -e .` する。

**答え**：

```toml
[project.scripts]
taskbox = "taskbox.cli:main"
taskbox-version = "taskbox.cli:version"
```

```python
# cli.py
def version() -> None:
    print("taskbox 0.1.0")
```
:::

:::example[📝 例題 2：pyproject.toml を確認する]
**問題**：`[project.scripts]` を `taskbox = "taskbox.cli"` と書くと、どんな問題が起きるでしょう？

**手順**：

1. 書式は `"モジュール:関数"` と書く。
2. `taskbox.cli` はモジュールで、関数ではない。
3. 正しくは `taskbox.cli:main`。

**答え**：関数が見つかりません。正しい書き方は `taskbox = "taskbox.cli:main"` です。
:::

:::try[🧪 やってみよう]
`python -m build` で自分で書いた TaskBox をパッケージ化し、生成された `.whl` ファイルを `pip install` で別の仮想環境にインストールして、実行してみましょう。
:::

:::challenge[🔥 チャレンジ]
TaskBox に `taskbox search キーワード` というサブコマンドを追加しましょう：`core.search(tasks, keyword)` でタイトルにキーワードを含むタスクを探し、そのための pytest テストも書きましょう。
:::

:::key[🔑 用語カード]
**`argparse`**：コマンドライン引数を解析する。**サブコマンド**：`add_subparsers`。**`pyproject.toml`**：現代的な Python パッケージの設定ファイル。**`[project.scripts]`**：コマンドラインのコマンドを作る。**editable install**：`pip install -e .`。**wheel**：`.whl` パッケージファイル。**セマンティックバージョニング**：メジャー.マイナー.パッチ。**PyPI**：パッケージ公開プラットフォーム。
:::

:::quiz[🧠 小テスト 10-4]
**1. `pip install -e .` の効果は？**
- [x] 「編集可能」モードでインストールされ、コードを変更するとすぐ反映される
- [ ] PyPI にアップロードする
- [ ] パッケージを削除する

**2. `[project.scripts]` の用途は？**
- [x] インストール後に入力できるコマンドを定義する
- [ ] テストを一覧表示する
- [ ] バージョンを設定する

**3. パッケージ化されたファイルはどのフォルダに置かれる？**
- [x] `dist/`
- [ ] `src/`
- [ ] `tests/`

**4. バージョン番号 `2.3.1` の `3` は？**
- [x] マイナーバージョン（minor）
- [ ] メジャーバージョン
- [ ] パッチバージョン
:::

:::tip[💡 ヒント]
パッケージを `python -m mypkg` で実行できるようにするには、パッケージのフォルダに `__main__.py` を置きます：実行すると、その中のプログラムが呼び出されます。
:::

:::exam[🏆 章末テスト：第 10 章]
**1. `argparse` の `add_argument("id", type=int)` はどうなる？**
- [x] コマンドラインの入力を整数に変換する
- [ ] 整数を渡さないと構文エラーになる
- [ ] id をファイルに保存する

**2. サブコマンド（`git add` のようなもの）を作るには？**
- [x] `add_subparsers()`
- [ ] `add_subcommand()`
- [ ] `sys.argv`

**3. `--priority` の `default="mid"` は何を表す？**
- [x] ユーザーが指定しなければ `"mid"` を使う
- [ ] 必ず入力しなければならない
- [ ] 変更できない

**4. `load_tasks()` はファイルが存在しないとき何を返す？**
- [x] `[]`
- [ ] `None`
- [ ] `FileNotFoundError` を送出する

**5. なぜ core と cli を分けるのでしょうか？**
- [x] ロジックを独立してテストでき、再利用もできるから
- [ ] 書くコードが少し減るから
- [ ] 決まりだから

**6. `from . import core` の `.` は？**
- [x] 現在いるパッケージ
- [ ] ホームディレクトリ
- [ ] 親プロセス

**7. テストでファイルの読み書きをするとき使うべきものは？**
- [x] `tmp_path`
- [ ] `~/.taskbox.json`
- [ ] `Path.home()`

**8. `main(argv=None)` の `argv` 引数は？**
- [x] テストしやすいよう、偽の引数リストを渡せる
- [ ] システムが自動で生成する
- [ ] 必ず文字列でなければならない

**9. `[project.scripts]` の書式は？**
- [x] `コマンド = "モジュール:関数"`
- [ ] `コマンド = "ファイル.py"`
- [ ] `コマンド: モジュール`

**10. `pip install -e .` の `-e` は？**
- [x] editable
- [ ] export
- [ ] error

**11. `python -m build` は何を生成する？**
- [x] `dist/` の中の wheel とソースパッケージ
- [ ] 新しい仮想環境
- [ ] 自動で PyPI にアップロードする

**12. セマンティックバージョニング `1.4.2` の中で、API の重大な変更を表すのは？**
- [x] メジャーバージョン `1`
- [ ] マイナーバージョン `4`
- [ ] パッチバージョン `2`
:::
