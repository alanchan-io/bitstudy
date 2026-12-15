---
title: 安裝 Python 與第一行程式
order: 1
level: 1
minutes: 12
summary: 安裝 Python，寫下你人生的第一行程式：print("Hello, world!")。
---

:::note[📌 本節重點]
這一章你會學到：① 安裝 Python ② 寫下第一行程式 ③ 知道怎麼執行它。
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

:::quiz[🧠 小測 1-1]
**1. 下面哪一個是「解譯器」的工作？**
- [ ] 把程式碼印在紙上
- [x] 把程式碼翻譯成電腦能執行的指令
- [ ] 幫你下載軟體

**2. Windows 安裝 Python 時，最容易漏掉的勾選是？**
- [x] Add python.exe to PATH
- [ ] Install for all users
- [ ] Create desktop shortcut
:::

## 1-2 你的第一行程式

打開編輯器（Windows 可以用內建的「記事本」，之後建議換成 VS Code），輸入這一行：

```python
print("Hello, world!")
```

接著存檔，檔名取做 `hello.py`。**記得存成 `.py`，不是 `.txt`。**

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
別急著複製貼上——**自己親手打一遍**。`print` 的括號和引號是新手最常打錯的地方，打久了手指自然會記住。
:::

:::warning[⚠️ 常見錯誤]
如果你打到中文的 `（）` 或 `“”`，會出現 `SyntaxError: invalid character`。切回英文輸入法再打一次。
:::

:::example[📝 例題 2：換句話說]
**題目**：把 `Hello, world!` 換成「你好」，讓程式印出來。

**步驟**：

1. 把引號裡面的字改成 `你好`。
2. 存檔，再執行一次 `python hello.py`。

**解答**：`print("你好")`
:::

:::try[🧪 試試看]
改成印出你的名字，再用第二個 `print` 印出你最喜歡的一句話（總共兩行）。
:::

:::challenge[🔥 挑戰題]
只用一個 `print`，印出一個用 `*` 排成的三行小三角形。
:::

:::key[🔑 名詞卡]
`print`：把括號裡的內容輸出到螢幕。**程式碼**：寫給電腦看的指令。**字串**：用引號包起來的一段文字。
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
:::

:::info[🧰 工具推薦：寫 Python 用什麼？]
- **IDLE**（安裝 Python 就附帶）：最簡單，第一天先用它。
- **Thonny**（免費）：專為初學者設計的編輯器，會一步一步顯示程式怎麼執行。
- **VS Code**（免費、跨平台）＋ Python 擴充套件：推薦長期使用，寫小專案都靠它。
- **Google Colab**（免費、線上）：不想安裝任何東西時，用瀏覽器就能跑 Python。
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
:::
