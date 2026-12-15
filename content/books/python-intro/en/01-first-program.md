---
title: Installing Python & Your First Program
order: 1
level: 1
minutes: 18
summary: 'Install Python, write your very first program print("Hello, world!"), then learn to run it from the terminal and read error messages.'
---

:::note[📌 Key points]
In this chapter you will learn: ① install Python ② write your first program ③ run it from the terminal ④ read error messages.
:::

## 1-1 Installing Python

**Python** is a programming language — the language you use to talk to a computer.

A computer does not understand English or Chinese by itself; it only understands “instructions”. Python helps us turn our ideas into instructions the computer can run, and the program that translates and runs them is called the **Python interpreter**.

> **Interpreter**: translates code line by line into instructions the computer can execute, and runs them right away.

### Installation steps

1. Open your browser, go to [python.org/downloads](https://www.python.org/downloads/) and download the latest version.
2. **Windows**: run the installer. On the first screen you **must tick** “Add python.exe to PATH”, then click “Install Now”.
3. **macOS**: download the `.pkg` file and keep clicking “Continue”.
4. When the installation is done, open “Terminal” (on Windows, “Command Prompt”) and type the command below:

```text
python --version
```

If you see something like `Python 3.13.0`, you have succeeded.

:::tip[💡 Tip]
On Windows, if typing `python` does nothing, try `py --version`. `py` is the Windows Python launcher; on macOS/Linux you usually need to type `python3`.
:::

:::warning[⚠️ Common mistake]
If you forget to tick “Add python.exe to PATH” during installation, typing `python` later will say “command not found”. There is no need to reinstall — run the installer again, choose Modify and tick it.
:::

:::example[📝 Example 1: Check the version]
**Question**: How can you see, in the terminal, which version of Python you installed?

**Steps**:

1. Open the terminal (Windows: Command Prompt; macOS: Terminal).
2. Type `python --version`.
3. Press Enter.

**Answer**: `python --version` (on macOS/Linux it may be `python3 --version`).
:::

:::example[📝 Example 2: The Windows launcher]
**Question**: A Windows user types `python --version` but the Microsoft Store pops up. Which other command can they type to check the version?

**Steps**:

1. This is a Windows shortcut (an app execution alias) interfering with `python`.
2. Use the Windows built-in Python launcher `py` instead.
3. Type `py --version` and press Enter.

**Answer**: `py --version`.
:::

:::quiz[🧠 Quiz 1-1]
**1. Which of the following is the job of the interpreter?**
- [ ] Print the code on paper
- [x] Translate code into instructions the computer can execute
- [ ] Download software for you

**2. Which checkbox is most easily forgotten when installing Python on Windows?**
- [x] Add python.exe to PATH
- [ ] Install for all users
- [ ] Create desktop shortcut

**3. On macOS/Linux, which command do you usually type to check the Python version?**
- [x] `python3 --version`
- [ ] `python install`
- [ ] `version python`
:::

## 1-2 Your first program

Open an editor (on Windows you can use the built-in Notepad; switching to VS Code is recommended later) and type this line:

```python
print("Hello, world!")
```

Then save it, naming the file `hello.py`. **Remember to save it as `.py`, not `.txt`.**

Then, in the terminal, enter the folder where the file is and run:

```text
python hello.py
```

The screen will show:

```text
Hello, world!
```

Congratulations! You have written your very first program.

### What is this line doing?

- `print` is a **function**: its job is to print what is inside the parentheses to the screen.
- `"Hello, world!"` is a **string**: text wrapped in quotes.
- Parentheses and quotes must be **English half-width (ASCII)** characters.

:::tip[💡 Tip]
Don't rush to copy and paste — **type it out yourself once**. The parentheses and quotes in `print` are where beginners make the most mistakes; type them enough and your fingers will remember.
:::

:::warning[⚠️ Common mistake]
If you type the Chinese `（）` or `“”`, you will get `SyntaxError: invalid character`. Switch back to the English input method and type it again.
:::

:::example[📝 Example 1: Say it differently]
**Question**: Change `Hello, world!` to “Hi” and make the program print it.

**Steps**:

1. Change the text inside the quotes to `Hi`.
2. Save, then run `python hello.py` again.

**Answer**: `print("Hi")`
:::

:::example[📝 Example 2: Print two lines]
**Question**: Write a program that prints the two lines “Learning Python” and “Keep going today”, in that order.

**Steps**:

1. A single `print` prints only one line, so write two `print` calls.
2. Save it as `hello.py` and run it.

**Answer**:

```python
print("Learning Python")
print("Keep going today")
```
:::

:::quiz[🧠 Quiz 1-2]
**1. To print “Hi”, which line is correct?**
- [ ] `print(Hi)`
- [x] `print("Hi")`
- [ ] `Print("Hi")`

**2. When you save the file, what should the file extension be?**
- [x] `.py`
- [ ] `.txt`
- [ ] `.python`

**3. Which of the following lines is valid Python code?**
- [x] `print("Hi")`
- [ ] `print "Hi"`
- [ ] `print(Hi!)`
:::

## 1-3 The terminal, folders and the run flow

Besides writing programs, you also need to be able to “tell the computer to run it”. The most direct way is to use the **terminal**:

- **Windows**: press Start → type `cmd` → open “Command Prompt”.
- **macOS**: open the “Terminal” application.

### Which folder are you in?

The terminal always has a “current folder”. Type the commands below to show your location or list files:

| System | Show current location | List files |
| --- | --- | --- |
| Windows | `cd` | `dir` |
| macOS/Linux | `pwd` | `ls` |

### cd: change folder

```text
cd Desktop
cd python-practice
```

`cd ..` goes back up one folder. On Windows you can also type `D:` first to switch drives, then `cd D:\code`.

### Running hello.py

First change to the folder containing the file, then run:

```text
python hello.py
```

If you are not in that folder, you can also give the full path:

```text
python C:\Users\ming\Desktop\hello.py
```

(Windows paths use backslashes `\`; macOS paths use forward slashes `/`.)

:::tip[💡 Tip]
After finding `hello.py` in File Explorer, hold Shift and right-click, then choose “Open terminal here” (or open the folder in VS Code and press `` Ctrl+` ``) — the terminal opens directly in that folder, with no need to `cd` yourself.
:::

:::warning[⚠️ Common mistake]
If you see `python: can't open file 'hello.py': [Errno 2] No such file or directory`, it means **the terminal is not currently in the folder that contains the file**, or the filename is misspelled. First use `dir` (Windows) or `ls` (macOS) to check whether the file is there, then `cd` to it.
:::

:::example[📝 Example 1: Run a program from the Desktop]
**Question**: `hello.py` is on the Desktop. Mei's terminal is currently in `C:\Users\mei`. What command does she need to type to run it?

**Steps**:

1. First go to the Desktop: `cd Desktop`.
2. Run the file: `python hello.py`.

**Answer**:

```text
cd Desktop
python hello.py
```
:::

:::example[📝 Example 2: File not found]
**Question**: After typing `python hello.py`, you get `can't open file 'hello.py'`. What could the reasons be?

**Steps**:

1. Check the current folder: type `dir` on Windows, `ls` on macOS.
2. See whether `hello.py` is in the list.
3. Not there → use `cd` to go to the right folder; there → check whether the filename is misspelled.

**Answer**: The most common cause is not having `cd`'d into the folder containing the file; next is a misspelled filename (for example `helo.py`).
:::

:::quiz[🧠 Quiz 1-3]
**1. In Windows Command Prompt, which command lists the files in the current folder?**
- [x] `dir`
- [ ] `ls`
- [ ] `list`

**2. What do you type to go back up one folder?**
- [x] `cd ..`
- [ ] `cd .`
- [ ] `up`

**3. When you run `python hello.py` and see `can't open file`, what is the most likely cause?**
- [x] You are not in the folder containing the file
- [ ] Python is not installed
- [ ] The computer is too slow
:::

## 1-4 Reading error messages

Making mistakes in code is normal. Python error messages look scary, but you really only need to look at the **last line**:

```text
Traceback (most recent call last):
  File "hello.py", line 1, in <module>
    print("Hello"
          ^
SyntaxError: '(' was never closed
```

- `File "hello.py", line 1` → the error is on line 1 of `hello.py`.
- `SyntaxError: ...` → the type of error and its explanation.

### The three most common beginner errors

| Error | Common cause | Example |
| --- | --- | --- |
| `SyntaxError` | A typo in the syntax: a missing parenthesis, quote or colon; using Chinese punctuation | `print("Hello"` |
| `NameError` | Using a variable that has never been defined (usually a typo) | `print(hello)` |
| `IndentationError` | Wrong indentation | Extra spaces |

```python
print("Hello")        # ✅
print(Hello)          # ❌ NameError: name 'Hello' is not defined
print(“Hello”)        # ❌ Chinese quotes → SyntaxError
```

:::tip[💡 Tip]
Three steps for reading an error message: **① look at the error type on the last line ② look at which line it names ③ go back and check that line**. Fix it and run again — do not change ten places at once.
:::

:::warning[⚠️ Common mistake]
Do not panic when you see an error message, and do not change things at random. You can also paste the last line into a search engine — almost every beginner error has been asked before.
:::

:::example[📝 Example 1: Find the error]
**Question**: What is wrong with the program below?

```python
print("Hello"
```

**Steps**:

1. The error message says `SyntaxError`.
2. Check the parentheses: `print(` has an opening parenthesis but no closing parenthesis.
3. Add `)` → `print("Hello")`.

**Answer**: A closing parenthesis `)` is missing.
:::

:::example[📝 Example 2: NameError vs SyntaxError]
**Question**: What happens with each of the two lines below?
1. `print(name)`
2. `print(“name”)`

**Steps**:

1. Line 1: `name` has no quotes, so Python treats it as a variable; it has never been defined → `NameError`.
2. Line 2: the quotes are the Chinese `“ ”`, not valid Python characters → `SyntaxError`.

**Answer**: Line 1 gives `NameError`; line 2 gives `SyntaxError`.
:::

:::quiz[🧠 Quiz 1-4]
**1. What does `line 3` in an error message mean?**
- [x] The error is on line 3
- [ ] The error code is 3
- [ ] The third file

**2. Which error does `print(hello)` give?**
- [x] NameError
- [ ] SyntaxError
- [ ] IndentationError

**3. What does using Chinese quotes ““ ”” while writing code cause?**
- [x] SyntaxError
- [ ] The program runs as usual
- [ ] They become a string
:::

:::try[🧪 Try it]
Deliberately delete the closing parenthesis of `print("Hello")`, run it to see what the error message looks like, then fix it.
:::

:::challenge[🔥 Challenge]
Using only one `print`, print a three-line little triangle made of `*`.
:::

:::key[🔑 Glossary]
`print`: outputs what is inside the parentheses to the screen. **Code**: instructions written for a computer. **String**: a piece of text wrapped in quotes. **Terminal**: a window for operating the computer with text commands. **`SyntaxError`**: a syntax error. **`NameError`**: using a variable that does not exist.
:::

:::info[🧰 Tool recommendations: what should I use to write Python?]
- **IDLE** (ships with Python): the simplest; use it on day one.
- **Thonny** (free): an editor designed for beginners that shows step by step how the program runs.
- **VS Code** (free, cross-platform) + the Python extension: recommended for the long run; it handles small projects too.
- **Google Colab** (free, online): nothing to install — run Python right in your browser.
- **PyCharm Community** (free): a full-featured IDE, an option for bigger projects.

**How to choose**: use IDLE or Thonny on day one; switch to VS Code once you are comfortable.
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
- [x] Write two `print` calls
- [ ] Press Enter twice inside one `print`
- [ ] It is impossible to print two lines

**6. On Windows, `python` does nothing. Which command can you try instead?**
- [x] `py`
- [ ] `py3-run`
- [ ] `run python`

**7. In the terminal, which command goes back up one folder?**
- [x] `cd ..`
- [ ] `cd -`
- [ ] `cd up`

**8. What does the error message `File "hello.py", line 2` mean?**
- [x] The error is on line 2 of `hello.py`
- [ ] The file has 2 lines
- [ ] It ran 2 times

**9. Which error does `print(hello)` give?**
- [x] NameError
- [ ] SyntaxError
- [ ] IndentationError

**10. In Windows Command Prompt, which command lists the files in the current folder?**
- [x] `dir`
- [ ] `ls`
- [ ] `show`

**11. Which of the following is a valid Python file name?**
- [x] `hello.py`
- [ ] `hello.txt`
- [ ] `hello`

**12. Which line gives `SyntaxError`?**
- [ ] `print("Hi")`
- [x] `print("Hi"`
- [ ] `print(1 + 2)`
:::
