---
title: 呼叫 Web API
order: 5
level: 2
minutes: 24
summary: '用 urllib 與 requests 呼叫公開 API：JSON、查詢參數、狀態碼、逾時、重試與金鑰管理。'
---

:::note[📌 本章重點]
很多資料不用自己抓：政府、氣象、交通、財經網站都提供 **Web API**（應用程式介面），用一個網址就能拿到整理好的資料。這一章學會讀懂 HTTP 與 JSON、用 `urllib` 或 `requests` 呼叫 API、處理錯誤與重試，並把金鑰藏好。`requests` 是外部套件（Thonny「工具 → 管理套件」可安裝）；本章先用內建的 `urllib`。
:::

## 5-1 HTTP 與 JSON 複習

**HTTP** 是瀏覽器和網站之間的語言。一次請求由幾個部分組成：

| 部分 | 例子 | 說明 |
| --- | --- | --- |
| 網址（URL） | `https://api.example.com/weather?city=taipei` | `?` 後面是查詢參數 |
| 方法（method） | `GET`、`POST` | GET 是「拿資料」；POST 是「送資料」 |
| 標頭（headers） | `User-Agent`、`Authorization` | 額外的說明，例如金鑰 |
| 狀態碼（status） | `200`、`404`、`500` | 伺服器回應的結果 |

常見狀態碼：

| 狀態碼 | 意思 |
| --- | --- |
| `200 OK` | 成功 |
| `400 Bad Request` | 請求參數有錯 |
| `401 Unauthorized` | 未登入或金鑰錯誤 |
| `403 Forbidden` | 沒有權限 |
| `404 Not Found` | 找不到 |
| `429 Too Many Requests` | 請求太頻繁，被限流 |
| `500`／`503` | 伺服器出錯，稍後再試 |

**JSON** 是 API 最常用的資料格式：用大括號 `{}` 表示物件，用中括號 `[]` 表示陣列，文字用雙引號包起來：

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

Python 用 `json` 模組在文字與字典之間轉換：

```python
import json

text = '{"city": "Taipei", "temperature": 24.5}'
data = json.loads(text)          # JSON 文字 → 字典
print(data["city"])

out = json.dumps(data, ensure_ascii=False)   # 字典 → JSON 文字
print(out)
```

:::tip[💡 小技巧]
`json.dumps(..., ensure_ascii=False)` 保留中文不轉成 `你`；`indent=2` 可以讓輸出變得好讀。
:::

:::warning[⚠️ 常見錯誤]
API 的 JSON 可能有很多層。先印出 `data.keys()` 或 `print(json.dumps(data, indent=2))` 看清楚結構，再逐層取值，不要亂猜。
:::

:::example[📝 例題 1：讀出嵌套的 JSON]
**題目**：給定下面的 JSON 文字，取出第一筆預報的日期與最高溫。

```json
{"city": "Taipei", "forecast": [{"date": "2026-01-05", "high": 26}, {"date": "2026-01-06", "high": 24}]}
```

**步驟**：

1. 用 `json.loads` 把文字轉成字典。
2. 用 `data["forecast"][0]` 取得第一筆。
3. 印出它的 `date` 與 `high`。

**解答**：

```python
import json

text = '{"city": "Taipei", "forecast": [{"date": "2026-01-05", "high": 26}, {"date": "2026-01-06", "high": 24}]}'
data = json.loads(text)
first = data["forecast"][0]

print(first["date"], first["high"])
```
:::

:::example[📝 例題 2：把字典寫成 JSON 字串]
**題目**：把 `{"city": "臺北", "temperature": 24.5}` 轉成 JSON 文字，並保留中文字元。

**步驟**：

1. 用 `json.dumps(資料, ensure_ascii=False)`。
2. 印出結果。

**解答**：

```python
import json

data = {"city": "臺北", "temperature": 24.5}
print(json.dumps(data, ensure_ascii=False))
```
:::

:::quiz[🧠 小測 5-1]
**1. 瀏覽器向網站「拿資料」最常用的 HTTP 方法是哪一個？**
- [x] `GET`
- [ ] `POST`
- [ ] `DELETE`

**2. 狀態碼 `404` 代表什麼？**
- [x] 找不到資源
- [ ] 成功
- [ ] 伺服器錯誤

**3. `json.loads(text)` 會把 JSON 文字變成什麼？**
- [x] Python 的字典或串列
- [ ] 一段 HTML
- [ ] 一個檔案
:::

## 5-2 用 urllib 呼叫 API

Python 內建的 `urllib` 就能發出 HTTP 請求。我們用不需要金鑰的公開服務 [Open-Meteo](https://open-meteo.com/) 的天氣 API 當例子：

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
print("溫度：", weather["temperature"])
print("風速：", weather["windspeed"])
```

拆開來看：

1. `urllib.parse.urlencode(params)` 把字典變成 `latitude=25.03&longitude=121.56...` 這樣的查詢字串。
2. `urllib.request.urlopen(url, timeout=10)` 發出 GET 請求，`timeout=10` 表示最多等 10 秒。
3. `resp.read()` 得到位元組（bytes），`.decode("utf-8")` 轉成文字，再用 `json.loads` 變成字典。

如果要加上標頭（例如自訂 `User-Agent`），可以用 `Request`：

```python
import urllib.request

req = urllib.request.Request(
    "https://api.open-meteo.com/v1/forecast?latitude=25.03&longitude=121.56&current_weather=true",
    headers={"User-Agent": "bitstudy-demo/1.0"},
)
with urllib.request.urlopen(req, timeout=10) as resp:
    print(resp.status, resp.headers.get("Content-Type"))
```

如果你裝了 `requests` 套件，同一個請求可以寫得更短：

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

:::tip[💡 小技巧]
`urlencode` 會自動處理中文字與空白。不要把查詢參數直接用字串相加，否則遇到 `&`、空格或中文就出錯。
:::

:::warning[⚠️ 常見錯誤]
`resp.read()` 回傳的是 bytes，不是文字。忘記加 `.decode("utf-8")` 就直接丟給 `json.loads`，會出現 `TypeError`。
:::

:::example[📝 例題 1：帶入城市座標查天氣]
**題目**：把 `params` 改成高雄的座標（緯度 22.63、經度 120.30），印出目前溫度。

**步驟**：

1. 把 `params` 的 `latitude` 改成 `22.63`、`longitude` 改成 `120.30`。
2. 用 `urlencode` 組出網址，呼叫 API。
3. 從 `data["current_weather"]["temperature"]` 取值。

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

:::example[📝 例題 2：用 urlencode 組出中文查詢參數]
**題目**：用 `urlencode` 把 `{"city": "臺北市", "lang": "zh"}` 變成查詢字串。

**步驟**：

1. 呼叫 `urllib.parse.urlencode(params)`。
2. 在結果前面加上 `?` 並印出。

**解答**：

```python
import urllib.parse

params = {"city": "臺北市", "lang": "zh"}
print("?" + urllib.parse.urlencode(params))
```
:::

:::quiz[🧠 小測 5-2]
**1. `urllib.parse.urlencode(params)` 的用途是什麼？**
- [x] 把字典轉成網址的查詢字串
- [ ] 把網址解碼成字典
- [ ] 發送 HTTP 請求

**2. `resp.read()` 得到的是什麼？**
- [x] bytes，要用 `.decode("utf-8")` 轉成文字
- [ ] 已經是字典
- [ ] 一個檔案路徑

**3. `urlopen(url, timeout=10)` 的 `timeout` 代表什麼？**
- [x] 最多等待回應幾秒
- [ ] 每 10 秒重試一次
- [ ] 快取 10 秒
:::

## 5-3 狀態碼、逾時與重試

呼叫 API 時，總有機會遇到：網路斷線、伺服器忙、請求太頻繁。好的程式要能處理這些情況：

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
                print(f"第 {attempt} 次失敗（HTTP {e.code}），稍後再試…")
                time.sleep(2 * attempt)
                continue
            print("這個請求本身有問題：", e.code)
            return None
        except (urllib.error.URLError, TimeoutError) as e:
            print(f"第 {attempt} 次連線失敗：{e}")
            time.sleep(2 * attempt)
    return None
```

這個函式的重點：

- **逾時（timeout）**：沒有設逾時，程式可能一直卡在等回應。
- **HTTPError** 是 `URLError` 的子類別，要先攔截。`e.code` 就是狀態碼。
- **429 與 5xx** 通常可以重試；**4xx**（除了 429）重試也沒有用，直接回報即可。
- `time.sleep(2 * attempt)` 讓每次重試的等待時間遞增，避免一直猛打別人的伺服器。

用 `requests` 時有更方便的寫法：

```python
import requests

try:
    resp = requests.get("https://api.open-meteo.com/v1/forecast?latitude=25.03&longitude=121.56&current_weather=true", timeout=10)
    resp.raise_for_status()          # 4xx／5xx 會拋出例外
    data = resp.json()
    print(data["current_weather"]["temperature"])
except requests.RequestException as e:
    print("呼叫失敗：", e)
```

:::tip[💡 小技巧]
送給別人的 API 的請求之間，至少間隔 1 秒，或在迴圈裡加上 `time.sleep(1)`。這是網路禮貌，也能避免被限流。
:::

:::warning[⚠️ 常見錯誤]
`urlopen` 遇到 4xx、5xx 會直接拋出 `HTTPError`，不是回傳一個「失敗」的回應。所以要放進 `try / except` 裡。
:::

:::example[📝 例題 1：處理 404 不重試]
**題目**：用 `fetch` 去呼叫一個不存在的網址（例如 `https://api.open-meteo.com/v1/not-found`），説明會發生什麼事。

**步驟**：

1. `urlopen` 會拋出 `HTTPError`，`e.code` 是 404。
2. 不是 429 也不是 5xx，所以印出「這個請求本身有問題：404」並回傳 `None`。
3. 不會重試。

**解答**：只印一次錯誤訊息並回傳 `None`，因為 404 重試多少次都不會變成 200。
:::

:::example[📝 例題 2：加上重試次數的常數]
**題目**：把 `fetch` 的重試次數改成模組常數 `MAX_RETRIES = 3`，並讓呼叫時可以只寫 `fetch(url)`。

**步驟**：

1. 在檔案上方加 `MAX_RETRIES = 3`。
2. 函式簽名改為 `def fetch(url: str, retries: int = MAX_RETRIES, timeout: int = 10)`。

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

:::quiz[🧠 小測 5-3]
**1. `urllib.request.urlopen` 遇到 404 會怎樣？**
- [x] 拋出 `HTTPError` 例外
- [ ] 回傳空字串
- [ ] 自動重試

**2. 哪一種情況適合重試？**
- [x] 狀態碼 429 或 500
- [ ] 狀態碼 404
- [ ] 狀態碼 401

**3. 為什麼要設定 `timeout`？**
- [x] 避免程式一直卡在等待回應
- [ ] 讓請求更慢
- [ ] 這是 `urlopen` 的必要參數
:::

## 5-4 金鑰管理與整理成表格

有些 API 需要**金鑰（API key）**。最基本的原則是：**不要把金鑰寫在程式碼裡**，尤其不要提交到 GitHub。正確的做法是放在**環境變數**：

```python
import os

api_key = os.environ.get("WEATHER_API_KEY")
if not api_key:
    raise SystemExit("請先設定環境變數 WEATHER_API_KEY")

print("金鑰長度：", len(api_key))
```

設定環境變數的方式：

- **Windows（圖形）**：開始 → 搜尋「編輯系統環境變數」→「環境變數」→ 新增使用者變數 `WEATHER_API_KEY`。
- **Windows（終端機）**：`set WEATHER_API_KEY=你的金鑰`（只對這個視窗有效）。
- **macOS／Linux**：在 `~/.zshrc` 或 `~/.bashrc` 加 `export WEATHER_API_KEY=你的金鑰`。

呼叫需要金鑰的 API 時，把金鑰放在標頭：

```python
import json
import os
import urllib.request

api_key = os.environ.get("WEATHER_API_KEY")
if not api_key:
    raise SystemExit("請先設定環境變數 WEATHER_API_KEY")

req = urllib.request.Request(
    "https://api.example.com/v1/current",
    headers={"Authorization": f"Bearer {api_key}"},
)
with urllib.request.urlopen(req, timeout=10) as resp:
    data = json.loads(resp.read().decode("utf-8"))
print(data)
```

最後，把 API 回傳的資料整理成表格（CSV）存起來：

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

print("已寫出：", out.name)
```

:::tip[💡 小技巧]
如果金鑰不小心外洩（例如貼到網路上、提交到 Git），要馬上到該服務的網站**撤銷並重新產生**一把新的，因為舊金鑰已經不能信任。
:::

:::warning[⚠️ 常見錯誤]
`.env` 這類存放金鑰的檔案，記得加進 `.gitignore`；也別把金鑰貼進截圖或聊天室。
:::

:::example[📝 例題 1：讀不到金鑰時給出清楚的訊息]
**題目**：寫一段程式，從環境變數 `WEATHER_API_KEY` 讀金鑰；讀不到時印出設定步驟的提示並結束程式。

**步驟**：

1. 用 `os.environ.get("WEATHER_API_KEY")` 取值。
2. 如果得到 `None` 或空字串，用 `raise SystemExit("提示文字")` 結束。

**解答**：

```python
import os

api_key = os.environ.get("WEATHER_API_KEY")
if not api_key:
    raise SystemExit("找不到 WEATHER_API_KEY：請在系統環境變數或 .env 檔案中設定。")
print("已讀取金鑰")
```
:::

:::example[📝 例題 2：把清單資料存成 CSV]
**題目**：把 `rows = [{"city": "臺北", "temp": 24.5}, {"city": "高雄", "temp": 28.0}]` 存成 `output/cities.csv`。

**步驟**：

1. 確認 `output` 資料夾存在（`mkdir(exist_ok=True)`）。
2. 用 `csv.DictWriter` 寫入，欄位為 `city` 與 `temp`。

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

print("已寫出：", out.name)
```
:::

:::try[🧪 試試看]
用本章的 Open-Meteo 範例，把臺北未來三天的最高溫印出來。提示：在 `params` 加上 `"daily": "temperature_2m_max"`、`"forecast_days": 3`、`"timezone": "Asia/Taipei"`，再看 `data["daily"]` 的結構。
:::

:::challenge[🔥 挑戰題]
寫一個 `weather_report.py`：讀取 3 個城市的座標，呼叫 Open-Meteo 取得目前氣溫，成功後把結果寫成 `output/weather.csv`（欄位：city、temperature、time）；任何一個城市失敗時，印出錯誤但繼續處理其他城市。
:::

:::key[🔑 名詞卡]
**HTTP**：瀏覽器與網站溝通的協定。**GET／POST**：最常用的兩種請求方法。**狀態碼**：`200` 成功、`404` 找不到、`429` 限流、`500` 伺服器錯誤。**JSON**：用大括號與中括號表示物件的文字格式。**`json.loads`／`json.dumps`**：JSON 文字與 Python 物件互轉。**`urllib.request.urlopen`**：發出請求的內建函式。**`urllib.parse.urlencode`**：把參數轉成查詢字串。**逾時（timeout）**：最多等待回應的時間。**重試（retry）**：失敗後再試一次，通常搭配遞增的等待時間。**環境變數**：放在作業系統裡、不寫在程式碼中的設定值。**API 金鑰**：呼叫需驗證的 API 時使用的密碼。
:::

:::quiz[🧠 小測 5-4]
**1. API 金鑰應該放在哪裡？**
- [x] 環境變數
- [ ] 直接寫在程式碼裡
- [ ] 提交到 GitHub

**2. 用 `urllib` 加上請求標頭，正確的寫法是？**
- [x] `urllib.request.Request(url, headers={"Authorization": ...})`
- [ ] `urlopen(url, header="Authorization")`
- [ ] `urllib.headers.add(...)`

**3. 金鑰不小心外洩時，應該做什麼？**
- [x] 立即到該服務撤銷舊金鑰並產生新的
- [ ] 繼續用，沒有關係
- [ ] 把金鑰改名就好
:::

:::exam[🏆 大測：第 5 章]
**1. HTTP 狀態碼 `200` 代表什麼？**
- [x] 成功
- [ ] 找不到
- [ ] 伺服器錯誤

**2. HTTP 狀態碼 `429` 代表什麼？**
- [x] 請求太頻繁，被限流
- [ ] 未授權
- [ ] 成功

**3. 下列哪一個是把 JSON 文字轉成 Python 字典的函式？**
- [x] `json.loads`
- [ ] `json.dumps`
- [ ] `json.parse`

**4. `urllib.parse.urlencode({"a": 1, "b": "x y"})` 大約會產生什麼？**
- [x] `a=1&b=x+y`
- [ ] `{"a": 1}`
- [ ] `https://example.com`

**5. `resp.read().decode("utf-8")` 的用途是什麼？**
- [x] 把回應的 bytes 轉成文字
- [ ] 把文字變成 bytes
- [ ] 發出 POST 請求

**6. `urlopen` 遇到 404 時會？**
- [x] 拋出 `HTTPError`
- [ ] 回傳 `None`
- [ ] 回傳空字典

**7. 哪一種狀態碼適合重試？**
- [x] 500
- [ ] 404
- [ ] 401

**8. 為什麼要設定 `timeout`？**
- [x] 避免程式永遠等下去
- [ ] 加快伺服器回應
- [ ] 這是必填參數

**9. 關於 API 金鑰，哪一項做法正確？**
- [x] 放在環境變數，程式用 `os.environ.get` 讀取
- [ ] 直接寫在程式碼的字串裡
- [ ] 上傳到公開的 repo 分享

**10. 把 API 資料轉成表格檔案，最適合用哪個模組？**
- [x] `csv`
- [ ] `urllib`
- [ ] `json`
:::
