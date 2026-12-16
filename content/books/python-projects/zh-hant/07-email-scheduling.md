---
title: 自動寄信與通知
order: 7
level: 3
minutes: 24
summary: '用 smtplib 寄出帶附件的郵件，把帳號密碼放在環境變數，並用系統內建工具設定排程。'
---

:::note[📌 本章重點]
工具做出來之後，最好能「主動告訴你結果」：每天早上把摘要寄到自己的信箱。這一章學會用內建的 `smtplib` 寄信、加上附件與 HTML 內容、把密碼安全地放在環境變數，最後用 Windows 工作排程器或 macOS 的排程設定讓它每天自動執行。
:::

## 7-1 SMTP 是什麼

電子郵件是怎麼從你的電腦送到別人的信箱？中間靠的是 **SMTP（Simple Mail Transfer Protocol，簡單郵件傳輸協定）**：

1. 你的程式連上**寄件伺服器**（例如 Gmail 的 `smtp.gmail.com`）。
2. 通過帳號密碼驗證後，把信件交給伺服器。
3. 寄件伺服器再把信送到收件人信箱所在的伺服器。

寄信需要的幾個資訊：

| 項目 | 例子（Gmail） | 說明 |
| --- | --- | --- |
| SMTP 伺服器 | `smtp.gmail.com` | 寄信要連的主機 |
| 連接埠 | `465`（SSL）或 `587`（STARTTLS） | 加密連線的兩種方式 |
| 帳號 | 你的完整 Gmail 地址 | 用於登入 SMTP |
| 密碼 | **應用程式密碼** | 不是你的 Google 帳號密碼 |

**應用程式密碼（App Password）** 是 Google、Outlook 等服務提供的專用密碼：先開啟「兩步驟驗證」，再到安全性設定裡產生一組 16 位數的密碼，專門給程式寄信使用。這樣就算密碼外洩，你也能單獨撤銷它，不影響主要帳號。

:::tip[💡 小技巧]
各家信箱的 SMTP 設定不同：Gmail 是 `smtp.gmail.com:465`、Outlook 是 `smtp.office365.com:587`。寫程式前先到信箱的「說明中心」查「SMTP 設定」。
:::

:::warning[⚠️ 常見錯誤]
不要用你平常登入信箱的主密碼。現在大部分服務都要求寄信程式使用「應用程式密碼」，而且主密碼根本不接受 SMTP 登入。
:::

:::example[📝 例題 1：找出需要的連線資訊]
**題目**：你要用 Gmail 帳號寄信，請問需要哪四項資訊？

**步驟**：

1. SMTP 伺服器：`smtp.gmail.com`。
2. 連接埠：465（SSL）。
3. 帳號：完整的 Gmail 地址。
4. 密碼：在 Google 帳號安全性設定產生的應用程式密碼。

**解答**：伺服器、連接埠、帳號、應用程式密碼。
:::

:::example[📝 例題 2：為什麼要用應用程式密碼？]
**題目**：阿美把 Google 帳號密碼直接寫在程式裡，會有什麼風險？

**步驟**：

1. 程式碼可能被分享、上傳到網路或留在公用電腦。
2. 主密碼外洩會影響整個 Google 帳號（信件、雲端硬碟）。
3. 應用程式密碼可以只撤銷那一組，且權限較有限。

**解答**：主密碼外洩風險大；應該用可單獨撤銷的應用程式密碼，並放在環境變數而不是程式碼裡。
:::

:::quiz[🧠 小測 7-1]
**1. SMTP 是什麼？**
- [x] 寄送電子郵件的協定
- [ ] 一種壓縮檔格式
- [ ] 瀏覽器

**2. Gmail 的 SMTP 伺服器與連接埠是？**
- [x] `smtp.gmail.com`，465（SSL）
- [ ] `gmail.com`，80
- [ ] `mail.google.com`，21

**3. 程式寄信時應該用哪一種密碼？**
- [x] 應用程式密碼
- [ ] Google 帳號登入密碼
- [ ] 不需要密碼
:::

## 7-2 用 smtplib 寄出第一封信

`smtplib` 是 Python 內建的寄信模組，`email.message.EmailMessage` 用來組裝信件：

```python
import os
import smtplib
from email.message import EmailMessage

sender = os.environ["MAIL_USERNAME"]
password = os.environ["MAIL_PASSWORD"]

msg = EmailMessage()
msg["Subject"] = "每日摘要"
msg["From"] = sender
msg["To"] = sender
msg.set_content("這是今天的摘要。\n\n天氣：晴，24 度。")

with smtplib.SMTP_SSL("smtp.gmail.com", 465) as server:
    server.login(sender, password)
    server.send_message(msg)

print("已寄出")
```

逐行看：

- `msg["Subject"]`、`msg["From"]`、`msg["To"]`：信件的標題、寄件人、收件人。寄給自己時 `To` 可以和 `From` 相同。
- `msg.set_content(...)`：信件的純文字內容。
- `smtplib.SMTP_SSL("smtp.gmail.com", 465)`：用 SSL 加密連線到 Gmail。
- `server.login(sender, password)`：登入 SMTP。
- `server.send_message(msg)`：送出信件。

有些伺服器用 587 連接埠加 STARTTLS：

```python
import os
import smtplib
from email.message import EmailMessage

sender = os.environ["MAIL_USERNAME"]
password = os.environ["MAIL_PASSWORD"]

msg = EmailMessage()
msg["Subject"] = "測試信"
msg["From"] = sender
msg["To"] = sender
msg.set_content("Hello from Python!")

with smtplib.SMTP("smtp.example.com", 587) as server:
    server.starttls()
    server.login(sender, password)
    server.send_message(msg)
```

寄信可能失敗（網路、密碼錯、被擋）。實際使用時請包在 `try / except`：

```python
try:
    with smtplib.SMTP_SSL("smtp.gmail.com", 465) as server:
        server.login(sender, password)
        server.send_message(msg)
    print("已寄出")
except smtplib.SMTPAuthenticationError:
    print("帳號或應用程式密碼不正確")
except (smtplib.SMTPException, OSError) as e:
    print("寄信失敗：", e)
```

:::tip[💡 小技巧]
第一次測試時，把收件人設成自己的另一個信箱（或同一個信箱），確認格式沒問題再寄給別人。
:::

:::warning[⚠️ 常見錯誤]
`os.environ["MAIL_USERNAME"]` 在變數不存在時會直接報 `KeyError`。想有友善的提示，改用 `os.environ.get("MAIL_USERNAME")` 再檢查是否為 `None`。
:::

:::example[📝 例題 1：加上主旨與內容]
**題目**：組裝一封主旨為「每日天氣」、內容為「今天高溫 28 度」的信件給自己。

**步驟**：

1. 建立 `EmailMessage()`。
2. 設定 `Subject`、`From`、`To`。
3. 用 `set_content` 設定純文字內容。

**解答**：

```python
from email.message import EmailMessage

msg = EmailMessage()
msg["Subject"] = "每日天氣"
msg["From"] = "me@example.com"
msg["To"] = "me@example.com"
msg.set_content("今天高溫 28 度")
```
:::

:::example[📝 例題 2：檢查環境變數是否存在]
**題目**：從環境變數讀取 `MAIL_USERNAME` 與 `MAIL_PASSWORD`，缺少任何一個就印出提示並結束。

**步驟**：

1. 用 `os.environ.get` 讀取兩個變數。
2. 用 `if not sender or not password:` 檢查。
3. 缺少時 `raise SystemExit("...")`。

**解答**：

```python
import os

sender = os.environ.get("MAIL_USERNAME")
password = os.environ.get("MAIL_PASSWORD")

if not sender or not password:
    raise SystemExit("請先設定環境變數 MAIL_USERNAME 與 MAIL_PASSWORD")

print("設定齊全")
```
:::

:::quiz[🧠 小測 7-2]
**1. 用 `smtplib.SMTP_SSL("smtp.gmail.com", 465)` 連線，代表用哪種加密？**
- [x] SSL
- [ ] 不加密
- [ ] 只有密碼加密

**2. 哪一行設定了信件的內容？**
- [x] `msg.set_content("...")`
- [ ] `msg["To"] = ...`
- [ ] `server.login(...)`

**3. `server.login()` 失敗時會拋出哪一種例外？**
- [x] `smtplib.SMTPAuthenticationError`
- [ ] `ValueError`
- [ ] `ImportError`
:::

## 7-3 附件與 HTML 郵件

信件除了純文字，還可以加上**附件**與 **HTML 內容**。用 `EmailMessage` 的 `add_attachment` 與 `add_alternative`：

```python
from email.message import EmailMessage
from pathlib import Path

report = Path(__file__).parent / "output" / "report.csv"

msg = EmailMessage()
msg["Subject"] = "本週報表"
msg["From"] = "me@example.com"
msg["To"] = "me@example.com"
msg.set_content("本週報表請見附件。")
msg.add_attachment(
    report.read_bytes(),
    maintype="text",
    subtype="csv",
    filename=report.name,
)
```

HTML 內容的信件，可以先用 `set_content` 寫純文字版，再用 `add_alternative` 加上 HTML 版（收件端不支援 HTML 時會顯示純文字版）：

```python
from email.message import EmailMessage

msg = EmailMessage()
msg["Subject"] = "每日摘要"
msg["From"] = "me@example.com"
msg["To"] = "me@example.com"
msg.set_content("天氣：晴，24 度。")
msg.add_alternative(
    "<h1>每日摘要</h1><p>天氣：<strong>晴</strong>，24 度。</p>",
    subtype="html",
)
```

附件可以是任何檔案：Excel、圖片、PDF。`read_bytes()` 把檔案讀成二進位內容，`maintype` 與 `subtype` 是 MIME 類型（CSV 是 `text/csv`、Excel 是 `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`、PNG 是 `image/png`）。最常見的幾種：

| 檔案 | maintype | subtype |
| --- | --- | --- |
| `.csv` | `text` | `csv` |
| `.pdf` | `application` | `pdf` |
| `.png` | `image` | `png` |
| `.xlsx` | `application` | `vnd.openxmlformats-officedocument.spreadsheetml.sheet` |

:::tip[💡 小技巧]
附件檔名記得帶副檔名（`filename=report.name`）。沒有副檔名，收件人的電腦可能不知道要用什麼程式開啟。
:::

:::warning[⚠️ 常見錯誤]
檔案不存在時 `report.read_bytes()` 會拋出 `FileNotFoundError`。加附件前先檢查 `report.exists()`，或把整段包進 `try / except FileNotFoundError`。
:::

:::example[📝 例題 1：加上附件]
**題目**：把 `output/summary.pdf` 當作附件加到信件中。

**步驟**：

1. 用 `Path(__file__).parent / "output" / "summary.pdf"` 取得檔案路徑。
2. 呼叫 `msg.add_attachment(path.read_bytes(), maintype="application", subtype="pdf", filename=path.name)`。

**解答**：

```python
from email.message import EmailMessage
from pathlib import Path

path = Path(__file__).parent / "output" / "summary.pdf"
msg = EmailMessage()
msg["Subject"] = "摘要"
msg["From"] = "me@example.com"
msg["To"] = "me@example.com"
msg.set_content("請見附件")

msg.add_attachment(
    path.read_bytes(),
    maintype="application",
    subtype="pdf",
    filename=path.name,
)
```
:::

:::example[📝 例題 2：加上 HTML 版本]
**題目**：在純文字內容為「報告完成」的信件裡，加上 `<p>報告<strong>完成</strong></p>` 的 HTML 版本。

**步驟**：

1. `msg.set_content("報告完成")`。
2. `msg.add_alternative("<p>報告<strong>完成</strong></p>", subtype="html")`。

**解答**：

```python
from email.message import EmailMessage

msg = EmailMessage()
msg["Subject"] = "報告"
msg["From"] = "me@example.com"
msg["To"] = "me@example.com"
msg.set_content("報告完成")
msg.add_alternative("<p>報告<strong>完成</strong></p>", subtype="html")
```
:::

:::quiz[🧠 小測 7-3]
**1. 在 `EmailMessage` 加上附件，應該用哪一個方法？**
- [x] `add_attachment`
- [ ] `add_file`
- [ ] `set_content`

**2. 要加上 HTML 版本的內容，`subtype` 要填什麼？**
- [x] `"html"`
- [ ] `"text"`
- [ ] `"plain"`

**3. 加到附件前，為什麼要先檢查檔案是否存在？**
- [x] 檔案不存在時 `read_bytes()` 會拋出 `FileNotFoundError`
- [ ] 不檢查就不能寄出
- [ ] 這是寄信的規定
:::

## 7-4 密碼安全與排程入門

**密碼絕不寫在程式裡**。正確的做法是放在**環境變數**（第 5 章學過），程式用 `os.environ.get()` 讀取：

```python
import os

sender = os.environ.get("MAIL_USERNAME")
password = os.environ.get("MAIL_PASSWORD")
if not sender or not password:
    raise SystemExit("請設定環境變數 MAIL_USERNAME 與 MAIL_PASSWORD")
```

**設定定時執行**，讓工具每天自動跑：

- **Windows：工作排程器（Task Scheduler）**（圖形介面）
  1. 開始選單搜尋「工作排程器」並開啟。
  2. 右側「建立基本工作」→ 輸入名稱（例如 `bitstudy 每日摘要`）。
  3. 觸發程序選「每天」，設定時間（例如 08:00）。
  4. 動作選「啟動程式」，程式填 Python 的 `python.exe` 路徑，引數填腳本的完整路徑，開始位置填腳本所在資料夾。
  5. 完成後在清單中按右鍵 →「執行」測試一次。
- **macOS**：用「自動化程式（Automator）」建立行事曆提醒腳本，或用 `launchd` 的 plist 設定；也可以在終端機用 `crontab -e`。
- **Linux／macOS 的 cron**（可選）：

```bash
# 每天早上 8 點執行（crontab -e 裡加上這一行）
0 8 * * * cd /home/me/my_tools && /usr/bin/python3 daily_report.py
```

cron 的五個數字依序是：分鐘、小時、日、月、星期（`*` 代表「每個」）。`0 8 * * *` 就是每天 08:00。

:::tip[💡 小技巧]
排程工作最常失敗的原因是「工作目錄不同」。腳本裡的路徑一律用 `Path(__file__).parent` 組出來，不要依賴目前的工作資料夾。
:::

:::warning[⚠️ 常見錯誤]
排程在背景執行時，環境變數可能和你在終端機裡設定的不一樣（尤其是 Windows）。如果讀不到環境變數，可以在系統環境變數（使用者層級）裡設定，或在排程設定中指定。
:::

:::example[📝 例題 1：讀懂 cron 運算式]
**題目**：`30 7 * * 1` 是什麼時候執行？

**步驟**：

1. 第一個數字 `30`：分鐘。
2. 第二個 `7`：小時（07:30）。
3. `*`：每天、每月。
4. 最後的 `1`：星期一。

**解答**：每週一早上 07:30。
:::

:::example[📝 例題 2：把帳號密碼移出程式碼]
**題目**：下面的程式把密碼寫在程式碼裡，請改寫成從環境變數讀取。

```python
password = "abcd efgh ijkl mnop"
```

**步驟**：

1. 匯入 `os`。
2. 用 `os.environ.get("MAIL_PASSWORD")`。
3. 檢查是否為 `None` 或空字串。

**解答**：

```python
import os

password = os.environ.get("MAIL_PASSWORD")
if not password:
    raise SystemExit("請設定環境變數 MAIL_PASSWORD")
```
:::

:::try[🧪 試試看]
用你自己的信箱（記得開啟兩步驟驗證並產生應用程式密碼），把 7-2 節的範例寄一封主旨為「Python 測試信」的信給自己。成功後，把 `MAIL_USERNAME`、`MAIL_PASSWORD` 設定成環境變數，再執行一次確認程式讀得到。
:::

:::challenge[🔥 挑戰題]
寫一個 `daily_report.py`：讀取 `output/report.csv`（不存在的話印出提示並結束），把檔案當附件寄給自己，主旨包含今天的日期（用 `date.today().isoformat()`）。寄出成功與失敗都要印出清楚訊息。
:::

:::key[🔑 名詞卡]
**SMTP**：寄送電子郵件的協定。**SMTP 伺服器／連接埠**：例如 `smtp.gmail.com:465`。**SSL／STARTTLS**：加密連線的方式。**應用程式密碼**：專為程式寄信產生的密碼。**`smtplib`**：Python 內建的寄信模組。**`EmailMessage`**：組裝信件內容的類別。**`set_content`**：設定純文字內容。**`add_alternative`**：加上 HTML 版本。**`add_attachment`**：加上附件。**排程**：讓程式在指定時間自動執行（Windows 工作排程器、cron）。
:::

:::quiz[🧠 小測 7-4]
**1. 為什麼密碼不應該寫在程式碼裡？**
- [x] 程式碼可能被分享或上傳，密碼就會外洩
- [ ] 因為程式碼會變慢
- [ ] 因為 Python 不支援

**2. 在 Windows 用圖形介面設定每天自動執行，要用哪個工具？**
- [x] 工作排程器
- [ ] 控制台
- [ ] 檔案總管

**3. cron 的 `0 8 * * *` 代表什麼？**
- [x] 每天 08:00
- [ ] 每小時 8 次
- [ ] 每 8 天一次
:::

:::exam[🏆 大測：第 7 章]
**1. 寄信前要先連上哪一種伺服器？**
- [x] SMTP 伺服器
- [ ] DNS 伺服器
- [ ] 檔案伺服器

**2. Gmail 的 SMTP 通常用哪個連接埠與加密方式？**
- [x] 465，SSL
- [ ] 80，無加密
- [ ] 22，SSH

**3. 下列哪一個是內建的寄信模組？**
- [x] `smtplib`
- [ ] `emailjs`
- [ ] `sendmail.py`

**4. 設定信件主旨要用哪一行？**
- [x] `msg["Subject"] = "..."` 
- [ ] `msg.subject("...")`
- [ ] `subject = "..."`

**5. 哪一個方法負責登入 SMTP 伺服器？**
- [x] `server.login(sender, password)`
- [ ] `server.auth(...)`
- [ ] `smtplib.login(...)`

**6. 想寄 HTML 內容的信件，要呼叫哪個方法？**
- [x] `add_alternative(..., subtype="html")`
- [ ] `set_html(...)`
- [ ] `add_html(...)`

**7. `msg.add_attachment(...)` 的用途是什麼？**
- [x] 加上附件
- [ ] 設定收件人
- [ ] 寄出信件

**8. 下列哪一項是安全存放密碼的方法？**
- [x] 放在環境變數，程式用 `os.environ.get()` 讀取
- [ ] 寫在程式碼的變數裡
- [ ] 寫在 README 裡

**9. Windows 上要每天自動執行腳本，最合適的工具是？**
- [x] 工作排程器
- [ ] 記事本
- [ ] 命令提示字元

**10. 排程執行失敗最常見的原因是？**
- [x] 工作目錄與路徑和手動執行時不同
- [ ] Python 不能排程
- [ ] 排程只能執行一次
:::
