---
title: Calling Web APIs
order: 5
level: 2
minutes: 24
summary: 'Call public APIs with urllib and requests: JSON, query parameters, status codes, timeouts, retries and key management.'
---

:::note[📌 Chapter overview]
A lot of data is already gathered for you: government, weather, transport and finance websites all offer **Web APIs** (application programming interfaces), where a single URL gets you neatly organised data. This chapter teaches you to read HTTP and JSON, call an API with `urllib` or `requests`, handle errors and retries, and keep your API keys safe. `requests` is an external package (you can install it from Thonny → Tools → Manage packages); this chapter starts with the built-in `urllib`.
:::

## 5-1 HTTP and JSON review

**HTTP** is the language browsers and websites use to talk to each other. A request is made up of a few parts:

| Part | Example | Meaning |
| --- | --- | --- |
| URL | `https://api.example.com/weather?city=taipei` | Everything after `?` is the query string |
| Method | `GET`, `POST` | GET "gets data"; POST "sends data" |
| Headers | `User-Agent`, `Authorization` | Extra information, such as an API key |
| Status code | `200`, `404`, `500` | The result the server sends back |

Common status codes:

| Status code | Meaning |
| --- | --- |
| `200 OK` | Success |
| `400 Bad Request` | Something is wrong with the request parameters |
| `401 Unauthorized` | Not logged in, or the key is wrong |
| `403 Forbidden` | You don't have permission |
| `404 Not Found` | Not found |
| `429 Too Many Requests` | Too many requests; you are being rate limited |
| `500` / `503` | The server had a problem; try again later |

**JSON** is the data format APIs use most: curly braces `{}` mark an object, square brackets `[]` mark an array, and text is wrapped in double quotes:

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

Python uses the `json` module to convert between text and dictionaries:

```python
import json

text = '{"city": "Taipei", "temperature": 24.5}'
data = json.loads(text)          # JSON text → dictionary
print(data["city"])

out = json.dumps(data, ensure_ascii=False)   # dictionary → JSON text
print(out)
```

:::tip[💡 Tip]
`json.dumps(..., ensure_ascii=False)` shows non-ASCII text such as Chinese directly instead of turning it into a Unicode escape sequence like `\u4f60`; `indent=2` makes the output easier to read.
:::

:::warning[⚠️ Common mistake]
The JSON an API returns can be nested many levels deep. First print `data.keys()` or `print(json.dumps(data, indent=2))` to see the structure clearly, then pick out values one level at a time — don't guess.
:::

:::example[📝 Example 1: Read values out of nested JSON]
**Task**: Given the JSON text below, get the date and the high temperature of the first forecast entry.

```json
{"city": "Taipei", "forecast": [{"date": "2026-01-05", "high": 26}, {"date": "2026-01-06", "high": 24}]}
```

**Steps**:

1. Turn the text into a dictionary with `json.loads`.
2. Get the first entry with `data["forecast"][0]`.
3. Print its `date` and `high`.

**Answer**:

```python
import json

text = '{"city": "Taipei", "forecast": [{"date": "2026-01-05", "high": 26}, {"date": "2026-01-06", "high": 24}]}'
data = json.loads(text)
first = data["forecast"][0]

print(first["date"], first["high"])
```
:::

:::example[📝 Example 2: Turn a dictionary into a JSON string]
**Task**: Turn `{"city": "Taipei", "temperature": 24.5}` into JSON text and keep the characters as they are.

**Steps**:

1. Use `json.dumps(data, ensure_ascii=False)`.
2. Print the result.

**Answer**:

```python
import json

data = {"city": "Taipei", "temperature": 24.5}
print(json.dumps(data, ensure_ascii=False))
```
:::

:::quiz[🧠 Quiz 5-1]
**1. Which HTTP method does a browser most often use to "get data" from a website?**
- [x] `GET`
- [ ] `POST`
- [ ] `DELETE`

**2. What does the status code `404` mean?**
- [x] The resource was not found
- [ ] Success
- [ ] The server had an error

**3. What does `json.loads(text)` turn JSON text into?**
- [x] A Python dictionary or list
- [ ] A piece of HTML
- [ ] A file
:::

## 5-2 Calling an API with urllib

Python's built-in `urllib` can send HTTP requests. We'll use the weather API from [Open-Meteo](https://open-meteo.com/), a public service that needs no key, as our example:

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
print("Temperature:", weather["temperature"])
print("Wind speed:", weather["windspeed"])
```

Taking it apart:

1. `urllib.parse.urlencode(params)` turns the dictionary into a query string such as `latitude=25.03&longitude=121.56...`.
2. `urllib.request.urlopen(url, timeout=10)` sends a GET request; `timeout=10` means wait at most 10 seconds.
3. `resp.read()` gives you bytes; `.decode("utf-8")` turns them into text, and `json.loads` turns that into a dictionary.

If you want to add headers (for example a custom `User-Agent`), use `Request`:

```python
import urllib.request

req = urllib.request.Request(
    "https://api.open-meteo.com/v1/forecast?latitude=25.03&longitude=121.56&current_weather=true",
    headers={"User-Agent": "bitstudy-demo/1.0"},
)
with urllib.request.urlopen(req, timeout=10) as resp:
    print(resp.status, resp.headers.get("Content-Type"))
```

If you have the `requests` package installed, the same request can be written more briefly:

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

:::tip[💡 Tip]
`urlencode` handles spaces and non-ASCII characters (such as Chinese) for you. Don't build query parameters by adding strings together, or a value containing `&`, a space or Chinese text will break.
:::

:::warning[⚠️ Common mistake]
`resp.read()` returns bytes, not text. If you forget `.decode("utf-8")` and hand the bytes straight to `json.loads`, you get a `TypeError`.
:::

:::example[📝 Example 1: Look up the weather with a city's coordinates]
**Task**: Change `params` to the coordinates of Kaohsiung (latitude 22.63, longitude 120.30) and print the current temperature.

**Steps**:

1. Change `latitude` in `params` to `22.63` and `longitude` to `120.30`.
2. Build the URL with `urlencode` and call the API.
3. Get the value from `data["current_weather"]["temperature"]`.

**Answer**:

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

:::example[📝 Example 2: Build a query string with urlencode]
**Task**: Use `urlencode` to turn `{"city": "Taipei City", "lang": "zh"}` into a query string.

**Steps**:

1. Call `urllib.parse.urlencode(params)`.
2. Put `?` in front of the result and print it.

**Answer**:

```python
import urllib.parse

params = {"city": "Taipei City", "lang": "zh"}
print("?" + urllib.parse.urlencode(params))
```
:::

:::quiz[🧠 Quiz 5-2]
**1. What is `urllib.parse.urlencode(params)` used for?**
- [x] Turning a dictionary into a URL query string
- [ ] Decoding a URL into a dictionary
- [ ] Sending an HTTP request

**2. What does `resp.read()` give you?**
- [x] Bytes, which you turn into text with `.decode("utf-8")`
- [ ] A dictionary already
- [ ] A file path

**3. What does `timeout` in `urlopen(url, timeout=10)` mean?**
- [x] The maximum number of seconds to wait for a response
- [ ] Retry once every 10 seconds
- [ ] Cache for 10 seconds
:::

## 5-3 Status codes, timeouts and retries

When you call an API, you will eventually run into a dropped connection, a busy server or a request that is too frequent. A good program has to handle these situations:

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
                print(f"Attempt {attempt} failed (HTTP {e.code}), retrying shortly…")
                time.sleep(2 * attempt)
                continue
            print("The request itself is invalid:", e.code)
            return None
        except (urllib.error.URLError, TimeoutError) as e:
            print(f"Attempt {attempt} connection failed: {e}")
            time.sleep(2 * attempt)
    return None
```

The key points of this function:

- **Timeout**: without a timeout, the program may hang forever waiting for a response.
- **HTTPError** is a subclass of `URLError`, so catch it first. `e.code` is the status code.
- **429 and 5xx** can usually be retried; retrying **4xx** (other than 429) is pointless, so just report it.
- `time.sleep(2 * attempt)` makes the wait longer with each retry, so you don't keep hammering someone else's server.

With `requests` there is a more convenient way to write it:

```python
import requests

try:
    resp = requests.get("https://api.open-meteo.com/v1/forecast?latitude=25.03&longitude=121.56&current_weather=true", timeout=10)
    resp.raise_for_status()          # raises an exception on 4xx / 5xx
    data = resp.json()
    print(data["current_weather"]["temperature"])
except requests.RequestException as e:
    print("Request failed:", e)
```

:::tip[💡 Tip]
Leave at least 1 second between requests to someone else's API, or add `time.sleep(1)` inside the loop. That is good netiquette, and it also helps you avoid being rate limited.
:::

:::warning[⚠️ Common mistake]
When `urlopen` hits a 4xx or 5xx it raises `HTTPError` straight away — it does not return a "failure" response. So put it inside a `try / except`.
:::

:::example[📝 Example 1: Handle a 404 without retrying]
**Task**: Use `fetch` to call a URL that does not exist (for example `https://api.open-meteo.com/v1/not-found`) and explain what happens.

**Steps**:

1. `urlopen` raises `HTTPError`, and `e.code` is 404.
2. That is neither 429 nor 5xx, so it prints "The request itself is invalid: 404" and returns `None`.
3. There is no retry.

**Answer**: It prints the error message once and returns `None`, because no matter how many times you retry, a 404 will never turn into a 200.
:::

:::example[📝 Example 2: Put the retry count in a constant]
**Task**: Change the retry count of `fetch` to a module constant `MAX_RETRIES = 3`, so that calling it needs only `fetch(url)`.

**Steps**:

1. Add `MAX_RETRIES = 3` at the top of the file.
2. Change the function signature to `def fetch(url: str, retries: int = MAX_RETRIES, timeout: int = 10)`.

**Answer**:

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

:::quiz[🧠 Quiz 5-3]
**1. What happens when `urllib.request.urlopen` hits a 404?**
- [x] It raises an `HTTPError` exception
- [ ] It returns an empty string
- [ ] It retries automatically

**2. Which situation is suitable for retrying?**
- [x] A status code of 429 or 500
- [ ] A status code of 404
- [ ] A status code of 401

**3. Why should you set a `timeout`?**
- [x] To stop the program from waiting for a response forever
- [ ] To make the request slower
- [ ] It is a required argument of `urlopen`
:::

## 5-4 Key management and turning data into a table

Some APIs need an **API key**. The basic rule is: **do not write the key in your code**, and above all do not commit it to GitHub. The right place to put it is an **environment variable**:

```python
import os

api_key = os.environ.get("WEATHER_API_KEY")
if not api_key:
    raise SystemExit("Please set the WEATHER_API_KEY environment variable first")

print("Key length:", len(api_key))
```

Ways to set an environment variable:

- **Windows (graphical)**: Start → search for "Edit the system environment variables" → "Environment Variables" → add a user variable `WEATHER_API_KEY`.
- **Windows (terminal)**: `set WEATHER_API_KEY=your_key` (only valid in that window).
- **macOS / Linux**: add `export WEATHER_API_KEY=your_key` to `~/.zshrc` or `~/.bashrc`.

When you call an API that needs a key, put the key in a header:

```python
import json
import os
import urllib.request

api_key = os.environ.get("WEATHER_API_KEY")
if not api_key:
    raise SystemExit("Please set the WEATHER_API_KEY environment variable first")

req = urllib.request.Request(
    "https://api.example.com/v1/current",
    headers={"Authorization": f"Bearer {api_key}"},
)
with urllib.request.urlopen(req, timeout=10) as resp:
    data = json.loads(resp.read().decode("utf-8"))
print(data)
```

Finally, tidy the data the API returns into a table (CSV) and save it:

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

print("Wrote:", out.name)
```

:::tip[💡 Tip]
If a key leaks by accident (for example you paste it online or commit it to Git), go to that service's website straight away and **revoke it and generate** a new one, because the old key can no longer be trusted.
:::

:::warning[⚠️ Common mistake]
Remember to add files that hold keys, such as `.env`, to `.gitignore`; and don't paste keys into screenshots or chat rooms either.
:::

:::example[📝 Example 1: Give a clear message when the key is missing]
**Task**: Write a short program that reads the key from the `WEATHER_API_KEY` environment variable; when it cannot find one, print a hint about how to set it and end the program.

**Steps**:

1. Get the value with `os.environ.get("WEATHER_API_KEY")`.
2. If you get `None` or an empty string, end with `raise SystemExit("message")`.

**Answer**:

```python
import os

api_key = os.environ.get("WEATHER_API_KEY")
if not api_key:
    raise SystemExit("WEATHER_API_KEY not found: please set it in the system environment variables or in a .env file.")
print("API key loaded")
```
:::

:::example[📝 Example 2: Save a list of data as CSV]
**Task**: Save `rows = [{"city": "Taipei", "temp": 24.5}, {"city": "Kaohsiung", "temp": 28.0}]` to `output/cities.csv`.

**Steps**:

1. Make sure the `output` folder exists (`mkdir(exist_ok=True)`).
2. Write it with `csv.DictWriter`, with the fields `city` and `temp`.

**Answer**:

```python
import csv
from pathlib import Path

rows = [{"city": "Taipei", "temp": 24.5}, {"city": "Kaohsiung", "temp": 28.0}]
out = Path(__file__).parent / "output" / "cities.csv"
out.parent.mkdir(exist_ok=True)

with out.open("w", encoding="utf-8-sig", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=["city", "temp"])
    writer.writeheader()
    writer.writerows(rows)

print("Wrote:", out.name)
```
:::

:::try[🧪 Try it]
Using the Open-Meteo example from this chapter, print the maximum temperature for the next three days in Taipei. Hint: add `"daily": "temperature_2m_max"`, `"forecast_days": 3` and `"timezone": "Asia/Taipei"` to `params`, then look at the structure of `data["daily"]`.
:::

:::challenge[🔥 Challenge]
Write a `weather_report.py`: read the coordinates of 3 cities, call Open-Meteo to get the current temperature for each one, and when a call succeeds write the result to `output/weather.csv` (columns: city, temperature, time). If any city fails, print the error but keep going with the others.
:::

:::key[🔑 Key terms]
**HTTP**: the protocol browsers and websites use to communicate. **GET / POST**: the two most common request methods. **Status code**: `200` success, `404` not found, `429` rate limited, `500` server error. **JSON**: a text format that uses braces and brackets to represent objects. **`json.loads` / `json.dumps`**: convert between JSON text and Python objects. **`urllib.request.urlopen`**: the built-in function that sends a request. **`urllib.parse.urlencode`**: turns parameters into a query string. **Timeout**: the maximum time to wait for a response. **Retry**: trying again after a failure, usually with a growing wait each time. **Environment variable**: a setting kept in the operating system rather than written in your code. **API key**: the password used when calling an API that requires authentication.
:::

:::quiz[🧠 Quiz 5-4]
**1. Where should an API key be kept?**
- [x] In an environment variable
- [ ] Written directly in the code
- [ ] Committed to GitHub

**2. Which is the correct way to add a request header with `urllib`?**
- [x] `urllib.request.Request(url, headers={"Authorization": ...})`
- [ ] `urlopen(url, header="Authorization")`
- [ ] `urllib.headers.add(...)`

**3. What should you do if a key leaks by accident?**
- [x] Immediately revoke the old key on that service and generate a new one
- [ ] Keep using it; it's fine
- [ ] Just rename the key
:::

:::exam[🏆 Chapter 5 test]
**1. What does the HTTP status code `200` mean?**
- [x] Success
- [ ] Not found
- [ ] Server error

**2. What does the HTTP status code `429` mean?**
- [x] Too many requests; you are being rate limited
- [ ] Unauthorized
- [ ] Success

**3. Which of the following turns JSON text into a Python dictionary?**
- [x] `json.loads`
- [ ] `json.dumps`
- [ ] `json.parse`

**4. What does `urllib.parse.urlencode({"a": 1, "b": "x y"})` roughly produce?**
- [x] `a=1&b=x+y`
- [ ] `{"a": 1}`
- [ ] `https://example.com`

**5. What is `resp.read().decode("utf-8")` used for?**
- [x] Turning the response bytes into text
- [ ] Turning text into bytes
- [ ] Sending a POST request

**6. What does `urlopen` do when it hits a 404?**
- [x] Raises `HTTPError`
- [ ] Returns `None`
- [ ] Returns an empty dictionary

**7. Which status code is suitable for retrying?**
- [x] 500
- [ ] 404
- [ ] 401

**8. Why set a `timeout`?**
- [x] To stop the program from waiting forever
- [ ] To make the server respond faster
- [ ] It is a required argument

**9. Which practice is correct for API keys?**
- [x] Keep it in an environment variable and read it with `os.environ.get`
- [ ] Write it directly in a string in the code
- [ ] Upload it to a public repo to share

**10. Which module is the best fit for turning API data into a table file?**
- [x] `csv`
- [ ] `urllib`
- [ ] `json`
:::
