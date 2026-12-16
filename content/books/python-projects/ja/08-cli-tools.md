---
title: 成果を小さなツールにする
order: 8
level: 3
minutes: 24
summary: 'argparse でコマンドライン引数を受け取り、TOML や JSON で設定を読み込み、わかりやすいエラーメッセージとログファイルを書くようにします。'
---

:::note[📌 この章のポイント]
これまでの章のプログラムは、設定をコードの中に直接書き込んでいました。この章では、あなたのツールをより本物のソフトウェアらしくします。`argparse` でコマンドラインから引数を受け取り、設定を JSON または TOML ファイルに置き、エラー時には理解しやすいメッセージと適切な終了コードを出し、最後に `logging` のログファイルを加えて、あとから原因を調べやすくします。
:::

## 8-1 コマンドライン引数と argparse

今までのところ、プログラムの設定（たとえばフォルダーのパスや、ドライランにするかどうか）を変えるには、エディターを開いてコードを書き換える必要がありました。もっとよい方法は、**コマンドライン**から引数を渡すことです：

```text
python organize.py downloads --dry-run --only pdf
```

`argparse` は組み込みの引数解析モジュールで、`--help` の説明を自動で生成できます：

```python
import argparse


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="ダウンロードフォルダーを整理する")
    parser.add_argument("folder", help="整理するフォルダーのパス")
    parser.add_argument("--dry-run", action="store_true", help="ドライランだけで、実際には移動しない")
    parser.add_argument("--only", choices=["txt", "pdf", "image"], help="ある種類のファイルだけを処理する")
    return parser


def main() -> None:
    args = build_parser().parse_args()
    print("フォルダー：", args.folder)
    print("ドライラン：", args.dry_run)
    print("処理する種類：", args.only)


if __name__ == "__main__":
    main()
```

いくつかのポイント：

| 書き方 | 意味 |
| --- | --- |
| `add_argument("folder")` | **位置引数**：必ず指定する値 |
| `add_argument("--dry-run", action="store_true")` | `--dry-run` を付ければ `True`、付けなければ `False` |
| `add_argument("--only", choices=[...])` | リストの中の値だけを受け付け、それ以外はエラーを表示する |
| `add_argument("--count", type=int, default=3)` | 自動で `int()` に変換し、既定値は 3 |
| `parser.parse_args()` | コマンドラインを解析し、`args` オブジェクトを返す |
| `args.dry_run` | 対応する値を取り出す |

`python organize.py --help` と実行すると、すべての引数の説明が自動で表示されます。`argparse` は引数が間違っていると、自分でメッセージを表示してプログラムを終了します。

:::tip[💡 ヒント]
オプション名にはハイフンを使います（例：`--dry-run`）。コードの中ではアンダースコアで `args.dry_run` としてアクセスします。`argparse` が自動で変換してくれるので、`getattr(args, "dry-run")` と書く必要はありません。
:::

:::warning[⚠️ よくある間違い]
`action="store_true"` のオプションには値を付けません（`--dry-run True` ではありません）。付けると位置引数とみなされてエラーになります。
:::

:::example[📝 例題 1：整数の引数を追加する]
**問題**：`organize.py` に「最大でいくつのファイルを処理するか」を表す `--limit` 引数を追加します。既定値は 10 で、必ず整数でなければなりません。

**手順**：

1. `build_parser()` で `add_argument("--limit", type=int, default=10)` を使います。
2. `parse_args()` のあと、`args.limit` で取り出します。

**解答**：

```python
import argparse

parser = argparse.ArgumentParser()
parser.add_argument("--limit", type=int, default=10)
args = parser.parse_args()
print("最大処理数", args.limit, "ファイル")
```
:::

:::example[📝 例題 2：関数につなぐ]
**問題**：`args.folder` と `args.dry_run` を `organize(folder, dry_run)` 関数に渡します。

**手順**：

1. `main()` で `Path(args.folder)` を使ってパスに変換します。
2. `organize(Path(args.folder), dry_run=args.dry_run)` を呼び出します。

**解答**：

```python
import argparse
from pathlib import Path


def organize(folder: Path, dry_run: bool) -> None:
    print("整理", folder, "ドライラン" if dry_run else "実際に実行")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("folder")
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()
    organize(Path(args.folder), dry_run=args.dry_run)


if __name__ == "__main__":
    main()
```
:::

:::quiz[🧠 小テスト 8-1]
**1. `parser.add_argument("--dry-run", action="store_true")` にはどのような効果がありますか？**
- [x] `--dry-run` を付けたときは `args.dry_run` が `True`、付けないときは `False`
- [ ] 必ず `--dry-run True` と入力しなければならない
- [ ] プログラムを一時停止させる

**2. `--only` に `pdf` か `txt` しか入れられないようにするには、どの引数を使いますか？**
- [x] `choices=["pdf", "txt"]`
- [ ] `type=str`
- [ ] `default="pdf"`

**3. `parse_args()` は何を返しますか？**
- [x] 各引数の値を持ったオブジェクト（`args`）
- [ ] 文字列
- [ ] ファイル

:::

## 8-2 設定ファイル：JSON と TOML

コマンドライン引数は「今回の実行でだけ変えたい」ものに向いています。一方、長く使う固定の設定（分類ルールやメールの送信先など）は**設定ファイル**に置くのが適しています。

**JSON**：最も一般的な形式で、第 5 章の API データと同じです：

```json
{
  "folder": "/Users/me/Downloads",
  "dry_run": true,
  "categories": {
    "画像": [".jpg", ".png"],
    "文書": [".pdf"]
  }
}
```

```python
import json
from pathlib import Path

config_path = Path(__file__).parent / "config.json"
config = json.loads(config_path.read_text(encoding="utf-8"))

print("フォルダー：", config["folder"])
print("画像の拡張子：", config["categories"]["画像"])
```

**TOML**：Python 3.11 から組み込みの `tomllib` で読み込めます。設定ファイルに慣れた書き方に近く（コメントやセクションを書けます）：

```toml
# config.toml
folder = "/Users/me/Downloads"
dry_run = true

[categories]
images = [".jpg", ".png"]
docs = [".pdf"]
```

```python
import tomllib
from pathlib import Path

config_path = Path(__file__).parent / "config.toml"
with config_path.open("rb") as f:
    config = tomllib.load(f)

print("フォルダー：", config["folder"])
print("画像の拡張子：", config["categories"]["images"])
```

`tomllib.load()` は**バイナリモード**（`"rb"`）のファイルを必要とすることに注意しましょう。

設定ファイルを読むときは、**既定値**を用意しておき、読み込んだ値で上書きするのがおすすめです：

```python
DEFAULTS = {"dry_run": True, "categories": {"その他": []}}

config = {**DEFAULTS, **loaded}
```

:::tip[💡 ヒント]
設定ファイルの中のパスを相対パスで書くと、実行する場所によって変わってしまいます。設定ファイルのあるフォルダーからの相対パスにしましょう：`(config_path.parent / config["folder"]).resolve()`。
:::

:::warning[⚠️ よくある間違い]
JSON にはコメントを書けず、単一引用符も使えず、最後の項目のあとにカンマを残すこともできません。手書きの JSON でエラーが出たら、オンラインの JSON 検証ツールに貼り付けて確認しましょう。
:::

:::example[📝 例題 1：JSON 設定ファイルを読む]
**問題**：`config.json` を読み込み、`dry_run` と `folder` を表示します。ファイルが存在しないときはメッセージを表示します。

**手順**：

1. `Path(__file__).parent / "config.json"` を使います。
2. `config_path.exists()` を確認します。
3. 読み込んで `json.loads` します。

**解答**：

```python
import json
from pathlib import Path

config_path = Path(__file__).parent / "config.json"
if not config_path.exists():
    raise SystemExit("config.json が見つかりません")

config = json.loads(config_path.read_text(encoding="utf-8"))
print(config["folder"], config["dry_run"])
```
:::

:::example[📝 例題 2：既定値で設定を補う]
**問題**：`loaded = {"dry_run": False}` で、既定値が `DEFAULTS = {"dry_run": True, "limit": 10}` のとき、マージした設定はどうなりますか？

**手順**：

1. `{**DEFAULTS, **loaded}` でマージします。
2. `loaded` の `dry_run: False` が既定値を上書きし、`limit` は既定値の 10 のまま残ります。

**解答**：

```python
DEFAULTS = {"dry_run": True, "limit": 10}
loaded = {"dry_run": False}

config = {**DEFAULTS, **loaded}
print(config)   # {'dry_run': False, 'limit': 10}
```
:::

:::quiz[🧠 小テスト 8-2]
**1. JSON ファイルの内容を読み込むには、どの関数を使いますか？**
- [x] `json.loads`（`read_text` と組み合わせて）
- [ ] `json.dump`
- [ ] `json.open`

**2. `tomllib.load()` でファイルを開くときは、どのモードを使いますか？**
- [x] `"rb"`（バイナリ）
- [ ] `"w"`（書き込み）
- [ ] `"a"`（追加）

**3. 既定値と読み込んだ設定をマージする、最も簡潔な書き方は？**
- [x] `{**DEFAULTS, **loaded}`
- [ ] `DEFAULTS + loaded`
- [ ] `DEFAULTS.extend(loaded)`
:::

## 8-3 わかりやすいエラーメッセージ

ツールをほかの人に渡して使ってもらうとき、**エラーメッセージがあなたの顔**になります。よいエラーメッセージは、何が起きたか、どこで問題が起きたか、どうすればよいかを伝えます。

```python
import sys
from pathlib import Path


def require_folder(path: Path) -> None:
    if not path.exists():
        raise SystemExit(f"フォルダーが見つかりません：{path}")
    if not path.is_dir():
        raise SystemExit(f"フォルダーではありません：{path}")


def main(folder: Path) -> None:
    require_folder(folder)
    if not any(folder.iterdir()):
        print(f"ヒント：{folder} は空です。整理するファイルがありません。")
        return
    print("整理を開始します：", folder)


if __name__ == "__main__":
    try:
        main(Path("downloads"))
    except PermissionError as e:
        print("エラー：読み取る権限がありません →", e, file=sys.stderr)
        sys.exit(1)
```

いくつかの要点：

- **`raise SystemExit("メッセージ")`**：メッセージを表示してプログラムを終了します。終了コードの既定値は 1（失敗を表します）。
- **`sys.exit(1)`**：終了コードを明示的に指定します。0 は成功、0 以外は失敗を表します。スケジュール実行やほかのプログラムはこの数字を見ます。
- **`file=sys.stderr`**：エラーメッセージを「標準エラー出力」に送るので、別に記録しやすくなります。
- **まず確認してから動く**：フォルダーが存在しない、フォルダーではない、権限がない、といったことは処理をする前に確認します。

よくある例外：

| 例外 | いつ起きるか |
| --- | --- |
| `FileNotFoundError` | ファイルやフォルダーが存在しない |
| `PermissionError` | 読み書きの権限がない |
| `IsADirectoryError` | フォルダーをファイルとして開こうとした |
| `json.JSONDecodeError` | JSON の形式が誤っている |

:::tip[💡 ヒント]
エラーメッセージには「どこで問題が起きたか」を表す値を含めましょう。たとえば `f"フォルダーが見つかりません：{path}"` です。これなら、使う人はどこを直せばよいかすぐにわかり、あれこれ推測する必要がありません。
:::

:::warning[⚠️ よくある間違い]
`except Exception: pass` ですべてのエラーを飲み込まないようにしましょう。プログラムは何事もなかったように見えますが、問題は残ったままで、何が起きたのかもわかりません。
:::

:::example[📝 例題 1：親切なフォルダーチェック]
**問題**：`check_folder(path)` 関数を書きます。存在しなければ「フォルダーが見つかりません」というメッセージを返し、フォルダーでなければ「フォルダーではありません」を返します。どちらも問題なければ `None` を返します。

**手順**：

1. `if not path.exists(): return ...` を使います。
2. 次に `if not path.is_dir(): return ...` を使います。
3. どちらも通れば `return None` です。

**解答**：

```python
from pathlib import Path


def check_folder(path: Path) -> str | None:
    if not path.exists():
        return f"フォルダーが見つかりません：{path}"
    if not path.is_dir():
        return f"フォルダーではありません：{path}"
    return None


print(check_folder(Path("downloads")))
```
:::

:::example[📝 例題 2：正しい終了コード]
**問題**：プログラムが失敗したときはどの終了コードを使いますか？成功したときは？

**手順**：

1. 慣例では、0 が成功を表します。
2. 0 以外（ふつうは 1）が失敗を表します。
3. Python では `sys.exit(1)` または `raise SystemExit(1)` を使います。

**解答**：失敗は 1、成功は 0 です。
:::

:::quiz[🧠 小テスト 8-3]
**1. `raise SystemExit("ファイルが見つかりません")` は何をしますか？**
- [x] メッセージを表示してプログラムを終了する（終了コード 1）
- [ ] メッセージを表示するだけで、プログラムは続く
- [ ] 無限に待ち続ける

**2. プログラムが成功して終了するとき、終了コードはふつういくつですか？**
- [x] 0
- [ ] 1
- [ ] 255

**3. エラーメッセージを `file=sys.stderr` に書く利点は何ですか？**
- [x] エラーメッセージを別にリダイレクトしたり記録したりできる
- [ ] メッセージが大きい声になる
- [ ] 何も変わらない
:::

## 8-4 ログファイル logging

ツールを実行するたびに画面にたくさんの文字が表示されても、ウィンドウを閉じれば消えてしまいます。「いつ何をして、成功したかどうか」の記録を残したいときは、`logging` モジュールでファイルに書き込みます：

```python
import logging
from pathlib import Path

log_path = Path(__file__).parent / "organize.log"

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
    handlers=[logging.FileHandler(log_path, encoding="utf-8"), logging.StreamHandler()],
)

logger = logging.getLogger("organize")
logger.info("整理を開始します：%s", "downloads")
logger.warning("見つかりません：%s", "missing.txt")
logger.error("移動に失敗しました：%s", "Permission denied")
```

`logging` の**レベル**（低い順）：

| レベル | 用途 |
| --- | --- |
| `DEBUG` | 開発時の細かい情報 |
| `INFO` | 通常の操作の記録（「整理を開始」「12 個を移動しました」） |
| `WARNING` | 問題はあるが続行できる（「あるファイルが見つからないのでスキップ」） |
| `ERROR` | エラーが起き、やるべきことができなかった |
| `CRITICAL` | 深刻なエラーで、プログラムを止める必要がある |

`level=logging.INFO` は、INFO 以上のメッセージだけが出力されることを意味します。`%(asctime)s`、`%(levelname)s`、`%(message)s` は書式のプレースホルダーです。

`handlers` はメッセージの行き先を決めます。`FileHandler` はファイルに書き込み、`StreamHandler` は画面に表示します。両方指定すれば、ファイルに残しつつ画面でも見られます。

:::tip[💡 ヒント]
ファイルの比較やデバッグのときは、レベルを一時的に `logging.DEBUG` に変えると、ほかのコードを変えずに詳しい過程を見られます。
:::

:::warning[⚠️ よくある間違い]
`logging.basicConfig()` は最初に呼ばれたときだけ有効です。サードパーティのパッケージを使っているプログラムでは（それらがすでに logging を設定していることがあります）、`basicConfig` が効かないことがあります——そのときは `force=True` を使えます。
:::

:::example[📝 例題 1：ログ設定の関数を書く]
**問題**：`setup_logging(log_path)` 関数を書き、INFO 以上のメッセージを `log_path` と画面の両方に書き出します。

**手順**：

1. `logging.basicConfig` を `level=logging.INFO`、`format`、`handlers` を指定して呼び出します。
2. `handlers` に `FileHandler(log_path, encoding="utf-8")` と `StreamHandler()` を入れます。

**解答**：

```python
import logging
from pathlib import Path


def setup_logging(log_path: Path) -> None:
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s %(levelname)s %(message)s",
        handlers=[logging.FileHandler(log_path, encoding="utf-8"), logging.StreamHandler()],
    )


setup_logging(Path(__file__).parent / "app.log")
```
:::

:::example[📝 例題 2：状況に合わせてレベルを選ぶ]
**問題**：プログラムが 12 個のファイルを移動し、すでにある 1 個のファイルをスキップしました。それぞれどのレベルで記録すべきですか？

**手順**：

1. 無事に移動できたのは通常の操作の記録 → `logger.info`。
2. 1 個スキップしたのは「問題はあるが影響しない」→ `logger.warning`。

**解答**：

```python
import logging

logger = logging.getLogger("organize")
logger.info("%d 個のファイルを移動しました", 12)
logger.warning("すでにあるファイルをスキップ：%s", "a.txt")
```
:::

:::quiz[🧠 小テスト 8-4]
**1. メッセージをファイルに書きつつ画面にも表示したいとき、`handlers` には何を入れますか？**
- [x] `FileHandler` と `StreamHandler`
- [ ] `FileHandler` だけ
- [ ] `print` と `input`

**2. どのレベルが「エラーが起きた」ことを表しますか？**
- [x] `ERROR`
- [ ] `DEBUG`
- [ ] `INFO`

**3. `level=logging.INFO` の意味は何ですか？**
- [x] INFO 以上のレベルのメッセージだけが出力される
- [ ] INFO だけが出力される
- [ ] すべてのメッセージが止まる
:::

:::try[🧪 やってみよう]
第 2 章の `organize_downloads.py` を書き換えましょう。`argparse` でフォルダーのパスと `--dry-run` を受け取り、`logging` で各操作を `organize.log` に書き込みます。`python organize_downloads.py . --dry-run` を実行して、ログファイルの中身を見てみましょう。
:::

:::challenge[🔥 チャレンジ]
あなたのツールに `--config` 引数を追加しましょう。JSON の設定ファイル（`dry_run`、`categories` を含む）を指定し、`argparse` の `--dry-run` オプションが設定ファイルの値を上書きできるようにします。設定ファイルを指定しないときは既定値を使います。
:::

:::key[🔑 キーワード]
**`argparse`**：コマンドライン引数を解析する標準モジュール。**位置引数**：必ず指定しなければならない引数。**`action="store_true"`**：スイッチ型のオプション。**`choices`**：入力できる値を制限する。**JSON**：よく使われる設定ファイル・データ交換の形式。**`tomllib`**：Python 3.11 以降に組み込まれた TOML 読み込みモジュール。**終了コード（exit code）**：0 は成功、0 以外は失敗。**`sys.exit()`**：終了コードを指定してプログラムを終了する。**`logging`**：ログファイルを書く標準モジュール。**レベル**：DEBUG／INFO／WARNING／ERROR／CRITICAL。**`FileHandler`／`StreamHandler`**：ファイル／画面に出力する。
:::

:::exam[🏆 章末テスト：第 8 章]
**1. プログラムがコマンドラインから引数を受け取るために、最もよく使うライブラリはどれですか？**
- [x] `argparse`
- [ ] `os`
- [ ] `input()`

**2. `add_argument("--verbose", action="store_true")` で作られる `args.verbose` の型は？**
- [x] 真偽値
- [ ] 文字列
- [ ] 整数

**3. `add_argument("--count", type=int, default=3)` の `type=int` の役割は？**
- [x] 引数の値を自動で整数に変換する
- [ ] 3 しか入力できないようにする
- [ ] 整数を文字列に変換する

**4. JSON 設定ファイルを読むとき、使う組み合わせはどれですか？**
- [x] `read_text` ＋ `json.loads`
- [ ] `read_bytes` ＋ `pickle.load`
- [ ] `json.open`

**5. Python 3.11 から組み込みで TOML を読み込めるモジュールは？**
- [x] `tomllib`
- [ ] `toml`
- [ ] `configparser`

**6. 既定値と読み込んだ設定をマージできる文はどれですか？**
- [x] `{**DEFAULTS, **loaded}`
- [ ] `DEFAULTS + loaded`
- [ ] `DEFAULTS.append(loaded)`

**7. プログラムが成功して終了するとき、終了コードは？**
- [x] 0
- [ ] 1
- [ ] 2

**8. わかりやすいエラーメッセージを表示してプログラムを終了する、最も簡単な文はどれですか？**
- [x] `raise SystemExit("フォルダーが見つかりません：downloads")`
- [ ] `print("エラー")`
- [ ] `return`

**9. ログをファイルと画面の両方に書きたいとき、どう設定しますか？**
- [x] `handlers=[FileHandler(...), StreamHandler()]`
- [ ] `print(...)`
- [ ] `logger.level = "file"`

**10. 次のうち、最も深刻なレベルのメッセージはどれですか？**
- [x] `ERROR`
- [ ] `INFO`
- [ ] `DEBUG`
:::
