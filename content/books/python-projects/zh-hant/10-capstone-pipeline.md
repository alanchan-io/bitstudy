---
title: 整合專案：個人自動化報告管線
order: 10
level: 3
minutes: 26
summary: '把前九章的技巧組合起來：取得資料、清理、產生報表、寄出摘要，並打包成每天自動執行的小幫手。'
---

:::note[📌 本章重點]
最後一章是一個完整的整合專案：**個人自動化報告管線**。它把全書學過的東西串在一起——呼叫 API（第 5 章）、清理資料（第 4 章）、寫出 CSV 報表（第 3 章）、寄出摘要信（第 7 章）、加上命令列參數與記錄（第 8 章），最後用排程每天自動執行（第 7 章）。
:::

## 10-1 管線設計：四步流程

**管線（pipeline）** 是指資料從來源一路流到結果的過程。我們的「每日天氣摘要」可以分成四步：

| 步驟 | 做什麼 | 輸入 | 輸出 | 學過的章 |
| --- | --- | --- | --- | --- |
| 1. 取得（fetch） | 呼叫天氣 API | 城市座標 | JSON 資料 | 第 5 章 |
| 2. 清理（clean） | 挑欄位、轉型別、去重 | JSON 資料 | 字典清單 | 第 4 章 |
| 3. 報表（report） | 寫出 CSV 與摘要文字 | 字典清單 | `output/weather.csv` | 第 3 章 |
| 4. 送出（send） | 寄出摘要信 | 報表與摘要 | 收件匣 | 第 7 章 |

專案的資料夾可以長這樣：

```text
daily_report/
├── config.json      ← 座標、收件人、開關
├── pipeline.py      ← 主程式（四步流程）
├── test_pipeline.py ← 測試
└── output/          ← 報表輸出
```

主程式的骨架把四個步驟寫成四個函式，再用 `main()` 串起來：

```python
def fetch(config: dict) -> dict:
    """第 1 步：向 API 取得原始資料。"""
    ...


def clean(raw: dict) -> list[dict]:
    """第 2 步：把原始資料整理成乾淨的清單。"""
    ...


def build_report(records: list[dict], out_path) -> None:
    """第 3 步：把清單寫成 CSV。"""
    ...


def send_summary(records: list[dict], config: dict) -> None:
    """第 4 步：寄出摘要。"""
    ...


def main() -> None:
    config = load_config()
    raw = fetch(config)
    records = clean(raw)
    build_report(records, out_path)
    send_summary(records, config)
```

每個函式只做一件事、輸入輸出清楚，這就是前九章一直在練的「拆解步驟」。

:::tip[💡 小技巧]
寫管線之前，先在紙上畫出「資料長什麼樣」：第 1 步的輸出長什麼縣子？第 2 步要拿什麼餵第 3 步？把每一步的輸入輸出寫下來，程式就自然成形。
:::

:::warning[⚠️ 常見錯誤]
不要把四個步驟全部寫在 `main()` 一個大函式裡。分開寫，除了好讀，也才能單獨測試每一步（第 9 章）。
:::

:::example[📝 例題 1：拆解另一個管線]
**題目**：把「每天早上寄一份下載資料夾的檔案統計」拆成四步。

**步驟**：

1. 取得：列出下載資料夾裡的檔案（第 2 章）。
2. 清理：統計數量、總大小，依類型分組（第 2 章）。
3. 報表：寫成 `stats.csv`（第 3 章）。
4. 送出：寄出摘要信（第 7 章）。

**解答**：fetch（列檔）→ clean（統計分組）→ report（寫 CSV）→ send（寄信）。
:::

:::example[📝 例題 2：找出管線的錯誤設計]
**題目**：小明把「寄信」寫在 `clean()` 裡面，會有什麼問題？

**步驟**：

1. `clean()` 的責任應該只是清理資料，不應該有外部副作用（寄信）。
2. 測試 `clean()` 時會真的寄出一封信，很麻煩。
3. 寄信失敗會讓清理也跟著失敗。

**解答**：每個步驟應該只做一件事；寄信要放在獨立的 `send_summary()` 步驟。
:::

:::quiz[🧠 小測 10-1]
**1. 「報告管線」的四個步驟，順序應該是？**
- [x] 取得 → 清理 → 報表 → 送出
- [ ] 送出 → 取得 → 報表 → 清理
- [ ] 清理 → 送出 → 取得 → 報表

**2. 為什麼要把每個步驟寫成獨立函式？**
- [x] 好讀、好測試，也能單獨替換
- [ ] 讓程式跑得更快
- [ ] 這是 Python 的規定

**3. `clean()` 函式裡面不應該出現什麼？**
- [x] 寄信或寫檔等有副作用的動作
- [ ] 資料型別轉換
- [ ] 篩選資料列
:::

## 10-2 取得與清理資料

**第一步：取得。** 這一步和外部世界打交道：呼叫 API、讀取檔案或網頁。範例用一個本機的 JSON 檔模擬 API 回應：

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

**第二步：清理。** 真實資料一定有問題：重複、缺值、型別不對。`clean()` 的責任就是把它變成乾淨、一致的清單：

```python
def clean(raw: dict) -> list[dict]:
    """把原始 JSON 整理成乾淨、去重、排序好的清單。"""
    cleaned: dict[str, dict] = {}
    for item in raw.get("list", []):
        date = item.get("date")
        temp = item.get("temp")
        if not date or temp is None:
            continue
        cleaned[str(date)] = {"date": str(date), "temp": float(temp)}
    return [cleaned[d] for d in sorted(cleaned)]
```

上面的範例資料經過 `clean()` 之後：

- `2026-01-07` 的 `temp` 是 `null`（Python 的 `None`）→ 跳過。
- `2026-01-06` 出現兩次 → 字典以日期為鍵，自動去重。
- 用 `sorted(cleaned)` 排好順序。

實際呼叫 API 時，`fetch()` 就是第 5 章學過的寫法：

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

:::tip[💡 小技巧]
開發階段先用一份「假的 API 回應」存成 JSON 檔（叫 fixture），讓 `clean()` 可以離線測試；確定邏輯正確後再換成真正的 `fetch()`。
:::

:::warning[⚠️ 常見錯誤]
`temp` 可能是整數 `24`，也可能是小數 `24.5`，甚至 `None`。轉型別之前一定要先檢查 `None`，不然 `float(None)` 會出錯。
:::

:::example[📝 例題 1：清理缺值與重複]
**題目**：`raw = {"list": [{"date": "2026-01-01", "temp": 20}, {"date": "2026-01-01", "temp": 21}, {"date": "2026-01-02", "temp": None}]}`，經過 `clean()` 後剩下幾筆？

**步驟**：

1. 第一筆 `2026-01-01` → 放入字典。
2. 第二筆同一天 → 覆蓋前一筆（剩下溫度 21）。
3. 第三筆 `temp` 是 `None` → 跳過。

**解答**：只剩 1 筆：`[{"date": "2026-01-01", "temp": 21.0}]`。
:::

:::example[📝 例題 2：加上容錯的轉換]
**題目**：如果 `temp` 是文字 `"N/A"`，`float("N/A")` 會出錯。請改寫成安全的轉換。

**步驟**：

1. 用 `try: temp = float(temp) except (TypeError, ValueError): continue`。
2. 轉換失敗就跳過這一筆。

**解答**：

```python
def to_float(value):
    try:
        return float(value)
    except (TypeError, ValueError):
        return None
```
:::

:::quiz[🧠 小測 10-2]
**1. `clean()` 看到 `temp` 是 `None` 時應該怎麼做？**
- [x] 跳過這一筆（或給合理的預設值）
- [ ] 直接 `float(None)`
- [ ] 把整個程式停掉

**2. 為什麼用「日期當字典的鍵」就能去重？**
- [x] 同一個鍵只會保留最後一次的值
- [ ] 字典會自動排序
- [ ] 字典不能有重複鍵，會報錯

**3. 開發階段用「假的 API 回應」有什麼好處？**
- [x] 可以離線、穩定地測試清理邏輯
- [ ] 讓程式跑得更慢
- [ ] 不用寫 clean()
:::

## 10-3 產生報表與寄出摘要

**第三步：報表。** 把清理好的清單寫成 CSV，順便做一個好用的摘要文字：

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
        return "今天沒有資料。"
    avg = sum(r["temp"] for r in records) / len(records)
    hottest = max(records, key=lambda r: r["temp"])
    return (
        f"共 {len(records)} 筆資料，平均 {avg:.1f} 度，"
        f"最高 {hottest['temp']} 度（{hottest['date']}）。"
    )
```

注意 `f"{avg:.1f}"` 的寫法：把數字格式化成小數一位。這是 f-string 的格式規格。

**第四步：送出。** 把摘要加上附件寄給自己（第 7 章的 `smtplib`）：

```python
import os
import smtplib
from email.message import EmailMessage
from pathlib import Path


def send_summary(records: list[dict], report_path: Path) -> None:
    sender = os.environ.get("MAIL_USERNAME")
    password = os.environ.get("MAIL_PASSWORD")
    if not sender or not password:
        print("未設定寄信環境變數，跳過寄信。")
        return

    msg = EmailMessage()
    msg["Subject"] = "每日天氣摘要"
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
    print("摘要已寄出")
```

:::tip[💡 小技巧]
`f"{avg:.1f}"` 會四捨五入到小數一位；`f"{n:,}"` 會加上千分位逗號（`1,234`）；`f"{x=}"` 在除錯時很方便，會印出變數名稱和值。
:::

:::warning[⚠️ 常見錯誤]
「寄信」是整個管線中最容易失敗的一步（網路、密碼、被擋）。測試的時候先別寄信：可以把 `send_summary` 改成只 `print(summary_text(records))`。
:::

:::example[📝 例題 1：用 f-string 做摘要]
**題目**：給定 `records = [{"date": "2026-01-05", "temp": 24.5}, {"date": "2026-01-06", "temp": 22.1}]`，寫出 `summary_text(records)` 會回傳的字串。

**步驟**：

1. 筆數是 2、平均是 `(24.5 + 22.1) / 2 = 23.3`。
2. 最高是 24.5（日期 `2026-01-05`）。
3. 套入 f-string：`共 2 筆資料，平均 23.3 度，最高 24.5 度（2026-01-05）。`

**解答**：`共 2 筆資料，平均 23.3 度，最高 24.5 度（2026-01-05）。`
:::

:::example[📝 例題 2：沒有資料時的摘要]
**題目**：`records` 是空清單時，`summary_text()` 應該回傳什麼？

**步驟**：

1. 在函式開頭加 `if not records: return "今天沒有資料。"`。
2. 否則才計算平均。

**解答**：回傳「今天沒有資料。」，同時避免除以零的錯誤。
:::

:::quiz[🧠 小測 10-3]
**1. `f"{avg:.1f}"` 中的 `.1f` 代表什麼？**
- [x] 小數點後一位的浮點數格式
- [ ] 乘上 1
- [ ] 把數字變成文字

**2. 為什麼要在計算平均前先檢查 `if not records`？**
- [x] 避免除以零（空清單長度是 0）
- [ ] 比較快
- [ ] 沒有特別原因

**3. 測試管線時，建議怎麼處理「寄信」這一步？**
- [x] 先不要寄信，只印出摘要文字
- [ ] 一定要真的寄給自己
- [ ] 把寄信的程式刪掉
:::

## 10-4 打包分享與每日自動執行

工具寫好了，最後一步是**打包**：讓別人（或未來的你）知道怎麼用，也能每天自動執行。

一份好的 `README.md` 至少要有：

```text
# 每日天氣摘要工具

### 這個工具做什麼
讀取中央氣象 API，產生每日天氣 CSV 報表（output/weather.csv），並把摘要寄給自己。

### 執行前準備
1. 安裝套件：requests（或直接用內建 urllib）
2. 設定環境變數 MAIL_USERNAME、MAIL_PASSWORD

### 怎麼執行
python pipeline.py
```

**`requirements.txt`** 記錄這個專案需要的套件：

```text
requests
pytest
```

別人拿到你的專案後，只要執行 `pip install -r requirements.txt` 就能裝好環境。

**每日自動執行**（第 7 章學過的工具）：

- **Windows**：工作排程器 → 建立基本工作 → 每天 → 08:00 → 啟動程式 → 填 `python.exe` 的路徑、引數填 `pipeline.py` 的完整路徑、開始位置填專案資料夾。
- **macOS／Linux**：`crontab -e` 加上 `0 8 * * * cd /你的/daily_report && python3 pipeline.py`。
- **重點**：程式裡的路徑用 `Path(__file__).parent` 組出來，不要依賴「目前的工作資料夾」。

想把 `.py` 檔案給不懂 Python 的人，也可以打包成 Windows 執行檔（例如用 `pyinstaller`——進階探索，不在本書範圍）。

:::tip[💡 小技巧]
分享前，先在一台「乾淨」的電腦（或用新的虛擬環境）照 README 的步驟從頭跑一次。如果少了什麼，你就會知道 README 需要補。
:::

:::warning[⚠️ 常見錯誤]
不要把自己的 `config.json` 裡的密碼、API 金鑰、環境變數一起打包分享。分享前檢查一次檔案內容。
:::

:::example[📝 例題 1：寫出 README 的三個段落]
**題目**：一個好用的 README，至少要有哪三個段落？

**步驟**：

1. 這個工具做什麼。
2. 執行前準備（套件、環境變數）。
3. 怎麼執行（指令）與輸出在哪裡。

**解答**：用途說明、安裝準備、執行方式（含輸出位置）。
:::

:::example[📝 例題 2：requirements.txt 格式]
**題目**：專案用了 `requests` 與 `pytest`，寫出 `requirements.txt` 的內容。

**步驟**：

1. 一行一個套件名稱。
2. 不放版本也可以。

**解答**：

```text
requests
pytest
```
:::

:::try[🧪 試試看]
把第 1～9 章的任一個小工具，加上一個 `README.md` 與 `requirements.txt`，並在老舊的虛擬環境照 README 的步驟重跑一次。
:::

:::challenge[🔥 挑戰題]
完成整個「每日天氣摘要」管線：寫 `pipeline.py`（含 `fetch`、`clean`、`build_report`、`summary_text`、`send_summary`）、`test_pipeline.py`（測試 `clean` 與 `summary_text`）、`config.json` 與 `README.md`。執行 `python pipeline.py` 產生 `output/weather.csv`，確認摘要文字正確。
:::

:::key[🔑 名詞卡]
**管線（pipeline）**：資料從來源到結果的連續處理步驟。**取得（fetch）**：向外部來源拿資料。**清理（clean）**：轉型別、去重、補缺值。**報表（report）**：把資料寫成檔案。**送出（send）**：寄出摘要或通知。**fixture**：開發測試用的固定範例資料。**`requirements.txt`**：專案所需套件清單。**README.md**：說明工具用途、準備與執行方式。
:::

:::quiz[🧠 小測 10-4]
**1. README 至少要寫清楚哪三件事？**
- [x] 用途、準備、執行方式
- [ ] 喜歡的顏色、作者的身高、晚餐吃什麼
- [ ] 只有執行方式

**2. 別人拿到你的專案後，要用什麼指令安裝所需套件？**
- [x] `pip install -r requirements.txt`
- [ ] `python requirements.txt`
- [ ] `pytest install`

**3. 分享專案前，一定要檢查什麼？**
- [x] 有沒有把密碼、金鑰一起分享出去
- [ ] 檔名好不好看
- [ ] 程式碼有沒有加很多註解
:::

:::exam[🏆 大測：第 10 章]
**1. 報告管線的第一步是什麼？**
- [x] 取得資料
- [ ] 寄出摘要
- [ ] 寫 CSV

**2. 管線中「清理」這一步的責任是什麼？**
- [x] 轉型別、去重、處理缺值
- [ ] 寄送郵件
- [ ] 建立視窗

**3. `clean()` 函式不應該做什麼？**
- [x] 寄信或寫檔案等副作用
- [ ] 檢查 `None`
- [ ] 轉成 `float`

**4. `float("N/A")` 會發生什麼？**
- [x] 拋出 `ValueError`
- [ ] 回傳 0
- [ ] 回傳 `None`

**5. `f"{avg:.1f}"` 的作用是？**
- [x] 格式化成小數一位
- [ ] 把數字除以 1
- [ ] 轉成整數

**6. 空清單時要計算平均，可能會怎樣？**
- [x] 除以零（`ZeroDivisionError`）
- [ ] 什麼都不會發生
- [ ] 自動回傳 0

**7. 專案需要的套件清單要放在哪個檔案？**
- [x] `requirements.txt`
- [ ] `README.md`
- [ ] `config.json`

**8. Windows 上要每天自動執行，最合適的工具是？**
- [x] 工作排程器
- [ ] 檔案總管
- [ ] 計算機

**9. 排程執行時，為什麼要用 `Path(__file__).parent` 組路徑？**
- [x] 因為排程的背景執行工作目錄可能和手動執行不同
- [ ] 比較快
- [ ] 這是規定

**10. 分享專案前，用一個乾淨的環境照 README 重跑一次的目的是什麼？**
- [x] 確認別人照著做也能成功，找出 README 缺了什麼
- [ ] 讓電腦變快
- [ ] 增加檔案大小
:::
