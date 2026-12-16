---
title: 调用 Web API
order: 5
level: 2
minutes: 24
summary: '用 urllib 与 requests 调用公开 API：JSON、查询参数、状态码、超时、重试与密钥管理。'
---

:::note[📌 本章重点]
很多数据不用自己抓：政府、气象、交通、财经网站都提供 **Web API**（应用程序接口），用一个网址就能拿到整理好的数据。这一章学会读懂 HTTP 与 JSON、用 `urllib` 或 `requests` 调用 API、处理错误与重试，并把密钥藏好。`requests` 是外部套件（Thonny“工具 → 管理套件”可安装）；本章先用内置的 `urllib`。
:::

## 5-1 HTTP 与 JSON 复习

**HTTP** 是浏览器和网站之间的语言。一次请求由几个部分组成：

| 部分 | 例子 | 说明 |
| --- | --- | --- |
| 网址（URL） | `https://api.example.com/weather?city=taipei` | `?` 后面是查询参数 |
| 方法（method） | `GET`、`POST` | GET 是“拿数据”；POST 是“送数据” |
| 请求头（headers） | `User-Agent`、`Authorization` | 额外的说明，例如密钥 |
| 状态码（status） | `200`、`404`、`500` | 服务器响应的结果 |

常见状态码：

| 状态码 | 意思 |
| --- | --- |
| `200 OK` | 成功 |
| `400 Bad Request` | 请求参数有错 |
| `401 Unauthorized` | 未登录或密钥错误 |
| `403 Forbidden` | 没有权限 |
| `404 Not Found` | 找不到 |
| `429 Too Many Requests` | 请求太频繁，被限流 |
| `500`／`503` | 服务器出错，稍后再试 |

**JSON** 是 API 最常用的数据格式：用大括号 `{}` 表示对象，用中括号 `[]` 表示数组，文字用双引号包起来：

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

Python 用 `json` 模块在文字与字典之间转换：

```python
import json

text = '{"city": "Taipei", "temperature": 24.5}'
data = json.loads(text)          # JSON 文字 → 字典
print(data["city"])

out = json.dumps(data, ensure_ascii=False)   # 字典 → JSON 文字
print(out)
```

:::tip[💡 小技巧]
`json.dumps(..., ensure_ascii=False)` 保留中文，不转成 `你` 这类转义；`indent=2` 可以让输出变得好读。
:::

:::warning[⚠️ 常见错误]
API 的 JSON 可能有很多层。先打印 `data.keys()` 或 `print(json.dumps(data, indent=2))` 看清楚结构，再逐层取值，不要乱猜。
:::

:::example[📝 例题 1：读出嵌套的 JSON]
**题目**：给定下面的 JSON 文字，取出第一笔预报的日期与最高温。

```json
{"city": "Taipei", "forecast": [{"date": "2026-01-05", "high": 26}, {"date": "2026-01-06", "high": 24}]}
```

**步骤**：

1. 用 `json.loads` 把文字转成字典。
2. 用 `data["forecast"][0]` 取得第一笔。
3. 打印它的 `date` 与 `high`。

**解答**：

```python
import json

text = '{"city": "Taipei", "forecast": [{"date": "2026-01-05", "high": 26}, {"date": "2026-01-06", "high": 24}]}'
data = json.loads(text)
first = data["forecast"][0]

print(first["date"], first["high"])
```
:::

:::example[📝 例题 2：把字典写成 JSON 字符串]
**题目**：把 `{"city": "台北", "temperature": 24.5}` 转成 JSON 文字，并保留中文字符。

**步骤**：

1. 用 `json.dumps(数据, ensure_ascii=False)`。
2. 打印结果。

**解答**：

```python
import json

data = {"city": "台北", "temperature": 24.5}
print(json.dumps(data, ensure_ascii=False))
```
:::

:::quiz[🧠 小测 5-1]
**1. 浏览器向网站“拿数据”最常用的 HTTP 方法是哪一个？**
- [x] `GET`
- [ ] `POST`
- [ ] `DELETE`

**2. 状态码 `404` 代表什么？**
- [x] 找不到资源
- [ ] 成功
- [ ] 服务器错误

**3. `json.loads(text)` 会把 JSON 文字变成什么？**
- [x] Python 的字典或列表
- [ ] 一段 HTML
- [ ] 一个文件
:::

## 5-2 用 urllib 调用 API

Python 内置的 `urllib` 就能发出 HTTP 请求。我们用不需要密钥的公开服务 [Open-Meteo](https://open-meteo.com/) 的天气 API 当例子：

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
print("温度：", weather["temperature"])
print("风速：", weather["windspeed"])
```

拆开来看：

1. `urllib.parse.urlencode(params)` 把字典变成 `latitude=25.03&longitude=121.56...` 这样的查询字符串。
2. `urllib.request.urlopen(url, timeout=10)` 发出 GET 请求，`timeout=10` 表示最多等 10 秒。
3. `resp.read()` 得到字节（bytes），`.decode("utf-8")` 转成文字，再用 `json.loads` 变成字典。

如果要加上请求头（例如自定义 `User-Agent`），可以用 `Request`：

```python
import urllib.request

req = urllib.request.Request(
    "https://api.open-meteo.com/v1/forecast?latitude=25.03&longitude=121.56&current_weather=true",
    headers={"User-Agent": "bitstudy-demo/1.0"},
)
with urllib.request.urlopen(req, timeout=10) as resp:
    print(resp.status, resp.headers.get("Content-Type"))
```

如果你装了 `requests` 套件，同一个请求可以写得更短：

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
`urlencode` 会自动处理中文与空白。不要把查询参数直接用字符串相加，否则遇到 `&`、空格或中文就出错。
:::

:::warning[⚠️ 常见错误]
`resp.read()` 返回的是 bytes，不是文字。忘记加 `.decode("utf-8")` 就直接丢给 `json.loads`，会出现 `TypeError`。
:::

:::example[📝 例题 1：带入城市坐标查天气]
**题目**：把 `params` 改成高雄的坐标（纬度 22.63、经度 120.30），打印目前温度。

**步骤**：

1. 把 `params` 的 `latitude` 改成 `22.63`、`longitude` 改成 `120.30`。
2. 用 `urlencode` 组出网址，调用 API。
3. 从 `data["current_weather"]["temperature"]` 取值。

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

:::example[📝 例题 2：用 urlencode 组出中文查询参数]
**题目**：用 `urlencode` 把 `{"city": "台北市", "lang": "zh"}` 变成查询字符串。

**步骤**：

1. 调用 `urllib.parse.urlencode(params)`。
2. 在结果前面加上 `?` 并打印。

**解答**：

```python
import urllib.parse

params = {"city": "台北市", "lang": "zh"}
print("?" + urllib.parse.urlencode(params))
```
:::

:::quiz[🧠 小测 5-2]
**1. `urllib.parse.urlencode(params)` 的用途是什么？**
- [x] 把字典转成网址的查询字符串
- [ ] 把网址解码成字典
- [ ] 发送 HTTP 请求

**2. `resp.read()` 得到的是什么？**
- [x] bytes，要用 `.decode("utf-8")` 转成文字
- [ ] 已经是字典
- [ ] 一个文件路径

**3. `urlopen(url, timeout=10)` 的 `timeout` 代表什么？**
- [x] 最多等待响应几秒
- [ ] 每 10 秒重试一次
- [ ] 缓存 10 秒
:::

## 5-3 状态码、超时与重试

调用 API 时，总有机会遇到：网络断线、服务器忙、请求太频繁。好的程序要能处理这些情况：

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
                print(f"第 {attempt} 次失败（HTTP {e.code}），稍后再试…")
                time.sleep(2 * attempt)
                continue
            print("这个请求本身有问题：", e.code)
            return None
        except (urllib.error.URLError, TimeoutError) as e:
            print(f"第 {attempt} 次连接失败：{e}")
            time.sleep(2 * attempt)
    return None
```

这个函数的重点：

- **超时（timeout）**：没有设超时，程序可能一直卡在等响应。
- **HTTPError** 是 `URLError` 的子类，要先拦截。`e.code` 就是状态码。
- **429 与 5xx** 通常可以重试；**4xx**（除了 429）重试也没有用，直接上报即可。
- `time.sleep(2 * attempt)` 让每次重试的等待时间递增，避免一直猛打别人的服务器。

用 `requests` 时有更方便的写法：

```python
import requests

try:
    resp = requests.get("https://api.open-meteo.com/v1/forecast?latitude=25.03&longitude=121.56&current_weather=true", timeout=10)
    resp.raise_for_status()          # 4xx／5xx 会抛出异常
    data = resp.json()
    print(data["current_weather"]["temperature"])
except requests.RequestException as e:
    print("调用失败：", e)
```

:::tip[💡 小技巧]
送给别人的 API 的请求之间，至少间隔 1 秒，或在循环里加上 `time.sleep(1)`。这是网络礼貌，也能避免被限流。
:::

:::warning[⚠️ 常见错误]
`urlopen` 遇到 4xx、5xx 会直接抛出 `HTTPError`，不是返回一个“失败”的响应。所以要放进 `try / except` 里。
:::

:::example[📝 例题 1：处理 404 不重试]
**题目**：用 `fetch` 去调用一个不存在的网址（例如 `https://api.open-meteo.com/v1/not-found`），说明会发生什么事。

**步骤**：

1. `urlopen` 会抛出 `HTTPError`，`e.code` 是 404。
2. 不是 429 也不是 5xx，所以打印“这个请求本身有问题：404”并返回 `None`。
3. 不会重试。

**解答**：只打印一次错误信息并返回 `None`，因为 404 重试多少次都不会变成 200。
:::

:::example[📝 例题 2：加上重试次数的常量]
**题目**：把 `fetch` 的重试次数改成模块常量 `MAX_RETRIES = 3`，并让调用时可以只写 `fetch(url)`。

**步骤**：

1. 在文件上方加 `MAX_RETRIES = 3`。
2. 函数签名改为 `def fetch(url: str, retries: int = MAX_RETRIES, timeout: int = 10)`。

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

:::quiz[🧠 小测 5-3]
**1. `urllib.request.urlopen` 遇到 404 会怎样？**
- [x] 抛出 `HTTPError` 异常
- [ ] 返回空字符串
- [ ] 自动重试

**2. 哪一种情况适合重试？**
- [x] 状态码 429 或 500
- [ ] 状态码 404
- [ ] 状态码 401

**3. 为什么要设置 `timeout`？**
- [x] 避免程序一直卡在等待响应
- [ ] 让请求更慢
- [ ] 这是 `urlopen` 的必要参数
:::

## 5-4 密钥管理与整理成表格

有些 API 需要**密钥（API key）**。最基本的原则是：**不要把密钥写在代码里**，尤其不要提交到 GitHub。正确的做法是放在**环境变量**：

```python
import os

api_key = os.environ.get("WEATHER_API_KEY")
if not api_key:
    raise SystemExit("请先设置环境变量 WEATHER_API_KEY")

print("密钥长度：", len(api_key))
```

设置环境变量的方式：

- **Windows（图形界面）**：开始 → 搜索“编辑系统环境变量”→“环境变量”→ 新建用户变量 `WEATHER_API_KEY`。
- **Windows（终端）**：`set WEATHER_API_KEY=你的密钥`（只对这个窗口有效）。
- **macOS／Linux**：在 `~/.zshrc` 或 `~/.bashrc` 加 `export WEATHER_API_KEY=你的密钥`。

调用需要密钥的 API 时，把密钥放在请求头：

```python
import json
import os
import urllib.request

api_key = os.environ.get("WEATHER_API_KEY")
if not api_key:
    raise SystemExit("请先设置环境变量 WEATHER_API_KEY")

req = urllib.request.Request(
    "https://api.example.com/v1/current",
    headers={"Authorization": f"Bearer {api_key}"},
)
with urllib.request.urlopen(req, timeout=10) as resp:
    data = json.loads(resp.read().decode("utf-8"))
print(data)
```

最后，把 API 返回的数据整理成表格（CSV）存起来：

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

print("已写出：", out.name)
```

:::tip[💡 小技巧]
如果密钥不小心外泄（例如贴到网上、提交到 Git），要马上到该服务的网站**撤销并重新生成**一把新的，因为旧密钥已经不能信任。
:::

:::warning[⚠️ 常见错误]
`.env` 这类存放密钥的文件，记得加进 `.gitignore`；也别把密钥贴进截图或聊天室。
:::

:::example[📝 例题 1：读不到密钥时给出清楚的信息]
**题目**：写一段程序，从环境变量 `WEATHER_API_KEY` 读密钥；读不到时打印设置步骤的提示并结束程序。

**步骤**：

1. 用 `os.environ.get("WEATHER_API_KEY")` 取值。
2. 如果得到 `None` 或空字符串，用 `raise SystemExit("提示文字")` 结束。

**解答**：

```python
import os

api_key = os.environ.get("WEATHER_API_KEY")
if not api_key:
    raise SystemExit("找不到 WEATHER_API_KEY：请在系统环境变量或 .env 文件中设置。")
print("已读取密钥")
```
:::

:::example[📝 例题 2：把列表数据存成 CSV]
**题目**：把 `rows = [{"city": "台北", "temp": 24.5}, {"city": "高雄", "temp": 28.0}]` 存成 `output/cities.csv`。

**步骤**：

1. 确认 `output` 文件夹存在（`mkdir(exist_ok=True)`）。
2. 用 `csv.DictWriter` 写入，字段为 `city` 与 `temp`。

**解答**：

```python
import csv
from pathlib import Path

rows = [{"city": "台北", "temp": 24.5}, {"city": "高雄", "temp": 28.0}]
out = Path(__file__).parent / "output" / "cities.csv"
out.parent.mkdir(exist_ok=True)

with out.open("w", encoding="utf-8-sig", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=["city", "temp"])
    writer.writeheader()
    writer.writerows(rows)

print("已写出：", out.name)
```
:::

:::try[🧪 试试看]
用本章的 Open-Meteo 示例，把台北未来三天的最高温打印出来。提示：在 `params` 加上 `"daily": "temperature_2m_max"`、`"forecast_days": 3`、`"timezone": "Asia/Taipei"`，再看 `data["daily"]` 的结构。
:::

:::challenge[🔥 挑战题]
写一个 `weather_report.py`：读取 3 个城市的坐标，调用 Open-Meteo 取得目前气温，成功后把结果写成 `output/weather.csv`（字段：city、temperature、time）；任何一个城市失败时，打印错误但继续处理其他城市。
:::

:::key[🔑 名词卡]
**HTTP**：浏览器与网站通信的协议。**GET／POST**：最常用的两种请求方法。**状态码**：`200` 成功、`404` 找不到、`429` 限流、`500` 服务器错误。**JSON**：用大括号与中括号表示对象的文字格式。**`json.loads`／`json.dumps`**：JSON 文字与 Python 对象互转。**`urllib.request.urlopen`**：发出请求的内置函数。**`urllib.parse.urlencode`**：把参数转成查询字符串。**超时（timeout）**：最多等待响应的时间。**重试（retry）**：失败后再试一次，通常搭配递增的等待时间。**环境变量**：放在操作系统里、不写在代码中的设置值。**API 密钥**：调用需验证的 API 时使用的密码。
:::

:::quiz[🧠 小测 5-4]
**1. API 密钥应该放在哪里？**
- [x] 环境变量
- [ ] 直接写在代码里
- [ ] 提交到 GitHub

**2. 用 `urllib` 加上请求头，正确的写法是？**
- [x] `urllib.request.Request(url, headers={"Authorization": ...})`
- [ ] `urlopen(url, header="Authorization")`
- [ ] `urllib.headers.add(...)`

**3. 密钥不小心外泄时，应该做什么？**
- [x] 立即到该服务撤销旧密钥并生成新的
- [ ] 继续用，没有关系
- [ ] 把密钥改名就好
:::

:::exam[🏆 大测：第 5 章]
**1. HTTP 状态码 `200` 代表什么？**
- [x] 成功
- [ ] 找不到
- [ ] 服务器错误

**2. HTTP 状态码 `429` 代表什么？**
- [x] 请求太频繁，被限流
- [ ] 未授权
- [ ] 成功

**3. 下列哪一个是把 JSON 文字转成 Python 字典的函数？**
- [x] `json.loads`
- [ ] `json.dumps`
- [ ] `json.parse`

**4. `urllib.parse.urlencode({"a": 1, "b": "x y"})` 大约会产生什么？**
- [x] `a=1&b=x+y`
- [ ] `{"a": 1}`
- [ ] `https://example.com`

**5. `resp.read().decode("utf-8")` 的用途是什么？**
- [x] 把响应的 bytes 转成文字
- [ ] 把文字变成 bytes
- [ ] 发出 POST 请求

**6. `urlopen` 遇到 404 时会？**
- [x] 抛出 `HTTPError`
- [ ] 返回 `None`
- [ ] 返回空字典

**7. 哪一种状态码适合重试？**
- [x] 500
- [ ] 404
- [ ] 401

**8. 为什么要设置 `timeout`？**
- [x] 避免程序永远等下去
- [ ] 加快服务器响应
- [ ] 这是必填参数

**9. 关于 API 密钥，哪一项做法正确？**
- [x] 放在环境变量，程序用 `os.environ.get` 读取
- [ ] 直接写在代码的字符串里
- [ ] 上传到公开的 repo 分享

**10. 把 API 数据转成表格文件，最适合用哪个模块？**
- [x] `csv`
- [ ] `urllib`
- [ ] `json`
:::
