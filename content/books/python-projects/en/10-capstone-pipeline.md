---
title: 'Capstone Project: A Personal Automated Reporting Pipeline'
order: 10
level: 3
minutes: 26
summary: 'Combine the skills from the first nine chapters: fetch data, clean it, produce a report, send the summary, and package it all as a little helper that runs automatically every day.'
---

:::note[📌 Chapter overview]
The final chapter is one complete capstone project: a **personal automated reporting pipeline**. It strings together everything you learned in this book — calling an API (chapter 5), cleaning data (chapter 4), writing a CSV report (chapter 3), sending a summary email (chapter 7), adding command-line arguments and logging (chapter 8), and finally running it automatically every day on a schedule (chapter 7).
:::

## 10-1 Pipeline design: the four-step flow

A **pipeline** is the process by which data flows from its source all the way to a result. Our "daily weather summary" can be split into four steps:

| Step | What it does | Input | Output | Chapter |
| --- | --- | --- | --- | --- |
| 1. fetch | Call the weather API | City coordinates | JSON data | Chapter 5 |
| 2. clean | Pick fields, convert types, remove duplicates | JSON data | List of dicts | Chapter 4 |
| 3. report | Write the CSV and the summary text | List of dicts | `output/weather.csv` | Chapter 3 |
| 4. send | Send the summary email | Report and summary | Inbox | Chapter 7 |

The project folder could look like this:

```text
daily_report/
├── config.json      ← coordinates, recipients, switches
├── pipeline.py      ← main program (the four-step flow)
├── test_pipeline.py ← tests
└── output/          ← report output
```

The skeleton of the main program turns the four steps into four functions and wires them together in `main()`:

```python
def fetch(config: dict) -> dict:
    """Step 1: Get the raw data from the API."""
    ...


def clean(raw: dict) -> list[dict]:
    """Step 2: Turn the raw data into a clean list."""
    ...


def build_report(records: list[dict], out_path) -> None:
    """Step 3: Write the list out as a CSV."""
    ...


def send_summary(records: list[dict], config: dict) -> None:
    """Step 4: Send the summary."""
    ...


def main() -> None:
    config = load_config()
    raw = fetch(config)
    records = clean(raw)
    build_report(records, out_path)
    send_summary(records, config)
```

Each function does just one thing, with clear inputs and outputs; this is the "break the problem into steps" habit you have been practising throughout the first nine chapters.

:::tip[💡 Tip]
Before you write a pipeline, sketch out on paper what the data looks like: what does the output of step 1 look like? What does step 2 hand to step 3? Write down the input and output of each step, and the program will take shape naturally.
:::

:::warning[⚠️ Common mistake]
Do not put all four steps into one big function in `main()`. Writing them separately does more than make the code easy to read: it is also what lets you test each step on its own (chapter 9).
:::

:::example[📝 Example 1: Breaking down another pipeline]
**Task**: Break "send a file statistics summary for the Downloads folder every morning" into four steps.

**Steps**:

1. fetch: list the files in the Downloads folder (chapter 2).
2. clean: count them, total their size, and group them by type (chapter 2).
3. report: write `stats.csv` (chapter 3).
4. send: send the summary email (chapter 7).

**Answer**: fetch (list files) → clean (count and group) → report (write CSV) → send (send email).
:::

:::example[📝 Example 2: Finding a bad pipeline design]
**Task**: Ming put "send the email" inside `clean()`. What problems would that cause?

**Steps**:

1. `clean()` should only be responsible for cleaning data; it should not have external side effects (sending email).
2. When you test `clean()`, it would really send an email, which is a nuisance.
3. If sending the email fails, the cleaning fails along with it.

**Answer**: Each step should do only one thing; sending the email belongs in its own `send_summary()` step.
:::

:::quiz[🧠 Quiz 10-1]
**1. What is the correct order of the four steps of a "reporting pipeline"?**
- [x] fetch → clean → report → send
- [ ] send → fetch → report → clean
- [ ] clean → send → fetch → report

**2. Why write each step as a separate function?**
- [x] It is easy to read and easy to test, and each step can be replaced on its own
- [ ] It makes the program run faster
- [ ] It is a Python rule

**3. What should NOT appear inside the `clean()` function?**
- [x] Actions with side effects such as sending email or writing files
- [ ] Converting data types
- [ ] Filtering rows
:::

## 10-2 Fetching and cleaning the data

**Step one: fetch.** This step deals with the outside world: calling an API, reading a file or a web page. The example simulates an API response with a local JSON file:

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

**Step two: clean.** Real data always has problems: duplicates, missing values, wrong types. The job of `clean()` is to turn it into a clean, consistent list:

```python
def clean(raw: dict) -> list[dict]:
    """Turn the raw JSON into a clean, de-duplicated, sorted list."""
    cleaned: dict[str, dict] = {}
    for item in raw.get("list", []):
        date = item.get("date")
        temp = item.get("temp")
        if not date or temp is None:
            continue
        cleaned[str(date)] = {"date": str(date), "temp": float(temp)}
    return [cleaned[d] for d in sorted(cleaned)]
```

After the sample data above goes through `clean()`:

- `2026-01-07` has `temp` set to `null` (Python's `None`) → skipped.
- `2026-01-06` appears twice → the dictionary is keyed by date, so duplicates are removed automatically.
- `sorted(cleaned)` puts them in order.

When you call the API for real, `fetch()` is written the way you learned in chapter 5:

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

:::tip[💡 Tip]
During development, first save a "fake API response" as a JSON file (called a fixture) so that `clean()` can be tested offline; once you are sure the logic is right, switch over to the real `fetch()`.
:::

:::warning[⚠️ Common mistake]
`temp` might be the integer `24`, the decimal `24.5`, or even `None`. Always check for `None` before converting the type, or `float(None)` will fail.
:::

:::example[📝 Example 1: Cleaning missing values and duplicates]
**Task**: `raw = {"list": [{"date": "2026-01-01", "temp": 20}, {"date": "2026-01-01", "temp": 21}, {"date": "2026-01-02", "temp": None}]}`. After `clean()`, how many records are left?

**Steps**:

1. The first record, `2026-01-01` → put into the dictionary.
2. The second record is the same day → it overwrites the previous one (leaving temperature 21).
3. The third record has `temp` set to `None` → skipped.

**Answer**: Only 1 record is left: `[{"date": "2026-01-01", "temp": 21.0}]`.
:::

:::example[📝 Example 2: A conversion that tolerates errors]
**Task**: If `temp` is the text `"N/A"`, `float("N/A")` will fail. Rewrite it as a safe conversion.

**Steps**:

1. Use `try: temp = float(temp) except (TypeError, ValueError): continue`.
2. If the conversion fails, skip this record.

**Answer**:

```python
def to_float(value):
    try:
        return float(value)
    except (TypeError, ValueError):
        return None
```
:::

:::quiz[🧠 Quiz 10-2]
**1. What should `clean()` do when it sees that `temp` is `None`?**
- [x] Skip that record (or give it a sensible default value)
- [ ] Just call `float(None)`
- [ ] Stop the whole program

**2. Why does using "the date as the dictionary key" remove duplicates?**
- [x] The same key only keeps the last value
- [ ] Dictionaries sort themselves automatically
- [ ] Dictionaries cannot have duplicate keys and will raise an error

**3. What is the benefit of using a "fake API response" during development?**
- [x] You can test the cleaning logic offline and reliably
- [ ] It makes the program run slower
- [ ] You do not need to write clean()
:::

## 10-3 Building the report and sending the summary

**Step three: report.** Write the cleaned list out as a CSV, and at the same time produce a handy summary sentence:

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
        return "No data today."
    avg = sum(r["temp"] for r in records) / len(records)
    hottest = max(records, key=lambda r: r["temp"])
    return (
        f"{len(records)} records in total, average {avg:.1f} degrees, "
        f"hottest {hottest['temp']} degrees ({hottest['date']})."
    )
```

Note the `f"{avg:.1f}"` syntax: it formats a number to one decimal place. This is an f-string format spec.

**Step four: send.** Attach the report to the summary and email it to yourself (the `smtplib` from chapter 7):

```python
import os
import smtplib
from email.message import EmailMessage
from pathlib import Path


def send_summary(records: list[dict], report_path: Path) -> None:
    sender = os.environ.get("MAIL_USERNAME")
    password = os.environ.get("MAIL_PASSWORD")
    if not sender or not password:
        print("Mail environment variables are not set; skipping the email.")
        return

    msg = EmailMessage()
    msg["Subject"] = "Daily weather summary"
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
    print("Summary sent")
```

:::tip[💡 Tip]
`f"{avg:.1f}"` rounds to one decimal place; `f"{n:,}"` adds thousands-separator commas (`1,234`); `f"{x=}"` is handy when debugging, because it prints the variable name as well as its value.
:::

:::warning[⚠️ Common mistake]
"Sending the email" is the step most likely to fail in the whole pipeline (network, password, being blocked). While testing, do not send email yet: you can change `send_summary` so that it only does `print(summary_text(records))`.
:::

:::example[📝 Example 1: Making a summary with an f-string]
**Task**: Given `records = [{"date": "2026-01-05", "temp": 24.5}, {"date": "2026-01-06", "temp": 22.1}]`, write out the string that `summary_text(records)` returns.

**Steps**:

1. There are 2 records, and the average is `(24.5 + 22.1) / 2 = 23.3`.
2. The highest is 24.5 (date `2026-01-05`).
3. Put them into the f-string: `2 records in total, average 23.3 degrees, hottest 24.5 degrees (2026-01-05).`

**Answer**: `2 records in total, average 23.3 degrees, hottest 24.5 degrees (2026-01-05).`
:::

:::example[📝 Example 2: A summary when there is no data]
**Task**: What should `summary_text()` return when `records` is an empty list?

**Steps**:

1. Add `if not records: return "No data today."` at the start of the function.
2. Only otherwise calculate the average.

**Answer**: It returns "No data today.", which also avoids a division-by-zero error.
:::

:::quiz[🧠 Quiz 10-3]
**1. What does `.1f` in `f"{avg:.1f}"` mean?**
- [x] Floating-point format with one digit after the decimal point
- [ ] Multiply by 1
- [ ] Turn the number into text

**2. Why check `if not records` before calculating the average?**
- [x] To avoid division by zero (an empty list has length 0)
- [ ] It is faster
- [ ] There is no particular reason

**3. When testing the pipeline, how should you handle the "send email" step?**
- [x] Do not send email yet; just print the summary text
- [ ] You must really send it to yourself
- [ ] Delete the email-sending code
:::

## 10-4 Packaging it for sharing and running it daily

With the tool written, the last step is **packaging**: letting other people (or future you) know how to use it, and running it automatically every day.

A good `README.md` should at least contain:

```text
# Daily Weather Summary Tool

### What this tool does
Reads the Central Weather API, produces a daily weather CSV report (output/weather.csv), and emails the summary to yourself.

### Before you run it
1. Install the packages: requests (or just use the built-in urllib)
2. Set the environment variables MAIL_USERNAME and MAIL_PASSWORD

### How to run it
python pipeline.py
```

**`requirements.txt`** records the packages this project needs:

```text
requests
pytest
```

Once someone else has your project, they only need to run `pip install -r requirements.txt` to set up the environment.

**Running it automatically every day** (the tools you learned in chapter 7):

- **Windows**: Task Scheduler → Create Basic Task → Daily → 08:00 → Start a program → fill in the path to `python.exe`, put the full path to `pipeline.py` in the arguments, and the project folder as the start-in folder.
- **macOS / Linux**: add `0 8 * * * cd /your/daily_report && python3 pipeline.py` with `crontab -e`.
- **Key point**: build paths in your code from `Path(__file__).parent`; do not rely on the "current working directory".

If you want to give a `.py` file to someone who does not know Python, you can also package it as a Windows executable (for example with `pyinstaller` — an advanced topic, outside the scope of this book).

:::tip[💡 Tip]
Before sharing, follow the README steps from the beginning on a "clean" computer (or in a fresh virtual environment). If something is missing, you will know what the README needs to add.
:::

:::warning[⚠️ Common mistake]
Do not package and share the passwords, API keys or environment variables from your own `config.json`. Check the file contents once before sharing.
:::

:::example[📝 Example 1: Writing the three sections of a README]
**Task**: What are the three sections a good README should have at least?

**Steps**:

1. What this tool does.
2. Preparation before running it (packages, environment variables).
3. How to run it (commands) and where the output goes.

**Answer**: A description of its purpose, setup and installation, and how to run it (including where the output is).
:::

:::example[📝 Example 2: The requirements.txt format]
**Task**: The project uses `requests` and `pytest`. Write the contents of `requirements.txt`.

**Steps**:

1. One package name per line.
2. Version numbers are optional.

**Answer**:

```text
requests
pytest
```
:::

:::try[🧪 Try it]
Take any small tool from chapters 1–9, add a `README.md` and a `requirements.txt`, and run it again from scratch in an old virtual environment, following the README steps.
:::

:::challenge[🔥 Challenge]
Complete the whole "daily weather summary" pipeline: write `pipeline.py` (with `fetch`, `clean`, `build_report`, `summary_text` and `send_summary`), `test_pipeline.py` (testing `clean` and `summary_text`), `config.json` and `README.md`. Run `python pipeline.py` to produce `output/weather.csv`, and confirm that the summary text is correct.
:::

:::key[🔑 Key terms]
**pipeline**: the connected sequence of processing steps that takes data from its source to a result. **fetch**: get data from an external source. **clean**: convert types, remove duplicates, fill in missing values. **report**: write the data out to a file. **send**: send the summary or notification. **fixture**: a fixed sample of data used for development and testing. **`requirements.txt`**: the list of packages the project needs. **README.md**: explains what the tool does, how to prepare, and how to run it.
:::

:::quiz[🧠 Quiz 10-4]
**1. What three things should a README at least explain clearly?**
- [x] Purpose, preparation, how to run it
- [ ] Your favourite colour, the author's height, what to have for dinner
- [ ] Only how to run it

**2. After someone gets your project, which command installs the packages it needs?**
- [x] `pip install -r requirements.txt`
- [ ] `python requirements.txt`
- [ ] `pytest install`

**3. Before sharing a project, what must you always check?**
- [x] Whether passwords or keys are being shared along with it
- [ ] Whether the file names look nice
- [ ] Whether the code has lots of comments
:::

:::exam[🏆 Chapter 10 test]
**1. What is the first step of a reporting pipeline?**
- [x] Fetching the data
- [ ] Sending the summary
- [ ] Writing the CSV

**2. What is the responsibility of the "clean" step in a pipeline?**
- [x] Converting types, removing duplicates, handling missing values
- [ ] Sending email
- [ ] Creating a window

**3. What should the `clean()` function NOT do?**
- [x] Side effects such as sending email or writing files
- [ ] Check for `None`
- [ ] Convert to `float`

**4. What happens with `float("N/A")`?**
- [x] It raises `ValueError`
- [ ] It returns 0
- [ ] It returns `None`

**5. What does `f"{avg:.1f}"` do?**
- [x] Formats the number to one decimal place
- [ ] Divides the number by 1
- [ ] Converts it to an integer

**6. What may happen if you calculate the average of an empty list?**
- [x] Division by zero (`ZeroDivisionError`)
- [ ] Nothing happens
- [ ] It returns 0 automatically

**7. Which file should hold the list of packages the project needs?**
- [x] `requirements.txt`
- [ ] `README.md`
- [ ] `config.json`

**8. On Windows, which tool is most suitable for running something automatically every day?**
- [x] Task Scheduler
- [ ] File Explorer
- [ ] Calculator

**9. When a scheduled task runs, why build paths with `Path(__file__).parent`?**
- [x] Because the working directory of a background scheduled run may differ from a manual run
- [ ] It is faster
- [ ] It is a rule

**10. Before sharing a project, what is the purpose of running it again in a clean environment following the README?**
- [x] To confirm that others can succeed by following it, and find what the README is missing
- [ ] To make the computer faster
- [ ] To increase the file size
:::
