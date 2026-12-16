---
title: ファイルとフォルダの自動化
order: 2
level: 2
minutes: 24
summary: 'pathlib と shutil で一括リネーム・拡張子ごとの分類・重複ファイルの検出・バックアップを行い、「まずドライランで予演してから実行する」という安全な習慣を身につけます。'
---

:::note[📌 この章のポイント]
パソコンでいちばんよく繰り返す作業が、ファイルの整理です。この章では、標準ライブラリの `pathlib` と `shutil` を使って、何度でも実行できる小さなツールを作ります。まずフォルダの中身を確かめ、それから一括リネーム・分類・重複ファイルの検出・バックアップを行い、最後に「ダウンロードフォルダを整理する」ツールにまとめます。
:::

## 2-1 pathlib でファイルとフォルダを知る

前の章では、`Path(__file__).parent` でプログラムがあるフォルダを見つけました。この節では、`Path` のよく使う操作をまとめて覚えます。

| 書き方 | 意味 |
| --- | --- |
| `folder.iterdir()` | フォルダ内の項目（ファイルとサブフォルダ）を一覧する |
| `folder.glob("*.pdf")` | 条件に合う項目を一覧する |
| `folder.rglob("*")` | サブフォルダも含めて再帰的に一覧する |
| `path.is_file()` | ファイルかどうか |
| `path.is_dir()` | フォルダかどうか |
| `path.stat().st_size` | ファイルサイズ（バイト） |
| `path.suffix.lower()` | 小文字にした拡張子（例：`.pdf`） |
| `path.with_suffix(".bak")` | 拡張子を置き換えた新しいパス |

```python
from pathlib import Path

folder = Path(__file__).parent / "data"

for item in sorted(folder.iterdir()):
    if item.is_dir():
        print(f"[フォルダ] {item.name}")
    else:
        size_kb = item.stat().st_size / 1024
        print(f"[ファイル]   {item.name}（{size_kb:.1f} KB）")
```

`sorted(...)` は項目を名前順に並べるので、実行するたびに同じ順序で出力され、見比べやすくなります。

:::tip[💡 ヒント]
`iterdir()` は「この階層」の項目だけを一覧します。サブフォルダの中まで探したいときは `rglob("*")` を使いましょう。
:::

:::warning[⚠️ よくある間違い]
拡張子を比べる前に、`.lower()` を呼びましょう。`photo.JPG` の `suffix` は `.JPG` なので、そのまま `.jpg` と比べると一致しません。
:::

:::example[📝 例題 1：ファイル数と合計サイズを数える]
**問題**：`data` フォルダにあるファイルの数と、合計のバイト数を数えるプログラムを書きなさい。

**手順**：

1. `Path(__file__).parent / "data"` でフォルダを取得する。
2. `iterdir()` の各項目を走査し、`is_file()` のものだけを数える。
3. `stat().st_size` を合計する。

**解答**：

```python
from pathlib import Path

folder = Path(__file__).parent / "data"
count = 0
total = 0
for item in folder.iterdir():
    if item.is_file():
        count += 1
        total += item.stat().st_size

print("ファイル数：", count)
print("合計サイズ：", total, "バイト")
```
:::

:::example[📝 例題 2：大文字・小文字を問わず画像を一覧する]
**問題**：`images` フォルダにある `.jpg` と `.png` のファイルをすべて、大文字・小文字を区別せずに一覧表示しなさい（`.JPG` も見つかるように）。

**手順**：

1. `images` フォルダの各ファイルを走査する。
2. `item.suffix.lower()` で小文字の拡張子を取得する。
3. `.jpg` か `.png` かどうかを判定し、そうなら名前を表示する。

**解答**：

```python
from pathlib import Path

folder = Path(__file__).parent / "images"
for item in sorted(folder.iterdir()):
    if item.is_file() and item.suffix.lower() in {".jpg", ".png"}:
        print(item.name)
```
:::

:::quiz[🧠 小テスト 2-1]
**1. サブフォルダも含めてすべてのファイルを一覧したいとき、どれを使いますか？**
- [x] `folder.rglob("*")`
- [ ] `folder.iterdir()`
- [ ] `folder.ls()`

**2. `path.stat().st_size` で何が得られますか？**
- [x] ファイルサイズ（バイト）
- [ ] ファイルの更新日時
- [ ] ファイルの拡張子

**3. 拡張子を比べる前に `.lower()` を呼ぶのはなぜですか？**
- [x] `.JPG` と `.jpg` を同じ拡張子として扱えるようにするため
- [ ] プログラムの実行を速くするため
- [ ] ファイル名を小文字にしてリネームするため
:::

## 2-2 一括リネームと拡張子ごとの分類

**一括リネーム**は自動化の定番の仕事です。たとえば `photo 1.JPG` を `photo-1.jpg` にしたり、すべてのファイル名に日付の接頭辞を付けたりします。

```python
from pathlib import Path

folder = Path(__file__).parent / "photos"

for path in sorted(folder.iterdir()):
    if path.is_file() and path.suffix.lower() == ".jpeg":
        new_path = path.with_suffix(".jpg")
        if new_path.exists():
            print("スキップ（移動先が存在）：", new_path.name)
            continue
        path.rename(new_path)
        print(f"{path.name} → {new_path.name}")
```

**拡張子ごとの分類**では、まず対応表を用意し、ファイルを一つずつ対応するフォルダへ移動します。

```python
from pathlib import Path
import shutil

EXTENSIONS = {
    ".jpg": "画像", ".jpeg": "画像", ".png": "画像", ".gif": "画像",
    ".pdf": "文書", ".docx": "文書", ".txt": "文書",
    ".csv": "スプレッドシート", ".xlsx": "スプレッドシート",
    ".zip": "圧縮ファイル", ".rar": "圧縮ファイル",
}

folder = Path(__file__).parent / "downloads"
for item in sorted(folder.iterdir()):
    if not item.is_file():
        continue
    category = EXTENSIONS.get(item.suffix.lower(), "その他")
    target_dir = folder / category
    target_dir.mkdir(exist_ok=True)
    target = target_dir / item.name
    if target.exists():
        print("スキップ（すでに存在）：", item.name)
        continue
    shutil.move(str(item), str(target))
    print(f"{item.name} → {category}/")
```

`dict.get(キー, 既定値)` は見つからないときに「その他」を返すので、知らない拡張子でもプログラムがエラーになりません。

:::tip[💡 ヒント]
リネームや移動の前に、移動先がすでに存在しないか（`target.exists()`）を確かめましょう。ほかの人のファイルをそのまま上書きしてしまうのが、自動化スクリプトでいちばんよくある事故です。
:::

:::warning[⚠️ よくある間違い]
ドライブをまたいでファイルを移動すると、`Path.rename()` は失敗することがあります（例：C: から D: へ）。ファイルの移動には `shutil.move()` を使いましょう。異なるドライブの間でも動きます。
:::

:::example[📝 例題 1：空白をハイフンに置き換える]
**問題**：`docs` フォルダにある、名前に空白を含むファイルの名前を、すべてハイフン `-` に置き換えなさい。

**手順**：

1. フォルダ内のファイルを走査する。
2. `" " in path.name` で判定し、`path.name.replace(" ", "-")` で新しいファイル名を作る。
3. `path.with_name(新しい名前)` で新しいパスを取得し、存在しないことを確かめてから `rename` する。

**解答**：

```python
from pathlib import Path

folder = Path(__file__).parent / "docs"
for path in sorted(folder.iterdir()):
    if path.is_file() and " " in path.name:
        new_path = path.with_name(path.name.replace(" ", "-"))
        if new_path.exists():
            print("スキップ（すでに存在）：", new_path.name)
            continue
        path.rename(new_path)
        print(f"{path.name} → {new_path.name}")
```
:::

:::example[📝 例題 2：.txt を「テキスト」フォルダにまとめる]
**問題**：`downloads` にあるすべての `.txt` ファイルを `downloads/テキスト/` に移動しなさい。

**手順**：

1. 移動先フォルダ `downloads / "テキスト"` を作る。
2. `downloads` のファイルを走査し、`suffix.lower() == ".txt"` のものを探す。
3. `shutil.move` で移動する。移動先がすでに存在すればスキップする。

**解答**：

```python
from pathlib import Path
import shutil

folder = Path(__file__).parent / "downloads"
target_dir = folder / "テキスト"
target_dir.mkdir(exist_ok=True)

for item in sorted(folder.iterdir()):
    if item.is_file() and item.suffix.lower() == ".txt":
        target = target_dir / item.name
        if target.exists():
            print("スキップ（すでに存在）：", item.name)
            continue
        shutil.move(str(item), str(target))
        print("移動しました：", item.name)
```
:::

:::quiz[🧠 小テスト 2-2]
**1. `photo.jpeg` の拡張子を `.jpg` に変えるのに、いちばん手軽なのはどれですか？**
- [x] `path.with_suffix(".jpg")`
- [ ] `path.replace(".jpeg", ".jpg")`
- [ ] `path.name = ".jpg"`

**2. ファイルを移動するときに `Path.rename()` ではなく `shutil.move()` がすすめられるのはなぜですか？**
- [x] ドライブをまたぐ移動でも `shutil.move()` は使えるから
- [ ] `Path.rename()` はファイル名を変えられないから
- [ ] `shutil.move()` は自動でバックアップしてくれるから

**3. `EXTENSIONS.get(item.suffix.lower(), "その他")` の役割は何ですか？**
- [x] 拡張子が見つからないときに「その他」を返す
- [ ] 拡張子を削除する
- [ ] 拡張子を大文字にする
:::

## 2-3 重複ファイルの検出とバックアップ

**重複ファイルの検出**も、パソコンを整理するときによくあるニーズです。いちばん時間を節約できる方法は、まず「ファイルサイズ」でグループ分けし、サイズが同じファイルだけを内容の比較に進めることです。内容を比べるときは**ハッシュ（hash）**を使います。2 つのファイルの SHA-256 が同じなら、まず間違いなく同じファイルです。

```python
import hashlib
from pathlib import Path


def file_hash(path: Path, chunk_size: int = 1024 * 1024) -> str:
    """ファイルの SHA-256 ハッシュ値を返す。"""
    digest = hashlib.sha256()
    with path.open("rb") as f:
        while chunk := f.read(chunk_size):
            digest.update(chunk)
    return digest.hexdigest()


def find_duplicates(folder: Path) -> list[list[Path]]:
    by_size: dict[int, list[Path]] = {}
    for path in folder.rglob("*"):
        if path.is_file():
            by_size.setdefault(path.stat().st_size, []).append(path)

    groups: list[list[Path]] = []
    for files in by_size.values():
        if len(files) < 2:
            continue
        by_hash: dict[str, list[Path]] = {}
        for path in files:
            by_hash.setdefault(file_hash(path), []).append(path)
        for same in by_hash.values():
            if len(same) > 1:
                groups.append(same)
    return groups


if __name__ == "__main__":
    folder = Path(__file__).parent / "data"
    for group in find_duplicates(folder):
        print("重複：", [p.name for p in group])
```

なぜすべてのファイルのハッシュをいきなり計算しないのでしょうか。ファイル全体を読むのは時間がかかるからです。先にサイズでグループ分けすれば、計算のほとんどを省けます。

**バックアップ**のいちばん簡単な方法は、`shutil.copytree` でフォルダ全体をコピーすることです。1 つのファイルにまとめたいときは `shutil.make_archive` を使います。

```python
from datetime import date
from pathlib import Path
import shutil

project = Path(__file__).parent
source = project / "data"
backups = project / "backups"
backups.mkdir(exist_ok=True)

stamp = date.today().strftime("%Y%m%d")
destination = backups / f"data-{stamp}"

if destination.exists():
    print("今日はもうバックアップ済みです：", destination)
else:
    shutil.copytree(source, destination)
    print("バックアップ完了：", destination)

zip_path = shutil.make_archive(str(destination), "zip", root_dir=destination)
print("圧縮ファイル：", zip_path)
```

:::tip[💡 ヒント]
バックアップフォルダの名前に日付を付けておけば（例：`data-20261216`）、前のバックアップを上書きせずに済み、どの日の版かもひと目でわかります。
:::

:::warning[⚠️ よくある間違い]
`shutil.copytree` は、コピー先のフォルダが存在しなければそのまま作成しますが、すでに存在するとエラーになります（`FileExistsError`）。だから、先に `destination.exists()` で確かめましょう。
:::

:::example[📝 例題 1：2 つのファイルの内容は同じか？]
**問題**：SHA-256 ハッシュを使って `same_content(a, b)` 関数を書き、2 つのファイルの内容がまったく同じかどうかを判定しなさい。

**手順**：

1. `file_hash(a)` と `file_hash(b)` でそれぞれハッシュを計算する。
2. 2 つの文字列が等しいかどうかを比べ、`True` か `False` を返す。

**解答**：

```python
import hashlib
from pathlib import Path


def file_hash(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as f:
        digest.update(f.read())
    return digest.hexdigest()


def same_content(a: Path, b: Path) -> bool:
    return file_hash(a) == file_hash(b)
```
:::

:::example[📝 例題 2：data を zip にバックアップする]
**問題**：`data` フォルダを `backups/data-YYYYMMDD.zip` に圧縮しなさい。

**手順**：

1. `backups` フォルダを作る。
2. `date.today().strftime("%Y%m%d")` で今日の日付文字列を取得する。
3. `shutil.make_archive(ベース名, "zip", root_dir=...)` で zip を作る。

**解答**：

```python
from datetime import date
from pathlib import Path
import shutil

project = Path(__file__).parent
source = project / "data"
backups = project / "backups"
backups.mkdir(exist_ok=True)

stamp = date.today().strftime("%Y%m%d")
base_name = backups / f"data-{stamp}"
zip_path = shutil.make_archive(str(base_name), "zip", root_dir=source)
print("圧縮ファイル：", zip_path)
```
:::

:::quiz[🧠 小テスト 2-3]
**1. 重複ファイルを探すとき、なぜ先にファイルサイズでグループ分けするのですか？**
- [x] サイズが違うファイルは重複になりえないので、先に飛ばせるから
- [ ] 見た目がすっきりするから
- [ ] サイズでグループ分けしないと SHA-256 を使えないから

**2. 2 つのファイルの SHA-256 ハッシュが同じとき、何を意味しますか？**
- [x] 内容はほぼ間違いなく同じである
- [ ] ファイル名が必ず同じである
- [ ] 2 つのファイルのサイズが必ず違う

**3. `shutil.copytree` のコピー先フォルダがすでに存在するとどうなりますか？**
- [x] `FileExistsError` になる
- [ ] そのまま上書きする
- [ ] 自動で名前を変える
:::

## 2-4 まずドライランで予演してから実行する：「ダウンロード」フォルダの整理

前の 3 つの節の内容を組み合わせると、実際に使える小さなツールになります。ただ、自動化ツールは押し間違えると、大切なファイルを移動したり上書きしたりしかねません。そこで必要なのが**ドライランモード（dry run）**です。やろうとしていることを先に一覧にするだけで、実際には移動しません。

```python
"""organize_downloads.py：ダウンロードフォルダのファイルを種類ごとに分類する。"""

from pathlib import Path
import shutil

EXTENSIONS = {
    ".jpg": "画像", ".jpeg": "画像", ".png": "画像", ".gif": "画像",
    ".pdf": "文書", ".docx": "文書", ".txt": "文書",
    ".csv": "スプレッドシート", ".xlsx": "スプレッドシート",
    ".zip": "圧縮ファイル", ".rar": "圧縮ファイル",
}


def plan_moves(folder: Path) -> list[tuple[Path, Path]]:
    """（移動元, 移動先）のリストを返す。ファイルは 1 つも移動しない。"""
    moves: list[tuple[Path, Path]] = []
    for item in sorted(folder.iterdir()):
        if not item.is_file():
            continue
        category = EXTENSIONS.get(item.suffix.lower(), "その他")
        target_dir = folder / category
        target = target_dir / item.name
        if target.exists():
            target = target_dir / f"{item.stem}-1{item.suffix}"
        moves.append((item, target))
    return moves


def organize(folder: Path, dry_run: bool = True) -> None:
    moves = plan_moves(folder)
    for src, dst in moves:
        if dry_run:
            print(f"[ドライラン] {src.name} → {dst.parent.name}/{dst.name}")
        else:
            dst.parent.mkdir(exist_ok=True)
            shutil.move(str(src), str(dst))
            print(f"移動しました {src.name} → {dst.parent.name}/{dst.name}")
    note = "（ドライランのみ、実際には移動していません）" if dry_run else ""
    print(f"合計 {len(moves)} 個のファイル{note}")


if __name__ == "__main__":
    downloads = Path.home() / "Downloads"
    organize(downloads, dry_run=True)   # ドライランの結果に問題がないことを確かめてから False に変える
```

`Path.home()` は使用者のホームフォルダを取得するので、`Path.home() / "Downloads"` は Windows でも macOS でもダウンロードフォルダを表します。

このツールの流れは 2 つの段階に分けられます。**`plan_moves()` が「何をするつもりか」を計算し**、**`organize()` が実行する**という役割分担です。計画と実行を分けておけば、まずレポートを見てから実際に動かすかどうかを決められますし、あとでテストするのも簡単になります。

:::tip[💡 ヒント]
自分で書く自動化ツールでは、`dry_run` の既定値を必ず `True` にしておきましょう。本当に実行するときだけ、`dry_run=False` をはっきり指定します。
:::

:::warning[⚠️ よくある間違い]
`plan_moves()` の中で `mkdir()` や `shutil.move()` を呼んではいけません。計画の段階は計算だけで、副作用を起こしてはいけないからです。ドライランのときに本当にフォルダを作ってしまったら、ドライランの意味がありません。
:::

:::example[📝 例題 1：ドライランモードを読み解く]
**問題**：`organize(downloads, dry_run=True)` を実行すると、`a.txt` はどこへ移動しますか。パソコン上のファイルは変わりますか。

**手順**：

1. `plan_moves()` を見る：`.txt` に対応する分類は「文書」。
2. 移動先のパスは `downloads / "文書" / "a.txt"`。
3. `dry_run=True` のときは `[ドライラン] ...` を表示するだけで、`shutil.move` は呼ばない。

**解答**：パスは `downloads/文書/a.txt` です。パソコン上のファイルは変わりません。
:::

:::example[📝 例題 2：「txt だけを処理する」オプションを加える]
**問題**：`plan_moves()` に引数 `only_suffix` を加え、ある拡張子だけを計画できるようにしなさい。

**手順**：

1. 関数のシグネチャに `only_suffix: str | None = None` を加える。
2. ループの中に判定を加える：`only_suffix` に値があり、拡張子がそれと違えば `continue` する。
3. 呼び出すときに `only_suffix=".txt"` を渡せば、txt だけを処理する。

**解答**：

```python
def plan_moves(folder: Path, only_suffix: str | None = None) -> list[tuple[Path, Path]]:
    moves: list[tuple[Path, Path]] = []
    for item in sorted(folder.iterdir()):
        if not item.is_file():
            continue
        if only_suffix and item.suffix.lower() != only_suffix:
            continue
        category = EXTENSIONS.get(item.suffix.lower(), "その他")
        target_dir = folder / category
        target = target_dir / item.name
        if target.exists():
            target = target_dir / f"{item.stem}-1{item.suffix}"
        moves.append((item, target))
    return moves
```
:::

:::try[🧪 やってみよう]
自分のパソコンに `test_downloads` フォルダを作り、`.txt`・`.jpg`・`.zip` の中身が空のファイルをいくつか入れてください。サンプルプログラムの参照先をそのフォルダに変え、まず `dry_run=True` でドライランの結果を見てから、`False` に変えて実際に実行してみましょう。
:::

:::challenge[🔥 チャレンジ]
`plan_moves()` を改造しましょう。`-1`、`-2` といった予備の名前もすでに存在する場合は、最初の存在しない名前が見つかるまで順に探します（ヒント：`while target.exists():` のループとカウンタを使います）。
:::

:::key[🔑 キーワード]
**`pathlib`**：ファイルとフォルダのパスを扱う標準モジュール。**`iterdir()`**：フォルダ内の項目を一覧する。**`rglob()`**：すべてのサブフォルダの項目を再帰的に一覧する。**`shutil.move()`**：ファイルまたはフォルダを移動する。**`shutil.copytree()`**：フォルダ全体をコピーする。**`shutil.make_archive()`**：フォルダを zip に圧縮する。**ハッシュ（hash）**：ファイルの内容を、決まった長さの指紋に変えたもの。**ドライランモード（dry run）**：これから行う操作を一覧するだけで、ファイルを実際には変えないこと。
:::

:::quiz[🧠 小テスト 2-4]
**1. 自動化ツールで `dry_run` の既定値を `True` にするのはなぜですか？**
- [x] 使用者が先に結果を確認し、誤った移動や上書きを防げるようにするため
- [ ] 実行が速くなるから
- [ ] `shutil.move` は直接実行できないから

**2. `plan_moves()` の中で `shutil.move()` を呼んではいけないのはなぜですか？**
- [x] 計画の段階は計算だけで、副作用を起こしてはいけないから
- [ ] `shutil.move()` は遅すぎるから
- [ ] `plan_moves()` はリストを返せないから

**3. `Path.home() / "Downloads"` は何を表しますか？**
- [x] 使用者のホームフォルダにある Downloads フォルダ
- [ ] 現在の作業フォルダ
- [ ] ウェブからダウンロードしたファイルの一覧
:::

:::exam[🏆 章末テスト：第 2 章]
**1. フォルダ内（サブフォルダも含む）のすべてのファイルを一覧できるのはどれですか？**
- [x] `folder.rglob("*")`
- [ ] `folder.iterdir()`
- [ ] `folder.glob(".")`

**2. `item.suffix` が `report.PDF` に対して返すのは何ですか？**
- [x] `.PDF`
- [ ] `.pdf`
- [ ] `report`

**3. 拡張子を置き換えたいとき、どれを使いますか？**
- [x] `path.with_suffix(".jpg")`
- [ ] `path.suffix(".jpg")`
- [ ] `path.rename(".jpg")`

**4. ファイルの移動に `Path.rename()` ではなく `shutil.move()` を使うのはなぜですか？**
- [x] `shutil.move()` はドライブをまたいで移動できるから
- [ ] `Path.rename()` はフォルダにしか使えないから
- [ ] `shutil.move()` は自動でバックアップしてくれるから

**5. 重複ファイルを探すとき、何でグループ分けするのがいちばん時間を節約できますか？**
- [x] ファイルサイズ
- [ ] ファイル名の長さ
- [ ] 更新日時

**6. 2 つのファイルの SHA-256 が同じとき、何を意味しますか？**
- [x] 内容はほぼ間違いなく同じである
- [ ] ファイル名が同じである
- [ ] サイズが違う

**7. フォルダ全体をバックアップできる関数はどれですか？**
- [x] `shutil.copytree()`
- [ ] `shutil.make_archive()`
- [ ] `pathlib.Path.copy()`

**8. `data-20261216.zip` を作れるのはどの文ですか？**
- [x] `shutil.make_archive(str(base), "zip", root_dir=source)`
- [ ] `shutil.zip(source)`
- [ ] `Path(source).zip("data")`

**9. `organize(downloads, dry_run=False)` を実行したとき、実際にファイルを移動するのはどの文ですか？**
- [x] `shutil.move(str(src), str(dst))`
- [ ] `print(f"[ドライラン] ...")`
- [ ] `target.exists()`

**10. ドライランモードのいちばん大切な価値は何ですか？**
- [x] 使用者がこれから行う操作を先に確認し、実際に実行するかどうかを決められること
- [ ] プログラムの実行が速くなること
- [ ] コードが短くなること
:::
