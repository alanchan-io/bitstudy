---
title: '看差異、復原與忽略：diff、restore 與 .gitignore'
order: 3
level: 2
minutes: 24
summary: '學會用 git diff 比對修改、用 git restore 復原與取消暫存、用 .gitignore 排除不需要追蹤的檔案，並回到舊版本或撤銷一次提交。'
---

:::note[📌 本章重點]
本章會練三項每天都在用的基本功：**看差異**（改了些什麼？）、**復原**（改壞了怎麼辦？）與**忽略檔案**（哪些東西不該放進儲存庫？）。最後學會回到舊版本與撤銷提交。這些技能讓你在 Git 裡可以大膽嘗試，因為你隨時能回頭。
:::

## 3-1 看差異：git diff 與 git diff --staged

上週的你與今天的你想得不一定一樣，所以 Git 會幫你「比對」。延續第 2 章的 `git-practice` 資料夾（裡面有 `hello.txt`），先把內容改成這三行：

```text
Hello, Git!
This is my second change.
Line three.
```

存檔後輸入：

```bash
git diff
```

會看到類似：

```diff
diff --git a/hello.txt b/hello.txt
index e69de29..2b1f5c7 100644
--- a/hello.txt
+++ b/hello.txt
@@ -1 +1,3 @@
 Hello, Git!
+This is my second change.
+Line three.
```

怎麼讀這份差異檔：

| 符號 | 意思 |
| --- | --- |
| `--- a/hello.txt` | 修改前的版本 |
| `+++ b/hello.txt` | 修改後的版本 |
| `@@ -1 +1,3 @@` | 修改前第 1 行起 1 行，修改後第 1 行起 3 行 |
| 開頭空白 | 兩邊都一樣的內容（背景） |
| `-` 開頭 | 被刪除的行 |
| `+` 開頭 | 新增的行 |

**`git diff` 預設只顯示「還沒放進暫存區」的修改。** 如果你先 `git add hello.txt`，再輸入 `git diff`，會什麼都看不到——因為修改已經進到暫存區了。這時要用：

```bash
git diff --staged
```

（也可以寫成 `git diff --cached`，兩者相同。）它顯示的是「暫存區與最新提交」之間的差異，也就是你下一次 commit 將會包含的內容。

另外三個常用的用法：

- `git diff --stat`：只列出每個檔案改了幾個 `+`／`-` 行，不顯示內容，看總覽最方便。
- `git diff HEAD`：把「工作區＋暫存區」全部拿來和最新提交比較，一次看到所有尚未提交的修改。
- `git diff <commit1> <commit2>`：比較兩個版本之間的不同，例如 `git diff HEAD~1 HEAD`。

:::tip[💡 小技巧]
commit 之前，先輸入 `git diff --staged` 檢查一次。這是很多老手都有的習慣：確認暫存區裡沒有不該提交的內容，再一次送出。
:::

:::warning[⚠️ 常見錯誤]
`git diff` 沒有顯示東西，不代表沒有修改。可能是因為你已經 `git add` 了。請用 `git diff --staged` 確認；若兩者都沒有，才真的沒有未提交的修改。
:::

:::example[📝 例題 1：讀懂一段 diff]
**題目**：`git diff` 顯示：

```diff
-price: 100
+price: 120
+note: 特價中
```

這次修改刪除了哪一行？新增了哪些內容？

**步驟**：

1. 開頭是 `-` 的 `price: 100` 表示被刪除的行。
2. 開頭是 `+` 的兩行表示新增的行。
3. 把兩邊對照：價格從 100 改成 120，並多了一行說明。

**解答**：刪除了 `price: 100`；新增了 `price: 120` 與 `note: 特價中`。
:::

:::example[📝 例題 2：該用哪一個指令？]
**題目**：小美修改了 `notes.txt`，已經執行 `git add notes.txt`。她現在想確認這次 commit 會包含什麼內容，應該輸入什麼？

**步驟**：

1. 修改已經在暫存區，`git diff` 只顯示尚未暫存的修改，所以會是空的。
2. 要看暫存區與最新提交的差異，需加 `--staged`。
3. 輸入 `git diff --staged`。

**解答**：`git diff --staged`（或 `git diff --cached`）。
:::

:::quiz[🧠 小測 3-1]
**1. `git diff` 預設顯示的是什麼？**
- [x] 工作區裡還沒放進暫存區的修改
- [ ] 所有分支的完整歷史
- [ ] 遠端儲存庫的內容

> 解析：`git diff` 預設對照「工作區」與「暫存區」，只顯示還沒被 `git add` 的修改。

**2. 想查看已經 `git add` 的修改內容，要用哪個指令？**
- [x] `git diff --staged`
- [ ] `git diff`
- [ ] `git show`

> 解析：`git diff --staged`（同義的 `--cached`）顯示暫存區與最新提交之間的差異。

**3. diff 中開頭是 `+` 的行代表什麼？**
- [x] 新增的行
- [ ] 被刪除的行
- [ ] 沒有改變的背景行

> 解析：`+` 是新增、`-` 是刪除、空白開頭是沒有變動的背景行。

**4. `git diff --stat` 的功能是什麼？**
- [x] 只列出每個檔案新增與刪除的行數，不顯示逐行內容
- [ ] 自動 commit 所有修改
- [ ] 把檔案改成唯讀

> 解析：`--stat` 提供精簡統計，適合在提交前快速看哪些檔案被改動了。

:::

## 3-2 復原修改：git restore 與取消暫存

改壞了怎麼辦？Git 提供了 `git restore`。它有兩種相反的用途，先分清楚：

**用途一：丟棄工作區的修改，回到最新提交的樣子**（謹慎使用，改動會消失）

```bash
git restore hello.txt
```

假設你剛才把 `hello.txt` 改成了三行卻還沒 commit，執行這個指令之後，檔案會變回上一個 commit 的內容（只有 `Hello, Git!`）。**這一步無法復原**，因為你還沒有把修改存進版本歷史。

**用途二：把檔案移出暫存區，但保留修改**

```bash
git restore --staged hello.txt
```

| 你想做的事 | 指令 | 修改會不會消失 |
| --- | --- | --- |
| 丟掉工作區的修改 | `git restore 檔案` | 會消失 |
| 取消暫存（修改還在） | `git restore --staged 檔案` | 不會，留在工作區 |
| 取消追蹤已提交的檔案 | `git rm --cached 檔案` | 檔案還在，但從 Git 移除 |

`git rm --cached hello.txt` 是把一個已經被追蹤的檔案從 Git 的管理範圍拿掉（但檔案本身會留在資料夾裡）。這常用在「不小心 commit 了不該提交的檔案」的情況。

舊教學裡的 `git reset HEAD 檔案` 也等於「取消暫存」，現在建議用 `git restore --staged 檔案`，語意比較清楚。

:::tip[💡 小技巧]
刪掉工作區的修改之前，先看看 `git diff`。如果你不確定該不該留，先用 `git stash`（第 7 章）把它們收起來，而不是直接 `git restore`。
:::

:::warning[⚠️ 常見錯誤]
`git reset --hard` 和 `git restore` 不一樣：`git reset --hard` 會把工作區與暫存區都強制拉回某個提交，**沒存進 commit 的修改會永久消失**。在學會它的完整用法之前，不要憑記憶輸入這個指令。
:::

:::example[📝 例題 1：該選哪一個 restore？]
**題目**：小華用 `git add report.md` 暫存了修改，之後發現還想再修一段。他不想放棄剛才的修改，只想把檔案移出暫存區。應該輸入什麼？

**步驟**：

1. 他不想失去修改 → 不能用 `git restore report.md`。
2. 修改已進到暫存區 → 需要「取消暫存」。
3. 指令是 `git restore --staged report.md`。

**解答**：`git restore --staged report.md`。執行後修改仍留在工作區，只是不在暫存區了。
:::

:::example[📝 例題 2：改壞了，能救回來嗎？]
**題目**：小美把 `hello.txt` 改成一篇長文章，覺得亂七八糟，直接執行 `git restore hello.txt`。她能恢復那篇文章嗎？

**步驟**：

1. 她最近一次提交的 `hello.txt` 只有一行。
2. 她從未 commit、也未 stash 過了長文章。
3. `git restore` 會把檔案還原成最新提交的內容，覆蓋工作區。

**解答**：不能，除非用編輯器本身的復原（例如 VS Code 的「本機歷程」）。這正是「小步驟經常 commit」重要的原因。
:::

:::quiz[🧠 小測 3-2]
**1. 想丟棄工作區對 `notes.txt` 的修改，回到最新提交的版本，應輸入？**
- [x] `git restore notes.txt`
- [ ] `git restore --staged notes.txt`
- [ ] `git rm notes.txt`

> 解析：`git restore 檔案` 會把工作區的檔案還原成最新提交的版本；`--staged` 只是取消暫存。

**2. 想要取消 `git add`，但保留修改，正確的指令是？**
- [x] `git restore --staged 檔案`
- [ ] `git restore 檔案`
- [ ] `git commit 檔案`

> 解析：加 `--staged` 表示只把檔案移出暫存區，工作區的修改會保留。

**3. `git rm --cached secret.txt` 的作用是什麼？**
- [x] 讓 Git 不再追蹤這個檔案，但檔案仍留在資料夾裡
- [ ] 把檔案從電腦硬碟永久刪除
- [ ] 把檔案上傳到 GitHub

> 解析：`--cached` 是「只從版本控制中移除」的意思，檔案本身不會被刪除。

**4. 下列哪一個指令「會」讓未提交的修改消失？**
- [x] `git restore 檔案`
- [ ] `git restore --staged 檔案`
- [ ] `git status`

> 解析：`git restore 檔案` 會用最新提交的內容覆蓋工作區，未提交的修改會消失；`--staged` 只取消暫存。

:::

## 3-3 忽略檔案：.gitignore

有些檔案不應該被放進版本控制。常見的有三類：

| 類型 | 例子 | 原因 |
| --- | --- | --- |
| 私人資料與密鑰 | `.env`、`*.key`、`passwords.txt` | 一旦 push 就公開了 |
| 系統與編輯器產生的檔案 | `.DS_Store`、`Thumbs.db`、`.vscode/` | 每台電腦不同，不是專案內容 |
| 自動產生的檔案 | `dist/`、`build/`、`node_modules/`、`*.log` | 可以隨時重建，不需要放進歷史 |

做法是在**專案最上層**建立一個名叫 `.gitignore` 的文字檔（注意開頭有一個點），把不想追蹤的名稱寫進去，一行一個：

```gitignore
# 作業系統產生的檔案
.DS_Store
Thumbs.db

# 編輯器設定
.vscode/
.idea/

# 日誌檔
*.log

# 自動產生的資料夾
node_modules/
dist/

# 環境變數與密鑰（絕對不能提交）
.env
*.key
```

`.gitignore` 的幾個常用規則：

- `#` 開頭是註解。
- `*.log` 表示專案裡任何位置、任何名稱的 `.log` 檔都忽略。
- `資料夾名稱/` 結尾加斜線，代表忽略整個資料夾。
- `!重要.log` 開頭的驚嘆號表示「不要忽略」，可以從規則中開例外。
- `doc/doc1.md` 這種含斜線的寫法表示相對路徑。

有兩個常見陷阱要留意：

1. **`.gitignore` 只對「還沒被追蹤」的檔案有效。** 如果某個檔案已經被 commit 過，之後再把它寫進 `.gitignore`，Git 依然會追蹤它。解法是先 `git rm --cached 檔案`，把它從版本控制移除，再 commit。
2. **`.gitignore` 本身要 commit。** 它也是專案的一部分，這樣別人 clone 之後也會有相同的忽略規則。

可以用 `git status --ignored` 確認哪些檔案被忽略了；用 `git check-ignore -v 檔案` 查出是哪一條規則忽略它。如果你想在「所有專案」都忽略某些檔案（例如 `.DS_Store`），可以設定全域忽略檔：

```bash
git config --global core.excludesfile ~/.gitignore_global
```

然後把 `.DS_Store` 寫進 `~/.gitignore_global`。

:::tip[💡 小技巧]
在 GitHub 建立新儲存庫時，可以勾選「Add a .gitignore」範本（例如 Node、Python）。它會幫你準備好該語言常用的忽略項目，之後再依需求修改。
:::

:::warning[⚠️ 常見錯誤]
**絕對不要把 `.env`、密鑰檔、資料庫密碼 commit 進去。** 只要 push 到 GitHub，即使之後刪除，歷史紀錄裡仍然看得到；正確處理是被外洩的金鑰要立刻更換（第 9 章會詳細說明）。
:::

:::example[📝 例題 1：哪些檔案會被忽略？]
**題目**：專案的 `.gitignore` 內容如下：

```gitignore
*.log
temp/
!final.log
```

下列哪些檔案會被忽略？`app.log`、`final.log`、`temp/data.txt`、`data.txt`

**步驟**：

1. `app.log` 符合 `*.log`，又沒有例外 → 忽略。
2. `final.log` 符合 `*.log`，但有 `!final.log` 例外 → 不忽略。
3. `temp/data.txt` 在 `temp/` 資料夾裡 → 忽略。
4. `data.txt` 不符合任何規則 → 不忽略。

**解答**：`app.log` 與 `temp/data.txt` 會被忽略；`final.log` 與 `data.txt` 不會。
:::

:::example[📝 例題 2：為什麼忽略了還是出現？]
**題目**：小美在上週就把 `debug.log` commit 過了。今天她把 `*.log` 加進 `.gitignore`，但 `git status` 還是顯示 `debug.log` 有修改。為什麼？

**步驟**：

1. `.gitignore` 只會讓「未追蹤」的檔案不出現。
2. `debug.log` 已經被追蹤了，所以規則不生效。
3. 解法：先 `git rm --cached debug.log` 取消追蹤，再 `git commit`。

**解答**：因為 `debug.log` 已經被追蹤。要先執行 `git rm --cached debug.log` 把它移出版本控制，`.gitignore` 才會生效。
:::

:::quiz[🧠 小測 3-3]
**1. `.gitignore` 檔案應該放在哪裡？**
- [x] 專案的最上層資料夾
- [ ] `.git` 資料夾裡面
- [ ] 桌面上，與專案無關

> 解析：`.gitignore` 放在專案根目錄，它的規則會套用到整個專案（包含子資料夾）。

**2. 想忽略專案裡所有的 `.log` 檔，`.gitignore` 要寫什麼？**
- [x] `*.log`
- [ ] `log`
- [ ] `gitignore .log`

> 解析：`*` 是萬用字元，`*.log` 表示所有以 `.log` 結尾的檔案。

**3. 下列哪一個檔案最應該放進 `.gitignore`？**
- [x] `.env`（存放 API 金鑰的檔案）
- [ ] 專案的 `README.md`
- [ ] 主程式的 `.py` 原始碼

> 解析：`.env` 常含密碼與金鑰，不應進版本控制；README 與原始碼則是專案內容，應該追蹤。

**4. 已經被 commit 過的檔案，加入 `.gitignore` 之後還會被追蹤嗎？**
- [x] 會，必須先用 `git rm --cached` 移除追蹤
- [ ] 不會，`.gitignore` 會自動清除它的紀錄
- [ ] 會自動變成唯讀

> 解析：`.gitignore` 只影響尚未追蹤的檔案；已追蹤的檔案要先 `git rm --cached` 再提交。

:::

## 3-4 回到過去：查看舊版本與撤銷提交

Git 的歷史紀錄讓你能夠「時間旅行」。三個最常用、也最安全的操作如下。

**一、查看某個提交的內容**

```bash
git log --oneline
git show 8f3c2a1
```

`git show` 會顯示那個 commit 的訊息、作者、時間與逐行差異。只想看當時某個檔案的樣子：

```bash
git show 8f3c2a1:hello.txt
```

**二、把某個檔案恢復成舊版本的內容**

```bash
git restore --source=8f3c2a1 -- hello.txt
git status
git commit -m "Restore hello.txt to earlier version"
```

`--source=` 後面接的是想取回的提交 hash；`--` 後面的檔案是目標。這只會改變工作區的那個檔案，其他檔案不受影響；要記得再 commit，這個變更才會存進歷史。

**三、撤銷某一次提交：git revert**

```bash
git revert 8f3c2a1
```

`git revert` 會建立一個**新的提交**，內容是「把指定 commit 的修改反向抵銷」。例如你 commit 了一筆錯誤的設定，`git revert` 之後就會多一個「還原該設定」的提交。Git 會打開編輯器請你確認訊息，你可以在確認後存檔離開（或加上 `--no-edit` 直接使用預設訊息）。

為什麼不直接刪掉那個 commit？因為如果那個 commit 已經 push 到 GitHub、別人已經抓下來了，改寫歷史會讓大家的版本混亂。`git revert` 的優點是**不改歷史**，只是再加上一筆新的修改，非常安全。若 commit 還沒推出去、也確定沒有別人拿到，則可以用 `git reset --soft HEAD~1` 把最後一次提交退回暫存區，再重新做一次（第 7 章會更詳細）。

:::tip[💡 小技巧]
`HEAD~1` 的意思要看清楚：`HEAD` 是現在的位置，`~1` 是「往前一個提交」。所以 `HEAD~1` 是倒數第二個、`HEAD~2` 是再往前一個。任何地方看到 `<hash>`，都可以用 `HEAD`、`HEAD~1` 代替，不需要背長串的 hash。
:::

:::warning[⚠️ 常見錯誤]
`git revert` 是在做「反向提交」，不是把檔案刪掉。而且一次只能撤銷「指定提交的修改」。若你想撤銷的是「某個檔案在好久以前的樣子」，請用 `git restore --source=<hash> -- <file>`，而不是 revert。
:::

:::example[📝 例題 1：看舊版本]
**題目**：小華想知道兩天前的 `hello.txt` 寫了什麼。他知道那次提交的 hash 是 `a1b2c3d`。應該輸入什麼指令？

**步驟**：

1. 不可以直接 `git show a1b2c3d:hello.txt` 嗎？可以，這會印出當時的內容。
2. 他只想看內容，不想改動檔案 → 用 `git show a1b2c3d:hello.txt`。
3. 如果想真的取回舊版本，才用 `git restore --source=a1b2c3d -- hello.txt`。

**解答**：`git show a1b2c3d:hello.txt`。
:::

:::example[📝 例題 2：撤銷一次提交]
**題目**：小美已經把一個叫做「add debug print」的提交 push 到 GitHub，之後想移除那段除錯輸出。應該使用 `git reset` 還是 `git revert`？

**步驟**：

1. 那個提交已經 push 到遠端，別人可能已經 pull 過去了。
2. `git reset` 會改寫歷史，造成其他協作者的困擾。
3. `git revert` 會建立新的提交來抵銷，不改動歷史。

**解答**：使用 `git revert <該提交的 hash>`。
:::

:::quiz[🧠 小測 3-4]
**1. 想查看提交 `a1b2c3d` 當時的 `hello.txt` 內容，哪個指令正確？**
- [x] `git show a1b2c3d:hello.txt`
- [ ] `git diff hello.txt`
- [ ] `git log hello.txt`

> 解析：`git show <hash>:<檔案>` 會印出那一次提交時檔案的樣子。

**2. `git revert` 實際做了什麼？**
- [x] 建立一個新的提交，把指定提交的修改反向抵銷
- [ ] 把所有後來的提交都刪除
- [ ] 把檔案從電腦刪除

> 解析：revert 是「反向再提交一次」，不會改寫已經存在的歷史。

**3. `HEAD~1` 代表什麼？**
- [x] 目前位置往前一個提交
- [ ] 下一個分支
- [ ] 遠端儲存庫

> 解析：`HEAD` 是目前所在，`~1` 表示往前數一個提交（父提交）。

**4. 想把 `hello.txt` 恢復成兩個提交前的內容，哪個指令正確？**
- [x] `git restore --source=HEAD~2 -- hello.txt`
- [ ] `git revert hello.txt`
- [ ] `git commit --source=HEAD~2`

> 解析：`git restore --source=<提交> -- <檔案>` 會從指定的提交取出檔案內容；還需要 commit 才會存入歷史。

:::

:::try[🧪 試試看]
在 `git-practice` 資料夾裡練習：

1. 修改 `hello.txt` 並存檔，輸入 `git diff` 觀察差異。
2. 輸入 `git add hello.txt`，再輸入 `git diff`（會是空的），接著輸入 `git diff --staged` 看差異。
3. 輸入 `git restore --staged hello.txt` 取消暫存，再輸入 `git status` 確認。
4. 新增 `.gitignore`，寫入 `*.log`，建立 `debug.log`，用 `git status` 確認 `debug.log` 沒有出現。
5. 輸入 `git log --oneline`，挑一個較早的 commit，用 `git show <hash>:hello.txt` 看它當時的內容。
:::

:::challenge[🔥 挑戰題]
1. 在 `git-practice` 裡故意把 `hello.txt` 改成 `Hello, Mars!`，commit 一次，再用 `git revert` 撤銷它；最後用 `git log --oneline` 查看歷史，數數看現在有幾個提交。
2. 建立一個 `notes/` 資料夾並放入 `a.txt`，讓 `.gitignore` 忽略 `notes/`。用 `git status` 確認，再用 `git status --ignored` 看它被列在哪裡。
3. 想一想：如果你的 `.gitignore` 寫了 `*.log`，但你想追蹤一個叫 `keep.log` 的檔案，應該加哪一行？（提示：驚嘆號。）
:::

:::key[🔑 名詞卡]
**`git diff`**：顯示工作區與暫存區的差異。**`git diff --staged`**：顯示暫存區與最新提交的差異。**`git diff --stat`**：只顯示每個檔案的變更行數統計。**`git restore`**：把工作區的檔案還原成最新提交的內容。**`git restore --staged`**：取消暫存（保留修改）。**`git rm --cached`**：停止追蹤檔案（檔案保留在工作區）。**`.gitignore`**：列出不想被 Git 追蹤的檔名樣式。**`git status --ignored`**：顯示被忽略的檔案。**`git check-ignore -v`**：查詢是哪一條規則忽略了檔案。**`git show <hash>`**：顯示某個提交的內容。**`git revert`**：建立新提交來抵銷某次提交的修改。**`HEAD~1`**：目前位置的前一個提交。
:::

:::exam[🏆 大測：第 3 章]
**1. 你修改了檔案但還沒 `git add`，想看改了什麼，應輸入？**
- [x] `git diff`
- [ ] `git log`
- [ ] `git init`

> 解析：`git diff` 顯示工作區中尚未暫存的修改。

**2. 執行 `git add` 後，`git diff` 為什麼可能是空的？**
- [x] 因為 `git diff` 預設只顯示尚未暫存的修改
- [ ] 因為修改被永久刪除了
- [ ] 因為電腦壞了

> 解析：修改已進暫存區，要用 `git diff --staged` 才看得到。

**3. 要「丟棄」工作區對 `a.txt` 的修改，應使用？**
- [x] `git restore a.txt`
- [ ] `git restore --staged a.txt`
- [ ] `git status a.txt`

> 解析：沒加 `--staged` 的 `git restore` 會用最新提交的內容覆蓋工作區檔案。

**4. 想把 `a.txt` 從暫存區拿出來（但保留修改），正確的做法是？**
- [x] `git restore --staged a.txt`
- [ ] `git restore a.txt`
- [ ] `git rm a.txt`

> 解析：`--staged` 只取消暫存，修改會回到工作區；`git rm a.txt` 則是刪除檔案並列入暫存。

**5. 下列哪一項應該寫進 `.gitignore`？**
- [x] `*.log` 與 `.env`
- [ ] `README.md`
- [ ] 專案的原始碼

> 解析：日誌檔可以重建、`.env` 含機密資訊，都不該提交；README 與原始碼是專案的一部分。

**6. `.gitignore` 中的 `!important.log` 代表什麼？**
- [x] 不要忽略 `important.log`
- [ ] 只忽略 `important.log`
- [ ] 把 `important.log` 刪除

> 解析：驚嘆號是「例外」規則，用來把某個檔案從先前的忽略規則中排除。

**7. 某檔案已 commit 過，之後想讓 `.gitignore` 生效，必須先做什麼？**
- [x] `git rm --cached <檔案>` 取消追蹤
- [ ] 重新開機
- [ ] 把檔案改成唯讀

> 解析：`.gitignore` 只處理尚未追蹤的檔案，所以要先 `git rm --cached` 讓它變回未追蹤。

**8. 要查看某個提交時某檔案內容，正確指令是？**
- [x] `git show <hash>:<檔案>`
- [ ] `git log <檔案>`
- [ ] `git status <檔案>`

> 解析：`git show <hash>:<檔案>` 會印出那個版本中該檔案的內容。

**9. 已 push 到遠端的提交，想撤銷它的修改，最安全的做法是？**
- [x] `git revert <hash>`
- [ ] 把 `.git` 資料夾刪掉
- [ ] 強制 push 一個空的提交

> 解析：`git revert` 以新的提交抵銷舊修改，不改寫已公開的歷史，適合已推送的提交。

**10. `git reset --hard` 最大的風險是什麼？**
- [x] 未提交的修改會被強制丟棄且無法從歷史取回
- [ ] 會把專案上傳到網際網路
- [ ] 會自動安裝 Git

> 解析：`--hard` 會一次重設暫存區與工作區，沒有 commit 的修改就會遺失。

**11. 想比對兩個提交之間差異，指令寫法為何？**
- [x] `git diff <第一個 hash> <第二個 hash>`
- [ ] `git diff --staged`
- [ ] `git show --stat`

> 解析：`git diff A B` 會列出 A 與 B 兩個版本之間的差異。
:::
