---
title: '整理與搶救歷史：stash、amend、rebase 與 reflog'
order: 7
level: 3
minutes: 26
summary: '學會把做到一半的工作暫存起來（stash）、修改最後一次提交（amend）、用 rebase 整理出直線歷史，以及用 reflog 找回以為已經消失的提交。'
---

:::note[📌 本章重點]
到目前為止，你已經能完成日常工作。這一章進入比較進階、但也非常實用的技巧：**stash** 解決「做一半要切換分支」的煩惱；**amend** 讓你修正剛剛 commit 的小錯；**rebase** 把歷史整理成一條直線；**reflog** 則像是 Git 的「黑盒子」，能搶救被 reset 掉、看似消失的提交。
:::

## 7-1 暫存未完成的工作：git stash

情境：你正在 `feature/login` 分支改到一半，同事突然說 `main` 有一個緊急錯誤要你立刻處理。你不想把未完成的程式 commit（那會弄髒歷史），也不想用 `git restore` 丟掉它——這時候就是 `git stash` 出場的時候。

**stash** 的意思是「把目前工作區與暫存區的修改先收起來，讓工作區回到乾淨狀態」。就像把桌上的文件先放進抽屜，等回來再拿出來。

```bash
git stash
```

基本用法：

| 指令 | 作用 |
| --- | --- |
| `git stash` | 收起來（等同 `git stash push`） |
| `git stash push -m "訊息"` | 收起來並加上說明，方便日後辨認 |
| `git stash push -u` | 連**未追蹤**的新檔案也一起收 |
| `git stash list` | 列出所有暫存的項目 |
| `git stash show -p` | 查看最近一次 stash 的內容 |
| `git stash pop` | 取回最近一次 stash，並從清單刪除（預設） |
| `git stash apply` | 取回但不刪除，可套用到多個分支 |
| `git stash drop stash@{0}` | 刪除指定的 stash 項目 |

`git stash list` 的輸出長這樣：

```text
stash@{0}: WIP on feature/login: 8f3c2a1 Add login form
stash@{1}: On feature/login: 修正按鈕樣式
```

`stash@{0}` 是最新的一筆，數字越大越舊。

完整的緊急處理流程：

```bash
git stash push -m "login form in progress"
git switch main
git pull
# 修正緊急錯誤、commit、push
git switch feature/login
git stash pop
```

:::tip[💡 小技巧]
`git stash` 預設**不會**收進「未追蹤的新檔案」。如果你新建了好幾個檔案還沒 `git add`，請用 `git stash push -u`（`-u` 代表 untracked），否則切換分支時它們會留在工作區、跟著你跑。
:::

:::warning[⚠️ 常見錯誤]
`stash` 不是永久保存。`git stash pop` 會把它從清單刪掉；如果之後又 `git reset --hard`，內容可能就找不回來了。重要的工作還是盡早 commit；stash 只是一個短期的抽屜。
:::

:::example[📝 例題 1：該用 stash 嗎？]
**題目**：小華在 `feature/a` 分支改到一半，需要立刻切到 `main` 處理緊急問題。他有兩個選擇：commit 一個「做到一半」的提交，或先 stash。哪一個比較適合？為什麼？

**步驟**：

1. 工作還沒完成，commit 會讓歷史出現沒有意義的提交。
2. 直接切換分支可能被 Git 阻止（未提交的修改會被覆蓋）。
3. `git stash push -m "..."` 收起來，切回 main 處理完，再切回 feature 分支 pop。

**解答**：用 stash 比較適合，等事情處理完再取回繼續做。
:::

:::example[📝 例題 2：讀懂 stash list]
**題目**：`git stash list` 顯示：

```text
stash@{0}: On main: 修正說明文字
stash@{1}: WIP on feature/login: Add login form
```

要取回「Add login form」那一筆，應該輸入什麼？取回後它還在清單裡嗎？

**步驟**：

1. `stash@{1}` 是比較舊的那筆，訊息含有 Add login form。
2. 取回用 `git stash pop stash@{1}` 或 `git stash apply stash@{1}`。
3. `pop` 會一併從清單移除，`apply` 則保留。

**解答**：輸入 `git stash pop stash@{1}`（或 `git stash apply stash@{1}`）；用 `pop` 取回後它會從清單消失。
:::

:::quiz[🧠 小測 7-1]
**1. `git stash` 的作用是什麼？**
- [x] 把工作區未提交的修改暫時收起來，讓工作區變乾淨
- [ ] 把提交上傳到 GitHub
- [ ] 永久刪除分支

> 解析：stash 把尚未提交的修改收進一個暫存清單，適合臨時切換分支時使用。

**2. 想連新建但尚未追蹤的檔案也一起 stash，要加哪個選項？**
- [x] `-u`
- [ ] `-m`
- [ ] `--oneline`

> 解析：`-u`（untracked）會把未追蹤的新檔案也一起收起來；`-m` 是加上說明文字。

**3. `git stash pop` 與 `git stash apply` 的差別是？**
- [x] `pop` 取回後會從清單移除；`apply` 不會
- [ ] `pop` 會刪除整個專案
- [ ] 兩者完全一樣

> 解析：`apply` 取回但保留 stash 項目，`pop` 則取回並移除。

**4. `stash@{0}` 代表什麼？**
- [x] 最新的一筆 stash
- [ ] 最舊的一筆 stash
- [ ] 第一個分支

> 解析：編號 0 是最新；數字越大越舊。

:::

## 7-2 修改最後一次提交：git commit --amend

情境：你剛 commit 完，馬上發現 commit 訊息打錯字，或忘了把某個檔案加進去。不必再補一個「修正上一個提交」的提交——用 `git commit --amend` 可以直接**改寫最後一次提交**。

**只改訊息：**

```bash
git commit --amend -m "Fix typo in chapter 1 title"
```

**把忘記的檔案加進去：**

```bash
git add forgotten.txt
git commit --amend --no-edit
```

`--no-edit` 表示「沿用原本的訊息，不要打開編輯器」。

**它的原理**：amend 不是真的「修改」舊提交，而是**建立一個全新的提交**（換了一個新的 hash）來取代最後一個提交。舊提交會留在 reflog 裡（7-4 節會提到），但已經從目前分支移除了。

**重要限制**：因為它會改寫歷史，所以

- **還沒 push 的提交**：放心 amend。
- **已經 push 且別人可能已經拉過的提交**：不要 amend，除非你確定只有你在用這個分支。若真的需要更新遠端，也只能用 `git push --force-with-lease`（比較安全的強制推送），這在團隊合作的 main 分支上幾乎是禁止的。

如果最後一次提交已經 push 出去，比較安全的做法是 `git revert` 它，或再補一個修正的提交。

:::tip[💡 小技巧]
`git commit --amend` 也可以順便改提交的作者資訊，但通常不需要。另外，`--amend` 前先輸入 `git show` 看一下要改的內容，避免改錯。
:::

:::warning[⚠️ 常見錯誤]
在已 push 的共用分支上 amend 會讓遠端與本機的歷史不同，造成別人 pull 時出現莫名其妙的衝突。原則很簡單：**amend 只用在還沒推送的提交**。
:::

:::example[📝 例題 1：忘了加檔案]
**題目**：小美 commit 後發現忘了把 `style.css` 一起提交，而且還沒 push。她應該怎麼做？

**步驟**：

1. 先 `git add style.css`，把檔案放進暫存區。
2. `git commit --amend --no-edit`，把這個檔案併入上一次提交，並沿用原本訊息。
3. 這樣就少了一個「補檔案」的多餘提交。

**解答**：`git add style.css`，然後 `git commit --amend --no-edit`。
:::

:::example[📝 例題 2：這樣可以 amend 嗎？]
**題目**：小華昨天已經把一個提交 push 到共用的 main 分支，今天他想用 amend 修正它的訊息。這樣做會有什麼問題？

**步驟**：

1. main 是共用分支，其他人可能已經 pull 了包含該提交的版本。
2. amend 會建立新提交、改寫歷史，本機與遠端的 main 就會分歧。
3. 他必須 force push 才能推上去，這會干擾其他人。

**解答**：不建議。已推送的共用提交不要 amend；若需要修正，應再開一個提交或用 revert。
:::

:::quiz[🧠 小測 7-2]
**1. 想修改最近一次提交的訊息，應使用？**
- [x] `git commit --amend -m "新訊息"`
- [ ] `git commit --help`
- [ ] `git log -m`

> 解析：`--amend` 會重做最後一次提交；加上 `-m` 可直接給新訊息。

**2. 忘了把一個檔案併入上次提交（尚未 push），正確做法是？**
- [x] `git add 檔案` 後 `git commit --amend --no-edit`
- [ ] 重新執行 `git init`
- [ ] 刪掉整個儲存庫

> 解析：`--amend` 會把現在暫存區的內容一併加入上一次提交。

**3. `git commit --amend` 的本質是？**
- [x] 建立一個新的提交，取代最後一次提交（hash 會改變）
- [ ] 直接把舊提交的內容改掉而不變 hash
- [ ] 同時刪除所有先前的提交

> 解析：amend 其實是換了一個新提交，因此 hash 不同，歷史被改寫。

**4. 下列哪一種情況最不適合使用 amend？**
- [x] 提交已經 push，其他成員也已拉取
- [ ] 提交還在本機、尚未 push
- [ ] 只是想改 commit 訊息，且還沒 push

> 解析：已推送且共用的提交一旦 amend，會使團隊成員的歷史分歧，需要 force push。
:::

## 7-3 Rebase：把歷史整理成直線

`git merge` 保留分岔再匯合的歷史；`git rebase`（重排基準）則是把你的提交**逐一「搬到」目標分支的最新位置上**，讓歷史變成一條直線。

```text
合併前：

  main:    A ── B ── C
                  └── D ── E (feature)

執行 rebase 後：

  main:    A ── B ── C
                    └── D' ── E' (feature)
```

注意 `D'` 與 `E'` 是新的提交（內容相同但 hash 不同），所以 rebase 也會改寫歷史。

**基本用法**：在我們想更新的那條分支上，把它接到最新的 main：

```bash
git switch feature/x
git fetch origin
git rebase origin/main
```

若有衝突：打開檔案解決 → `git add 檔案` → `git rebase --continue`。想放棄：`git rebase --abort`。想跳過目前這個提交：`git rebase --skip`。

**互動式 rebase：整理提交**（最常被使用的技巧）

```bash
git rebase -i HEAD~3
```

這會打開編輯器（預設用 vim 或你設定的 core.editor），列出最近三個提交，每行前面是動作：

```text
pick 8f3c2a1 Add login form
pick 1a2b3c4 fix form
pick 9d8e7f6 update form again

# 指令：
# pick   保留這個提交
# reword 保留但修改訊息
# edit   暫停下來修改提交內容
# squash 併入上一個提交並合併訊息
# fixup  併入上一個提交，但不保留訊息
# drop   刪除這個提交
```

想合併成一個提交，就把後面的 `pick` 改成 `squash` 或 `fixup`：

```text
pick 8f3c2a1 Add login form
squash 1a2b3c4 fix form
fixup 9d8e7f6 update form again
```

存檔離開後，Git 會依序重放並請你確認合併後的訊息。這就是把零碎提交整理成一個乾淨提交的方法。

**黃金法則**：**只 rebase 自己的、尚未被別人使用（尚未 push）的提交。** 如果你 rebase 了共享分支，別人的歷史會與你的不一致。已推送的分支若必須 rebase，需要 `git push --force-with-lease`（會改寫遠端歷史），只有在自己的分支且確定沒人使用時才做。

什麼時候用 merge、什麼時候用 rebase？

| 情況 | 建議 |
| --- | --- |
| 把 feature 分支合併回 main（透過 PR） | merge 或 squash |
| 同步主線的最新變更到自己的 feature 分支 | rebase 或 merge 都可以 |
| 整理自己尚未 push 的零碎提交 | 互動式 rebase |
| 已推送到共用分支 | 不要 rebase |

:::tip[💡 小技巧]
`git config --global pull.rebase true` 會讓 `git pull` 預設用 rebase 的方式更新分支，得到直線歷史。許多團隊偏好這個設定；但也有團隊偏好 merge，可依團隊習慣決定。
:::

:::warning[⚠️ 常見錯誤]
rebase 中途遇到衝突時，不要直接 `git push`，也不用重新開分支。照指示：解決衝突 → `git add` → `git rebase --continue`；如果完全不想繼續，`git rebase --abort` 會回到 rebase 之前的狀態。
:::

:::example[📝 例題 1：rebase 後 hash 為什麼變了？]
**題目**：小華在自己的分支上執行 `git rebase origin/main` 後，發現原本的提交 `D` 變成了一個新 hash `D'`。為什麼？

**步驟**：

1. rebase 會把提交「重新套用」在新的基準上。
2. 每個新提交的內容相同，但父提交不同（接在 origin/main 的最新提交後面）。
3. 提交的 hash 由內容與父提交等資訊計算，因此 hash 一定會改變。

**解答**：因為提交被重新套用到新的基準上，父提交改變，hash 也就不同。
:::

:::example[📝 例題 2：把三個提交合併成一個]
**題目**：小美有三個提交：`Add form`、`fix`、`再修改`，想把它們變成一個提交。她執行 `git rebase -i HEAD~3` 後，應如何編輯？

**步驟**：

1. 編輯器中的三行都預設為 `pick`。
2. 把第二、三行的 `pick` 改成 `squash`（保留訊息）或 `fixup`（丟掉訊息）。
3. 存檔離開，Git 會請她確認合併後的新訊息。

**解答**：

```text
pick 8f3c2a1 Add form
squash 1a2b3c4 fix
squash 9d8e7f6 再修改
```

保存後依指示寫好最終訊息即可。
:::

:::quiz[🧠 小測 7-3]
**1. `git rebase origin/main` 的作用是什麼？**
- [x] 把自己分支的提交重新套用到 origin/main 的最新位置上
- [ ] 刪除 origin/main
- [ ] 把整個專案上傳

> 解析：rebase 是「重排基準」，讓自己的分支像是從最新 main 開始的一樣。

**2. rebase 過程發生衝突時，解決後要執行什麼？**
- [x] `git rebase --continue`
- [ ] `git init`
- [ ] `git push --force`

> 解析：解決衝突、`git add` 之後，用 `git rebase --continue` 繼續；也可以 `--abort` 放棄。

**3. `git rebase -i HEAD~3` 的作用是？**
- [x] 對最近三個提交進行互動式整理（合併、改訊息、刪除等）
- [ ] 建立三個新分支
- [ ] 刪除最後三個提交

> 解析：`-i` 是互動模式，可以在編輯器選擇 pick、squash、reword 等動作。

**4. 下列哪一種情況「不應該」使用 rebase？**
- [x] 已經 push 且團隊其他成員正在使用該分支
- [ ] 整理自己尚未 push 的提交
- [ ] 把 main 的最新變更帶到自己的 feature 分支

> 解析：rebase 會改寫歷史，已共享的分支一旦 rebase，別人的歷史就會與你不一致。
:::

## 7-4 搶救失蹤的提交：git reflog

**reflog（reference log）** 是 Git 的「黑盒子」：它記錄了 HEAD 與分支指標每一次的移動。即使你 `git reset --hard` 了一個提交，commit 本身通常還留在 Git 的資料庫裡，reflog 能幫你找到它。

```bash
git reflog
```

```text
8f3c2a1 (HEAD -> main) HEAD@{0}: commit: Add chapter notes
b2c3d4e HEAD@{1}: reset: moving to HEAD~1
7a8b9c0 HEAD@{2}: commit: Add chapter draft
```

每行代表一次操作，`HEAD@{0}` 是最近一次，數字越大越早。假設你不小心執行了 `git reset --hard HEAD~1` 而失去了一個提交，可以這樣救回來：

```bash
git reflog
git switch -c rescue b2c3d4e   # 用 reflog 看到的 hash 開一條新分支
```

或直接：

```bash
git reset --hard b2c3d4e       # 把目前分支拉回那個提交
```

順便複習一下 **git reset 的三種模式**（都是移動分支指標，但影響範圍不同）：

| 模式 | 分支指標 | 暫存區 | 工作區 | 用途 |
| --- | --- | --- | --- | --- |
| `--soft` | 移回去 | 保留 | 保留 | 撤銷提交但保留內容，準備重新提交 |
| `--mixed`（預設） | 移回去 | 清空 | 保留 | 撤銷提交與暫存，內容留在工作區 |
| `--hard` | 移回去 | 清空 | 清空 | 完全回到那個提交的狀態（最危險） |

例：想撤銷最後一次提交，但保留修改以便重新提交：

```bash
git reset --soft HEAD~1
```

想恢復到某次 `reset --hard` 之前的狀態，就用 reflog 找到那個 hash 再 reset 回去。這種情況能救回來的前提是：該提交仍然在 reflog 的保留範圍內（預設保留 90 天，且沒有被 `git gc` 清除）。

:::tip[💡 小技巧]
把事情搞砸時，**先不要慌、也不要再亂打指令**。第一步永遠是 `git reflog`，它會告訴你剛剛到底發生了什麼、可以回到哪裡。
:::

:::warning[⚠️ 常見錯誤]
reflog 只記錄「HEAD 與分支指標的移動」，它不能救回你從未 commit、也沒 stash 的檔案內容（加上被編輯器覆蓋的修改）。另外，如果已經 push 到遠端，別忘了 push 之後的紀錄只有本機有，reflog 也只在本機有效。
:::

:::example[📝 例題 1：找回被 reset 的提交]
**題目**：小美誤輸入 `git reset --hard HEAD~1`，失去了一個還不錯的提交。她輸入 `git reflog` 看到：

```text
a1a1a1a (HEAD -> main) HEAD@{0}: reset: moving to HEAD~1
b2b2b2b HEAD@{1}: commit: Add helpful notes
```

接下來該怎麼做？

**步驟**：

1. `HEAD@{1}` 的提交 `b2b2b2b` 就是被 reset 掉的那一個。
2. 想把目前 main 拉回去：`git reset --hard b2b2b2b`。
3. 或開一條新分支保留它：`git switch -c recover b2b2b2b`。

**解答**：執行 `git reset --hard b2b2b2b`（或 `git switch -c recover b2b2b2b`），即可恢復該提交。
:::

:::example[📝 例題 2：soft 還是 hard？]
**題目**：小華不小心把兩個檔案也 commit 進去了，但想保留這些修改、只是重新整理後再提交。他應該用 `git reset --soft HEAD~1`、`--mixed` 還是 `--hard`？

**步驟**：

1. 他不想丟掉任何修改 → 不能用 `--hard`。
2. 他想讓內容回到暫存區（或工作區）再重新 commit。
3. `--soft` 會把提交撤銷但把內容留在暫存區，最適合。

**解答**：`git reset --soft HEAD~1`，然後重新整理暫存區再 commit。
:::

:::quiz[🧠 小測 7-4]
**1. `git reflog` 記錄了什麼？**
- [x] HEAD 與分支指標的移動歷史
- [ ] 檔案的所有內容
- [ ] 遠端伺服器的密碼

> 解析：reflog 記錄每一次 HEAD 的移動，包括 commit、reset、checkout 等操作。

**2. 不慎執行了 `git reset --hard HEAD~1`，要找回被移除的提交，第一步應該做什麼？**
- [x] 輸入 `git reflog` 找到被 reset 前的提交 hash
- [ ] 重開機
- [ ] 重新 `git init`

> 解析：reflog 會顯示 reset 前的位置（例如 `HEAD@{1}`），再用該 hash 恢復。

**3. `git reset --soft HEAD~1` 會造成什麼結果？**
- [x] 撤銷最後一個提交，內容保留在暫存區
- [ ] 連工作區的修改也一起刪除
- [ ] 改寫所有分支的歷史

> 解析：`--soft` 只移動分支指標，暫存區與工作區都保留，適合想重新提交的情境。

**4. 下列哪一種檔案「無法」靠 reflog 救回？**
- [x] 你修改了但從未 commit、也未 stash 的檔案內容
- [ ] 你用 `git reset --hard` 移除的已提交內容
- [ ] 你 rebase 前的提交

> 解析：reflog 只能找回曾經存在過於 Git 歷史中的提交；未提交的內容沒有記錄在 Git 中。
:::

:::try[🧪 試試看]
在 `git-practice` 資料夾裡練功：

1. 修改 `hello.txt`（先不要 commit），輸入 `git stash -m "experiment"`，看看 `git status` 變成乾淨。
2. 輸入 `git stash list`，再用 `git stash pop` 取回修改。
3. 做一個小 commit，然後輸入 `git commit --amend -m "修正後的訊息"`，用 `git log --oneline` 確認訊息已改。
4. 做三個小 commit，執行 `git rebase -i HEAD~3`，把後兩個改成 `squash`，合成一個。
5. 記下現在的 hash，故意 `git reset --hard HEAD~1`，再用 `git reflog` 找回來並 `git reset --hard <hash>`。
:::

:::challenge[🔥 挑戰題]
1. 在分支上做三個提交，然後用 `git rebase -i HEAD~3` 分別練習 `reword`（改訊息）、`squash`（合併）與 `drop`（刪除）。
2. 故意讓 rebase 遇到衝突（兩個分支改了同一行），體會 `git rebase --continue` 與 `git rebase --abort` 的差別。
3. 用 `git reflog` 與 `git log -g` 比較兩者的輸出，並解釋 `HEAD@{}` 的數字代表什麼。
:::

:::key[🔑 名詞卡]
**stash**：把未提交的修改暫時收起來。**`git stash push -m`**：收起來並附上說明。**`git stash pop`／`apply`**：取回修改（pop 會移除、apply 保留）。**`git commit --amend`**：改寫最後一次提交。**`--no-edit`**：amend 時沿用原訊息。**rebase**：把提交重新套用到新的基準上。**`git rebase -i`**：互動式整理提交（pick／reword／squash／fixup／drop）。**`git rebase --continue`／`--abort`**：衝突時繼續／放棄 rebase。**`--force-with-lease`**：較安全的強制推送。**reflog**：HEAD 移動的紀錄，用於搶救提交。**`git reset --soft／--mixed／--hard`**：三種 reset 模式。**`HEAD@{n}`**：reflog 中的第 n 筆歷史。
:::

:::exam[🏆 大測：第 7 章]
**1. 想暫時收起目前的未提交修改，以便切換分支，應使用？**
- [x] `git stash`
- [ ] `git commit --amend`
- [ ] `git rebase -i`

> 解析：`git stash` 把工作區與暫存區的修改收起來，工作區變回乾淨狀態。

**2. `git stash push -u` 與 `git stash` 的差別是？**
- [x] `-u` 會連未追蹤的新檔案一起收
- [ ] `-u` 會把 stash 上傳到 GitHub
- [ ] 兩者沒有差別

> 解析：預設 stash 只處理已追蹤檔案的修改，`-u` 才會包含 untracked 檔案。

**3. 取回 stash 並移除該項目，指令是？**
- [x] `git stash pop`
- [ ] `git stash apply`
- [ ] `git stash list`

> 解析：`pop` 取回並移除；`apply` 取回但保留。

**4. 想修改還沒 push 的最後一次提交訊息，應輸入？**
- [x] `git commit --amend -m "新訊息"`
- [ ] `git revert HEAD`
- [ ] `git stash pop`

> 解析：`--amend` 可改寫最後一次提交的訊息；尚未 push 最安全。

**5. amend 之後，該提交的 hash 會如何？**
- [x] 變成一個新的 hash
- [ ] 保持完全相同
- [ ] 變成 0

> 解析：amend 等於建立一個新提交取代舊提交，所以 hash 一定會改變。

**6. 下列哪一個指令可以把 feature 分支接到最新的 origin/main 上，形成直線歷史？**
- [x] `git rebase origin/main`
- [ ] `git init`
- [ ] `git push --tags`

> 解析：rebase 會把分支上的提交重新套用到 origin/main 的最新位置上。

**7. rebase 衝突解決後，要執行哪個指令繼續？**
- [x] `git rebase --continue`
- [ ] `git rebase --abort`
- [ ] `git merge --continue`

> 解析：解決衝突並 `git add` 後，用 `git rebase --continue` 繼續；`--abort` 是放棄。

**8. `git rebase -i HEAD~3` 編輯器中，想合併提交並保留全部訊息，應使用哪個字？**
- [x] `squash`
- [ ] `pick`
- [ ] `drop`

> 解析：`squash` 併入上一個提交並合併訊息；`fixup` 是不保留訊息。

**9. 已 push 且被多人使用的分支，下列哪一件事最不該做？**
- [x] rebase 或 amend 已共享的提交
- [ ] 開一條新分支做事
- [ ] 先 pull 再開分支

> 解析：改寫共享歷史會讓其他人的歷史分歧，是團隊協作的大忌。

**10. `git reflog` 最適合用來做什麼？**
- [x] 查看 HEAD 移動紀錄並找回被 reset 掉的提交
- [ ] 刪除遠端分支
- [ ] 壓縮圖片

> 解析：reflog 記錄了 HEAD 的每次移動，是搶救誤操作的重要工具。

**11. `git reset --soft HEAD~1` 後，原本提交的修改在哪裡？**
- [x] 留在暫存區（可以重新 commit）
- [ ] 完全消失
- [ ] 被自動推到 GitHub

> 解析：`--soft` 只把分支指標往回移，修改仍留在暫存區。
:::
