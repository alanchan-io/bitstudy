---
title: 安裝 Python 與第一行程式
order: 1
level: 1
minutes: 18
summary: 安裝 Python、寫下你人生的第一行程式 print("Hello, world!")，再學會用終端機執行它、讀懂錯誤訊息。
---

:::note[📌 本章重點]
這一章你會學到：① 安裝 Python ② 寫下第一行程式 ③ 用終端機執行它 ④ 看懂錯誤訊息。
:::

## 1-1 安裝 Python

**Python** 是一種程式語言——也就是你和電腦說話用的語言。

電腦本身看不懂英文，也看不懂中文；它只聽得懂「指令」。Python 幫我們把想法翻成電腦能執行的指令，而負責翻譯與執行的那個程式，叫做 **Python 解譯器（interpreter）**。

> **解譯器**：把程式碼一行一行翻譯成電腦能執行的指令，並馬上執行。

### 安裝步驟

1. 打開瀏覽器，到 [python.org/downloads](https://www.python.org/downloads/) 下載最新版。
2. **Windows**：執行安裝檔，第一個畫面**一定要勾選**「Add python.exe to PATH」，再按「Install Now」。
3. **macOS**：下載 `.pkg` 檔，一直按「繼續」。
4. 安裝完後，打開「終端機」（Windows 是「命令提示字元」），輸入下面的指令：

```text
python --version
```

看到類似 `Python 3.13.0` 的字就成功了。

:::tip[💡 小技巧]
Windows 上如果輸入 `python` 沒反應，試試 `py --version`。`py` 是 Windows 的 Python 啟動器；macOS／Linux 則通常要輸入 `python3`。
:::

:::warning[⚠️ 常見錯誤]
安裝時忘了勾「Add python.exe to PATH」，之後輸入 `python` 會說「找不到命令」。不用重灌，重新執行安裝程式、選 Modify 補勾就好。
:::

:::example[📝 例題 1：確認版本]
**題目**：要怎麼在終端機裡看到你安裝的 Python 是第幾版？

**步驟**：

1. 打開終端機（Windows：命令提示字元；macOS：Terminal）。
2. 輸入 `python --version`。
3. 按 Enter。

**解答**：`python --version`（macOS／Linux 可能是 `python3 --version`）。
:::

:::example[📝 例題 2：Windows 的啟動器]
**題目**：Windows 使用者輸入 `python --version` 卻跳出 Microsoft Store。可以改打哪個指令確認版本？

**步驟**：

1. 這是 Windows 的捷徑（應用程式執行別名）干擾了 `python`。
2. 改用 Windows 內建的 Python 啟動器 `py`。
3. 輸入 `py --version` 並按 Enter。

**解答**：`py --version`。
:::

:::quiz[🧠 小測 1-1]
**1. 下面哪一個是「解譯器」的工作？**
- [ ] 把程式碼印在紙上
- [x] 把程式碼翻譯成電腦能執行的指令
- [ ] 幫你下載軟體

**2. Windows 安裝 Python 時，最容易漏掉的勾選是？**
- [x] Add python.exe to PATH
- [ ] Install for all users
- [ ] Create desktop shortcut

**3. macOS／Linux 上，確認 Python 版本通常要輸入？**
- [x] `python3 --version`
- [ ] `python install`
- [ ] `version python`
:::

## 1-2 你的第一行程式

打開編輯器（Windows 可以用內建的「記事本」，之後建議換成 VS Code），輸入這一行：

```python
print("Hello, world!")
```

接著存檔，檔名取做 `hello.py`。**請記得存成 `.py`，不是 `.txt`。**

然後在終端機進入檔案所在的資料夾，執行：

```text
python hello.py
```

螢幕上就會出現：

```text
Hello, world!
```

恭喜！你寫了人生第一行程式。

### 這一行在做什麼？

- `print` 是一個**函式**：它的工作是把括號裡的內容印到螢幕上。
- `"Hello, world!"` 是一個**字串**（string）：用引號包起來的文字。
- 括號和引號都要用**英文半形**符號。

:::tip[💡 小技巧]
請勿急於複製貼上——**親自輸入一遍**。`print` 的括號和引號是新手最常輸入錯誤的地方，反覆練習便能熟練。
:::

:::warning[⚠️ 常見錯誤]
如果你打到中文的 `（）` 或 `“”`，會出現 `SyntaxError: invalid character`。切回英文輸入法再打一次。
:::

:::example[📝 例題 1：換句話說]
**題目**：把 `Hello, world!` 換成「你好」，讓程式印出來。

**步驟**：

1. 把引號裡面的字改成 `你好`。
2. 存檔，再執行一次 `python hello.py`。

**解答**：`print("你好")`
:::

:::example[📝 例題 2：印出兩行]
**題目**：寫一個程式，依序印出「正在學習 Python」和「今天也要努力」兩行。

**步驟**：

1. 一個 `print` 只會印一行，所以要寫兩個 `print`。
2. 存成 `hello.py` 並執行。

**解答**：

```python
print("正在學習 Python")
print("今天也要努力")
```
:::

:::quiz[🧠 小測 1-2]
**1. 要印出「Hi」，哪一行才對？**
- [ ] `print(Hi)`
- [x] `print("Hi")`
- [ ] `Print("Hi")`

**2. 存檔時，檔名的副檔名應該是什麼？**
- [x] `.py`
- [ ] `.txt`
- [ ] `.python`

**3. 下面哪一行是合法的 Python 程式碼？**
- [x] `print("Hi")`
- [ ] `print "Hi"`
- [ ] `print(Hi!)`
:::

## 1-3 終端機、資料夾與執行流程

除了寫程式，還要會「叫電腦執行它」。最直接的方法是用**終端機**：

- **Windows**：按開始 → 輸入 `cmd` → 打開「命令提示字元」。
- **macOS**：打開「終端機」（Terminal）應用程式。

### 你在哪個資料夾？

終端機永遠有一個「目前所在的資料夾」。輸入下面的指令可以顯示位置或檔案：

| 系統 | 顯示目前位置 | 列出檔案 |
| --- | --- | --- |
| Windows | `cd` | `dir` |
| macOS／Linux | `pwd` | `ls` |

### cd：切換資料夾

```text
cd Desktop
cd python-practice
```

`cd ..` 會回到上一層資料夾。Windows 也可以先打 `D:` 切換磁碟槽，再 `cd D:\code`。

### 執行 hello.py

先切到檔案所在的資料夾，再執行：

```text
python hello.py
```

如果不在那個資料夾，也可以給完整路徑：

```text
python C:\Users\小明\Desktop\hello.py
```

（Windows 路徑用反斜線 `\`；macOS 路徑用斜線 `/`。）

:::tip[💡 小技巧]
在檔案總管找到 `hello.py` 後，按住 Shift 再按右鍵，選「在這裡開啟終端機」（或用 VS Code 開啟資料夾後按 `` Ctrl+` ``），就會直接開在該資料夾，不用自己 `cd`。
:::

:::warning[⚠️ 常見錯誤]
出現 `python: can't open file 'hello.py': [Errno 2] No such file or directory`，表示**終端機目前不在檔案所在的資料夾**，或檔名輸入錯誤。先用 `dir`（Windows）或 `ls`（macOS）確認檔案在不在，再 `cd` 過去。
:::

:::example[📝 例題 1：到桌面執行程式]
**題目**：`hello.py` 放在桌面。小美的終端機目前在 `C:\Users\mei`。她要打什麼指令才能執行？

**步驟**：

1. 先進入桌面：`cd Desktop`。
2. 執行檔案：`python hello.py`。

**解答**：

```text
cd Desktop
python hello.py
```
:::

:::example[📝 例題 2：找不到檔案]
**題目**：輸入 `python hello.py` 之後出現 `can't open file 'hello.py'`。可能的原因有哪些？

**步驟**：

1. 檢查目前資料夾：Windows 打 `dir`、macOS 打 `ls`。
2. 查看 `hello.py` 是否在清單中。
3. 不在 → 用 `cd` 切到正確的資料夾；在 → 檢查檔名是否拼錯。

**解答**：最常見是沒有 `cd` 到檔案所在的資料夾，其次是檔名輸入錯誤（例如打成 `helo.py`）。
:::

:::quiz[🧠 小測 1-3]
**1. 在 Windows 命令提示字元中，哪個指令會列出目前資料夾的檔案？**
- [x] `dir`
- [ ] `ls`
- [ ] `list`

**2. 想回到上一層資料夾，要打什麼？**
- [x] `cd ..`
- [ ] `cd .`
- [ ] `up`

**3. 執行 `python hello.py` 時出現 `can't open file`，最可能的原因是？**
- [x] 目前不在檔案所在的資料夾
- [ ] Python 沒有安裝
- [ ] 電腦太慢
:::

## 1-4 讀懂錯誤訊息

程式寫錯是正常的。Python 的錯誤訊息看起來很嚇人，但事實上只要看**最後一行**：

```text
Traceback (most recent call last):
  File "hello.py", line 1, in <module>
    print("Hello"
          ^
SyntaxError: '(' was never closed
```

- `File "hello.py", line 1` → 錯誤在 `hello.py` 第 1 行。
- `SyntaxError: ...` → 錯誤的種類與說明。

### 新手最常見的三種錯誤

| 錯誤 | 常見原因 | 例子 |
| --- | --- | --- |
| `SyntaxError` | 語法輸入錯誤：少了括號、引號、冒號；用到中文符號 | `print("Hello"` |
| `NameError` | 用到沒定義過的變數（多半是拼錯） | `print(hello)` |
| `IndentationError` | 縮排不對 | 多打了空格 |

```python
print("Hello")        # ✅
print(Hello)          # ❌ NameError: name 'Hello' is not defined
print(“Hello”)        # ❌ 中文引號 → SyntaxError
```

:::tip[💡 小技巧]
讀錯誤訊息的三步驟：**① 看最後一行的錯誤種類 ② 看它說第幾行 ③ 回去對照那一行**。改完再跑一次，不要一次改十個地方。
:::

:::warning[⚠️ 常見錯誤]
看到錯誤訊息請勿驚慌，也不要任意修改。把最後一行貼到搜尋引擎也可以——幾乎所有新手錯誤都有人問過。
:::

:::example[📝 例題 1：找出錯誤]
**題目**：下面的程式錯在哪？

```python
print("Hello"
```

**步驟**：

1. 錯誤訊息說 `SyntaxError`。
2. 檢查括號：`print(` 只有左括號，沒有右括號。
3. 補上 `)` → `print("Hello")`。

**解答**：少了一個右括號 `)`。
:::

:::example[📝 例題 2：NameError 與 SyntaxError]
**題目**：下面兩行各會發生什麼事？
1. `print(name)`
2. `print(“name”)`

**步驟**：

1. 第 1 行：`name` 沒有用引號，Python 會把它當成變數；沒定義過 → `NameError`。
2. 第 2 行：引號是中文的 `“ ”`，不是合法的 Python 符號 → `SyntaxError`。

**解答**：第 1 行 `NameError`；第 2 行 `SyntaxError`。
:::

:::quiz[🧠 小測 1-4]
**1. 錯誤訊息中的 `line 3` 代表什麼？**
- [x] 錯誤在第 3 行
- [ ] 錯誤碼是 3
- [ ] 第 3 個檔案

**2. `print(hello)` 會出現哪一種錯誤？**
- [x] NameError
- [ ] SyntaxError
- [ ] IndentationError

**3. 打程式時使用中文引號「“ ”」會造成？**
- [x] SyntaxError
- [ ] 程式照常執行
- [ ] 變成字串
:::

:::try[🧪 試試看]
故意把 `print("Hello")` 的右括號刪掉，執行並觀察錯誤訊息的樣貌，再將其修正。
:::

:::challenge[🔥 挑戰題]
只用一個 `print`，印出一個用 `*` 排成的三行小三角形。
:::

:::key[🔑 名詞卡]
`print`：把括號裡的內容輸出到螢幕。**程式碼**：寫給電腦看的指令。**字串**：用引號包起來的一段文字。**終端機**：用文字指令操作電腦的視窗。**`SyntaxError`**：語法錯誤。**`NameError`**：用了不存在的變數。
:::

:::info[🧰 工具推薦：寫 Python 用什麼？]
- **IDLE**（安裝 Python 就附帶）：最簡單，第一天先用它。
- **Thonny**（免費）：專為初學者設計的編輯器，會一步一步顯示程式怎麼執行。
- **VS Code**（免費、跨平台）＋ Python 擴充套件：推薦長期使用，寫小專案都靠它。
- **Google Colab**（免費、線上）：不想安裝任何事物時，用瀏覽器就能跑 Python。
- **PyCharm Community**（免費）：功能完整的 IDE，寫大一點的專案時可選用。

**怎麼選**：第一天先用 IDLE 或 Thonny；熟悉之後換 VS Code。
:::

:::exam[🏆 大測：第 1 章]
**1. Python 檔案的副檔名通常是？**
- [x] `.py`
- [ ] `.pyx`
- [ ] `.python`

**2. `print("Hello")` 會輸出什麼？**
- [x] `Hello`
- [ ] `"Hello"`
- [ ] `print("Hello")`

**3. 下面哪一行會出錯？**
- [ ] `print("Hello")`
- [x] `print(Hello)`
- [ ] `print("1")`

**4. 安裝完 Python，要怎麼確認版本？**
- [x] `python --version`
- [ ] `python install`
- [ ] `version python`

**5. 想印出兩行字，最直接的做法是？**
- [x] 寫兩個 `print`
- [ ] 在一個 `print` 裡按兩次 Enter
- [ ] 不可能印兩行

**6. Windows 上 `python` 沒反應，可以改試哪個指令？**
- [x] `py`
- [ ] `py3-run`
- [ ] `run python`

**7. 在終端機中，哪個指令可以回到上一層資料夾？**
- [x] `cd ..`
- [ ] `cd -`
- [ ] `cd up`

**8. 錯誤訊息 `File "hello.py", line 2` 表示？**
- [x] 錯誤在 `hello.py` 的第 2 行
- [ ] 檔案有 2 行
- [ ] 執行 2 次

**9. `print(hello)` 出現的錯誤是？**
- [x] NameError
- [ ] SyntaxError
- [ ] IndentationError

**10. 在 Windows 命令提示字元中，想列出目前資料夾的檔案要打？**
- [x] `dir`
- [ ] `ls`
- [ ] `show`

**11. 下面哪一個是合法的 Python 檔名？**
- [x] `hello.py`
- [ ] `hello.txt`
- [ ] `hello`

**12. 哪一行會出現 `SyntaxError`？**
- [ ] `print("Hi")`
- [x] `print("Hi"`
- [ ] `print(1 + 2)`
:::
