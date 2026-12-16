---
title: '分支與合併：平行開發與解決衝突'
order: 4
level: 2
minutes: 25
summary: '認識分支與 HEAD，學會用 git switch 建立、切換、刪除分支；理解 fast-forward 與三向合併，並實際處理一次合併衝突。'
---

:::note[📌 本章重點]
分支是 Git 最強大的功能之一：你可以開一條新路線嘗試新點子，成功就合併回主線，失敗就丟掉，完全不會弄壞原本的程式。本章會從「分支其實只是一個指標」說起，帶你建立分支、合併分支，並在遇到衝突時一步一步解決。
:::

## 4-1 分支是什麼：HEAD 與指標

用比喻來說：**分支就像一本書的「書籤」**，它只是一張紙，記著某個提交的位置。當你在分支上 commit，書籤就往前移一格。所以建立分支很快、成本也很低——它不會複製整個專案的檔案。

```text
提交歷史（每個圈圈是一個 commit）：

    A ─── B ─── C ─── D
                  ▲
                  │
              main 的分支指標

HEAD ──▶ main
```

- **分支（branch）**：一個指向某個 commit 的「可移動指標」。預設分支名叫 `main`。
- **HEAD**：指向「你目前所在的分支」的指標。當 HEAD 指向 `main`，就表示你正在 main 分支上 commit。
- 每次 commit，目前分支的指標會自動往前移到新的 commit，而 HEAD 仍指著這個分支。

切換分支時，Git 會把工作區的檔案換成該分支最後一個 commit 的內容，所以你的檔案會像「換了一本筆記本」。這也是為什麼切換前要確定工作區乾淨（沒有未提交的修改）——否則 Git 會提醒你。

常用的查看指令：

```bash
git branch
git branch -v
git log --oneline --graph --decorate --all
```

`git branch` 列出本機的分支，`*` 號表示目前所在（也就是 HEAD 指向的分支）。`git log --graph --oneline --decorate --all` 會用文字畫出分支圖，是很實用的指令，記不住可以放進筆記。

:::tip[💡 小技巧]
在 commit 之前，先輸入 `git status`，第一行會寫 `On branch main`（或你的分支名稱），這是最快確認「我現在在哪個分支」的方式。
:::

:::warning[⚠️ 常見錯誤]
分支不是「資料夾的複本」。切換分支時，**檔案內容會跟著變化**——因為 Git 會把那個分支的版本放到工作區。剛開始練習時，常常在切換後以為檔案不見了；用 `git status` 與 `git branch` 確認，再切回原來的分支就會回來。
:::

:::example[📝 例題 1：讀懂分支圖]
**題目**：請看下面的圖：

```text
A ─── B ─── C
            ▲
            │
           main
```

現在 HEAD 指向 `main`，如果再做一次 commit 變成 D，圖會變成什麼？

**步驟**：

1. HEAD 指向 main，所以新的 commit 會接在目前 main 指向的 C 後面。
2. 新提交叫 D，它的父提交是 C。
3. main 指標往前移動到 D。

**解答**：

```text
A ─── B ─── C ─── D
                  ▲
                  │
                 main
```
:::

:::example[📝 例題 2：HEAD 在誰身上？]
**題目**：小華輸入 `git status`，看到第一行是 `On branch feature/login`。請問 HEAD 指向哪一個分支？

**步驟**：

1. `git status` 的第一行會顯示目前所在的分支。
2. HEAD 指向「目前所在的分支」。
3. 所以 HEAD → `feature/login`。

**解答**：HEAD 指向 `feature/login` 分支。
:::

:::quiz[🧠 小測 4-1]
**1. Git 的分支（branch）本質上是指標，它指向什麼？**
- [x] 某個提交（commit）
- [ ] 某個網頁網址
- [ ] 某個硬碟分割區

> 解析：分支是一個可移動的指標，用來記住某個 commit 的位置。

**2. 下列哪一個指令可以列出本機目前的所有分支？**
- [x] `git branch`
- [ ] `git add`
- [ ] `git push`

> 解析：`git branch` 會列出分支，並用 `*` 標示目前所在的分支。

**3. 「HEAD」在 Git 中代表什麼？**
- [x] 目前所在分支的指標
- [ ] 檔案的最後一行
- [ ] 專案的老闆

> 解析：HEAD 指向目前所在的分支；切換分支時 HEAD 也跟著改變。

**4. 每次在分支上 commit，會發生什麼事？**
- [x] 產生一個新的提交，該分支的指標往前移
- [ ] 該分支的指標不動，HEAD 被刪除
- [ ] 所有分支都合併成一個

> 解析：新的提交接在目前提交之後，所在分支的指標自動跟著前進。

:::

## 4-2 建立與切換分支：git switch 與 git branch

在 `git-practice` 資料夾（目前應該在 `main` 分支）試試看：

```bash
git switch -c feature/greeting
```

`switch` 是「切換」；`-c` 是「create」，所以這一行等於「建立 `feature/greeting` 分支並立刻切換過去」。終端機會顯示：

```text
Switched to a new branch 'feature/greeting'
```

接著修改 `hello.txt`，加上一行，然後 commit：

```bash
git add hello.txt
git commit -m "Add greeting line on feature branch"
```

現在切回 main：

```bash
git switch main
```

你會發現 `hello.txt` 又變回原本的內容（因為 main 還沒有那次修改）。再切回分支：

```bash
git switch feature/greeting
```

新增的那一行又回來了。

常用的分支指令整理：

| 指令 | 作用 |
| --- | --- |
| `git branch 名稱` | 建立分支，但**不**切換過去 |
| `git switch -c 名稱` | 建立並立刻切換 |
| `git switch 名稱` | 切換到已有的分支 |
| `git switch -` | 切回上一個分支（像 cd -） |
| `git branch -m 新名稱` | 重新命名目前分支 |
| `git branch -d 名稱` | 刪除已合併的分支 |
| `git branch -D 名稱` | 強制刪除未合併的分支 |

舊教材或網路上的指令常會看到 `git checkout -b 新分支` 與 `git checkout 分支`——`checkout` 在 Git 2.23 以前同時負責切分支與還原檔案，容易混淆，所以新版改用 `switch`（切分支）與 `restore`（還原檔案）分開。若看到舊寫法，知道它們是同一件事即可。

**分支命名慣例**：用英文小寫、連字號分隔，並加上類型前綴，例如 `feature/login-page`、`fix/typo-in-readme`。不要有空白與中文，也不要用很長的名字。

:::tip[💡 小技巧]
`git switch -c feature/x main` 可以從 `main` 建立新分支，不管目前在哪裡。也可以寫成 `git switch -c feature/x 某個hash`，從過去某個提交開分支。
:::

:::warning[⚠️ 常見錯誤]
切換分支時如果顯示：

```text
error: Your local changes to the following files would be overwritten by checkout
```

表示你有尚未提交的修改，換到另一個分支會把它們蓋掉。你可以先 commit，或用 `git stash` 暫存起來（第 7 章），再切換分支。
:::

:::example[📝 例題 1：建立分支後，檔案會變嗎？]
**題目**：小美在 `main` 上輸入 `git branch experiment`（沒有 `-c`，而是直接用 `git branch`）。她目前在哪個分支？`experiment` 分支上有什麼？

**步驟**：

1. `git branch experiment` 只建立分支，不會切換。
2. 所以她仍停在 `main`。
3. 新分支一開始與 `main` 指向同一個提交，內容完全相同。

**解答**：她仍在 `main`；`experiment` 分支與 `main` 指向同一個 commit，內容一樣。
:::

:::example[📝 例題 2：該下哪個指令？]
**題目**：大華想從目前的 `main` 開一條名叫 `fix/typo` 的分支並馬上開始修改。請寫出指令。

**步驟**：

1. 要「建立並切換」→ 使用 `switch -c`。
2. 名稱是 `fix/typo`。
3. 指令：`git switch -c fix/typo`。

**解答**：`git switch -c fix/typo`。
:::

:::quiz[🧠 小測 4-2]
**1. 建立並立刻切換到新分支 `feature/a` 的指令是？**
- [x] `git switch -c feature/a`
- [ ] `git switch feature/a`
- [ ] `git branch feature/a`

> 解析：`-c` 代表 create；不加 `-c` 的 `git branch feature/a` 只建立分支，不切換。

**2. `git switch main` 的作用是？**
- [x] 切換到 main 分支
- [ ] 刪除 main 分支
- [ ] 建立新的 main 分支

> 解析：`git switch` 不加 `-c` 就是切換到已存在的分支。

**3. 下列哪一個分支名稱最符合本書建議的慣例？**
- [x] `feature/login-page`
- [ ] `我的分支 1`
- [ ] `a very long branch name with spaces`

> 解析：慣例是英文小寫、用連字號、加上類型前綴（feature／fix 等）。

**4. `git branch -d old-feature` 和 `git branch -D old-feature` 的差別是？**
- [x] `-d` 只刪除已合併的分支；`-D` 會強制刪除未合併的分支
- [ ] 兩者完全相同
- [ ] `-d` 是刪除遠端分支

> 解析：小寫 `-d` 是安全刪除（Git 會檢查是否已合併），大寫 `-D` 是強制刪除。

:::

## 4-3 合併分支：fast-forward 與三向合併

分支終究要回到主線。合併的方法是先站到「要接收修改的分支」（通常是 `main`），再執行 `git merge`：

```bash
git switch main
git merge feature/greeting
```

根據兩個分支的歷史，合併會有兩種結果。

**情況一：快轉合併（fast-forward）**

如果 `main` 在分岔之後沒有任何新的提交，Git 只需要把 `main` 的指標「快轉」到 `feature/greeting` 的位置，不需要建立新的提交：

```text
合併前：  A ── B ── C (main)
                     └── D ── E (feature/greeting)

合併後：  A ── B ── C ── D ── E (main, feature/greeting)
```

輸出會寫 `Fast-forward`。

**情況二：三向合併（3-way merge）**

如果兩邊都有新的提交，Git 會建立一個**合併提交（merge commit）**，它同時有兩個父提交：

```text
合併前：  A ── B ── C (main)
                     └── D ── E (feature/greeting)

合併後：  A ── B ── C ─── M (main)
                     └── D ── E ─┘
```

`M` 就是合併提交，它的訊息預設是 `Merge branch 'feature/greeting'`。`git log --graph` 可以看到分岔再合起來的樣子。

如果希望即使是快轉的情況也留下合併提交，可以加 `--no-ff`：

```bash
git merge --no-ff feature/greeting
```

其他常用選項與確認方式：

- `git merge --abort`：合併衝突時放棄合併、回到合併前的狀態。
- `git branch --merged`：列出已經合併目前分支的分支（可以用 `-d` 刪除）。
- `git branch --no-merged`：列出尚未合併的分支。

:::tip[💡 小技巧]
合併完成後，如果分支已經沒用了，可以 `git branch -d feature/greeting` 刪掉它。分支只是指標，刪掉分支不會刪掉 commit，歷史都還在。
:::

:::warning[⚠️ 常見錯誤]
**合併的方向要正確**：先 `git switch main`（你要把修改放進去的分支），再 `git merge feature/greeting`。如果反過來在 feature 上執行 `git merge main`，就只能把 main 的內容帶進 feature，而不是把 feature 合併進 main。
:::

:::example[📝 例題 1：會是哪一種合併？]
**題目**：小華從 `main`（提交 A）開了 `feature/x`，在 feature 上做了兩個提交 B、C。這期間 `main` 沒有任何新提交。他切回 `main` 後執行 `git merge feature/x`，會發生什麼？

**步驟**：

1. main 仍停在 A，feature 往前走到了 C。
2. main 沒有分岔出去的新提交，所以可以「快轉」。
3. Git 把 main 的指標移到 C，不需要合併提交。

**解答**：快轉合併（fast-forward），`main` 指標直接移到 C。
:::

:::example[📝 例題 2：為什麼多了一個合併提交？]
**題目**：小美在 main 上提交了 F，同時 feature 上也有 D、E 兩個提交。她執行 `git merge feature` 後，看到 `git log --graph` 分成兩條線再合起來。為什麼？

**步驟**：

1. 兩邊都有新的提交（main 的 F 與 feature 的 D、E）。
2. Git 無法只移動指標（會漏掉另一邊的提交）。
3. 因此 Git 會做三向合併，建立一個同時有兩個父提交的 merge commit。

**解答**：這是三向合併；兩條分支的歷史在合併提交處匯合。
:::

:::quiz[🧠 小測 4-3]
**1. 要把 `feature/greeting` 合併回 `main`，正確的指令順序是？**
- [x] `git switch main` → `git merge feature/greeting`
- [ ] `git switch feature/greeting` → `git merge main`
- [ ] `git merge main` → `git switch main`

> 解析：先站在要接收修改的分支（main），再執行 `git merge <要被合併進來的分支>`。

**2. 什麼情況下會發生 fast-forward（快轉）合併？**
- [x] 目標分支在分岔後沒有新的提交
- [ ] 兩邊都各自有新提交
- [ ] 分支名稱相同時

> 解析：如果 main 沒有新的提交，Git 只要把指標往前移就好，不必建立 merge commit。

**3. 三向合併會產生什麼？**
- [x] 一個有兩個父提交的合併提交
- [ ] 兩個分支都被刪除
- [ ] 一個新的儲存庫

> 解析：三向合併會建立 merge commit，它的兩個父提交分別來自兩個分支。

**4. 合併發生衝突時，想放棄這次合併、回到合併前，該輸入？**
- [x] `git merge --abort`
- [ ] `git branch -d`
- [ ] `git commit --amend`

> 解析：`git merge --abort` 會取消合併並把工作區還原到合併前的狀態。

:::

## 4-4 解決合併衝突

**衝突**發生在兩個分支「改了同一個檔案的同一個地方」時。Git 不知道該留哪一份，所以會停下來請你決定。

來實際製造一次衝突。先確定你在 `main`，然後：

1. 在 `main` 上打開 `hello.txt`，把第一行改成 `Hello from main!`，存檔、`git add hello.txt`、`git commit -m "Change greeting on main"`。
2. 用 `git switch feature/greeting` 切回分支，把**同一行**改成 `Hello from feature!`，存檔、`git add hello.txt`、`git commit -m "Change greeting on feature"`。
3. 切回 `main` 並合併：

```bash
git switch main
git merge feature/greeting
```

你會看到：

```text
Auto-merging hello.txt
CONFLICT (content): Merge conflict in hello.txt
Automatic merge failed; fix conflicts and then commit the result.
```

打開 `hello.txt`，會看到 Git 插入的衝突標記：

```text
<<<<<<< HEAD
Hello from main!
=======
Hello from feature!
>>>>>>> feature/greeting
```

- `<<<<<<< HEAD` 到 `=======` 之間：目前分支（main）的內容。
- `=======` 到 `>>>>>>> feature/greeting` 之間：被合併進來的分支（feature）的內容。

解決的標準步驟：

1. **編輯檔案**：決定最後要留什麼（可以兩者都留、擇一、或改寫成新的句子），並**刪掉衝突標記**。
2. `git add hello.txt`：告訴 Git 這個檔案已經處理好了。
3. `git commit`：完成合併（加上 `-m "Resolve conflict in hello.txt"` 也可以）。

例如把檔案改成：

```text
Hello from main and feature!
```

完整流程：

```bash
git add hello.txt
git commit -m "Resolve conflict in hello.txt"
```

如果改到一半不確定，隨時可以 `git merge --abort` 回到合併前。`git status` 在衝突期間也會提醒你哪些檔案仍有衝突（列在 `Unmerged paths`）。

:::tip[💡 小技巧]
衝突不是錯誤，而是 Git 要求你決定「兩邊的修改要怎麼取捨」。**遇到衝突先別慌**：先看 `git status`，用編輯器打開衝突檔，把標記與不想要的內容刪掉即可。
:::

:::warning[⚠️ 常見錯誤]
解決完衝突卻忘了刪掉 `<<<<<<<`、`=======`、`>>>>>>>` 這些符號，就把檔案 commit 了，程式或文件裡會留下奇怪的文字。用「在檔案中搜尋 `<<<<<<<`」檢查一次，再提交。
:::

:::example[📝 例題 1：該留哪一行？]
**題目**：合併時 `hello.txt` 出現：

```text
<<<<<<< HEAD
Hello, world!
=======
Hello, Git!
>>>>>>> feature/greeting
```

小美想採用 feature 分支的版本。她應該把檔案改成什麼？

**步驟**：

1. 保留 `=======` 與 `>>>>>>> feature/greeting` 之間的 `Hello, Git!`。
2. 刪掉 `Hello, world!` 與三行標記。
3. 存檔後 `git add hello.txt`，再 `git commit`。

**解答**：檔案只留 `Hello, Git!` 這一行，然後 `git add hello.txt`、`git commit`。
:::

:::example[📝 例題 2：衝突時該做什麼？]
**題目**：合併時出現 `CONFLICT (content): Merge conflict in app.py`。小華不想合併了，該輸入什麼讓一切回到合併前？

**步驟**：

1. 合併還停在衝突中（尚未產生 merge commit）。
2. 想取消整個合併 → `git merge --abort`。

**解答**：`git merge --abort`，它會把工作區與分支指標還原到合併前的狀態。
:::

:::quiz[🧠 小測 4-4]
**1. 合併衝突時的檔案中，`<<<<<<< HEAD` 與 `=======` 之間是哪個分支的內容？**
- [x] 目前所在分支（HEAD）的內容
- [ ] 被合併進來的分支的內容
- [ ] 網路上的內容

> 解析：`<<<<<<<` 到 `=======` 之間是 HEAD（目前分支）的版本，`=======` 之下才是被合併分支的版本。

**2. 解決衝突並手動編輯檔案之後，下一步是？**
- [x] `git add` 該檔案，再 `git commit`
- [ ] 直接 `git switch`
- [ ] 輸入 `git init`

> 解析：編輯完成後要 `git add` 標記衝突已解決，再 `git commit` 完成合併。

**3. 發生衝突時，Git 會怎麼做？**
- [x] 停下來，把兩邊的內容與標記都放進檔案，等使用者決定
- [ ] 自動選最新的那一邊，不會告知
- [ ] 刪除整個專案

> 解析：Git 不會猜測你的意圖，而是把衝突標記放進檔案，讓你自己決定保留什麼。

**4. 下列哪一項「不是」解決衝突的正確作法？**
- [x] 保留 `<<<<<<<`、`=======`、`>>>>>>>` 三種標記一起提交
- [ ] 編輯檔案留下正確內容後 `git add`
- [ ] 用 `git merge --abort` 放棄合併

> 解析：衝突標記必須刪除，否則會留在檔案裡；另外兩個選項都是正確處理方式。

:::

:::try[🧪 試試看]
在 `git-practice` 資料夾裡完成一次完整的「分支 → 合併」：

1. `git switch -c feature/poem` 建分支，在 `hello.txt` 加一行詩，commit。
2. `git switch main`，確認 `hello.txt` 沒有那行詩。
3. `git merge feature/poem`，觀察是 fast-forward 還是 merge commit（用 `git log --oneline --graph` 看）。
4. 照 4-4 的步驟故意製造一次衝突，自行解決後完成合併。
5. 用 `git branch -d feature/poem` 刪除已合併的分支。
:::

:::challenge[🔥 挑戰題]
1. 建立兩個分支 `feature/a` 與 `feature/b`，各自修改 `hello.txt` 的**不同行**。把它們都合併回 `main`，觀察會不會衝突（提示：不同行時 Git 可以自動合併）。
2. 刻意修改**同一行**，再合併，體會衝突；用 `git merge --abort` 取消。
3. 用 `git log --oneline --graph --decorate --all` 畫出合併後的文字歷史圖，試著向同學說明圖中每個點與線代表什麼。
:::

:::key[🔑 名詞卡]
**分支（branch）**：指向某個提交的可移動指標。**HEAD**：指向目前所在分支的指標。**`git branch`**：列出、建立或刪除分支。**`git switch`**：切換分支；`-c` 同時建立新分支。**`git checkout`**：舊版指令，可切分支或還原檔案。**fast-forward**：當目標分支沒有新提交時，直接快轉指標的合併。**三向合併**：兩邊都有新提交時建立的合併提交。**合併提交（merge commit）**：有兩個父提交的提交。**`git merge`**：把指定分支合併進目前分支。**`git merge --abort`**：取消衝突中的合併。**衝突（conflict）**：兩邊修改同一處，需要人工決定。**衝突標記**：`<<<<<<<`、`=======`、`>>>>>>>`。
:::

:::exam[🏆 大測：第 4 章]
**1. 下列哪一個指令會建立 `feature/x` 分支並切換過去？**
- [x] `git switch -c feature/x`
- [ ] `git branch feature/x`
- [ ] `git merge feature/x`

> 解析：`git branch` 只建立不切換；`-c` 才會建立後立刻切換。

**2. `git branch` 輸出中，前面有 `*` 的分支代表什麼？**
- [x] 目前所在的分支
- [ ] 已合併的分支
- [ ] 遠端分支

> 解析：星號標示目前 HEAD 所在的分支。

**3. 剛用 `git switch -c demo` 建立新分支，它和原本的 `main` 有什麼不同？**
- [x] 一開始完全一樣，指向同一個提交
- [ ] 檔案數量少一半
- [ ] 不能提交內容

> 解析：新分支的指標從原分支的目前提交開始，所以內容完全相同，之後才會各自分歧。

**4. 合併兩個分支時，如果目標分支沒有新提交，會得到哪一種合併？**
- [x] fast-forward
- [ ] 三向合併
- [ ] 衝突

> 解析：目標分支沒有新提交時，Git 直接前移指標，稱為 fast-forward。

**5. 想把分支 `feature/a` 合併進 `main`，第一步通常是？**
- [x] 先 `git switch main`
- [ ] 先 `git branch -d feature/a`
- [ ] 先 `git init`

> 解析：先站在接收修改的分支，再執行 `git merge feature/a`。

**6. merge commit 有什麼特徵？**
- [x] 它同時有兩個父提交
- [ ] 它沒有訊息
- [ ] 它只能存在於遠端

> 解析：合併提交匯合兩條分支的歷史，所以有兩個父提交。

**7. 合併時看到 `CONFLICT (content)` 表示什麼？**
- [x] 兩個分支修改了同一處，需要人工決定
- [ ] 檔案被病毒攻擊
- [ ] 儲存庫必須整個重建

> 解析：衝突是因為 Git 無法自動判斷該保留哪邊的修改。

**8. 衝突標記中，`=======` 的作用是？**
- [x] 分隔目前分支與被合併分支的內容
- [ ] 表示檔案結束
- [ ] 刪除後面的所有內容

> 解析：`<<<<<<< HEAD` 到 `=======` 是目前分支版本；`=======` 到 `>>>>>>>` 是被合併分支版本。

**9. 解決衝突後，正確的完成順序是？**
- [x] 編輯檔案 → `git add` → `git commit`
- [ ] `git commit` → 編輯檔案 → `git add`
- [ ] 直接 `git push`

> 解析：編輯並刪除標記後，用 `git add` 表示已解決，再 commit 完成合併。

**10. 合併衝突到一半想放棄，應使用哪個指令？**
- [x] `git merge --abort`
- [ ] `git branch -D`
- [ ] `git revert --hard`

> 解析：`git merge --abort` 會取消合併並還原到合併前狀態。

**11. 下列哪一個指令最適合查看分支的圖形化歷史？**
- [x] `git log --oneline --graph --all`
- [ ] `git status`
- [ ] `git add --graph`

> 解析：`--graph` 把歷史畫成文字圖，`--all` 顯示所有分支；`--oneline` 讓輸出更精簡。
:::
