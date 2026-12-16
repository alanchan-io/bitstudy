---
title: Automatic Emails and Notifications
order: 7
level: 3
minutes: 24
summary: 'Send emails with attachments using smtplib, keep your account name and password in environment variables, and set up a schedule with the tools built into your operating system.'
---

:::note[📌 Chapter overview]
Once a tool is built, it is best if it can "tell you the result" on its own: every morning, a summary arrives in your inbox. In this chapter you learn to send mail with the built-in `smtplib`, add attachments and HTML content, keep your password safely in environment variables, and finally use Windows Task Scheduler or macOS scheduling to make it run by itself every day.
:::

## 7-1 What is SMTP?

How does an email get from your computer to someone else's mailbox? It travels via **SMTP (Simple Mail Transfer Protocol)**:

1. Your program connects to the **sending server** (for example Gmail's `smtp.gmail.com`).
2. After it authenticates with the account and password, it hands the message to the server.
3. The sending server then delivers the message to the server that holds the recipient's mailbox.

A few pieces of information you need in order to send mail:

| Item | Example (Gmail) | Description |
| --- | --- | --- |
| SMTP server | `smtp.gmail.com` | The host you connect to when sending |
| Port | `465` (SSL) or `587` (STARTTLS) | Two ways to encrypt the connection |
| Account | Your full Gmail address | Used to log in to SMTP |
| Password | **App password** | Not your Google account password |

An **app password** is a dedicated password offered by services such as Google and Outlook: first turn on "two-step verification", then generate a 16-character password in the security settings, specifically for programs to send mail. That way, even if the password leaks, you can revoke that one on its own without affecting your main account.

:::tip[💡 Tip]
Every mail provider has different SMTP settings: Gmail is `smtp.gmail.com:465`, Outlook is `smtp.office365.com:587`. Before writing code, look up "SMTP settings" in your mail provider's help centre.
:::

:::warning[⚠️ Common mistake]
Do not use the main password you normally sign in to your mailbox with. Most services now require sending programs to use an "app password", and the main password is not accepted for SMTP login at all.
:::

:::example[📝 Example 1: Find the connection information you need]
**Task**: You are going to send mail with a Gmail account. Which four pieces of information do you need?

**Steps**:

1. SMTP server: `smtp.gmail.com`.
2. Port: 465 (SSL).
3. Account: your full Gmail address.
4. Password: an app password generated in your Google account's security settings.

**Answer**: the server, the port, the account, and the app password.
:::

:::example[📝 Example 2: Why use an app password?]
**Task**: Mei wrote her Google account password straight into her program. What is the risk?

**Steps**:

1. The code might be shared, uploaded to the internet, or left on a public computer.
2. If the main password leaks, the whole Google account is affected (mail, Drive).
3. An app password can be revoked on its own, and its permissions are more limited.

**Answer**: a leaked main password is a big risk; you should use an app password that can be revoked separately, and keep it in an environment variable rather than in the code.
:::

:::quiz[🧠 Quiz 7-1]
**1. What is SMTP?**
- [x] A protocol for sending email
- [ ] A compressed file format
- [ ] A browser

**2. What are Gmail's SMTP server and port?**
- [x] `smtp.gmail.com`, 465 (SSL)
- [ ] `gmail.com`, 80
- [ ] `mail.google.com`, 21

**3. Which password should a program use when sending mail?**
- [x] An app password
- [ ] Your Google account sign-in password
- [ ] No password is needed
:::

## 7-2 Sending your first email with smtplib

`smtplib` is Python's built-in mail-sending module, and `email.message.EmailMessage` is used to assemble the message:

```python
import os
import smtplib
from email.message import EmailMessage

sender = os.environ["MAIL_USERNAME"]
password = os.environ["MAIL_PASSWORD"]

msg = EmailMessage()
msg["Subject"] = "Daily summary"
msg["From"] = sender
msg["To"] = sender
msg.set_content("Here is today's summary.\n\nWeather: sunny, 24 degrees.")

with smtplib.SMTP_SSL("smtp.gmail.com", 465) as server:
    server.login(sender, password)
    server.send_message(msg)

print("Sent")
```

Line by line:

- `msg["Subject"]`, `msg["From"]`, `msg["To"]`: the subject, sender and recipient of the message. When you send to yourself, `To` can be the same as `From`.
- `msg.set_content(...)`: the plain-text body of the message.
- `smtplib.SMTP_SSL("smtp.gmail.com", 465)`: connects to Gmail over an SSL-encrypted connection.
- `server.login(sender, password)`: logs in to SMTP.
- `server.send_message(msg)`: sends the message.

Some servers use port 587 with STARTTLS:

```python
import os
import smtplib
from email.message import EmailMessage

sender = os.environ["MAIL_USERNAME"]
password = os.environ["MAIL_PASSWORD"]

msg = EmailMessage()
msg["Subject"] = "Test message"
msg["From"] = sender
msg["To"] = sender
msg.set_content("Hello from Python!")

with smtplib.SMTP("smtp.example.com", 587) as server:
    server.starttls()
    server.login(sender, password)
    server.send_message(msg)
```

Sending can fail (the network, a wrong password, being blocked). In real use, wrap it in `try / except`:

```python
try:
    with smtplib.SMTP_SSL("smtp.gmail.com", 465) as server:
        server.login(sender, password)
        server.send_message(msg)
    print("Sent")
except smtplib.SMTPAuthenticationError:
    print("The account or app password is incorrect")
except (smtplib.SMTPException, OSError) as e:
    print("Sending failed:", e)
```

:::tip[💡 Tip]
For the first test, set the recipient to another mailbox of yours (or the same one); once you have confirmed the format is right, send it to other people.
:::

:::warning[⚠️ Common mistake]
`os.environ["MAIL_USERNAME"]` raises `KeyError` straight away if the variable does not exist. If you want a friendlier message, use `os.environ.get("MAIL_USERNAME")` instead and then check whether it is `None`.
:::

:::example[📝 Example 1: Add a subject and body]
**Task**: Assemble an email to yourself with the subject "Daily weather" and the body "Today's high is 28 degrees".

**Steps**:

1. Create an `EmailMessage()`.
2. Set `Subject`, `From` and `To`.
3. Use `set_content` to set the plain-text content.

**Answer**:

```python
from email.message import EmailMessage

msg = EmailMessage()
msg["Subject"] = "Daily weather"
msg["From"] = "me@example.com"
msg["To"] = "me@example.com"
msg.set_content("Today's high is 28 degrees")
```
:::

:::example[📝 Example 2: Check whether the environment variables exist]
**Task**: Read `MAIL_USERNAME` and `MAIL_PASSWORD` from the environment; if either is missing, print a message and exit.

**Steps**:

1. Use `os.environ.get` to read the two variables.
2. Check with `if not sender or not password:`.
3. When one is missing, `raise SystemExit("...")`.

**Answer**:

```python
import os

sender = os.environ.get("MAIL_USERNAME")
password = os.environ.get("MAIL_PASSWORD")

if not sender or not password:
    raise SystemExit("Please set the environment variables MAIL_USERNAME and MAIL_PASSWORD")

print("All set")
```
:::

:::quiz[🧠 Quiz 7-2]
**1. When you connect with `smtplib.SMTP_SSL("smtp.gmail.com", 465)`, which kind of encryption is used?**
- [x] SSL
- [ ] None
- [ ] Only the password is encrypted

**2. Which line sets the content of the message?**
- [x] `msg.set_content("...")`
- [ ] `msg["To"] = ...`
- [ ] `server.login(...)`

**3. Which exception does `server.login()` raise when it fails?**
- [x] `smtplib.SMTPAuthenticationError`
- [ ] `ValueError`
- [ ] `ImportError`
:::

## 7-3 Attachments and HTML email

Besides plain text, a message can also carry **attachments** and **HTML content**. Use `EmailMessage`'s `add_attachment` and `add_alternative`:

```python
from email.message import EmailMessage
from pathlib import Path

report = Path(__file__).parent / "output" / "report.csv"

msg = EmailMessage()
msg["Subject"] = "Weekly report"
msg["From"] = "me@example.com"
msg["To"] = "me@example.com"
msg.set_content("The weekly report is attached.")
msg.add_attachment(
    report.read_bytes(),
    maintype="text",
    subtype="csv",
    filename=report.name,
)
```

For a message with HTML content, first write the plain-text version with `set_content`, then add the HTML version with `add_alternative` (recipients whose mail program does not support HTML will see the plain-text version):

```python
from email.message import EmailMessage

msg = EmailMessage()
msg["Subject"] = "Daily summary"
msg["From"] = "me@example.com"
msg["To"] = "me@example.com"
msg.set_content("Weather: sunny, 24 degrees.")
msg.add_alternative(
    "<h1>Daily summary</h1><p>Weather: <strong>Sunny</strong>, 24 degrees.</p>",
    subtype="html",
)
```

An attachment can be any file: Excel, images, PDF. `read_bytes()` reads the file as binary content, and `maintype` and `subtype` are the MIME type (CSV is `text/csv`, Excel is `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`, PNG is `image/png`). The most common ones:

| File | maintype | subtype |
| --- | --- | --- |
| `.csv` | `text` | `csv` |
| `.pdf` | `application` | `pdf` |
| `.png` | `image` | `png` |
| `.xlsx` | `application` | `vnd.openxmlformats-officedocument.spreadsheetml.sheet` |

:::tip[💡 Tip]
Remember to give the attachment filename its extension (`filename=report.name`). Without an extension, the recipient's computer may not know which program to open it with.
:::

:::warning[⚠️ Common mistake]
When the file does not exist, `report.read_bytes()` raises `FileNotFoundError`. Check `report.exists()` before adding the attachment, or wrap the whole thing in `try / except FileNotFoundError`.
:::

:::example[📝 Example 1: Add an attachment]
**Task**: Add `output/summary.pdf` to the message as an attachment.

**Steps**:

1. Get the file path with `Path(__file__).parent / "output" / "summary.pdf"`.
2. Call `msg.add_attachment(path.read_bytes(), maintype="application", subtype="pdf", filename=path.name)`.

**Answer**:

```python
from email.message import EmailMessage
from pathlib import Path

path = Path(__file__).parent / "output" / "summary.pdf"
msg = EmailMessage()
msg["Subject"] = "Summary"
msg["From"] = "me@example.com"
msg["To"] = "me@example.com"
msg.set_content("See the attachment")

msg.add_attachment(
    path.read_bytes(),
    maintype="application",
    subtype="pdf",
    filename=path.name,
)
```
:::

:::example[📝 Example 2: Add an HTML version]
**Task**: In a message whose plain-text body is "The report is done", add the HTML version `<p>The report is <strong>done</strong></p>`.

**Steps**:

1. `msg.set_content("The report is done")`.
2. `msg.add_alternative("<p>The report is <strong>done</strong></p>", subtype="html")`.

**Answer**:

```python
from email.message import EmailMessage

msg = EmailMessage()
msg["Subject"] = "Report"
msg["From"] = "me@example.com"
msg["To"] = "me@example.com"
msg.set_content("The report is done")
msg.add_alternative("<p>The report is <strong>done</strong></p>", subtype="html")
```
:::

:::quiz[🧠 Quiz 7-3]
**1. Which method should you use to add an attachment to an `EmailMessage`?**
- [x] `add_attachment`
- [ ] `add_file`
- [ ] `set_content`

**2. What should `subtype` be to add an HTML version of the content?**
- [x] `"html"`
- [ ] `"text"`
- [ ] `"plain"`

**3. Why check whether the file exists before adding it as an attachment?**
- [x] Because `read_bytes()` raises `FileNotFoundError` when the file does not exist
- [ ] Because you cannot send the message without checking
- [ ] Because that is the rule for sending mail
:::

## 7-4 Password safety and scheduling basics

**Never write a password in your program**. The right way is to keep it in an **environment variable** (as you learned in chapter 5) and have the program read it with `os.environ.get()`:

```python
import os

sender = os.environ.get("MAIL_USERNAME")
password = os.environ.get("MAIL_PASSWORD")
if not sender or not password:
    raise SystemExit("Please set the environment variables MAIL_USERNAME and MAIL_PASSWORD")
```

**Set up a scheduled run** so the tool runs by itself every day:

- **Windows: Task Scheduler** (graphical interface)
  1. Search for "Task Scheduler" in the Start menu and open it.
  2. On the right, "Create Basic Task" → type a name (for example `bitstudy daily summary`).
  3. For the trigger, choose "Daily" and set a time (for example 08:00).
  4. For the action, choose "Start a program": put the path to Python's `python.exe` in Program, the full path of the script in Arguments, and the script's folder in Start in.
  5. When you are done, right-click the task in the list → "Run" to test it once.
- **macOS**: create a calendar-alarm script with Automator, or use a `launchd` plist; you can also use `crontab -e` in Terminal.
- **cron on Linux/macOS** (optional):

```bash
# Run every day at 8 a.m. (add this line inside crontab -e)
0 8 * * * cd /home/me/my_tools && /usr/bin/python3 daily_report.py
```

The five numbers in cron are, in order: minute, hour, day of month, month, day of week (`*` means "every"). `0 8 * * *` means every day at 08:00.

:::tip[💡 Tip]
The most common reason a scheduled task fails is "a different working directory". Build every path in the script from `Path(__file__).parent`, and do not rely on the current working folder.
:::

:::warning[⚠️ Common mistake]
When a scheduled task runs in the background, its environment variables may be different from the ones you set in the terminal (especially on Windows). If it cannot read the environment variable, set it in the system environment variables (user level), or specify it in the scheduled task's settings.
:::

:::example[📝 Example 1: Read a cron expression]
**Task**: When does `30 7 * * 1` run?

**Steps**:

1. The first number, `30`: minutes.
2. The second, `7`: hours (07:30).
3. `*`: every day of the month, every month.
4. The last `1`: Monday.

**Answer**: Every Monday at 07:30 in the morning.
:::

:::example[📝 Example 2: Move the password out of the code]
**Task**: The program below has the password written into the code. Rewrite it to read the password from an environment variable.

```python
password = "abcd efgh ijkl mnop"
```

**Steps**:

1. Import `os`.
2. Use `os.environ.get("MAIL_PASSWORD")`.
3. Check whether it is `None` or an empty string.

**Answer**:

```python
import os

password = os.environ.get("MAIL_PASSWORD")
if not password:
    raise SystemExit("Please set the environment variable MAIL_PASSWORD")
```
:::

:::try[🧪 Try it]
Using your own mailbox (remember to turn on two-step verification and generate an app password), send yourself a message with the subject "Python test message" using the example from section 7-2. Once it works, set `MAIL_USERNAME` and `MAIL_PASSWORD` as environment variables and run it again to confirm the program can read them.
:::

:::challenge[🔥 Challenge]
Write a `daily_report.py`: read `output/report.csv` (if it does not exist, print a message and exit), send the file to yourself as an attachment, with today's date in the subject (use `date.today().isoformat()`). Print a clear message whether sending succeeds or fails.
:::

:::key[🔑 Key terms]
**SMTP**: the protocol for sending email. **SMTP server / port**: for example `smtp.gmail.com:465`. **SSL / STARTTLS**: ways to encrypt the connection. **App password**: a password generated specifically for programs to send mail. **`smtplib`**: Python's built-in mail-sending module. **`EmailMessage`**: the class for assembling a message's content. **`set_content`**: sets the plain-text content. **`add_alternative`**: adds an HTML version. **`add_attachment`**: adds an attachment. **Scheduling**: having a program run automatically at a chosen time (Windows Task Scheduler, cron).
:::

:::quiz[🧠 Quiz 7-4]
**1. Why should a password not be written into the code?**
- [x] The code might be shared or uploaded, and the password would leak
- [ ] Because the code would get slower
- [ ] Because Python does not support it

**2. Which tool do you use on Windows to set up a daily automatic run with a graphical interface?**
- [x] Task Scheduler
- [ ] Control Panel
- [ ] File Explorer

**3. What does the cron expression `0 8 * * *` mean?**
- [x] Every day at 08:00
- [ ] 8 times every hour
- [ ] Once every 8 days
:::

:::exam[🏆 Chapter 7 test]
**1. Which kind of server must you connect to before sending mail?**
- [x] An SMTP server
- [ ] A DNS server
- [ ] A file server

**2. Which port and encryption does Gmail's SMTP usually use?**
- [x] 465, SSL
- [ ] 80, no encryption
- [ ] 22, SSH

**3. Which of the following is the built-in mail-sending module?**
- [x] `smtplib`
- [ ] `emailjs`
- [ ] `sendmail.py`

**4. Which line sets the subject of a message?**
- [x] `msg["Subject"] = "..."`
- [ ] `msg.subject("...")`
- [ ] `subject = "..."`

**5. Which method logs in to the SMTP server?**
- [x] `server.login(sender, password)`
- [ ] `server.auth(...)`
- [ ] `smtplib.login(...)`

**6. To send a message with HTML content, which method do you call?**
- [x] `add_alternative(..., subtype="html")`
- [ ] `set_html(...)`
- [ ] `add_html(...)`

**7. What is `msg.add_attachment(...)` for?**
- [x] Adding an attachment
- [ ] Setting the recipient
- [ ] Sending the message

**8. Which of these is a safe way to store a password?**
- [x] Keep it in an environment variable and read it with `os.environ.get()`
- [ ] Write it in a variable in the code
- [ ] Write it in the README

**9. On Windows, what is the most suitable tool for running a script automatically every day?**
- [x] Task Scheduler
- [ ] Notepad
- [ ] Command Prompt

**10. What is the most common reason a scheduled task fails?**
- [x] The working directory and paths are different from when you run it by hand
- [ ] Python cannot be scheduled
- [ ] A scheduled task can only run once
:::
