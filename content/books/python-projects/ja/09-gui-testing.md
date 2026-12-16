---
title: 簡単なグラフィカルインターフェースとテスト
order: 9
level: 3
minutes: 24
summary: 'Tkinter でファイルを選び、ボタンを押し、結果を表示する小さなウィンドウを作り、pytest で中核のロジックのテストを書きます。'
---

:::note[📌 この章のポイント]
命令行を使いたい人ばかりではありません。小さなウィンドウがあれば、ツールはずっと共有しやすくなります。この章では組み込みの `tkinter` でグラフィカルインターフェースを作り、「中核のロジック」を切り出して `pytest` で自動テストを書くことで、プログラムを変更しても元の機能を壊さないようにします。`pytest` は外部パッケージなので、先に Thonny の「ツール → パッケージを管理」でインストールしてください。
:::

## 9-1 Tkinter 最初のウィンドウ

`tkinter` は Python に組み込みのグラフィカルインターフェース（GUI）ライブラリで、別にインストールする必要はありません。いちばん小さなウィンドウは次のようになります：

```python
import tkinter as tk

root = tk.Tk()
root.title("私の最初のウィンドウ")
root.geometry("400x300")

label = tk.Label(root, text="Hello, Tkinter!")
label.pack(pady=20)

root.mainloop()
```

分解して見てみましょう：

1. `root = tk.Tk()`：メインウィンドウを作ります。
2. `root.title(...)`、`root.geometry("400x300")`：タイトルとサイズを設定します。
3. `tk.Label(...)`：テキストラベル（widget）を作ります。
4. `label.pack(...)`：ラベルをウィンドウの中に置きます。`pady=20` は上下の余白です。
5. `root.mainloop()`：イベントループに入り、ユーザーの操作を待ちます。

よく使う widget：

| Widget | 用途 |
| --- | --- |
| `Label` | テキストラベル |
| `Button` | ボタン（`command=` に押したときに呼ぶ関数を指定） |
| `Entry` | 1 行の入力欄 |
| `Text` | 複数行の入力／表示エリア |
| `Frame` | 部品をまとめるためのコンテナー |

レイアウトには `.pack()`（上から下へ）や `.grid(row=, column=)`（表の形）を使えます。

:::tip[💡 ヒント]
`root.mainloop()` は必ずプログラムの最後に置きます。ウィンドウを閉じるまで、ウィンドウを開いたままにしてくれます。
:::

:::warning[⚠️ よくある間違い]
`Button` の `command=choose_file` は「関数そのもの」です。`command=choose_file()` のように括弧を付けてはいけません。括弧を付けると、ボタンを押したときではなく、ボタンを作るときにすぐ実行されてしまいます。
:::

:::example[📝 例題 1：最も基本的なウィンドウを作る]
**問題**：360×240 のウィンドウを開き、タイトルを「テストウィンドウ」にして、中央に「こんにちは」と表示するラベルを置くプログラムを書きなさい。

**手順**：

1. `root = tk.Tk()`。
2. `root.title("テストウィンドウ")`、`root.geometry("360x240")`。
3. `tk.Label(root, text="こんにちは").pack(pady=20)`、最後に `root.mainloop()`。

**解答**：

```python
import tkinter as tk

root = tk.Tk()
root.title("テストウィンドウ")
root.geometry("360x240")
tk.Label(root, text="こんにちは").pack(pady=20)
root.mainloop()
```
:::

:::example[📝 例題 2：ボタンでメッセージを表示する]
**問題**：ボタンを 1 つ追加し、押したらラベルの文字を「押しました」に変えなさい。

**手順**：

1. ラベルとボタンを作る。
2. `on_click()` という関数を書き、`label.config(text="押しました")` で文字を変える。
3. ボタンに `command=on_click` を設定する。

**解答**：

```python
import tkinter as tk

root = tk.Tk()
root.title("ボタンの例")

label = tk.Label(root, text="まだ押していません")
label.pack(pady=10)


def on_click():
    label.config(text="押しました")


tk.Button(root, text="押してね", command=on_click).pack()
root.mainloop()
```
:::

:::quiz[🧠 小テスト 9-1]
**1. Tkinter のメインウィンドウを作るには、どの文を使いますか？**
- [x] `tk.Tk()`
- [ ] `tk.Window()`
- [ ] `tk.root()`

**2. ウィンドウを開いたままにして操作を待つ関数はどれですか？**
- [x] `root.mainloop()`
- [ ] `root.show()`
- [ ] `root.wait()`

**3. `Button` の `command=` には何を入れますか？**
- [x] 関数そのもの（括弧を付けない）
- [ ] 関数の呼び出し結果
- [ ] 文字列
:::

## 9-2 ファイル選択、ボタン、結果の表示

いちばん実用的な小さなツールの画面は、「ファイルを 1 つ選ぶ → ボタンを 1 つ押す → 結果を見る」です。`filedialog` でファイルを選び、`messagebox` でメッセージを表示します：

```python
import tkinter as tk
from tkinter import filedialog, messagebox
from pathlib import Path


def choose_file() -> None:
    filename = filedialog.askopenfilename(
        title="CSV ファイルを選択",
        filetypes=[("CSV ファイル", "*.csv"), ("すべてのファイル", "*.*")],
    )
    if not filename:
        return
    path = Path(filename)
    result_label.config(text=f"選択しました：{path.name}")


root = tk.Tk()
root.title("レポートツール")
root.geometry("420x200")

tk.Button(root, text="ファイルを選択", command=choose_file).pack(pady=10)
result_label = tk.Label(root, text="ファイルが未選択です")
result_label.pack()

root.mainloop()
```

- `filedialog.askopenfilename()` はシステムのファイル選択ウィンドウを開き、**ファイルのパス文字列**を返します。ユーザーがキャンセルを押したときは空文字列 `""` を返します。
- `filetypes` で表示されるファイルの種類を制限できます。
- `messagebox.showinfo("タイトル", "メッセージ")` で通知ダイアログを表示できます。

よいやり方は、**中核のロジックを独立した関数にすること**です。画面はそれを呼び出すだけにします：

```python
def summarize(path: Path) -> str:
    """CSV を読み込み、『合計 N 件』のような要約テキストを返します。"""
    import csv

    with path.open(encoding="utf-8-sig", newline="") as f:
        rows = list(csv.DictReader(f))
    return f"合計 {len(rows)} 件のデータ"
```

こうしておけば、`summarize()` はウィンドウなしでテストできます（次の節で使います）。

:::tip[💡 ヒント]
「ファイルを読む、数を計算する、文字を作る」は普通の関数に、「ウィンドウを開く、ボタンをつなぐ」は別のファイルに置きましょう。コードが分かれていると、テストが書きやすく、エラーの原因も見つけやすくなります。
:::

:::warning[⚠️ よくある間違い]
`askopenfilename()` は空文字列を返すことがあります（ユーザーがキャンセルしたとき）。`if not filename: return` で先に確認しましょう。そうしないと、あとで空のパスでファイルを開こうとしてエラーになります。
:::

:::example[📝 例題 1：ファイル名とフォルダー名を表示する]
**問題**：ファイルを選んだあと、ラベルにファイル名とそのファイルがあるフォルダー名を表示しなさい（`Path` を使って取得する）。

**手順**：

1. `path = Path(filename)` を使う。
2. `path.name` はファイル名、`path.parent.name` はフォルダー名。
3. `result_label.config(text=...)` で更新する。

**解答**：

```python
from pathlib import Path

filename = "/home/me/documents/report.csv"
path = Path(filename)
text = f"ファイル：{path.name}（{path.parent.name} の中）"
print(text)
```
:::

:::example[📝 例題 2：ファイルを選んでいなければ計算しない]
**問題**：「計算」ボタンを押したとき、まだファイルを選んでいなければ `messagebox` で通知を表示しなさい。

**手順**：

1. 変数 `selected_path: Path | None = None` に、選んだファイルを覚えておく。
2. 計算を押したときに `if selected_path is None:` を確認し、`messagebox.showwarning("お知らせ", "先にファイルを選択してください")` を呼ぶ。
3. そうでなければ `summarize(selected_path)` を呼んでラベルを更新する。

**解答**：

```python
from pathlib import Path
from tkinter import messagebox

selected_path: Path | None = None
if selected_path is None:
    messagebox.showwarning("お知らせ", "先にファイルを選択してください")
else:
    print("計算を開始します", selected_path.name)
```
:::

:::quiz[🧠 小テスト 9-2]
**1. `filedialog.askopenfilename()` はユーザーがキャンセルを押したとき何を返しますか？**
- [x] 空文字列 `""`
- [ ] `None`
- [ ] エラーが発生する

**2. 中核のロジック（たとえば CSV を読む、計算する）を独立した関数に置くのはなぜですか？**
- [x] ウィンドウなしでテストでき、再利用もしやすいから
- [ ] ウィンドウを大きくできるから
- [ ] Tkinter の決まりだから

**3. 警告をダイアログで表示するには、何を使いますか？**
- [x] `messagebox.showwarning(...)`
- [ ] `print(...)`
- [ ] `Label(...)`
:::

## 9-3 pytest でテストを書く

プログラムをあちこち直していると、いちばん心配なのは「もともと動いていた機能が壊れてしまうこと」です。**自動テスト**とは、確認用のコードのことです。実行すると、各関数の出力が正しいかどうかを自動で確かめてくれるので、毎回手作業でひととおり確認する必要がありません。

`pytest` は最もよく使われるテストツールです（先に Thonny で `pytest` をインストールします）。きまりとして、テストは `test_` で始まるファイルに、`test_` で始まる関数として書き、中身には `assert` を使います：

```python
# report.py
def total_amounts(rows: list[dict]) -> int:
    return sum(int(row["amount"]) for row in rows)
```

```python
# test_report.py
from report import total_amounts


def test_total_amounts_basic():
    rows = [{"amount": "10"}, {"amount": "20"}]
    assert total_amounts(rows) == 30


def test_total_amounts_empty():
    assert total_amounts([]) == 0
```

実行方法：

- **端末がある場合**：プロジェクトのフォルダーで `pytest`（または `python -m pytest`）を実行します。
- **Thonny だけを使う場合**：テストファイルの最後に次を追加します：

```python
if __name__ == "__main__":
    import pytest
    raise SystemExit(pytest.main([__file__]))
```

あとは Thonny でこのテストファイルを開いて「実行」を押せば、テスト結果が表示されます。

`tmp_path` は pytest が用意する一時フォルダーで、テストの中で一時ファイルを作るのに使います（パソコンの中を散らかしません）：

```python
import csv
from pathlib import Path


def read_rows(path: Path) -> list[dict]:
    with path.open(encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def test_read_rows(tmp_path):
    path = tmp_path / "sample.csv"
    path.write_text("date,amount\n2026-01-01,100\n", encoding="utf-8")
    rows = read_rows(path)
    assert len(rows) == 1
    assert rows[0]["amount"] == "100"
```

:::tip[💡 ヒント]
1 つのテストでは 1 つのことだけを確かめ、名前には何を確かめるのかをはっきり書きます（たとえば `test_total_amounts_empty`）。テストが失敗したとき、どの機能が壊れたのかがすぐにわかります。
:::

:::warning[⚠️ よくある間違い]
テスト関数の名前が `test_` で始まっていないと、pytest はそれを実行しません。ファイル名も関数名も `test_` で始める必要があります。
:::

:::example[📝 例題 1：1 つの関数に 2 つのテストを書く]
**問題**：関数 `is_even(n)` は `n % 2 == 0` を返します。偶数のときに True、奇数のときに False を返すことを確かめるテストを 2 つ書きなさい。

**手順**：

1. `test_even.py` を作り、`is_even` をインポートする。
2. `test_is_even_true()` を書き、`assert is_even(4)` を使う。
3. `test_is_even_false()` を書き、`assert not is_even(3)` を使う。

**解答**：

```python
from report import is_even


def test_is_even_true():
    assert is_even(4)


def test_is_even_false():
    assert not is_even(3)
```
:::

:::example[📝 例題 2：tmp_path でファイル読み込みをテストする]
**問題**：`tmp_path` を使って 2 行のデータを持つ CSV を作り、`read_rows()` が 2 件読み込むことを確かめるテストを書きなさい。

**手順**：

1. `path = tmp_path / "sample.csv"`。
2. `path.write_text("date,amount\n2026-01-01,100\n2026-01-02,200\n", encoding="utf-8")`。
3. `assert len(read_rows(path)) == 2`。

**解答**：

```python
from report import read_rows


def test_read_rows_two_rows(tmp_path):
    path = tmp_path / "sample.csv"
    path.write_text("date,amount\n2026-01-01,100\n2026-01-02,200\n", encoding="utf-8")
    assert len(read_rows(path)) == 2
```
:::

:::quiz[🧠 小テスト 9-3]
**1. pytest はどの関数を自動で実行しますか？**
- [x] 名前が `test_` で始まる関数
- [ ] すべての関数
- [ ] `main()` 関数だけ

**2. テストの中で結果が正しいかどうかを確かめるには、どの文を使いますか？**
- [x] `assert`
- [ ] `print`
- [ ] `check`

**3. `tmp_path` とは何ですか？**
- [x] pytest が用意する一時フォルダーで、テスト用のファイルを作るのに使う
- [ ] 関数
- [ ] パソコンの一時フォルダーで、自分で片付ける必要がある
:::

## 9-4 テストをワークフローに組み込む

テストを書いたら、いつ実行するのでしょうか。答えは、**プログラムを変更するたび、そしてほかの人に共有する前**です。テストを習慣にしましょう：

1. まず小さな関数（中核のロジック）を 1 つ書く。
2. そのためにテストを 1〜3 個書く（正常な場合、境界の場合、エラーの場合）。
3. プログラムを変更したら、もう一度テストを実行する。すべて緑なら安心です。

**エラーの場合**もテストで確認できます。`pytest.raises` を使います：

```python
import pytest


def parse_amount(text: str) -> int:
    return int(text)


def test_parse_amount_ok():
    assert parse_amount("120") == 120


def test_parse_amount_invalid():
    with pytest.raises(ValueError):
        parse_amount("abc")
```

プロジェクトは次のようになります：

```text
organizer/
├── report.py           ← 中核のロジック（import でき、テストできる）
├── test_report.py      ← テスト
├── gui.py              ← Tkinter の画面（report.py を呼ぶだけ）
└── README.md
```

`gui.py` は「入力を受け取る、`report.py` を呼ぶ、結果を表示する」だけを担当します。`test_report.py` は `report.py` だけをテストするので、ウィンドウを開く必要はありません。

:::tip[💡 ヒント]
小さなワークフロー：**1 行直す → テストを実行する → 緑になったら続ける**。大量に書き終えてからまとめて実行するのはやめましょう。そのときでは、どの段階で間違えたのかがわかりにくくなります。
:::

:::warning[⚠️ よくある間違い]
テストを通すためにテストを甘くしないでください（たとえば `assert` を消すなど）。テストが失敗するのは、たいていプログラムに問題があるからです。まず原因を探しましょう。
:::

:::example[📝 例題 1：例外を投げる場合をテストする]
**問題**：`parse_amount("abc")` が `ValueError` を投げることを確かめるテストを書きなさい。

**手順**：

1. `with pytest.raises(ValueError):` で呼び出しを囲む。
2. その中で `parse_amount("abc")` を呼ぶ。

**解答**：

```python
import pytest


def test_parse_amount_invalid():
    with pytest.raises(ValueError):
        parse_amount("abc")
```
:::

:::example[📝 例題 2：Thonny でテストファイルを実行する]
**問題**：端末を開きたくないとき、Thonny で `test_report.py` をどう実行すればよいですか？

**手順**：

1. テストファイルの最後に `if __name__ == "__main__": import pytest; raise SystemExit(pytest.main([__file__]))` を追加する。
2. Thonny でそのテストファイルを開き、「実行」を押す。
3. 下の Shell にテスト結果（いくつ passed か）が表示される。

**解答**：

```python
if __name__ == "__main__":
    import pytest
    raise SystemExit(pytest.main([__file__]))
```
:::

:::try[🧪 やってみよう]
第 3 章で書いた `total_amounts()` にテストを 3 つ書きましょう：正常な合計、空のリストで 0 を返すこと、数値以外のものが含まれると `ValueError` を投げること。Thonny でテストファイルを実行し、3 つとも通ることを確かめましょう。
:::

:::challenge[🔥 チャレンジ]
第 2 章の `plan_moves()` にテストを書きましょう：`tmp_path` でファイルをいくつか作り、返ってくるリストの数と移動先のパスが正しいかを確かめます。
:::

:::key[🔑 キーワード]
**Tkinter**：Python に組み込みのグラフィカルインターフェースライブラリ。**widget**：ウィンドウの中の部品（Label、Button、Entry…）。**`mainloop()`**：ウィンドウを開いたままにするイベントループ。**`filedialog.askopenfilename`**：ファイル選択ウィンドウを開く。**`messagebox`**：通知ダイアログを表示する。**pytest**：よく使われるテストフレームワーク。**`assert`**：テストの中のアサーション。**`tmp_path`**：pytest が用意する一時フォルダーの fixture。**`pytest.raises`**：あるコードが指定した例外を投げることを確かめる。
:::

:::quiz[🧠 小テスト 9-4]
**1. `parse_amount("abc")` が `ValueError` を投げることをテストするには、どの書き方を使いますか？**
- [x] `with pytest.raises(ValueError): parse_amount("abc")`
- [ ] `assert parse_amount("abc") == ValueError`
- [ ] `try: parse_amount("abc")`

**2. よいプロジェクトのファイル構成では、中核のロジックはどこに置きますか？**
- [x] 独立したモジュールにする（たとえば `report.py`）。import もテストもできる
- [ ] `gui.py` の一番奥のほうに書く
- [ ] README に書く

**3. テストが失敗したときの正しいやり方は？**
- [x] プログラムのどこが間違っているかを見つけて直す
- [ ] `assert` を消す
- [ ] 気にしない
:::

:::exam[🏆 章末テスト：第 9 章]
**1. Python に組み込みのグラフィカルインターフェースライブラリはどれですか？**
- [x] `tkinter`
- [ ] `pyside`
- [ ] `electron`

**2. メインウィンドウを作るのはどの文ですか？**
- [x] `root = tk.Tk()`
- [ ] `root = tk.Window()`
- [ ] `tk.create_window()`

**3. ウィンドウを開いたままにしてユーザーの操作を待つのはどれですか？**
- [x] `root.mainloop()`
- [ ] `root.close()`
- [ ] `root.update`

**4. `Button(root, text="OK", command=on_click)` の `command` には何を入れますか？**
- [x] 関数そのもの（括弧を付けない）
- [ ] `on_click()`
- [ ] 文字列 `"on_click"`

**5. ユーザーがファイル選択をキャンセルしたとき、`filedialog.askopenfilename()` は何を返しますか？**
- [x] 空文字列
- [ ] None
- [ ] エラーになる

**6. テストファイルとテスト関数の命名の決まりは？**
- [x] `test_` で始まる
- [ ] `check_` で始まる
- [ ] `main_`

**7. テストの中で関数の戻り値が正しいことを確かめる文は？**
- [x] `assert`
- [ ] `print`
- [ ] `return`

**8. `tmp_path` fixture の用途は？**
- [x] 一時フォルダーを提供し、テストの中でファイルを作れるようにする
- [ ] テスト結果を保存する
- [ ] ウィンドウを閉じる

**9. 「ある呼び出しが ValueError を投げる」ことをテストしたいとき、何を使いますか？**
- [x] `pytest.raises(ValueError)`
- [ ] `assert ValueError`
- [ ] `except ValueError`

**10. 中核のロジックと GUI を分けるのはなぜですか？**
- [x] 中核のロジックを独立してテストでき、プログラムも保守しやすいから
- [ ] Tkinter は関数をサポートしていないから
- [ ] ウィンドウをきれいに見せるため
:::
