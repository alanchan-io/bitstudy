---
title: 統合プロジェクト：個人向けの自動レポートパイプライン
order: 10
level: 3
minutes: 26
summary: '第 1 章から第 9 章までのテクニックを組み合わせます：データを取得し、整理し、レポートを作り、要約を送り、毎日自動で実行できる小さな助っ人にまとめ上げます。'
---

:::note[📌 この章のポイント]
最終章は、全体をまとめる統合プロジェクトです：**個人向けの自動レポートパイプライン**。本書で学んだことを一本につなげます——API を呼び出し（第 5 章）、データを整理し（第 4 章）、CSV レポートを書き出し（第 3 章）、要約メールを送り（第 7 章）、コマンドライン引数とログを付け加え（第 8 章）、最後に毎日スケジュールで自動実行します（第 7 章）。
:::

## 10-1 パイプライン設計：4 つのステップ

**パイプライン（pipeline）** とは、データが取得元から結果に至るまで流れていく一連の処理のことです。この「毎日の天気要約」は 4 つのステップに分けられます：

| ステップ | やること | 入力 | 出力 | 学んだ章 |
| --- | --- | --- | --- | --- |
| 1. 取得（fetch） | 天気 API を呼び出す | 都市の座標 | JSON データ | 第 5 章 |
| 2. 整理（clean） | 列を選び、型を変換し、重複を除く | JSON データ | 辞書のリスト | 第 4 章 |
| 3. レポート（report） | CSV と要約テキストを書き出す | 辞書のリスト | `output/weather.csv` | 第 3 章 |
| 4. 送信（send） | 要約メールを送る | レポートと要約 | 受信箱 | 第 7 章 |

プロジェクトのフォルダー構成は次のようになります：

```text
daily_report/
├── config.json      ← 座標、宛先、有効／無効の切り替え
├── pipeline.py      ← メインプログラム（4 ステップの流れ）
├── test_pipeline.py ← テスト
└── output/          ← レポートの出力先
```

メインプログラムの骨組みでは、4 つのステップを 4 つの関数として書き、`main()` でつなぎます：

```python
def fetch(config: dict) -> dict:
    """ステップ 1：API から生データを取得します。"""
    ...


def clean(raw: dict) -> list[dict]:
    """ステップ 2：生データを整えて、きれいなリストにします。"""
    ...


def build_report(records: list[dict], out_path) -> None:
    """ステップ 3：リストを CSV に書き出します。"""
    ...


def send_summary(records: list[dict], config: dict) -> None:
    """ステップ 4：要約を送信します。"""
    ...


def main() -> None:
    config = load_config()
    raw = fetch(config)
    records = clean(raw)
    build_report(records, out_path)
    send_summary(records, config)
```

それぞれの関数は 1 つのことだけを行い、入力と出力がはっきりしています。これこそ第 1 章から第 9 章までずっと練習してきた「ステップに分ける」ことです。

:::tip[💡 ヒント]
パイプラインを書く前に、紙の上に「データはどんな形か」を絵にしてみましょう：ステップ 1 の出力はどんな形？ステップ 2 は何をステップ 3 に渡す？各ステップの入力と出力を書き出せば、プログラムは自然に形になっていきます。
:::

:::warning[⚠️ よくある間違い]
4 つのステップをすべて `main()` という 1 つの大きな関数に書いてはいけません。分けて書けば読みやすいだけでなく、各ステップを個別にテストすることもできます（第 9 章）。
:::

:::example[📝 例題 1：もう一つのパイプラインを分解する]
**問題**：「毎朝、ダウンロードフォルダーにあるファイルの統計をメールで送る」を 4 つのステップに分けなさい。

**手順**：

1. 取得：ダウンロードフォルダーにあるファイルを一覧にする（第 2 章）。
2. 整理：件数と合計サイズを集計し、種類ごとにグループ分けする（第 2 章）。
3. レポート：`stats.csv` に書き出す（第 3 章）。
4. 送信：要約メールを送る（第 7 章）。

**解答**：fetch（ファイル一覧）→ clean（集計・グループ分け）→ report（CSV を書き出す）→ send（メールを送る）。
:::

:::example[📝 例題 2：パイプラインのまちがった設計を見つける]
**問題**：アミが「メール送信」を `clean()` の中に書いてしまうと、どんな問題が起きますか？

**手順**：

1. `clean()` の責任はデータを整理することだけで、メール送信のような外部への副作用を持ってはいけない。
2. `clean()` をテストするたびに、本当にメールが 1 通送られてしまって困る。
3. メール送信が失敗すると、整理まで失敗してしまう。

**解答**：各ステップは 1 つのことだけを行うべきです。メール送信は独立した `send_summary()` のステップに置きます。
:::

:::quiz[🧠 小テスト 10-1]
**1. 「レポートパイプライン」の 4 つのステップは、どの順番が正しいですか？**
- [x] 取得 → 整理 → レポート → 送信
- [ ] 送信 → 取得 → レポート → 整理
- [ ] 整理 → 送信 → 取得 → レポート

**2. なぜ各ステップを独立した関数として書くのですか？**
- [x] 読みやすく、テストしやすく、個別に差し替えられるから
- [ ] プログラムの実行が速くなるから
- [ ] Python の決まりだから

**3. `clean()` 関数の中に出てきてはいけないのはどれですか？**
- [x] メール送信やファイル書き込みなど、副作用のある動作
- [ ] データの型変換
- [ ] データ行の絞り込み
:::

## 10-2 データの取得と整理

**第 1 ステップ：取得。** このステップでは外の世界とやり取りします：API を呼び出したり、ファイルやウェブページを読んだりします。この例では、ローカルの JSON ファイルで API の応答を模擬します：

```json
{
  "city": "Taipei",
  "list": [
    {"date": "2026-01-05", "temp": 24.5},
    {"date": "2026-01-06", "temp": 22.1},
    {"date": "2026-01-06", "temp": 22.1},
    {"date": "2026-01-07", "temp": null}
  ]
}
```

**第 2 ステップ：整理。** 実際のデータには必ず問題があります：重複、欠損値、型の違い。`clean()` の責任は、それをきれいで一貫したリストに変えることです：

```python
def clean(raw: dict) -> list[dict]:
    """生の JSON を、重複を除いて並べ替えたきれいなリストにします。"""
    cleaned: dict[str, dict] = {}
    for item in raw.get("list", []):
        date = item.get("date")
        temp = item.get("temp")
        if not date or temp is None:
            continue
        cleaned[str(date)] = {"date": str(date), "temp": float(temp)}
    return [cleaned[d] for d in sorted(cleaned)]
```

上の例のデータを `clean()` に通すと、次のようになります：

- `2026-01-07` の `temp` は `null`（Python の `None`）→ スキップ。
- `2026-01-06` は 2 回現れる → 辞書は日付をキーにするので、自動的に重複が除かれる。
- `sorted(cleaned)` で順番に並べる。

実際に API を呼び出すときの `fetch()` は、第 5 章で学んだ書き方そのままです：

```python
import json
import urllib.parse
import urllib.request

def fetch(config: dict) -> dict:
    params = {
        "latitude": config["latitude"],
        "longitude": config["longitude"],
        "daily": "temperature_2m_max",
        "timezone": "Asia/Taipei",
        "forecast_days": 3,
    }
    url = "https://api.open-meteo.com/v1/forecast?" + urllib.parse.urlencode(params)
    with urllib.request.urlopen(url, timeout=15) as resp:
        return json.loads(resp.read().decode("utf-8"))
```

:::tip[💡 ヒント]
開発の段階では、まず「偽の API 応答」を JSON ファイルとして保存し（fixture と呼びます）、`clean()` をオフラインでテストできるようにしましょう。論理が正しいと確認できてから、本物の `fetch()` に差し替えます。
:::

:::warning[⚠️ よくある間違い]
`temp` は整数の `24` のこともあれば、小数の `24.5` のこともあり、`None` のこともあります。型を変換する前に必ず `None` を確認しましょう。そうしないと `float(None)` でエラーになります。
:::

:::example[📝 例題 1：欠損値と重複を整理する]
**問題**：`raw = {"list": [{"date": "2026-01-01", "temp": 20}, {"date": "2026-01-01", "temp": 21}, {"date": "2026-01-02", "temp": None}]}` を `clean()` に通すと、何件残りますか？

**手順**：

1. 1 件目の `2026-01-01` → 辞書に入れる。
2. 2 件目も同じ日付 → 前のものを上書きする（残る気温は 21）。
3. 3 件目は `temp` が `None` → スキップ。

**解答**：1 件だけ残ります：`[{"date": "2026-01-01", "temp": 21.0}]`。
:::

:::example[📝 例題 2：エラーに強い変換にする]
**問題**：`temp` が文字列の `"N/A"` だと、`float("N/A")` はエラーになります。安全に変換できるように書き直しなさい。

**手順**：

1. `try: temp = float(temp) except (TypeError, ValueError): continue` を使う。
2. 変換に失敗したらその行をスキップする。

**解答**：

```python
def to_float(value):
    try:
        return float(value)
    except (TypeError, ValueError):
        return None
```
:::

:::quiz[🧠 小テスト 10-2]
**1. `clean()` が `temp` は `None` だと気づいたとき、どうすべきですか？**
- [x] その行をスキップする（または妥当な既定値を入れる）
- [ ] そのまま `float(None)` する
- [ ] プログラム全体を停止する

**2. なぜ「日付を辞書のキーにする」だけで重複を除けるのですか？**
- [x] 同じキーでは最後の値だけが残るから
- [ ] 辞書は自動で並べ替えられるから
- [ ] 辞書は重複したキーを持てず、エラーになるから

**3. 開発の段階で「偽の API 応答」を使う利点は何ですか？**
- [x] オフラインで安定して、整理の論理をテストできる
- [ ] プログラムの実行が遅くなる
- [ ] clean() を書かなくてよくなる
:::

## 10-3 レポートの作成と要約の送信

**第 3 ステップ：レポート。** 整理したリストを CSV に書き出し、ついでに使いやすい要約テキストも作ります：

```python
import csv
from pathlib import Path


def build_report(records: list[dict], out_path: Path) -> None:
    out_path.parent.mkdir(exist_ok=True)
    with out_path.open("w", encoding="utf-8-sig", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=["date", "temp"])
        writer.writeheader()
        writer.writerows(records)


def summary_text(records: list[dict]) -> str:
    if not records:
        return "今日はデータがありません。"
    avg = sum(r["temp"] for r in records) / len(records)
    hottest = max(records, key=lambda r: r["temp"])
    return (
        f"合計 {len(records)} 件、平均 {avg:.1f} 度、"
        f"最高 {hottest['temp']} 度（{hottest['date']}）。"
    )
```

`f"{avg:.1f}"` の書き方に注目してください：数値を小数点以下 1 桁に整形します。これは f-string の書式指定です。

**第 4 ステップ：送信。** 要約に添付ファイルを付けて自分宛てに送ります（第 7 章の `smtplib`）：

```python
import os
import smtplib
from email.message import EmailMessage
from pathlib import Path


def send_summary(records: list[dict], report_path: Path) -> None:
    sender = os.environ.get("MAIL_USERNAME")
    password = os.environ.get("MAIL_PASSWORD")
    if not sender or not password:
        print("メール送信用の環境変数が未設定なので、送信をスキップします。")
        return

    msg = EmailMessage()
    msg["Subject"] = "毎日の天気要約"
    msg["From"] = sender
    msg["To"] = sender
    msg.set_content(summary_text(records))
    msg.add_attachment(
        report_path.read_bytes(),
        maintype="text",
        subtype="csv",
        filename=report_path.name,
    )

    with smtplib.SMTP_SSL("smtp.gmail.com", 465) as server:
        server.login(sender, password)
        server.send_message(msg)
    print("要約を送信しました")
```

:::tip[💡 ヒント]
`f"{avg:.1f}"` は小数第 1 位に四捨五入します。`f"{n:,}"` は 3 桁ごとにカンマを付けます（`1,234`）。`f"{x=}"` はデバッグのときに便利で、変数名と値を表示してくれます。
:::

:::warning[⚠️ よくある間違い]
「メール送信」はパイプライン全体でいちばん失敗しやすいステップです（ネットワーク、パスワード、ブロックなど）。テストのときはまだ送信しないでください：`send_summary` を `print(summary_text(records))` だけに変えてもかまいません。
:::

:::example[📝 例題 1：f-string で要約を作る]
**問題**：`records = [{"date": "2026-01-05", "temp": 24.5}, {"date": "2026-01-06", "temp": 22.1}]` のとき、`summary_text(records)` が返す文字列を書きなさい。

**手順**：

1. 件数は 2、平均は `(24.5 + 22.1) / 2 = 23.3`。
2. 最高は 24.5（日付 `2026-01-05`）。
3. f-string に当てはめる：`合計 2 件、平均 23.3 度、最高 24.5 度（2026-01-05）。`

**解答**：`合計 2 件、平均 23.3 度、最高 24.5 度（2026-01-05）。`
:::

:::example[📝 例題 2：データがないときの要約]
**問題**：`records` が空のリストのとき、`summary_text()` は何を返すべきですか？

**手順**：

1. 関数の先頭に `if not records: return "今日はデータがありません。"` を入れる。
2. そうでないときだけ平均を計算する。

**解答**：「今日はデータがありません。」を返します。同時に、ゼロで割るエラーも防げます。
:::

:::quiz[🧠 小テスト 10-3]
**1. `f"{avg:.1f}"` の `.1f` は何を表しますか？**
- [x] 小数点以下 1 桁の浮動小数点数形式
- [ ] 1 を掛ける
- [ ] 数字を文字列にする

**2. 平均を計算する前に `if not records` を確認するのはなぜですか？**
- [x] ゼロで割るのを防ぐため（空リストの長さは 0）
- [ ] そのほうが速いから
- [ ] 特に理由はない

**3. パイプラインをテストするとき、「メール送信」のステップはどう扱うのがよいですか？**
- [x] まだ送信せず、要約テキストを表示するだけにする
- [ ] 必ず本当に自分宛てに送る
- [ ] メール送信のコードを削除する
:::

## 10-4 パッケージ化して共有し、毎日自動実行する

ツールができたら、最後のステップは**パッケージ化**です：ほかの人（または未来の自分）に使い方を伝え、毎日自動で実行できるようにします。

よい `README.md` には、少なくとも次のことが必要です：

```text
# 毎日の天気要約ツール

### このツールの役割
気象 API を読み込み、毎日の天気の CSV レポート（output/weather.csv）を作り、要約を自分宛てに送ります。

### 実行前の準備
1. パッケージをインストール：requests（または標準の urllib をそのまま使う）
2. 環境変数 MAIL_USERNAME、MAIL_PASSWORD を設定する

### 実行方法
python pipeline.py
```

**`requirements.txt`** は、このプロジェクトに必要なパッケージを記録するファイルです：

```text
requests
pytest
```

ほかの人があなたのプロジェクトを受け取ったら、`pip install -r requirements.txt` を実行するだけで環境を整えられます。

**毎日の自動実行**（第 7 章で学んだ道具）：

- **Windows**：タスク スケジューラ → 基本タスクの作成 → 毎日 → 08:00 → プログラムの開始 → `python.exe` のパスを入力し、引数に `pipeline.py` のフルパス、開始位置にプロジェクトのフォルダーを入力します。
- **macOS／Linux**：`crontab -e` に `0 8 * * * cd /あなたの/daily_report && python3 pipeline.py` を追加します。
- **ポイント**：プログラムの中のパスは `Path(__file__).parent` から組み立て、現在の作業フォルダーに依存しないようにします。

`.py` ファイルを Python を知らない人に渡したいときは、Windows の実行ファイルにパッケージ化することもできます（たとえば `pyinstaller` を使う——発展的な内容なので、本書の範囲外です）。

:::tip[💡 ヒント]
共有する前に、「きれいな」パソコン（または新しい仮想環境）で README の手順を最初から実行してみましょう。足りないものがあれば、README に何を補うべきかがわかります。
:::

:::warning[⚠️ よくある間違い]
自分の `config.json` にあるパスワード、API キー、環境変数を一緒にパッケージ化して共有してはいけません。共有する前にファイルの内容を一度確認しましょう。
:::

:::example[📝 例題 1：README の 3 つの段落を書く]
**問題**：使いやすい README には、少なくともどの 3 つの段落が必要ですか？

**手順**：

1. このツールは何をするか。
2. 実行前の準備（パッケージ、環境変数）。
3. 実行方法（コマンド）と、出力がどこにあるか。

**解答**：用途の説明、インストールの準備、実行方法（出力先を含む）。
:::

:::example[📝 例題 2：requirements.txt の形式]
**問題**：プロジェクトで `requests` と `pytest` を使っているとき、`requirements.txt` の内容を書きなさい。

**手順**：

1. 1 行に 1 つのパッケージ名。
2. バージョンは書かなくてもよい。

**解答**：

```text
requests
pytest
```
:::

:::try[🧪 やってみよう]
第 1 章から第 9 章までの小道具をどれか 1 つ選び、`README.md` と `requirements.txt` を加えて、古い仮想環境で README の手順どおりにもう一度実行してみましょう。
:::

:::challenge[🔥 チャレンジ]
「毎日の天気要約」パイプラインを完成させましょう：`pipeline.py`（`fetch`、`clean`、`build_report`、`summary_text`、`send_summary` を含む）、`test_pipeline.py`（`clean` と `summary_text` のテスト）、`config.json`、`README.md` を書きます。`python pipeline.py` を実行して `output/weather.csv` を作り、要約テキストが正しいことを確認します。
:::

:::key[🔑 キーワード]
**パイプライン（pipeline）**：データが取得元から結果まで流れる、一連の処理ステップ。**取得（fetch）**：外部の取得元からデータを取ってくること。**整理（clean）**：型を変換し、重複を除き、欠損値を補うこと。**レポート（report）**：データをファイルに書き出すこと。**送信（send）**：要約や通知を送ること。**fixture**：開発とテストに使う固定のサンプルデータ。**`requirements.txt`**：プロジェクトに必要なパッケージの一覧。**README.md**：ツールの用途、準備、実行方法の説明。
:::

:::quiz[🧠 小テスト 10-4]
**1. README には少なくともどの 3 つのことをはっきり書きますか？**
- [x] 用途、準備、実行方法
- [ ] 好きな色、作者の身長、夕食は何か
- [ ] 実行方法だけ

**2. ほかの人があなたのプロジェクトを受け取ったとき、必要なパッケージをインストールするコマンドは？**
- [x] `pip install -r requirements.txt`
- [ ] `python requirements.txt`
- [ ] `pytest install`

**3. プロジェクトを共有する前に、必ず確認すべきことは？**
- [x] パスワードやキーも一緒に共有していないか
- [ ] ファイル名がかっこいいか
- [ ] コードにコメントがたくさんあるか
:::

:::exam[🏆 章末テスト：第 10 章]
**1. レポートパイプラインの最初のステップは何ですか？**
- [x] データを取得する
- [ ] 要約を送信する
- [ ] CSV を書き出す

**2. パイプラインの「整理」ステップの責任は何ですか？**
- [x] 型の変換、重複の除去、欠損値の処理
- [ ] メールを送る
- [ ] ウィンドウを作る

**3. `clean()` 関数がしてはいけないことは？**
- [x] メール送信やファイル書き込みなどの副作用
- [ ] `None` の確認
- [ ] `float` への変換

**4. `float("N/A")` を実行するとどうなりますか？**
- [x] `ValueError` が投げられる
- [ ] 0 を返す
- [ ] `None` を返す

**5. `f"{avg:.1f}"` の役割は？**
- [x] 小数点以下 1 桁に整形する
- [ ] 数字を 1 で割る
- [ ] 整数に変換する

**6. 空のリストで平均を計算しようとすると、どうなる可能性がありますか？**
- [x] ゼロで割る（`ZeroDivisionError`）
- [ ] 何も起きない
- [ ] 自動的に 0 を返す

**7. プロジェクトに必要なパッケージの一覧は、どのファイルに置きますか？**
- [x] `requirements.txt`
- [ ] `README.md`
- [ ] `config.json`

**8. Windows で毎日自動実行するのに最も適したツールは？**
- [x] タスク スケジューラ
- [ ] エクスプローラー
- [ ] 電卓

**9. スケジュール実行で `Path(__file__).parent` を使ってパスを組み立てるのはなぜですか？**
- [x] スケジュール実行のバックグラウンドでは、作業ディレクトリが手動実行のときと違うことがあるから
- [ ] そのほうが速いから
- [ ] 決まりだから

**10. プロジェクトを共有する前に、きれいな環境で README どおりにもう一度実行する目的は何ですか？**
- [x] ほかの人がやっても成功することを確かめ、README に足りないものを探す
- [ ] パソコンを速くする
- [ ] ファイルサイズを増やす
:::
