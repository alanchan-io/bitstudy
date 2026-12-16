---
title: 整合项目：个人自动化报告管道
order: 10
level: 3
minutes: 26
summary: '把前九章的技巧组合起来：取得数据、清理、生成报表、寄出摘要，并打包成每天自动运行的小帮手。'
---

:::note[📌 本章重点]
最后一章是一个完整的整合项目：**个人自动化报告管道**。它把全书学过的东西串在一起——调用 API（第 5 章）、清理数据（第 4 章）、写出 CSV 报表（第 3 章）、寄出摘要信（第 7 章）、加上命令行参数与日志（第 8 章），最后用计划任务每天自动运行（第 7 章）。
:::

## 10-1 管道设计：四步流程

**管道（pipeline）** 是指数据从来源一路流到结果的过程。我们的“每日天气摘要”可以分成四步：

| 步骤 | 做什么 | 输入 | 输出 | 学过的章 |
| --- | --- | --- | --- | --- |
| 1. 取得（fetch） | 调用天气 API | 城市坐标 | JSON 数据 | 第 5 章 |
| 2. 清理（clean） | 挑字段、转类型、去重 | JSON 数据 | 字典列表 | 第 4 章 |
| 3. 报表（report） | 写出 CSV 与摘要文字 | 字典列表 | `output/weather.csv` | 第 3 章 |
| 4. 送出（send） | 寄出摘要信 | 报表与摘要 | 收件箱 | 第 7 章 |

项目的文件夹可以长这样：

```text
daily_report/
├── config.json      ← 坐标、收件人、开关
├── pipeline.py      ← 主程序（四步流程）
├── test_pipeline.py ← 测试
└── output/          ← 报表输出
```

主程序的骨架把四个步骤写成四个函数，再用 `main()` 串起来：

```python
def fetch(config: dict) -> dict:
    """第 1 步：向 API 取得原始数据。"""
    ...


def clean(raw: dict) -> list[dict]:
    """第 2 步：把原始数据整理成干净的列表。"""
    ...


def build_report(records: list[dict], out_path) -> None:
    """第 3 步：把列表写成 CSV。"""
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

每个函数只做一件事、输入输出清楚，这就是前九章一直在练的“拆解步骤”。

:::tip[💡 小技巧]
写管道之前，先在纸上画出“数据长什么样”：第 1 步的输出长什么样子？第 2 步要拿什么喂第 3 步？把每一步的输入输出写下来，程序就自然成形。
:::

:::warning[⚠️ 常见错误]
不要把四个步骤全部写在 `main()` 一个大函数里。分开写，除了好读，也才能单独测试每一步（第 9 章）。
:::

:::example[📝 例题 1：拆解另一个管道]
**题目**：把“每天早上寄一份下载文件夹的文件统计”拆成四步。

**步骤**：

1. 取得：列出下载文件夹里的文件（第 2 章）。
2. 清理：统计数量、总大小，按类型分组（第 2 章）。
3. 报表：写成 `stats.csv`（第 3 章）。
4. 送出：寄出摘要信（第 7 章）。

**解答**：fetch（列出文件）→ clean（统计分组）→ report（写 CSV）→ send（寄信）。
:::

:::example[📝 例题 2：找出管道的错误设计]
**题目**：小明把“寄信”写在 `clean()` 里面，会有什么问题？

**步骤**：

1. `clean()` 的职责应该只是清理数据，不应该有外部副作用（寄信）。
2. 测试 `clean()` 时会真的寄出一封信，很麻烦。
3. 寄信失败会让清理也跟着失败。

**解答**：每个步骤应该只做一件事；寄信要放在独立的 `send_summary()` 步骤。
:::

:::quiz[🧠 小测 10-1]
**1. “报告管道”的四个步骤，顺序应该是？**
- [x] 取得 → 清理 → 报表 → 送出
- [ ] 送出 → 取得 → 报表 → 清理
- [ ] 清理 → 送出 → 取得 → 报表

**2. 为什么要把每个步骤写成独立函数？**
- [x] 好读、好测试，也能单独替换
- [ ] 让程序跑得更快
- [ ] 这是 Python 的规定

**3. `clean()` 函数里面不应该出现什么？**
- [x] 寄信或写文件等有副作用的动作
- [ ] 数据类型转换
- [ ] 筛选数据行
:::

## 10-2 取得与清理数据

**第一步：取得。** 这一步和外部世界打交道：调用 API、读取文件或网页。示例用一个本机的 JSON 文件模拟 API 响应：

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

**第二步：清理。** 真实数据一定有问题：重复、缺值、类型不对。`clean()` 的职责就是把它变成干净、一致的列表：

```python
def clean(raw: dict) -> list[dict]:
    """把原始 JSON 整理成干净、去重、排序好的列表。"""
    cleaned: dict[str, dict] = {}
    for item in raw.get("list", []):
        date = item.get("date")
        temp = item.get("temp")
        if not date or temp is None:
            continue
        cleaned[str(date)] = {"date": str(date), "temp": float(temp)}
    return [cleaned[d] for d in sorted(cleaned)]
```

上面的示例数据经过 `clean()` 之后：

- `2026-01-07` 的 `temp` 是 `null`（Python 的 `None`）→ 跳过。
- `2026-01-06` 出现两次 → 字典以日期为键，自动去重。
- 用 `sorted(cleaned)` 排好顺序。

实际调用 API 时，`fetch()` 就是第 5 章学过的写法：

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
开发阶段先用一份“假的 API 响应”存成 JSON 文件（叫 fixture），让 `clean()` 可以离线测试；确定逻辑正确后再换成真正的 `fetch()`。
:::

:::warning[⚠️ 常见错误]
`temp` 可能是整数 `24`，也可能是小数 `24.5`，甚至 `None`。转类型之前一定要先检查 `None`，不然 `float(None)` 会出错。
:::

:::example[📝 例题 1：清理缺值与重复]
**题目**：`raw = {"list": [{"date": "2026-01-01", "temp": 20}, {"date": "2026-01-01", "temp": 21}, {"date": "2026-01-02", "temp": None}]}`，经过 `clean()` 后剩下几笔？

**步骤**：

1. 第一笔 `2026-01-01` → 放入字典。
2. 第二笔同一天 → 覆盖前一笔（剩下温度 21）。
3. 第三笔 `temp` 是 `None` → 跳过。

**解答**：只剩 1 笔：`[{"date": "2026-01-01", "temp": 21.0}]`。
:::

:::example[📝 例题 2：加上容错的转换]
**题目**：如果 `temp` 是文字 `"N/A"`，`float("N/A")` 会出错。请改写成安全的转换。

**步骤**：

1. 用 `try: temp = float(temp) except (TypeError, ValueError): continue`。
2. 转换失败就跳过这一笔。

**解答**：

```python
def to_float(value):
    try:
        return float(value)
    except (TypeError, ValueError):
        return None
```
:::

:::quiz[🧠 小测 10-2]
**1. `clean()` 看到 `temp` 是 `None` 时应该怎么做？**
- [x] 跳过这一笔（或给合理的默认值）
- [ ] 直接 `float(None)`
- [ ] 把整个程序停掉

**2. 为什么用“日期当字典的键”就能去重？**
- [x] 同一个键只会保留最后一次的值
- [ ] 字典会自动排序
- [ ] 字典不能有重复键，会报错

**3. 开发阶段用“假的 API 响应”有什么好处？**
- [x] 可以离线、稳定地测试清理逻辑
- [ ] 让程序跑得更慢
- [ ] 不用写 clean()
:::

## 10-3 生成报表与寄出摘要

**第三步：报表。** 把清理好的列表写成 CSV，顺便做一个好用的摘要文字：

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
        return "今天没有数据。"
    avg = sum(r["temp"] for r in records) / len(records)
    hottest = max(records, key=lambda r: r["temp"])
    return (
        f"共 {len(records)} 笔数据，平均 {avg:.1f} 度，"
        f"最高 {hottest['temp']} 度（{hottest['date']}）。"
    )
```

注意 `f"{avg:.1f}"` 的写法：把数字格式化成小数一位。这是 f-string 的格式规格。

**第四步：送出。** 把摘要加上附件寄给自己（第 7 章的 `smtplib`）：

```python
import os
import smtplib
from email.message import EmailMessage
from pathlib import Path


def send_summary(records: list[dict], report_path: Path) -> None:
    sender = os.environ.get("MAIL_USERNAME")
    password = os.environ.get("MAIL_PASSWORD")
    if not sender or not password:
        print("未设置寄信环境变量，跳过寄信。")
        return

    msg = EmailMessage()
    msg["Subject"] = "每日天气摘要"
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
`f"{avg:.1f}"` 会四舍五入到小数一位；`f"{n:,}"` 会加上千分位逗号（`1,234`）；`f"{x=}"` 在调试时很方便，会打印变量名称和值。
:::

:::warning[⚠️ 常见错误]
“寄信”是整个管道中最容易失败的一步（网络、密码、被拦截）。测试的时候先别寄信：可以把 `send_summary` 改成只 `print(summary_text(records))`。
:::

:::example[📝 例题 1：用 f-string 做摘要]
**题目**：给定 `records = [{"date": "2026-01-05", "temp": 24.5}, {"date": "2026-01-06", "temp": 22.1}]`，写出 `summary_text(records)` 会返回的字符串。

**步骤**：

1. 笔数是 2、平均是 `(24.5 + 22.1) / 2 = 23.3`。
2. 最高是 24.5（日期 `2026-01-05`）。
3. 套入 f-string：`共 2 笔数据，平均 23.3 度，最高 24.5 度（2026-01-05）。`

**解答**：`共 2 笔数据，平均 23.3 度，最高 24.5 度（2026-01-05）。`
:::

:::example[📝 例题 2：没有数据时的摘要]
**题目**：`records` 是空列表时，`summary_text()` 应该返回什么？

**步骤**：

1. 在函数开头加 `if not records: return "今天没有数据。"`。
2. 否则才计算平均。

**解答**：返回“今天没有数据。”，同时避免除以零的错误。
:::

:::quiz[🧠 小测 10-3]
**1. `f"{avg:.1f}"` 中的 `.1f` 代表什么？**
- [x] 小数点后一位的浮点数格式
- [ ] 乘上 1
- [ ] 把数字变成文字

**2. 为什么要在计算平均前先检查 `if not records`？**
- [x] 避免除以零（空列表长度是 0）
- [ ] 比较快
- [ ] 没有特别原因

**3. 测试管道时，建议怎么处理“寄信”这一步？**
- [x] 先不要寄信，只打印摘要文字
- [ ] 一定要真的寄给自己
- [ ] 把寄信的程序删掉
:::

## 10-4 打包分享与每日自动运行

工具写好了，最后一步是**打包**：让别人（或未来的你）知道怎么用，也能每天自动运行。

一份好的 `README.md` 至少要有：

```text
# 每日天气摘要工具

### 这个工具做什么
读取中央气象 API，生成每日天气 CSV 报表（output/weather.csv），并把摘要寄给自己。

### 运行前准备
1. 安装套件：requests（或直接用内置 urllib）
2. 设置环境变量 MAIL_USERNAME、MAIL_PASSWORD

### 怎么运行
python pipeline.py
```

**`requirements.txt`** 记录这个项目需要的套件：

```text
requests
pytest
```

别人拿到你的项目后，只要运行 `pip install -r requirements.txt` 就能装好环境。

**每日自动运行**（第 7 章学过的工具）：

- **Windows**：任务计划程序 → 创建基本任务 → 每天 → 08:00 → 启动程序 → 填 `python.exe` 的路径、参数填 `pipeline.py` 的完整路径、起始位置填项目文件夹。
- **macOS／Linux**：`crontab -e` 加上 `0 8 * * * cd /你的/daily_report && python3 pipeline.py`。
- **重点**：程序里的路径用 `Path(__file__).parent` 拼出来，不要依赖“当前的工作文件夹”。

想把 `.py` 文件给不懂 Python 的人，也可以打包成 Windows 可执行文件（例如用 `pyinstaller`——进阶探索，不在本书范围）。

:::tip[💡 小技巧]
分享前，先在一台“干净”的电脑（或用新的虚拟环境）照 README 的步骤从头跑一次。如果少了什么，你就会知道 README 需要补。
:::

:::warning[⚠️ 常见错误]
不要把自己的 `config.json` 里的密码、API 密钥、环境变量一起打包分享。分享前检查一次文件内容。
:::

:::example[📝 例题 1：写出 README 的三个段落]
**题目**：一个好用的 README，至少要有哪三个段落？

**步骤**：

1. 这个工具做什么。
2. 运行前准备（套件、环境变量）。
3. 怎么运行（命令）与输出在哪里。

**解答**：用途说明、安装准备、运行方式（含输出位置）。
:::

:::example[📝 例题 2：requirements.txt 格式]
**题目**：项目用了 `requests` 与 `pytest`，写出 `requirements.txt` 的内容。

**步骤**：

1. 一行一个套件名称。
2. 不放版本也可以。

**解答**：

```text
requests
pytest
```
:::

:::try[🧪 试试看]
把第 1～9 章的任一个小工具，加上一个 `README.md` 与 `requirements.txt`，并在旧的虚拟环境照 README 的步骤重跑一次。
:::

:::challenge[🔥 挑战题]
完成整个“每日天气摘要”管道：写 `pipeline.py`（含 `fetch`、`clean`、`build_report`、`summary_text`、`send_summary`）、`test_pipeline.py`（测试 `clean` 与 `summary_text`）、`config.json` 与 `README.md`。运行 `python pipeline.py` 生成 `output/weather.csv`，确认摘要文字正确。
:::

:::key[🔑 名词卡]
**管道（pipeline）**：数据从来源到结果的连续处理步骤。**取得（fetch）**：向外部来源拿数据。**清理（clean）**：转类型、去重、补缺值。**报表（report）**：把数据写成文件。**送出（send）**：寄出摘要或通知。**fixture**：开发测试用的固定示例数据。**`requirements.txt`**：项目所需套件清单。**README.md**：说明工具用途、准备与运行方式。
:::

:::quiz[🧠 小测 10-4]
**1. README 至少要写清楚哪三件事？**
- [x] 用途、准备、运行方式
- [ ] 喜欢的颜色、作者的身高、晚餐吃什么
- [ ] 只有运行方式

**2. 别人拿到你的项目后，要用什么命令安装所需套件？**
- [x] `pip install -r requirements.txt`
- [ ] `python requirements.txt`
- [ ] `pytest install`

**3. 分享项目前，一定要检查什么？**
- [x] 有没有把密码、密钥一起分享出去
- [ ] 文件名好不好看
- [ ] 代码有没有加很多注释
:::

:::exam[🏆 大测：第 10 章]
**1. 报告管道的第一步是什么？**
- [x] 取得数据
- [ ] 寄出摘要
- [ ] 写 CSV

**2. 管道中“清理”这一步的职责是什么？**
- [x] 转类型、去重、处理缺值
- [ ] 寄送邮件
- [ ] 创建窗口

**3. `clean()` 函数不应该做什么？**
- [x] 寄信或写文件等副作用
- [ ] 检查 `None`
- [ ] 转成 `float`

**4. `float("N/A")` 会发生什么？**
- [x] 抛出 `ValueError`
- [ ] 返回 0
- [ ] 返回 `None`

**5. `f"{avg:.1f}"` 的作用是？**
- [x] 格式化成小数一位
- [ ] 把数字除以 1
- [ ] 转成整数

**6. 空列表时要计算平均，可能会怎样？**
- [x] 除以零（`ZeroDivisionError`）
- [ ] 什么都不会发生
- [ ] 自动返回 0

**7. 项目需要的套件清单要放在哪个文件？**
- [x] `requirements.txt`
- [ ] `README.md`
- [ ] `config.json`

**8. Windows 上要每天自动运行，最合适的工具是？**
- [x] 任务计划程序
- [ ] 文件资源管理器
- [ ] 计算器

**9. 计划任务运行时，为什么要用 `Path(__file__).parent` 拼路径？**
- [x] 因为计划任务在后台运行时工作目录可能和手动运行不同
- [ ] 比较快
- [ ] 这是规定

**10. 分享项目前，用一个干净的环境照 README 重跑一次的目的是什么？**
- [x] 确认别人照着做也能成功，找出 README 缺了什么
- [ ] 让电脑变快
- [ ] 增加文件大小
:::
