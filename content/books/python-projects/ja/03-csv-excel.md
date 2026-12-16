---
title: CSV と Excel のレポート
order: 3
level: 2
minutes: 24
summary: 'csv と openpyxl でスプレッドシートを読み込み、絞り込み・結合・日付と金額の処理を行い、新しいレポートを書き出します。'
---

:::note[📌 この章のポイント]
オフィスでいちばんよく見かけるデータは表です。それが CSV と Excel です。この章では、`csv` と `openpyxl` を使ってスプレッドシートを読み込み、条件に合う行を選び出し、複数のレポートを結合し、日付と金額を正しく処理して、最後に新しいレポートを自動で作成します。`openpyxl` は外部パッケージなので、前の章の方法（Thonny の「ツール → パッケージを管理」）で先にインストールしてください。
:::

## 3-1 CSV ファイルの読み書き

**CSV（comma-separated values）** は、表をプレーンテキストとして保存するいちばんシンプルな形式です。1 行が 1 件のデータで、列と列の間はカンマで区切られます。Excel や Google スプレッドシートでも CSV を開けますし、`csv` モジュールで読み書きするのに何もインストールする必要はありません。

`data/sales.csv` が次のようになっているとします。

```text
date,product,amount
2026-01-05,ノート,120
2026-01-06,ボールペン,45
2026-01-07,クリアファイル,60
```

`csv.DictReader` で読み込むと、各行が 1 つの辞書になります。列名がそのままキーです。

```python
import csv
from pathlib import Path

path = Path(__file__).parent / "data" / "sales.csv"

with path.open(encoding="utf-8-sig", newline="") as f:
    reader = csv.DictReader(f)
    for row in reader:
        print(row["date"], row["product"], row["amount"])
```

CSV を書き出すときは、`csv.DictWriter` で列の順序を指定します。

```python
import csv
from pathlib import Path

rows = [
    {"date": "2026-01-05", "product": "ノート", "amount": "120"},
    {"date": "2026-01-06", "product": "ボールペン", "amount": "45"},
]

out = Path(__file__).parent / "output" / "summary.csv"
out.parent.mkdir(exist_ok=True)

with out.open("w", encoding="utf-8-sig", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=["date", "product", "amount"])
    writer.writeheader()
    writer.writerows(rows)
```

ファイルを開くときの次の 2 つの引数が大切です。

- **`newline=""`**：Python に改行の処理を任せないようにします。そうしないと、Windows で書き出した CSV に余分な空行が入ってしまいます。
- **`encoding="utf-8-sig"`**：ファイルの先頭に BOM を付けて、Windows の Excel で開いたときに文字化けしないようにします。

:::tip[💡 ヒント]
CSV を読み込む前に、まずメモ帳か Excel で一度開いてみましょう。1 行目が列名になっているか、区切り文字がカンマか（地域によっては Excel がセミコロンを使うこともあります）を確認します。
:::

:::warning[⚠️ よくある間違い]
CSV の中身はすべて文字列です。`row["amount"]` で得られるのは文字列の `"120"` なので、計算する前に `int()` か `float()` で変換するのを忘れないでください。そのままでは文字列の連結になってしまいます。
:::

:::example[📝 例題 1：データが何件あるか数える]
**問題**：`data/sales.csv` を読み込み、データの総行数（見出し行を除く）を表示しなさい。

**手順**：

1. `csv.DictReader` でファイルを読み込む。
2. `sum(1 for _ in reader)` で行数を数える。
3. 結果を表示する。

**解答**：

```python
import csv
from pathlib import Path

path = Path(__file__).parent / "data" / "sales.csv"
with path.open(encoding="utf-8-sig", newline="") as f:
    reader = csv.DictReader(f)
    count = sum(1 for _ in reader)

print("データの行数：", count)
```
:::

:::example[📝 例題 2：金額が 100 より大きい行だけを書き出す]
**問題**：`sales.csv` から `amount` が 100 より大きいデータを絞り込み、`output/over100.csv` に書き出しなさい。

**手順**：

1. `DictReader` で全行を読み込む。
2. リスト内包表記で `int(row["amount"]) > 100` の行を選ぶ。
3. `DictWriter` で新しいファイルに書き出す。

**解答**：

```python
import csv
from pathlib import Path

folder = Path(__file__).parent
with (folder / "data" / "sales.csv").open(encoding="utf-8-sig", newline="") as f:
    rows = list(csv.DictReader(f))

big = [row for row in rows if int(row["amount"]) > 100]

out = folder / "output" / "over100.csv"
out.parent.mkdir(exist_ok=True)
with out.open("w", encoding="utf-8-sig", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=["date", "product", "amount"])
    writer.writeheader()
    writer.writerows(big)

print("書き出しました：", len(big), "行")
```
:::

:::quiz[🧠 小テスト 3-1]
**1. `csv.DictReader` で読み込むと、各行は何になりますか？**
- [x] 列名をキーとする辞書
- [ ] 整数
- [ ] HTML の断片

**2. CSV を開くときに `encoding="utf-8-sig"` を使うのはなぜですか？**
- [x] Windows の Excel で開いたときに文字化けしないようにするため
- [ ] ファイルを小さくするため
- [ ] 読み込みを速くするため

**3. CSV から読み込んだ `row["amount"]` は何ですか？**
- [x] 文字列なので、計算する前に数値へ変換する必要がある
- [ ] 必ず整数
- [ ] 浮動小数点数
:::

## 3-2 openpyxl で Excel を読み書きする

CSV は便利ですが、本物の Excel ファイル（`.xlsx`）には複数のシートや書式、数式、さらにはグラフまで入れられます。`.xlsx` を読み書きするには、`openpyxl` というパッケージを使います。

```python
from pathlib import Path
from openpyxl import load_workbook

path = Path(__file__).parent / "data" / "sales.xlsx"
wb = load_workbook(path, data_only=True)
ws = wb.active

print("シート：", wb.sheetnames)
print("サイズ：", ws.max_row, "行 ×", ws.max_column, "列")

for row in ws.iter_rows(min_row=2, values_only=True):
    date, product, amount = row
    print(date, product, amount)
```

ポイントを説明します。

- `load_workbook(path, data_only=True)` は数式そのものではなく、**数式が計算された後の結果**を読み込みます。ファイルが Excel で保存されたことがない場合、数式の結果は `None` になることがあります。
- `wb.active` はデフォルトで開かれるシートです。ほかのシートは `wb["シート名"]` で取得します。
- `ws.iter_rows(min_row=2, values_only=True)` は 2 行目から（見出しを飛ばして）始まり、各セルの**値**を返します。

Excel ファイルを書き出すときは次のようにします。

```python
from pathlib import Path
from openpyxl import Workbook

wb = Workbook()
ws = wb.active
ws.title = "Summary"

ws.append(["日付", "商品", "金額"])
ws.append(["2026-01-05", "ノート", 120])
ws.append(["2026-01-06", "ボールペン", 45])

out = Path(__file__).parent / "output" / "report.xlsx"
out.parent.mkdir(exist_ok=True)
wb.save(out)
print("保存しました：", out.name)
```

1 つのセルだけを読むときは `ws["C2"].value`、または `ws.cell(row=2, column=3).value` を使います。

:::tip[💡 ヒント]
`openpyxl` は Excel の数式を計算しません。数式の結果を使いたいときは、先に Excel で開いて一度保存してから、`data_only=True` で読み込んでください。
:::

:::warning[⚠️ よくある間違い]
`load_workbook()` でファイルを開いたあと、同じファイルを Excel でも開いたまま Python を実行しないでください。`wb.save()` が失敗することがあります（ファイルがロックされているため）。
:::

:::example[📝 例題 1：Excel の各行を読み出す]
**問題**：`data/sales.xlsx` の 1 番目のシートを読み込み、2 行目から各行の日付・商品・金額を表示しなさい。

**手順**：

1. `load_workbook(path, data_only=True)` でワークブックを開く。
2. `wb.active` で 1 番目のシートを取得する。
3. `iter_rows(min_row=2, values_only=True)` で 1 行ずつ処理して表示する。

**解答**：

```python
from pathlib import Path
from openpyxl import load_workbook

path = Path(__file__).parent / "data" / "sales.xlsx"
wb = load_workbook(path, data_only=True)
ws = wb.active

for date, product, amount in ws.iter_rows(min_row=2, values_only=True):
    print(date, product, amount)
```
:::

:::example[📝 例題 2：合計を新しいシートに書き出す]
**問題**：`sales.xlsx` の金額を合計し、`report.xlsx` の `Summary` という名前のシートに「合計金額」とその合計値を書き出しなさい。

**手順**：

1. 元のワークブックを読み込み、2 行目以降の各行をたどる。
2. `amount` を `float()` で変換して合計する。
3. 新しい `Workbook` を作り、`ws.title = "Summary"` として 2 行のデータを書き込んで保存する。

**解答**：

```python
from pathlib import Path
from openpyxl import Workbook, load_workbook

path = Path(__file__).parent / "data" / "sales.xlsx"
wb_in = load_workbook(path, data_only=True)
ws_in = wb_in.active

total = 0
for row in ws_in.iter_rows(min_row=2, values_only=True):
    total += float(row[2] or 0)

wb_out = Workbook()
ws_out = wb_out.active
ws_out.title = "Summary"
ws_out.append(["項目", "値"])
ws_out.append(["合計金額", total])

out = Path(__file__).parent / "output" / "report.xlsx"
out.parent.mkdir(exist_ok=True)
wb_out.save(out)
print("合計金額：", total)
```
:::

:::quiz[🧠 小テスト 3-2]
**1. `load_workbook(path, data_only=True)` の `data_only=True` は何を意味しますか？**
- [x] 数式が計算された後の結果の値を読み込む
- [ ] 1 番目のシートだけを読み込む
- [ ] 読み取り専用で開き、保存できない

**2. 2 行目から（見出しを飛ばして）行ごとに読み込むには、どの文を使いますか？**
- [x] `ws.iter_rows(min_row=2, values_only=True)`
- [ ] `ws.iter_rows(max_row=2)`
- [ ] `ws.cell(2)`

**3. 1 つのセルの値を読むとき、正しい書き方はどれですか？**
- [x] `ws["C2"].value`
- [ ] `ws.C2.value`
- [ ] `ws.value("C2")`
:::

## 3-3 絞り込み・結合・合計

実際の仕事では、レポートはたいてい**1 か月に 1 ファイル**です。`sales-2026-01.csv`、`sales-2026-02.csv`……。1 年分の数字を出すには、それらを結合する必要があります。

```python
import csv
from collections import defaultdict
from pathlib import Path

folder = Path(__file__).parent / "data"
totals: dict[str, int] = defaultdict(int)

for path in sorted(folder.glob("sales-*.csv")):
    with path.open(encoding="utf-8-sig", newline="") as f:
        for row in csv.DictReader(f):
            totals[row["product"]] += int(row["amount"])

for product, total in sorted(totals.items(), key=lambda kv: kv[1], reverse=True):
    print(f"{product}：{total}")
```

`defaultdict(int)` の利点は、ある商品に初めて出会ったときの既定値が 0 になるので、わざわざ「なければ 0 にする」と書かなくても、そのまま `+=` できることです。

次に、結合した結果を新しい CSV に書き出します。

```python
import csv
from collections import defaultdict
from pathlib import Path

folder = Path(__file__).parent / "data"
totals: dict[str, int] = defaultdict(int)

for path in sorted(folder.glob("sales-*.csv")):
    with path.open(encoding="utf-8-sig", newline="") as f:
        for row in csv.DictReader(f):
            totals[row["product"]] += int(row["amount"])

out = folder.parent / "output" / "yearly-total.csv"
out.parent.mkdir(exist_ok=True)
with out.open("w", encoding="utf-8-sig", newline="") as f:
    writer = csv.writer(f)
    writer.writerow(["product", "total"])
    for product, total in sorted(totals.items()):
        writer.writerow([product, total])

print("書き出しました：", out.name)
```

結合するのが Excel ファイルなら、`csv.DictReader` を `load_workbook` の `iter_rows` に置き換えるだけです。

```python
from collections import defaultdict
from pathlib import Path
from openpyxl import load_workbook

folder = Path(__file__).parent / "data"
totals: dict[str, float] = defaultdict(float)

for path in sorted(folder.glob("sales-*.xlsx")):
    wb = load_workbook(path, data_only=True)
    ws = wb.active
    for row in ws.iter_rows(min_row=2, values_only=True):
        product, amount = row[1], row[2]
        if product is not None:
            totals[product] += float(amount or 0)

for product, total in sorted(totals.items()):
    print(product, round(total, 2))
```

:::tip[💡 ヒント]
まず `sorted(folder.glob(...))` のファイル名を表示して、読み込まれるファイルが本当に必要なものだけか確かめてから、結合を始めましょう。
:::

:::warning[⚠️ よくある間違い]
すべてのファイルで列の順序が同じだと決めつけないでください。`csv.DictReader`（列名で値を取る）や Excel の `row[1]` を使う前に、ファイルを開いて列の位置を確認しておくのがよいでしょう。
:::

:::example[📝 例題 1：指定した月だけを合計する]
**問題**：`sales-2026-01.csv` と `sales-2026-02.csv` だけを読み込み、この 2 か月の合計金額を表示しなさい。

**手順**：

1. 2 つのファイル名のリストを作る。
2. `DictReader` で 1 行ずつ `int(row["amount"])` を足していく。
3. 合計を表示する。

**解答**：

```python
import csv
from pathlib import Path

folder = Path(__file__).parent / "data"
total = 0

for name in ("sales-2026-01.csv", "sales-2026-02.csv"):
    with (folder / name).open(encoding="utf-8-sig", newline="") as f:
        for row in csv.DictReader(f):
            total += int(row["amount"])

print("2 か月の合計：", total)
```
:::

:::example[📝 例題 2：いちばん売れている商品を求める]
**問題**：`defaultdict` で商品ごとの合計金額を集計し、金額がいちばん大きいものを表示しなさい。

**手順**：

1. すべての `sales-*.csv` を読み込み、`totals[名前] += 金額` で積み上げる。
2. `max(totals.items(), key=lambda kv: kv[1])` で最大のものを探す。

**解答**：

```python
import csv
from collections import defaultdict
from pathlib import Path

folder = Path(__file__).parent / "data"
totals: dict[str, int] = defaultdict(int)

for path in sorted(folder.glob("sales-*.csv")):
    with path.open(encoding="utf-8-sig", newline="") as f:
        for row in csv.DictReader(f):
            totals[row["product"]] += int(row["amount"])

best = max(totals.items(), key=lambda kv: kv[1])
print("いちばん売れた商品：", best[0], best[1])
```
:::

:::quiz[🧠 小テスト 3-3]
**1. `defaultdict(int)` の利点は何ですか？**
- [x] 存在しないキーには自動的に 0 が既定値になり、そのまま足し込める
- [ ] データを自動で並べ替えてくれる
- [ ] 文字列を自動で整数に変換してくれる

**2. フォルダ内のすべての `sales-*.csv` を読み込むには、どの文を使いますか？**
- [x] `sorted(folder.glob("sales-*.csv"))`
- [ ] `folder.open("sales-*.csv")`
- [ ] `Path("sales-*.csv")`

**3. 辞書の中で値がいちばん大きい項目を探すとき、正しい書き方はどれですか？**
- [x] `max(totals.items(), key=lambda kv: kv[1])`
- [ ] `totals.max()`
- [ ] `max(totals.keys())`
:::

## 3-4 日付と金額の扱い

レポートの日付と金額を文字列のまま扱うと、思わぬ間違いが起きやすくなります。文字列の比較では `"2026-10-01"` が `"2026-2-01"` よりも前に来てしまいますし、浮動小数点数の足し算では `0.30000000000000004` のような末尾の誤差が出ることがあります。

**日付**には `datetime` モジュールの `date` オブジェクトを使いましょう。

```python
from datetime import date, datetime

d1 = date.fromisoformat("2026-01-05")          # ISO 形式：YYYY-MM-DD
d2 = datetime.strptime("2026/02/14", "%Y/%m/%d").date()  # 独自の書式

print(d2 - d1)           # 何日差か
print((d2 - d1).days)
print(d1.strftime("%Y年%m月%d日"))
```

| 書き方 | 用途 |
| --- | --- |
| `date.fromisoformat("2026-01-05")` | `YYYY-MM-DD` の文字列を日付に変換する |
| `datetime.strptime(文字列, 書式)` | 指定した書式で日付を解析する |
| `d.strftime("%Y-%m-%d")` | 日付を文字列に変換する |
| `d2 - d1` | 2 つの日付の差（`timedelta`） |

**金額**には `decimal` モジュールの `Decimal` を使い、浮動小数点数の誤差を避けましょう。

```python
from decimal import Decimal, ROUND_HALF_UP

price = Decimal("1234.567")
print(price.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))  # 1234.57

total = Decimal("0.1") + Decimal("0.2")
print(total)   # 0.3

print(0.1 + 0.2)  # 0.30000000000000004（浮動小数点数の誤差）
```

:::tip[💡 ヒント]
CSV から読み込んだ金額は文字列なので、そのまま `Decimal("123.45")` に渡せます。先に `float()` で変換しないでください。そうすると誤差がすでに生じてしまいます。
:::

:::warning[⚠️ よくある間違い]
`datetime.strptime` の書式文字列は大文字と小文字で意味が違います。`%Y` は 4 桁の年、`%m` は月、`%d` は日です。小文字の `%y` は 2 桁の年しか読みませんし、`%M` は分を表します。
:::

:::example[📝 例題 1：日付を並べ替える]
**問題**：日付文字列のリスト `["2026-10-01", "2026-2-01", "2026-01-15"]` があります。これらを `date` に変換して、古い順に並べ替えて表示しなさい。

**手順**：

1. `datetime.strptime(文字列, "%Y-%m-%d")` で各文字列を解析する（`%m`、`%d` は 1 桁も受け付けます）。
2. `sorted()` で並べ替える。
3. `strftime("%Y-%m-%d")` で表示する。

**解答**：

```python
from datetime import datetime

texts = ["2026-10-01", "2026-2-01", "2026-01-15"]
dates = [datetime.strptime(t, "%Y-%m-%d") for t in texts]

for d in sorted(dates):
    print(d.strftime("%Y-%m-%d"))
```
:::

:::example[📝 例題 2：小数を含む金額を正しく計算する]
**問題**：3 つの金額 `"19.99"`、`"0.01"`、`"5.50"` を合計し、結果を小数第 2 位で四捨五入しなさい。

**手順**：

1. 各文字列を `Decimal` に変換する。
2. `sum()` で合計する。
3. `quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)` で四捨五入する。

**解答**：

```python
from decimal import Decimal, ROUND_HALF_UP

amounts = [Decimal(x) for x in ("19.99", "0.01", "5.50")]
total = sum(amounts)
print(total.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))
```
:::

:::try[🧪 やってみよう]
自分のパソコンの `data` フォルダに、小さな CSV を 3 つ（`sales-2026-01.csv`、`sales-2026-02.csv`、`sales-2026-03.csv`）作り、それぞれに 2〜3 行のデータを入れてください。3-3 節の結合プログラムを実行し、結果が正しいか確かめましょう。
:::

:::challenge[🔥 チャレンジ]
`data/sales.xlsx` を読み込んで、商品ごと・月ごとの合計金額を計算し、結果を `output/monthly.xlsx` に書き出すプログラムを書きなさい（列：月、商品、金額）。ヒント：`date.fromisoformat` で月を取り出すか、文字列のスライス `date_text[:7]` を使います。
:::

:::key[🔑 キーワード]
**CSV**：列をカンマで区切ったプレーンテキストの表形式。**`csv.DictReader` / `DictWriter`**：列名を使って CSV を読み書きするクラス。**`newline=""`**：ファイルを開くときに付けて、余分な空行が書き出されないようにする。**`utf-8-sig`**：BOM 付きの UTF-8。Excel で文字化けせずに表示できる。**`openpyxl`**：`.xlsx` を読み書きするパッケージ。**`data_only=True`**：数式が計算された後の結果を読み込む。**`defaultdict`**：存在しないキーに自動で既定値を持つ辞書。**`Decimal`**：正確な小数型。**`strptime` / `strftime`**：文字列と日付の相互変換。
:::

:::quiz[🧠 小テスト 3-4]
**1. 金額に `float` ではなく `Decimal` を使うのはなぜですか？**
- [x] 浮動小数点数では小数の誤差が出ることがあるから
- [ ] `float` は足し算ができないから
- [ ] `Decimal` のほうが打ちやすいから

**2. `"2026-01-05"` を `date` オブジェクトに変換する、いちばん簡単な文はどれですか？**
- [x] `date.fromisoformat("2026-01-05")`
- [ ] `date("2026-01-05")`
- [ ] `"2026-01-05".date()`

**3. `datetime.strptime` の `%Y` は何を表しますか？**
- [x] 4 桁の年
- [ ] 2 桁の年
- [ ] 分
:::

:::exam[🏆 章末テスト：第 3 章]
**1. `csv.DictReader` で CSV を読むとき、1 行目（見出し行）は何になりますか？**
- [x] 各行のキー（列名）
- [ ] 最初のデータ
- [ ] 無視される行

**2. CSV を書き出すときに `newline=""` を付ける目的は何ですか？**
- [x] Windows で余分な空行が出るのを防ぐため
- [ ] ファイルを大きくするため
- [ ] カンマを自動でスラッシュに変えるため

**3. CSV から読み込んだ `row["amount"]` を合計するには、まず何をしますか？**
- [x] `int()` か `Decimal()` で数値に変換する
- [ ] Python が自動で変換するのでそのまま足す
- [ ] `len()` で長さを測る

**4. `openpyxl.load_workbook(path, data_only=True)` が読み込むのは何ですか？**
- [x] 数式が計算された後の結果の値
- [ ] 数式そのもの
- [ ] 1 番目のシートの名前だけ

**5. ワークブックの 1 番目のシートを取得できる書き方はどれですか？**
- [x] `wb.active`
- [ ] `wb.first`
- [ ] `wb[0]`

**6. `dict.get(キー, 既定値)` の説明として、正しいものはどれですか？**
- [x] キーが見つからないときに既定値を返す
- [ ] キーが見つからないと必ずエラーになる
- [ ] そのキーを削除する

**7. `defaultdict(int)` で存在しないキーの既定値は何ですか？**
- [x] 0
- [ ] None
- [ ] 空文字列

**8. 次のうち、`Decimal` の用途はどれですか？**
- [x] 金額を正確に計算する
- [ ] 乱数を生成する
- [ ] Excel を読み書きする

**9. `date.fromisoformat("2026-01-05")` はどの形式の文字列が必要ですか？**
- [x] YYYY-MM-DD
- [ ] DD/MM/YYYY
- [ ] どんな形式でもよい

**10. 日付を `date` オブジェクトに変換してから並べ替えるのはなぜですか？**
- [x] 文字列の並べ替えでは `2026-10-01` が `2026-2-01` より前に来てしまうから
- [ ] `date` の並べ替えのほうが速いから
- [ ] 文字列は並べ替えられないから
:::
