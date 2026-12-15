---
title: Install Python & Your First Program
order: 1
level: 1
minutes: 12
summary: 'Install Python and write your very first program: print("Hello, world!").'
---

:::note[📌 Key points]
In this chapter you will: (1) install Python, (2) write your first program, (3) learn how to run it.
:::

## 1-1 Installing Python

**Python** is a programming language — the language you use to talk to a computer.

A computer does not understand English or Chinese; it only follows instructions. Python turns your ideas into instructions a computer can run, and the program that does the translating is called the **Python interpreter**.

> **Interpreter**: a program that translates code line by line into instructions the computer can execute, and runs them right away.

### Installation steps

1. Open your browser and go to [python.org/downloads](https://www.python.org/downloads/) to download the latest version.
2. **Windows**: run the installer, **tick “Add python.exe to PATH”** on the first screen, then click “Install Now”.
3. **macOS**: download the `.pkg` and keep clicking “Continue”.
4. When it finishes, open Terminal (on Windows: Command Prompt) and type:

```text
python --version
```

If you see something like `Python 3.13.0`, you are ready.

:::tip[💡 Tip]
On Windows, if `python` does nothing, try `py --version`. `py` is the Windows Python launcher. On macOS and Linux you usually need `python3`.
:::

:::warning[⚠️ Common mistake]
If you forget to tick “Add python.exe to PATH”, typing `python` later says “command not found”. No need to reinstall — run the installer again, choose Modify and tick it.
:::

:::example[📝 Example 1: Check the version]
**Question**: How do you check which version of Python you installed, from the terminal?

**Steps**:

1. Open the terminal (Windows: Command Prompt; macOS: Terminal).
2. Type `python --version`.
3. Press Enter.

**Answer**: `python --version` (on macOS/Linux it may be `python3 --version`).
:::

:::quiz[🧠 Quiz 1-1]
**1. Which of these is the interpreter's job?**
- [ ] Print code on paper
- [x] Translate code into instructions the computer can run
- [ ] Download software for you

**2. Which checkbox do people usually forget during a Windows install?**
- [x] Add python.exe to PATH
- [ ] Install for all users
- [ ] Create desktop shortcut
:::

## 1-2 Your first program

Open an editor (Notepad works for now; VS Code is recommended later) and type this line:

```python
print("Hello, world!")
```

Save it as `hello.py` — **make sure the extension is `.py`, not `.txt`.**

Then, in the terminal, go to the folder where you saved the file and run:

```text
python hello.py
```

The screen shows:

```text
Hello, world!
```

Congratulations — that is your first program.

### What is this line doing?

- `print` is a **function**: it prints whatever is inside the parentheses to the screen.
- `"Hello, world!"` is a **string**: text wrapped in quotes.
- The parentheses and quotes must be **ASCII (straight) characters**.

:::tip[💡 Tip]
Don't rush to copy and paste — **type it yourself once**. The quotes and parentheses around `print` are where beginners trip up most.
:::

:::warning[⚠️ Common mistake]
If you type curly quotes `“”` or full-width parentheses `（）`, you will get `SyntaxError: invalid character`. Switch to the English input method and try again.
:::

:::example[📝 Example 2: Say it differently]
**Question**: Change `Hello, world!` to `Hi` and print it.

**Steps**:

1. Replace the text inside the quotes with `Hi`.
2. Save, then run `python hello.py` again.

**Answer**: `print("Hi")`
:::

:::try[🧪 Try it]
Print your name, then add a second `print` to print your favourite sentence (two lines in total).
:::

:::challenge[🔥 Challenge]
Using only one `print`, draw a three-line triangle made of `*`.
:::

:::key[🔑 Glossary]
`print`: prints what is inside the parentheses to the screen. **Code**: instructions written for a computer. **String**: text wrapped in quotes.
:::

:::quiz[🧠 Quiz 1-2]
**1. Which line prints `Hi`?**
- [ ] `print(Hi)`
- [x] `print("Hi")`
- [ ] `Print("Hi")`

**2. What should the file extension be when you save?**
- [x] `.py`
- [ ] `.txt`
- [ ] `.python`
:::

:::info[🧰 Tool recommendations: what should I write Python with?]
- **IDLE** (ships with Python): the simplest choice — use it on day one.
- **Thonny** (free): an editor designed for beginners that shows how the program runs step by step.
- **VS Code** (free, cross-platform) + the Python extension: recommended for the long run and for small projects.
- **Google Colab** (free, online): nothing to install — run Python right in your browser.
- **PyCharm Community** (free): a full-featured IDE for bigger projects later.

**How to choose**: start with IDLE or Thonny on day one; switch to VS Code once you are comfortable.
:::

:::exam[🏆 Chapter 1 test]
**1. What is the usual file extension for Python files?**
- [x] `.py`
- [ ] `.pyx`
- [ ] `.python`

**2. What does `print("Hello")` output?**
- [x] `Hello`
- [ ] `"Hello"`
- [ ] `print("Hello")`

**3. Which line causes an error?**
- [ ] `print("Hello")`
- [x] `print(Hello)`
- [ ] `print("1")`

**4. How do you check the Python version after installing?**
- [x] `python --version`
- [ ] `python install`
- [ ] `version python`

**5. What is the most direct way to print two lines?**
- [x] Two `print` calls
- [ ] Press Enter twice inside one `print`
- [ ] You cannot print two lines

**6. On Windows, `python` does nothing. Which command can you try instead?**
- [x] `py`
- [ ] `py3-run`
- [ ] `run python`
:::
