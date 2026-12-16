---
title: Web API を呼び出す
order: 5
level: 2
minutes: 24
summary: 'urllib と requests で公開 API を呼び出す：JSON、クエリパラメータ、ステータスコード、タイムアウト、リトライ、キー管理。'
---

:::note[📌 この章のポイント]
データの多くは、自分で集めなくても手に入ります。政府、気象、交通、金融などのサイトは **Web API**（アプリケーションプログラミングインターフェース）を公開していて、1 つの URL で整理されたデータを取得できます。この章では、HTTP と JSON の読み方、`urllib` や `requests` を使った API の呼び出し、エラー処理とリトライ、そしてキーを安全に隠す方法を学びます。`requests` は外部パッケージで、Thonny の「ツール → パッケージを管理」からインストールできます。この章ではまず、標準ライブラリの `urllib` を使います。
:::

## 5-1 HTTP と JSON の復習

**HTTP** は、ブラウザとウェブサイトの間でやり取りされる言葉です。1 回のリクエストは、いくつかの部分から成り立っています。

| 部分 | 例 | 説明 |
| --- | --- | --- |
| URL | `https://api.example.com/weather?city=taipei` | `?` の後ろはクエリパラメータ |
| メソッド（method） | `GET`、`POST` | GET は「データを取得する」、POST は「データを送る」 |
| ヘッダー（headers） | `User-Agent`、`Authorization` | キーなど、追加の情報 |
| ステータスコード（status） | `200`、`404`、`500` | サーバーが返した結果 |

よく使うステータスコードは次のとおりです。

| ステータスコード | 意味 |
| --- | --- |
| `200 OK` | 成功 |
| `400 Bad Request` | リクエストのパラメータに誤りがある |
| `401 Unauthorized` | 未ログイン、またはキーが間違っている |
| `403 Forbidden` | 権限がない |
| `404 Not Found` | 見つからない |
| `429 Too Many Requests` | リクエストが多すぎて、レート制限にかかった |
| `500`／`503` | サーバーのエラー。少し待ってから再試行する |

**JSON** は、API で最もよく使われるデータ形式です。波かっこ `{}` でオブジェクトを、角かっこ `[]` で配列を表し、文字列は二重引用符で囲みます：

```json
{
  "city": "Taipei",
  "temperature": 24.5,
  "rain": false,
  "forecast": [
    {"date": "2026-01-05", "high": 26},
    {"date": "2026-01-06", "high": 24}
  ]
}
```

Python では `json` モジュールを使って、文字列と辞書を相互に変換します：

```python
import json

text = '{"city": "Taipei", "temperature": 24.5}'
data = json.loads(text)          # JSON 文字列 → 辞書
print(data["city"])

out = json.dumps(data, ensure_ascii=False)   # 辞書 → JSON 文字列
print(out)
```

:::tip[💡 ヒント]
`json.dumps(..., ensure_ascii=False)` を使うと、日本語などの文字が `\uXXXX` の形に変換されず、そのまま残ります。`indent=2` を付けると出力が読みやすくなります。
:::

:::warning[⚠️ よくある間違い]
API が返す JSON は、何層もネストしていることがあります。まず `data.keys()` や `print(json.dumps(data, indent=2))` で構造を確かめてから、一段ずつ値を取り出しましょう。当てずっぽうに読むのはやめましょう。
:::

:::example[📝 例題 1：ネストした JSON を読み取る]
**問題**：次の JSON 文字列から、最初の予報の日付と最高気温を取り出しなさい。

```json
{"city": "Taipei", "forecast": [{"date": "2026-01-05", "high": 26}, {"date": "2026-01-06", "high": 24}]}
```

**手順**：

1. `json.loads` で文字列を辞書に変換する。
2. `data["forecast"][0]` で最初の 1 件を取得する。
3. その `date` と `high` を表示する。

**解答**：

```python
import json

text = '{"city": "Taipei", "forecast": [{"date": "2026-01-05", "high": 26}, {"date": "2026-01-06", "high": 24}]}'
data = json.loads(text)
first = data["forecast"][0]

print(first["date"], first["high"])
```
:::

:::example[📝 例題 2：辞書を JSON 文字列にする]
**問題**：`{"city": "臺北", "temperature": 24.5}` を JSON 文字列に変換しなさい。ただし、中国語の文字はそのまま残すこと。

**手順**：

1. `json.dumps(data, ensure_ascii=False)` を使う。
2. 結果を表示する。

**解答**：

```python
import json

data = {"city": "臺北", "temperature": 24.5}
print(json.dumps(data, ensure_ascii=False))
```
:::

:::quiz[🧠 小テスト 5-1]
**1. ブラウザがウェブサイトから「データを取得する」とき、最もよく使う HTTP メソッドはどれですか？**
- [x] `GET`
- [ ] `POST`
- [ ] `DELETE`

**2. ステータスコード `404` は何を意味しますか？**
- [x] リソースが見つからない
- [ ] 成功
- [ ] サーバーのエラー

**3. `json.loads(text)` は JSON 文字列を何に変換しますか？**
- [x] Python の辞書またはリスト
- [ ] HTML の断片
- [ ] 1 つのファイル
:::

## 5-2 urllib で API を呼び出す

Python 標準ライブラリの `urllib` だけでも HTTP リクエストを送れます。ここでは、キーが不要な公開サービス [Open-Meteo](https://open-meteo.com/) の天気 API を例に使います：

```python
import json
import urllib.parse
import urllib.request

params = {"latitude": 25.03, "longitude": 121.56, "current_weather": "true"}
query = urllib.parse.urlencode(params)
url = "https://api.open-meteo.com/v1/forecast?" + query

with urllib.request.urlopen(url, timeout=10) as resp:
    data = json.loads(resp.read().decode("utf-8"))

weather = data["current_weather"]
print("気温：", weather["temperature"])
print("風速：", weather["windspeed"])
```

分解して見てみましょう：

1. `urllib.parse.urlencode(params)` は、辞書を `latitude=25.03&longitude=121.56...` のようなクエリ文字列に変換する。
2. `urllib.request.urlopen(url, timeout=10)` で GET リクエストを送る。`timeout=10` は、最大 10 秒まで待つという意味。
3. `resp.read()` で得られるのはバイト列（bytes）で、`.decode("utf-8")` で文字列に変換し、さらに `json.loads` で辞書にする。

ヘッダーを付けたい場合（たとえば `User-Agent` を指定したい場合）は、`Request` を使います：

```python
import urllib.request

req = urllib.request.Request(
    "https://api.open-meteo.com/v1/forecast?latitude=25.03&longitude=121.56&current_weather=true",
    headers={"User-Agent": "bitstudy-demo/1.0"},
)
with urllib.request.urlopen(req, timeout=10) as resp:
    print(resp.status, resp.headers.get("Content-Type"))
```

`requests` パッケージが入っていれば、同じリクエストをもっと短く書けます：

```python
import requests

resp = requests.get(
    "https://api.open-meteo.com/v1/forecast",
    params={"latitude": 25.03, "longitude": 121.56, "current_weather": "true"},
    timeout=10,
)
resp.raise_for_status()
data = resp.json()
print(data["current_weather"]["temperature"])
```

:::tip[💡 ヒント]
`urlencode` は日本語などの文字や空白を自動で処理してくれます。クエリパラメータを文字列の足し算で組み立てると、`&` や空白、日本語が出てきたときに壊れてしまうのでやめましょう。
:::

:::warning[⚠️ よくある間違い]
`resp.read()` が返すのは文字列ではなく bytes です。`.decode("utf-8")` を付け忘れてそのまま `json.loads` に渡すと、`TypeError` になります。
:::

:::example[📝 例題 1：都市の座標を入れて天気を調べる]
**問題**：`params` を高雄の座標（緯度 22.63、経度 120.30）に変えて、現在の気温を表示しなさい。

**手順**：

1. `params` の `latitude` を `22.63`、`longitude` を `120.30` に変える。
2. `urlencode` で URL を組み立て、API を呼び出す。
3. `data["current_weather"]["temperature"]` から値を取り出す。

**解答**：

```python
import json
import urllib.parse
import urllib.request

params = {"latitude": 22.63, "longitude": 120.30, "current_weather": "true"}
url = "https://api.open-meteo.com/v1/forecast?" + urllib.parse.urlencode(params)

with urllib.request.urlopen(url, timeout=10) as resp:
    data = json.loads(resp.read().decode("utf-8"))

print(data["current_weather"]["temperature"])
```
:::

:::example[📝 例題 2：urlencode で中国語のクエリパラメータを組み立てる]
**問題**：`urlencode` を使って `{"city": "臺北市", "lang": "zh"}` をクエリ文字列にしなさい。

**手順**：

1. `urllib.parse.urlencode(params)` を呼び出す。
2. 結果の前に `?` を付けて表示する。

**解答**：

```python
import urllib.parse

params = {"city": "臺北市", "lang": "zh"}
print("?" + urllib.parse.urlencode(params))
```
:::

:::quiz[🧠 小テスト 5-2]
**1. `urllib.parse.urlencode(params)` の用途は何ですか？**
- [x] 辞書を URL のクエリ文字列に変換する
- [ ] URL をデコードして辞書にする
- [ ] HTTP リクエストを送信する

**2. `resp.read()` で得られるのは何ですか？**
- [x] bytes なので、`.decode("utf-8")` で文字列に変換する
- [ ] すでに辞書
- [ ] ファイルパス

**3. `urlopen(url, timeout=10)` の `timeout` は何を表しますか？**
- [x] 応答を待つ最大秒数
- [ ] 10 秒ごとに再試行する
- [ ] 10 秒間キャッシュする
:::

## 5-3 ステータスコード・タイムアウト・リトライ

API を呼び出すときは、ネットワークの切断、サーバーの混雑、リクエストの過多といったトラブルがつきものです。よいプログラムは、こうした状況に対処できる必要があります：

```python
import time
import urllib.error
import urllib.request


def fetch(url: str, retries: int = 3, timeout: int = 10) -> str | None:
    for attempt in range(1, retries + 1):
        try:
            with urllib.request.urlopen(url, timeout=timeout) as resp:
                return resp.read().decode("utf-8")
        except urllib.error.HTTPError as e:
            if e.code == 429 or e.code >= 500:
                print(f"{attempt} 回目の失敗（HTTP {e.code}）、少し待って再試行…")
                time.sleep(2 * attempt)
                continue
            print("このリクエスト自体に問題があります：", e.code)
            return None
        except (urllib.error.URLError, TimeoutError) as e:
            print(f"{attempt} 回目の接続失敗：{e}")
            time.sleep(2 * attempt)
    return None
```

この関数のポイント：

- **タイムアウト（timeout）**：タイムアウトを設定しないと、プログラムが応答待ちのまま止まってしまうことがあります。
- **HTTPError** は `URLError` のサブクラスなので、先に捕まえます。`e.code` がステータスコードです。
- **429 と 5xx** は通常リトライしてよく、**4xx**（429 を除く）はリトライしても無駄なので、そのままエラーを報告すれば十分です。
- `time.sleep(2 * attempt)` でリトライのたびに待ち時間を延ばし、相手のサーバーに連続で負荷をかけないようにします。

`requests` を使うと、もっと便利な書き方があります：

```python
import requests

try:
    resp = requests.get("https://api.open-meteo.com/v1/forecast?latitude=25.03&longitude=121.56&current_weather=true", timeout=10)
    resp.raise_for_status()          # 4xx／5xx なら例外が送出されます
    data = resp.json()
    print(data["current_weather"]["temperature"])
except requests.RequestException as e:
    print("呼び出しに失敗：", e)
```

:::tip[💡 ヒント]
他の人の API にリクエストを送るときは、1 秒以上間隔をあけるか、ループの中に `time.sleep(1)` を入れましょう。ネットのマナーであると同時に、レート制限を避けることにもつながります。
:::

:::warning[⚠️ よくある間違い]
`urlopen` は 4xx や 5xx に出会うと、そのまま `HTTPError` を送出します。「失敗した」という応答を返してくれるわけではありません。だから `try / except` の中に入れておく必要があります。
:::

:::example[📝 例題 1：404 はリトライしない]
**問題**：`fetch` で存在しない URL（たとえば `https://api.open-meteo.com/v1/not-found`）を呼び出したとき、何が起こるか説明しなさい。

**手順**：

1. `urlopen` が `HTTPError` を送出し、`e.code` は 404 になる。
2. 429 でも 5xx でもないので、「このリクエスト自体に問題があります：404」と表示して `None` を返す。
3. リトライはしない。

**解答**：エラーメッセージを 1 回表示して `None` を返すだけです。404 は何度リトライしても 200 にはなりません。
:::

:::example[📝 例題 2：リトライ回数を定数にする]
**問題**：`fetch` のリトライ回数をモジュール定数 `MAX_RETRIES = 3` にし、呼び出すときは `fetch(url)` とだけ書けるようにしなさい。

**手順**：

1. ファイルの先頭に `MAX_RETRIES = 3` を付け加える。
2. 関数のシグネチャを `def fetch(url: str, retries: int = MAX_RETRIES, timeout: int = 10)` に変える。

**解答**：

```python
import time
import urllib.error
import urllib.request

MAX_RETRIES = 3


def fetch(url: str, retries: int = MAX_RETRIES, timeout: int = 10) -> str | None:
    for attempt in range(1, retries + 1):
        try:
            with urllib.request.urlopen(url, timeout=timeout) as resp:
                return resp.read().decode("utf-8")
        except urllib.error.HTTPError as e:
            if e.code == 429 or e.code >= 500:
                time.sleep(2 * attempt)
                continue
            return None
        except (urllib.error.URLError, TimeoutError):
            time.sleep(2 * attempt)
    return None
```
:::

:::quiz[🧠 小テスト 5-3]
**1. `urllib.request.urlopen` が 404 に出会うとどうなりますか？**
- [x] `HTTPError` 例外を送出する
- [ ] 空の文字列を返す
- [ ] 自動でリトライする

**2. リトライすべきなのはどの場合ですか？**
- [x] ステータスコード 429 または 500
- [ ] ステータスコード 404
- [ ] ステータスコード 401

**3. なぜ `timeout` を設定するのですか？**
- [x] プログラムが応答待ちで止まり続けるのを防ぐため
- [ ] リクエストを遅くするため
- [ ] `urlopen` の必須引数だから
:::

## 5-4 キー管理と表へのまとめ

API の中には**キー（API key）**が必要なものもあります。いちばん基本の原則は、**キーをコードの中に書かないこと**、そして特に GitHub にコミットしないことです。正しいやり方は**環境変数**に置くことです：

```python
import os

api_key = os.environ.get("WEATHER_API_KEY")
if not api_key:
    raise SystemExit("まず環境変数 WEATHER_API_KEY を設定してください")

print("キーの長さ：", len(api_key))
```

環境変数の設定方法：

- **Windows（GUI）**：スタート → 「システム環境変数の編集」を検索 → 「環境変数」→ ユーザー変数 `WEATHER_API_KEY` を新規作成。
- **Windows（ターミナル）**：`set WEATHER_API_KEY=あなたのキー`（このウィンドウでのみ有効）。
- **macOS／Linux**：`~/.zshrc` または `~/.bashrc` に `export WEATHER_API_KEY=あなたのキー` を追加。

キーが必要な API を呼び出すときは、キーをヘッダーに入れます：

```python
import json
import os
import urllib.request

api_key = os.environ.get("WEATHER_API_KEY")
if not api_key:
    raise SystemExit("まず環境変数 WEATHER_API_KEY を設定してください")

req = urllib.request.Request(
    "https://api.example.com/v1/current",
    headers={"Authorization": f"Bearer {api_key}"},
)
with urllib.request.urlopen(req, timeout=10) as resp:
    data = json.loads(resp.read().decode("utf-8"))
print(data)
```

最後に、API が返したデータを表（CSV）にまとめて保存します：

```python
import csv
from pathlib import Path

rows = [
    {"date": "2026-01-05", "temperature": 24.5},
    {"date": "2026-01-06", "temperature": 22.1},
]

out = Path(__file__).parent / "output" / "weather.csv"
out.parent.mkdir(exist_ok=True)
with out.open("w", encoding="utf-8-sig", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=["date", "temperature"])
    writer.writeheader()
    writer.writerows(rows)

print("書き出しました：", out.name)
```

:::tip[💡 ヒント]
キーがうっかり漏れてしまったら（たとえばネットに貼り付けたり、Git にコミットしたり）、すぐにそのサービスのサイトで**無効化して新しいキーを発行**してください。古いキーはもう信用できません。
:::

:::warning[⚠️ よくある間違い]
`.env` のようにキーを保存するファイルは、`.gitignore` に追加するのを忘れないようにしましょう。キーをスクリーンショットやチャットに貼るのもやめましょう。
:::

:::example[📝 例題 1：キーが読み込めないときに分かりやすく知らせる]
**問題**：環境変数 `WEATHER_API_KEY` からキーを読み込むプログラムを書きなさい。読み込めないときは設定手順のヒントを表示して、プログラムを終了すること。

**手順**：

1. `os.environ.get("WEATHER_API_KEY")` で値を取り出す。
2. `None` や空文字列だった場合は、`raise SystemExit("メッセージ")` で終了する。

**解答**：

```python
import os

api_key = os.environ.get("WEATHER_API_KEY")
if not api_key:
    raise SystemExit("WEATHER_API_KEY が見つかりません：システムの環境変数か .env ファイルに設定してください。")
print("キーを読み込みました")
```
:::

:::example[📝 例題 2：リストのデータを CSV に保存する]
**問題**：`rows = [{"city": "臺北", "temp": 24.5}, {"city": "高雄", "temp": 28.0}]` を `output/cities.csv` に保存しなさい。

**手順**：

1. `output` フォルダが存在することを確認する（`mkdir(exist_ok=True)`）。
2. `csv.DictWriter` で書き込む。列は `city` と `temp`。

**解答**：

```python
import csv
from pathlib import Path

rows = [{"city": "臺北", "temp": 24.5}, {"city": "高雄", "temp": 28.0}]
out = Path(__file__).parent / "output" / "cities.csv"
out.parent.mkdir(exist_ok=True)

with out.open("w", encoding="utf-8-sig", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=["city", "temp"])
    writer.writeheader()
    writer.writerows(rows)

print("書き出しました：", out.name)
```
:::

:::try[🧪 やってみよう]
この章の Open-Meteo の例を使って、台北のこれから 3 日間の最高気温を表示してみましょう。ヒント：`params` に `"daily": "temperature_2m_max"`、`"forecast_days": 3`、`"timezone": "Asia/Taipei"` を追加し、`data["daily"]` の構造を見てみましょう。
:::

:::challenge[🔥 チャレンジ]
`weather_report.py` を書きなさい：3 つの都市の座標を読み込み、Open-Meteo を呼び出して現在の気温を取得し、成功したら結果を `output/weather.csv` に書き出す（列：city、temperature、time）。いずれかの都市で失敗したときはエラーを表示しつつ、残りの都市の処理を続けること。
:::

:::key[🔑 キーワード]
**HTTP**：ブラウザとウェブサイトがやり取りするためのプロトコル。**GET／POST**：最もよく使う 2 つのリクエストメソッド。**ステータスコード**：`200` は成功、`404` は見つからない、`429` はレート制限、`500` はサーバーエラー。**JSON**：波かっこと角かっこでオブジェクトを表す文字形式。**`json.loads`／`json.dumps`**：JSON 文字列と Python オブジェクトを相互に変換する。**`urllib.request.urlopen`**：リクエストを送る標準ライブラリの関数。**`urllib.parse.urlencode`**：パラメータをクエリ文字列に変換する。**タイムアウト（timeout）**：応答を待つ最大時間。**リトライ（retry）**：失敗したあとにもう一度試すこと。通常は待ち時間を少しずつ延ばしながら行う。**環境変数**：OS の中に置いて、コードに書かない設定値。**API キー**：認証が必要な API を呼び出すときに使うパスワード。
:::

:::quiz[🧠 小テスト 5-4]
**1. API キーはどこに置くべきですか？**
- [x] 環境変数
- [ ] コードに直接書く
- [ ] GitHub にコミットする

**2. `urllib` でリクエストヘッダーを付ける、正しい書き方はどれですか？**
- [x] `urllib.request.Request(url, headers={"Authorization": ...})`
- [ ] `urlopen(url, header="Authorization")`
- [ ] `urllib.headers.add(...)`

**3. キーがうっかり漏れてしまったとき、どうすべきですか？**
- [x] すぐにそのサービスで古いキーを無効にして、新しいキーを発行する
- [ ] そのまま使い続けて大丈夫
- [ ] キーの名前を変えるだけでよい
:::

:::exam[🏆 章末テスト：第 5 章]
**1. HTTP ステータスコード `200` は何を意味しますか？**
- [x] 成功
- [ ] 見つからない
- [ ] サーバーのエラー

**2. HTTP ステータスコード `429` は何を意味しますか？**
- [x] リクエストが多すぎて、レート制限にかかった
- [ ] 未認証
- [ ] 成功

**3. 次のうち、JSON 文字列を Python の辞書に変換する関数はどれですか？**
- [x] `json.loads`
- [ ] `json.dumps`
- [ ] `json.parse`

**4. `urllib.parse.urlencode({"a": 1, "b": "x y"})` はおおよそ何を返しますか？**
- [x] `a=1&b=x+y`
- [ ] `{"a": 1}`
- [ ] `https://example.com`

**5. `resp.read().decode("utf-8")` の用途は何ですか？**
- [x] 応答の bytes を文字列に変換する
- [ ] 文字列を bytes に変換する
- [ ] POST リクエストを送る

**6. `urlopen` が 404 に出会うとどうなりますか？**
- [x] `HTTPError` を送出する
- [ ] `None` を返す
- [ ] 空の辞書を返す

**7. リトライに適したステータスコードはどれですか？**
- [x] 500
- [ ] 404
- [ ] 401

**8. なぜ `timeout` を設定するのですか？**
- [x] プログラムが永遠に待ち続けるのを防ぐため
- [ ] サーバーの応答を速くするため
- [ ] 必須の引数だから

**9. API キーについて、正しいのはどれですか？**
- [x] 環境変数に置き、プログラムから `os.environ.get` で読み取る
- [ ] コードの文字列に直接書く
- [ ] 公開リポジトリにアップロードして共有する

**10. API のデータを表形式のファイルに変換するのに、最も適しているモジュールはどれですか？**
- [x] `csv`
- [ ] `urllib`
- [ ] `json`
:::
