---
title: Install Python and Write Your First Program (No Terminal Needed)
order: 1
level: 1
minutes: 18
summary: 'Use Thonny or an online browser tool to write your first program print("Hello, world!") — no terminal required at any point.'
---

## 1-1 Step 1: Choose a coding app (no terminal needed)

**The first step is not memorising commands — it is choosing a coding app that suits you.** Beginners **do not need a terminal** (command-line window): install a graphical app or use an online browser tool, and you can start writing Python.

Tools recommended in this course (see the full comparison in the [Tool guide](../../../tools/)):

| Tool | Install | Best for | Level |
| --- | --- | --- | --- |
| Official Python online shell | None | Trying a few lines right away | L1 |
| Thonny | Required (free) | Complete beginners practising long-term | L1–L2 |
| IDLE | Included with Python | People who installed Python from python.org | L1–L2 |
| VS Code, PyCharm | Required (free editions) | Projects and advanced study | L3–L4 |

### Most recommended for beginners: Thonny (free; Windows / macOS / Linux)

1. Open your browser and go to [thonny.org](https://thonny.org/).
2. Download the installer for your operating system and follow the on-screen steps.
3. Open Thonny: the editor is on top, and the **Shell** showing results is below.
4. Every later chapter can be done inside Thonny — no terminal needed.

:::tip[💡 Tip]
Just want to try it first? Open the [official Python online shell](https://www.python.org/shell/): no install, no sign-in, type right after `>>>`.
:::

:::warning[⚠️ Common mistake]
Do not be intimidated by “terminal” or “command prompt”. None of the beginner chapters in this course require them; everything happens in Thonny or the browser.
:::

:::example[📝 Example 1: Choosing a tool]
**Task**: Ming is using a public computer where software cannot be installed and just wants to try one line of Python. Which tool should Ming use?

**Steps**:
1. Since software cannot be installed, choose a browser tool.
2. Open the official Python online shell.
3. Type `print("Hello")` after `>>>` and press Enter.

**Answer**: The official Python online shell (or another online tool such as Google Colab).
:::

:::example[📝 Example 2: Installing Thonny]
**Task**: You want to practise on your home computer. How do you prepare Thonny?

**Steps**:
1. Open your browser and go to https://thonny.org/.
2. Download the installer for your system.
3. Follow the on-screen steps, then open Thonny.

**Answer**: Download and install Thonny from the official site; then write code in its editor.
:::

:::quiz[🧠 Quiz 1-1]
**1. What does a complete beginner NOT need to learn first in Python?**
- [ ] Installing Thonny
- [x] Using a terminal
- [ ] Opening a browser online shell

**2. Which tool needs no installation and lets you try one line of Python fastest?**
- [x] Official Python online shell
- [ ] PyCharm
- [ ] VS Code

**3. What kind of learner is Thonny best for?**
- [ ] People who only want to read docs and never code
- [x] Beginners who want a simple graphical interface
- [ ] People who only do web design
:::

## 1-2 Your first program: print("Hello, world!")

`print` is Python’s function for outputting text. Put the text inside quotes, then inside the parentheses:

```python
print("Hello, world!")
```

Type this line in Thonny’s editor, click the green run button (or press `F5`), and the Shell below shows `Hello, world!`.

:::example[📝 Example 3: Running your first program in Thonny]
**Task**: Output `Hello, world!` in Thonny.

**Steps**:
1. Open Thonny.
2. Type `print("Hello, world!")` in the editor above.
3. Click the green run button or press `F5`.
4. Look at the output in the Shell below.

**Answer**:
```python
print("Hello, world!")
```
:::

:::example[📝 Example 4: Printing two lines]
**Task**: Print “I am learning Python” and “It is sunny today” in the same program.

**Steps**:
1. Use one `print` for each line.
2. Put each piece of text inside its own pair of quotes.

**Answer**:
```python
print("I am learning Python")
print("It is sunny today")
```
:::

:::quiz[🧠 Quiz 1-2]
**1. Which function does Python use to output text?**
- [x] `print`
- [ ] `show`
- [ ] `echo`

**2. Which line is a correct Python program?**
- [ ] `print(Hello)`
- [x] `print("Hello")`
- [ ] `Print "Hello"`

**3. Which key runs the program in Thonny’s editor?**
- [x] `F5`
- [ ] `F1`
- [ ] `Esc`
:::

## 1-3 Saving, opening and running programs (Thonny example)

A finished program should be saved as a `.py` file so you can open and edit it next time. Thonny works much like a word processor:

1. Press `Ctrl+S` (macOS: `Cmd+S`), or choose “File → Save”.
2. Choose a location (for example Desktop or Documents), and enter the file name `hello.py`.
3. Press `F5` or the green run button to run the program.
4. To edit it later, press `Ctrl+O` (macOS: `Cmd+O`) to open the old file.

:::tip[💡 Tip]
If the program is not saved yet when you press `F5` in Thonny, a save window appears first. Save it as a `.py` file, then run it — this also avoids confusing files with the same name.
:::

:::warning[⚠️ Common mistake]
Save the name as `hello.py`, not `hello.txt`, and not `hello.py.txt`. On Windows, if extensions are hidden, turn on “Show file extensions” in File Explorer to check.
:::

:::example[📝 Example 5: Saving and running hello.py]
**Task**: Mei has typed `print("Hello, world!")` and wants to save the program on the Desktop and run it. What are the steps?

**Steps**:
1. Press `Ctrl+S` (macOS: `Cmd+S`) in Thonny.
2. Pick “Desktop” as the location and enter `hello.py` as the file name.
3. Click “Save”.
4. Press `F5` to run it and look at the Shell.

**Answer**: Save it as a `.py` file first, then press `F5` — no terminal needed.
:::

:::example[📝 Example 6: Reopening an old file]
**Task**: Next lesson you want to open `hello.py` from the Desktop and edit it. What do you do?

**Steps**:
1. Open Thonny.
2. Press `Ctrl+O` (macOS: `Cmd+O`; or “File → Open”).
3. Select `hello.py` on the Desktop.
4. Edit it, press `Ctrl+S` (macOS: `Cmd+S`) to save, then `F5` to run.

**Answer**: Use Thonny’s “Open” feature to pick the file, edit it, save and run.
:::

:::quiz[🧠 Quiz 1-3]
**1. What is the usual file extension for a Python program?**
- [ ] `.txt`
- [x] `.py`
- [ ] `.exe`

**2. What is the shortcut to save the current program in Thonny? (macOS: `Cmd+S`)**
- [x] `Ctrl+S`
- [ ] `Ctrl+P`
- [ ] `F5`

**3. Which shortcut reopens a saved program file? (macOS: `Cmd+O`)**
- [ ] `Ctrl+N`
- [x] `Ctrl+O`
- [ ] `Ctrl+Z`
:::

## 1-4 Reading error messages

When your program has an error, the Shell below Thonny shows a red message. Do not panic — read the **last line**: first the error type, then the explanation after the colon.

Common error types:

| Error type | Common cause |
| --- | --- |
| `SyntaxError` | Typo in syntax, such as a missing parenthesis or quote |
| `NameError` | Using a name that has not been defined yet |

:::example[📝 Example 7: A missing closing parenthesis]
**Task**: Running `print("Hello"` produces `SyntaxError`. Why?

**Steps**:
1. Check that parentheses come in pairs: `(` matches `)`.
2. This line has an opening parenthesis but no closing one.
3. Add the closing parenthesis and run again.

**Answer**: Change it to `print("Hello")`.
:::

:::example[📝 Example 8: Misspelt function name]
**Task**: Typing `prin("Hello")` produces `NameError`. What is the reason?

**Steps**:
1. Python cannot find a function named `prin`.
2. Check the spelling: it should be `print`.
3. Fix it and press `F5` again.

**Answer**: Change `prin` to `print`.
:::

:::quiz[🧠 Quiz 1-4]
**1. When an error message appears, where should you look first?**
- [x] The error type and explanation on the last line
- [ ] The window title bar
- [ ] Desktop icons

**2. `print("Hello"` is missing a closing parenthesis. Which error appears?**
- [x] `SyntaxError`
- [ ] `NameError`
- [ ] `FileNotFoundError`

**3. Typing `prin("Hello")` causes `NameError`. What is the most likely cause?**
- [ ] The string is too long
- [x] The function name is misspelt
- [ ] Not enough memory
:::

:::info[🧰 Tool recommendations: learn Python without a terminal]
To compare Thonny, IDLE, Mu, VS Code, PyCharm and Google Colab — who each suits, its level and how to use it — see the [Tool guide](../../../tools/).
:::

:::try[🧪 Try it]
Type three `print(...)` lines in Thonny’s editor to output your name, hobby and learning goal, then press `F5` and look at the Shell.
:::

:::challenge[🔥 Challenge]
Without using a terminal, save a file called `about_me.py` in Thonny that prints your name and “I am learning Python”, then press `F5` to run it.
:::

:::key[🔑 Key terms]
**`print`**: outputs the text inside parentheses to the screen. **Code**: instructions written for the computer. **String**: text wrapped in quotes. **Shell**: the area below Thonny that shows results and errors. **`SyntaxError`**: a syntax error. **`NameError`**: using a name that does not exist.
:::

:::tip[💡 Tip]
The Shell below Thonny doubles as a calculator: type `2 ** 10` or `17 * 24` and press Enter — the answer appears right away, with no need to create a new file.
:::

:::exam[🏆 Chapter 1 test]
**1. What does this course recommend as the first step for a complete beginner?**
- [x] Install Thonny or use an online shell
- [ ] Learn terminal commands first
- [ ] Buy a paid code editor first

**2. Which tool needs no installation and runs Python in a browser?**
- [x] Official Python online shell
- [ ] PyCharm
- [ ] Thonny

**3. What is the shortcut for the green run button in Thonny?**
- [ ] `F1`
- [x] `F5`
- [ ] `F9`

**4. Which function outputs text?**
- [x] `print`
- [ ] `echo`
- [ ] `write`

**5. Which line is a correct Python program?**
- [x] `print("Hello")`
- [ ] `print(Hello)`
- [ ] `Print("Hello")`

**6. What is the file extension of a Python program?**
- [ ] `.txt`
- [x] `.py`
- [ ] `.html`

**7. What is the shortcut to save a file in Thonny? (macOS: `Cmd+S`)**
- [x] `Ctrl+S`
- [ ] `Ctrl+Q`
- [ ] `F5`

**8. What opens an old program file for editing? (macOS: `Cmd+O`)**
- [ ] `Ctrl+N`
- [x] `Ctrl+O`
- [ ] `F1`

**9. `print("Hello"` is missing a closing parenthesis. Which error appears?**
- [x] `SyntaxError`
- [ ] `NameError`
- [ ] `TypeError`

**10. Typing `prin("Hello")` causes `NameError`. Why?**
- [ ] Wrong quote marks
- [x] The function name is misspelt
- [ ] The file is too large

**11. Where do you look for a program’s output and error messages in Thonny?**
- [x] The Shell below
- [ ] The desktop taskbar
- [ ] A browser tab

**12. Which tool is best for a complete beginner practising long-term?**
- [x] Thonny
- [ ] A command-line window
- [ ] A calculator
:::
