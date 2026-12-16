---
title: 自动发邮件与通知
order: 7
level: 3
minutes: 24
summary: '用 smtplib 发送带附件的邮件，把账号密码放在环境变量，并用系统内置工具设置计划任务。'
---

:::note[📌 本章重点]
工具做出来之后，最好能“主动告诉你结果”：每天早上把摘要发到自己的邮箱。这一章学会用内置的 `smtplib` 发邮件、加上附件与 HTML 内容、把密码安全地放在环境变量，最后用 Windows 任务计划程序或 macOS 的计划设置让它每天自动运行。
:::

## 7-1 SMTP 是什么

电子邮件是怎么从你的电脑送到别人的邮箱？中间靠的是 **SMTP（Simple Mail Transfer Protocol，简单邮件传输协议）**：

1. 你的程序连上**发件服务器**（例如 Gmail 的 `smtp.gmail.com`）。
2. 通过账号密码验证后，把信件交给服务器。
3. 发件服务器再把信送到收件人邮箱所在的服务器。

发信需要的几项信息：

| 项目 | 例子（Gmail） | 说明 |
| --- | --- | --- |
| SMTP 服务器 | `smtp.gmail.com` | 发信要连的主机 |
| 端口 | `465`（SSL）或 `587`（STARTTLS） | 加密连接的两种方式 |
| 账号 | 你的完整 Gmail 地址 | 用于登录 SMTP |
| 密码 | **应用专用密码** | 不是你的 Google 账号密码 |

**应用专用密码（App Password）** 是 Google、Outlook 等服务提供的专用密码：先开启“两步验证”，再到安全设置里生成一组 16 位的密码，专门给程序发信使用。这样就算密码外泄，你也能单独撤销它，不影响主账号。

:::tip[💡 小技巧]
各家邮箱的 SMTP 设置不同：Gmail 是 `smtp.gmail.com:465`、Outlook 是 `smtp.office365.com:587`。写程序前先到邮箱的“帮助中心”查“SMTP 设置”。
:::

:::warning[⚠️ 常见错误]
不要用你平常登录邮箱的主密码。现在大部分服务都要求发信程序使用“应用专用密码”，而且主密码根本不接受 SMTP 登录。
:::

:::example[📝 例题 1：找出需要的连接信息]
**题目**：你要用 Gmail 账号发信，请问需要哪四项信息？

**步骤**：

1. SMTP 服务器：`smtp.gmail.com`。
2. 端口：465（SSL）。
3. 账号：完整的 Gmail 地址。
4. 密码：在 Google 账号安全设置里生成的应用专用密码。

**解答**：服务器、端口、账号、应用专用密码。
:::

:::example[📝 例题 2：为什么要用应用专用密码？]
**题目**：阿美把 Google 账号密码直接写在程序里，会有什么风险？

**步骤**：

1. 代码可能被分享、上传到网络或留在公用电脑上。
2. 主密码外泄会影响整个 Google 账号（邮件、云端硬盘）。
3. 应用专用密码可以只撤销那一组，而且权限更有限。

**解答**：主密码外泄风险大；应该用可以单独撤销的应用专用密码，并放在环境变量而不是代码里。
:::

:::quiz[🧠 小测 7-1]
**1. SMTP 是什么？**
- [x] 发送电子邮件的协议
- [ ] 一种压缩文件格式
- [ ] 浏览器

**2. Gmail 的 SMTP 服务器与端口是？**
- [x] `smtp.gmail.com`，465（SSL）
- [ ] `gmail.com`，80
- [ ] `mail.google.com`，21

**3. 程序发信时应该用哪一种密码？**
- [x] 应用专用密码
- [ ] Google 账号登录密码
- [ ] 不需要密码
:::

## 7-2 用 smtplib 发出第一封信

`smtplib` 是 Python 内置的发信模块，`email.message.EmailMessage` 用来组装信件：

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
msg.set_content("这是今天的摘要。\n\n天气：晴，24 度。")

with smtplib.SMTP_SSL("smtp.gmail.com", 465) as server:
    server.login(sender, password)
    server.send_message(msg)

print("已发送")
```

逐行看：

- `msg["Subject"]`、`msg["From"]`、`msg["To"]`：信件的标题、发件人、收件人。发给自己时 `To` 可以和 `From` 相同。
- `msg.set_content(...)`：信件的纯文本内容。
- `smtplib.SMTP_SSL("smtp.gmail.com", 465)`：用 SSL 加密连接到 Gmail。
- `server.login(sender, password)`：登录 SMTP。
- `server.send_message(msg)`：发出信件。

有些服务器用 587 端口加 STARTTLS：

```python
import os
import smtplib
from email.message import EmailMessage

sender = os.environ["MAIL_USERNAME"]
password = os.environ["MAIL_PASSWORD"]

msg = EmailMessage()
msg["Subject"] = "测试信"
msg["From"] = sender
msg["To"] = sender
msg.set_content("Hello from Python!")

with smtplib.SMTP("smtp.example.com", 587) as server:
    server.starttls()
    server.login(sender, password)
    server.send_message(msg)
```

发信可能失败（网络、密码错、被拦截）。实际使用时请包在 `try / except`：

```python
try:
    with smtplib.SMTP_SSL("smtp.gmail.com", 465) as server:
        server.login(sender, password)
        server.send_message(msg)
    print("已发送")
except smtplib.SMTPAuthenticationError:
    print("账号或应用专用密码不正确")
except (smtplib.SMTPException, OSError) as e:
    print("发信失败：", e)
```

:::tip[💡 小技巧]
第一次测试时，把收件人设成自己的另一个邮箱（或同一个邮箱），确认格式没问题再发给别人。
:::

:::warning[⚠️ 常见错误]
`os.environ["MAIL_USERNAME"]` 在变量不存在时会直接报 `KeyError`。想有友好的提示，改用 `os.environ.get("MAIL_USERNAME")` 再检查是否为 `None`。
:::

:::example[📝 例题 1：加上主题与内容]
**题目**：组装一封主题为“每日天气”、内容为“今天高温 28 度”的信件发给自己。

**步骤**：

1. 建立 `EmailMessage()`。
2. 设置 `Subject`、`From`、`To`。
3. 用 `set_content` 设置纯文本内容。

**解答**：

```python
from email.message import EmailMessage

msg = EmailMessage()
msg["Subject"] = "每日天气"
msg["From"] = "me@example.com"
msg["To"] = "me@example.com"
msg.set_content("今天高温 28 度")
```
:::

:::example[📝 例题 2：检查环境变量是否存在]
**题目**：从环境变量读取 `MAIL_USERNAME` 与 `MAIL_PASSWORD`，缺少任何一个就打印提示并结束。

**步骤**：

1. 用 `os.environ.get` 读取两个变量。
2. 用 `if not sender or not password:` 检查。
3. 缺少时 `raise SystemExit("...")`。

**解答**：

```python
import os

sender = os.environ.get("MAIL_USERNAME")
password = os.environ.get("MAIL_PASSWORD")

if not sender or not password:
    raise SystemExit("请先设置环境变量 MAIL_USERNAME 与 MAIL_PASSWORD")

print("设置齐全")
```
:::

:::quiz[🧠 小测 7-2]
**1. 用 `smtplib.SMTP_SSL("smtp.gmail.com", 465)` 连接，代表用哪种加密？**
- [x] SSL
- [ ] 不加密
- [ ] 只有密码加密

**2. 哪一行设置了信件的内容？**
- [x] `msg.set_content("...")`
- [ ] `msg["To"] = ...`
- [ ] `server.login(...)`

**3. `server.login()` 失败时会抛出哪一种异常？**
- [x] `smtplib.SMTPAuthenticationError`
- [ ] `ValueError`
- [ ] `ImportError`
:::

## 7-3 附件与 HTML 邮件

信件除了纯文本，还可以加上**附件**与 **HTML 内容**。用 `EmailMessage` 的 `add_attachment` 与 `add_alternative`：

```python
from email.message import EmailMessage
from pathlib import Path

report = Path(__file__).parent / "output" / "report.csv"

msg = EmailMessage()
msg["Subject"] = "本周报表"
msg["From"] = "me@example.com"
msg["To"] = "me@example.com"
msg.set_content("本周报表请见附件。")
msg.add_attachment(
    report.read_bytes(),
    maintype="text",
    subtype="csv",
    filename=report.name,
)
```

HTML 内容的信件，可以先用 `set_content` 写纯文本版，再用 `add_alternative` 加上 HTML 版（收件端不支持 HTML 时会显示纯文本版）：

```python
from email.message import EmailMessage

msg = EmailMessage()
msg["Subject"] = "每日摘要"
msg["From"] = "me@example.com"
msg["To"] = "me@example.com"
msg.set_content("天气：晴，24 度。")
msg.add_alternative(
    "<h1>每日摘要</h1><p>天气：<strong>晴</strong>，24 度。</p>",
    subtype="html",
)
```

附件可以是任何文件：Excel、图片、PDF。`read_bytes()` 把文件读成二进制内容，`maintype` 与 `subtype` 是 MIME 类型（CSV 是 `text/csv`、Excel 是 `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`、PNG 是 `image/png`）。最常见的几种：

| 文件 | maintype | subtype |
| --- | --- | --- |
| `.csv` | `text` | `csv` |
| `.pdf` | `application` | `pdf` |
| `.png` | `image` | `png` |
| `.xlsx` | `application` | `vnd.openxmlformats-officedocument.spreadsheetml.sheet` |

:::tip[💡 小技巧]
附件文件名记得带扩展名（`filename=report.name`）。没有扩展名，收件人的电脑可能不知道要用什么程序打开。
:::

:::warning[⚠️ 常见错误]
文件不存在时 `report.read_bytes()` 会抛出 `FileNotFoundError`。加附件前先检查 `report.exists()`，或把整段包进 `try / except FileNotFoundError`。
:::

:::example[📝 例题 1：加上附件]
**题目**：把 `output/summary.pdf` 当作附件加到信件中。

**步骤**：

1. 用 `Path(__file__).parent / "output" / "summary.pdf"` 取得文件路径。
2. 调用 `msg.add_attachment(path.read_bytes(), maintype="application", subtype="pdf", filename=path.name)`。

**解答**：

```python
from email.message import EmailMessage
from pathlib import Path

path = Path(__file__).parent / "output" / "summary.pdf"
msg = EmailMessage()
msg["Subject"] = "摘要"
msg["From"] = "me@example.com"
msg["To"] = "me@example.com"
msg.set_content("请见附件")

msg.add_attachment(
    path.read_bytes(),
    maintype="application",
    subtype="pdf",
    filename=path.name,
)
```
:::

:::example[📝 例题 2：加上 HTML 版本]
**题目**：在纯文本内容为“报告完成”的信件里，加上 `<p>报告<strong>完成</strong></p>` 的 HTML 版本。

**步骤**：

1. `msg.set_content("报告完成")`。
2. `msg.add_alternative("<p>报告<strong>完成</strong></p>", subtype="html")`。

**解答**：

```python
from email.message import EmailMessage

msg = EmailMessage()
msg["Subject"] = "报告"
msg["From"] = "me@example.com"
msg["To"] = "me@example.com"
msg.set_content("报告完成")
msg.add_alternative("<p>报告<strong>完成</strong></p>", subtype="html")
```
:::

:::quiz[🧠 小测 7-3]
**1. 在 `EmailMessage` 加上附件，应该用哪一个方法？**
- [x] `add_attachment`
- [ ] `add_file`
- [ ] `set_content`

**2. 要加上 HTML 版本的内容，`subtype` 要填什么？**
- [x] `"html"`
- [ ] `"text"`
- [ ] `"plain"`

**3. 加附件前，为什么要先检查文件是否存在？**
- [x] 文件不存在时 `read_bytes()` 会抛出 `FileNotFoundError`
- [ ] 不检查就不能发送
- [ ] 这是发信的规定
:::

## 7-4 密码安全与计划任务入门

**密码绝不写在程序里**。正确的做法是放在**环境变量**（第 5 章学过），程序用 `os.environ.get()` 读取：

```python
import os

sender = os.environ.get("MAIL_USERNAME")
password = os.environ.get("MAIL_PASSWORD")
if not sender or not password:
    raise SystemExit("请设置环境变量 MAIL_USERNAME 与 MAIL_PASSWORD")
```

**设置定时运行**，让工具每天自动跑：

- **Windows：任务计划程序（Task Scheduler）**（图形界面）
  1. 在开始菜单搜索“任务计划程序”并打开。
  2. 右侧“创建基本任务”→ 输入名称（例如 `bitstudy 每日摘要`）。
  3. 触发器选“每天”，设置时间（例如 08:00）。
  4. 操作选“启动程序”，“程序”填 Python 的 `python.exe` 路径，“参数”填脚本的完整路径，“起始于”填脚本所在的文件夹。
  5. 完成后在列表中右键 →“运行”测试一次。
- **macOS**：用“自动操作（Automator）”创建日历提醒脚本，或用 `launchd` 的 plist 设置；也可以在终端用 `crontab -e`。
- **Linux／macOS 的 cron**（可选）：

```bash
# 每天早上 8 点运行（在 crontab -e 里加上这一行）
0 8 * * * cd /home/me/my_tools && /usr/bin/python3 daily_report.py
```

cron 的五个数字依次是：分钟、小时、日、月、星期（`*` 代表“每个”）。`0 8 * * *` 就是每天 08:00。

:::tip[💡 小技巧]
计划任务最常失败的原因是“工作目录不同”。脚本里的路径一律用 `Path(__file__).parent` 拼出来，不要依赖当前的工作文件夹。
:::

:::warning[⚠️ 常见错误]
计划任务在后台运行时，环境变量可能和你在终端里设置的不一样（尤其是 Windows）。如果读不到环境变量，可以在系统环境变量（用户级别）里设置，或在计划任务的设置中指定。
:::

:::example[📝 例题 1：读懂 cron 表达式]
**题目**：`30 7 * * 1` 是什么时候运行？

**步骤**：

1. 第一个数字 `30`：分钟。
2. 第二个 `7`：小时（07:30）。
3. `*`：每天、每月。
4. 最后的 `1`：星期一。

**解答**：每周一早上 07:30。
:::

:::example[📝 例题 2：把账号密码移出代码]
**题目**：下面的程序把密码写在代码里，请改写成从环境变量读取。

```python
password = "abcd efgh ijkl mnop"
```

**步骤**：

1. 导入 `os`。
2. 用 `os.environ.get("MAIL_PASSWORD")`。
3. 检查是否为 `None` 或空字符串。

**解答**：

```python
import os

password = os.environ.get("MAIL_PASSWORD")
if not password:
    raise SystemExit("请设置环境变量 MAIL_PASSWORD")
```
:::

:::try[🧪 试试看]
用你自己的邮箱（记得开启两步验证并生成应用专用密码），把 7-2 节的示例发一封主题为“Python 测试信”的邮件给自己。成功后，把 `MAIL_USERNAME`、`MAIL_PASSWORD` 设置成环境变量，再运行一次确认程序读得到。
:::

:::challenge[🔥 挑战题]
写一个 `daily_report.py`：读取 `output/report.csv`（不存在的话打印提示并结束），把文件当作附件发给自己，主题包含今天的日期（用 `date.today().isoformat()`）。发送成功与失败都要打印清楚的信息。
:::

:::key[🔑 名词卡]
**SMTP**：发送电子邮件的协议。**SMTP 服务器／端口**：例如 `smtp.gmail.com:465`。**SSL／STARTTLS**：加密连接的方式。**应用专用密码**：专为程序发信生成的密码。**`smtplib`**：Python 内置的发信模块。**`EmailMessage`**：组装信件内容的类。**`set_content`**：设置纯文本内容。**`add_alternative`**：加上 HTML 版本。**`add_attachment`**：加上附件。**计划任务**：让程序在指定时间自动运行（Windows 任务计划程序、cron）。
:::

:::quiz[🧠 小测 7-4]
**1. 为什么密码不应该写在代码里？**
- [x] 代码可能被分享或上传，密码就会外泄
- [ ] 因为代码会变慢
- [ ] 因为 Python 不支持

**2. 在 Windows 用图形界面设置每天自动运行，要用哪个工具？**
- [x] 任务计划程序
- [ ] 控制面板
- [ ] 文件资源管理器

**3. cron 的 `0 8 * * *` 代表什么？**
- [x] 每天 08:00
- [ ] 每小时 8 次
- [ ] 每 8 天一次
:::

:::exam[🏆 大测：第 7 章]
**1. 发信前要先连上哪一种服务器？**
- [x] SMTP 服务器
- [ ] DNS 服务器
- [ ] 文件服务器

**2. Gmail 的 SMTP 通常用哪个端口与加密方式？**
- [x] 465，SSL
- [ ] 80，无加密
- [ ] 22，SSH

**3. 下列哪一个是内置的发信模块？**
- [x] `smtplib`
- [ ] `emailjs`
- [ ] `sendmail.py`

**4. 设置信件主题要用哪一行？**
- [x] `msg["Subject"] = "..."` 
- [ ] `msg.subject("...")`
- [ ] `subject = "..."`

**5. 哪一个方法负责登录 SMTP 服务器？**
- [x] `server.login(sender, password)`
- [ ] `server.auth(...)`
- [ ] `smtplib.login(...)`

**6. 想发 HTML 内容的信件，要调用哪个方法？**
- [x] `add_alternative(..., subtype="html")`
- [ ] `set_html(...)`
- [ ] `add_html(...)`

**7. `msg.add_attachment(...)` 的用途是什么？**
- [x] 加上附件
- [ ] 设置收件人
- [ ] 发送信件

**8. 下列哪一项是安全存放密码的方法？**
- [x] 放在环境变量，程序用 `os.environ.get()` 读取
- [ ] 写在代码的变量里
- [ ] 写在 README 里

**9. Windows 上要每天自动运行脚本，最合适的工具是？**
- [x] 任务计划程序
- [ ] 记事本
- [ ] 命令提示符

**10. 计划任务运行失败最常见的原因是？**
- [x] 工作目录与路径和手动运行时不同
- [ ] Python 不能设置计划任务
- [ ] 计划任务只能运行一次
:::
