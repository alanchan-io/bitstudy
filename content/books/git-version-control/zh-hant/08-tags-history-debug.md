---
title: '標籤、版本號與追查錯誤：tag、blame 與 bisect'
order: 8
level: 3
minutes: 25
summary: '用 git tag 與語意化版本標記發布版本，用 git log 與 git blame 找出每個修改的來歷，並用 git bisect 以二分搜尋找出破壞程式的提交。'
---

:::note[📌 本章重點]
版本控制不只是「存檔」，更是一套查找工具。這一章學會三件事：**用標籤（tag）記住重要的版本**（例如 v1.0.0）、**查詢每個修改的來歷**（log、blame），以及在程式突然壞掉時**快速找到是哪一個提交造成的**（bisect）。
:::

## 8-1 版本標籤：git tag 與語意化版本

**標籤（tag）** 是一個固定在特定提交上的名字，常用來標記發布版本。它跟分支不同：分支會隨著新提交往前移，標籤則永遠指在同一個提交。

建立標籤有兩種方式：

```bash
git tag v1.0.0
```

這是**輕量標籤（lightweight tag）**，只是單純的名字。另一種是**附註標籤（annotated tag）**：

```bash
git tag -a v1.0.0 -m "First stable release"
```

它會把建立者、日期與訊息一起存進 Git（像一個 commit）。**正式發布建議用附註標籤**，資訊比較完整。

常用操作：

| 指令 | 作用 |
| --- | --- |
| `git tag` | 列出所有標籤 |
| `git tag -l "v1.*"` | 列出符合樣式的標籤 |
| `git show v1.0.0` | 查看標籤的資訊與對應的提交 |
| `git tag -d v1.0.0` | 刪除本機的標籤 |
| `git push origin v1.0.0` | 只推送這個標籤到遠端 |
| `git push --tags` | 推送所有標籤 |
| `git switch --detach v1.0.0` | 暫時切到該版本的檔案（分離 HEAD） |

要注意：**`git push` 不會自動推送標籤**，要另外執行上述指令。而 `git switch --detach v1.0.0` 會進入「分離 HEAD」狀態（HEAD 直接指向提交，不再是分支）；查看完畢後用 `git switch main` 回到分支即可。若想從該版本開分支，可以 `git switch -c hotfix v1.0.0`。

**語意化版本（Semantic Versioning，SemVer）** 是標籤的慣例寫法，格式為 `主版本.次版本.修訂號`：

| 部分 | 何時增加 | 例子 |
| --- | --- | --- |
| 主版本（MAJOR） | 有不相容的變更 | `1.4.2` → `2.0.0` |
| 次版本（MINOR） | 新增功能，向後相容 | `1.4.2` → `1.5.0` |
| 修訂號（PATCH） | 修正錯誤，向後相容 | `1.4.2` → `1.4.3` |

也可以在後面加預先版本，例如 `v2.0.0-beta.1`。若專案要發版，建議在 `CHANGELOG.md` 也記錄一下。

:::tip[💡 小技巧]
常見的標籤命名是 `v1.0.0`（前面加 v）。一旦標記了版本並公開，就不要再把同名標籤移到別的提交；需要修正錯誤時，發一個新的版本號（例如 v1.0.1）更清楚。
:::

:::warning[⚠️ 常見錯誤]
`git push` 之後發現 GitHub 上沒有標籤？因為標籤要另外推：`git push origin v1.0.0` 或 `git push --tags`。另外刪除標籤預設只刪本機，遠端要 `git push origin --delete v1.0.0`。
:::

:::example[📝 例題 1：該選哪個版本號？]
**題目**：目前版本是 `1.4.2`。軟體新增了一個向後相容的功能，應該升到哪個版本？

**步驟**：

1. 向後相容的新功能 → 次版本（MINOR）加一。
2. 主版本不變、修訂號歸零。
3. 所以是 `1.5.0`。

**解答**：`1.5.0`。
:::

:::example[📝 例題 2：輕量還是附註？]
**題目**：小美要在 GitHub 上發布第一個正式版本 v1.0.0，希望標籤裡有發布說明、建立者與日期。應該用哪一種標籤？

**步驟**：

1. 輕量標籤只是名字，沒有附加資訊。
2. 附註標籤會儲存建立者、日期與訊息。
3. 正式發布建議用 `git tag -a v1.0.0 -m "..."`，再用 `git push origin v1.0.0` 推送。

**解答**：使用附註標籤 `git tag -a v1.0.0 -m "First stable release"`，再推送。
:::

:::quiz[🧠 小測 8-1]
**1. 建立附註標籤 v1.0.0 的指令是？**
- [x] `git tag -a v1.0.0 -m "發布說明"`
- [ ] `git branch v1.0.0`
- [ ] `git push v1.0.0`

> 解析：`-a` 建立附註標籤，`-m` 附上訊息；分支與標籤不同，branch 會移動。

**2. `git push` 會不會自動把標籤推上遠端？**
- [x] 不會，要用 `git push origin <標籤>` 或 `--tags`
- [ ] 會，所有標籤都會自動推
- [ ] 只有附註標籤會自動推

> 解析：標籤需要另外推送；`git push --tags` 可一次推送全部標籤。

**3. 根據語意化版本，新增向後相容的功能應該增加哪個數字？**
- [x] 次版本（MINOR）
- [ ] 主版本（MAJOR）
- [ ] 修訂號（PATCH）

> 解析：MINOR 用於向後相容的功能新增；MAJOR 是不相容變更；PATCH 是錯誤修正。

**4. 標籤與分支最主要的差別是什麼？**
- [x] 標籤固定在一個提交上，分支會隨新提交移動
- [ ] 標籤只能在本機使用
- [ ] 分支不能刪除

> 解析：分支是指標會移動，標籤則永遠指向建立時的那個提交。
:::

## 8-2 翻找歷史：git log 的篩選

當專案累積了上百個提交，你需要「查詢」而不只是「瀏覽」。`git log` 有一系列的篩選選項：

```bash
git log --oneline -5                # 只顯示最近 5 筆
git log --oneline --since="2 weeks ago"
git log --oneline --author="Alan"
git log --oneline --grep="login"    # 訊息含 login
git log --oneline -- docs/          # 只看 docs 資料夾的提交
git log --oneline --all --graph --decorate
```

幾個特別好用的組合：

- **看某個檔案的修改歷史**：

```bash
git log --oneline -- hello.txt
git log -p -- hello.txt      # 連同每一次的差異一起看
```

若檔案曾被改名，可加 `--follow` 追蹤改名前的紀錄。

- **找出「某一行文字」何時被加入或移除**（pickaxe）：

```bash
git log -S "舊的函式名稱" --oneline
```

`-S` 會列出「包含該字串的次數有變動」的提交。這招很適合找「這個功能什麼時候被刪掉的」。`-G` 則是用正規表達式比對差異內容。

- **看某幾行的修改史**：

```bash
git log -L 10,20:hello.txt
```

`-L` 會追蹤 `hello.txt` 第 10 到 20 行的來龍去脈。

- **範圍查詢**：

```bash
git log --oneline v1.0.0..main          # v1.0.0 之後到 main 的提交
git log --oneline main..origin/main     # 遠端有、本機還沒有的
```

:::tip[💡 小技巧]
`git log --oneline --decorate --graph --all` 是最經典的總覽畫面，可以加進你的筆記本或設定一個 git 別名（例如 `git config --global alias.lg "log --oneline --graph --decorate --all"`），之後輸入 `git lg` 就好。
:::

:::warning[⚠️ 常見錯誤]
`--grep` 是搜尋**提交訊息**，不是搜尋檔案內容。想搜尋檔案內容要用 `git grep "字串"` 或先前的 `-S` 選項。另外 `git log -- 檔案` 的 `--` 不能省略：它把「選項」與「檔案路徑」分開。
:::

:::example[📝 例題 1：找出誰改了登入功能]
**題目**：專案有很多「修正登入問題」的提交，小華只想看訊息包含「登入」的提交，該用哪個指令？

**步驟**：

1. 要從提交訊息中搜尋關鍵字 → `--grep`。
2. 加上 `--oneline` 讓畫面精簡。
3. 指令：`git log --oneline --grep="登入"`。

**解答**：`git log --oneline --grep="登入"`。
:::

:::example[📝 例題 2：這個功能什麼時候被刪的？]
**題目**：小美發現一個叫做 `oldPayment` 的函式不見了，想找出是哪個提交刪掉它。她應該用什麼？

**步驟**：

1. 要找「包含某字串的次數有變動」的提交 → `-S`。
2. 指令：`git log -S "oldPayment" --oneline`。
3. 找到提交後用 `git show <hash>` 查看詳細差異。

**解答**：`git log -S "oldPayment" --oneline`。
:::

:::quiz[🧠 小測 8-2]
**1. 只想列出最近 5 個提交，應使用？**
- [x] `git log --oneline -5`
- [ ] `git log --all`
- [ ] `git show -5`

> 解析：`-5` 會限制輸出筆數；`--oneline` 讓每筆一行。

**2. 要搜尋「提交訊息」中包含 fix 的提交，應加上哪個選項？**
- [x] `--grep="fix"`
- [ ] `--author="fix"`
- [ ] `-p fix`

> 解析：`--grep` 比對提交訊息；`--author` 比對作者。

**3. `git log -S "oldFunction"` 的用途是什麼？**
- [x] 找出讓該字串出現次數改變的提交
- [ ] 刪除含有該字串的檔案
- [ ] 統計專案程式碼行數

> 解析：`-S`（pickaxe）適合找出某段文字何時被加入或移除。

**4. `git log --oneline v1.0.0..main` 顯示什麼？**
- [x] 在 v1.0.0 之後、main 之前的提交
- [ ] v1.0.0 與 main 的檔案內容
- [ ] 所有分支的全部提交

> 解析：兩個範圍的寫法 `A..B` 表示 B 有、A 沒有的提交。
:::

## 8-3 git blame：這一行的來歷

`git blame` 會在一行一行的檔案旁邊標示「這一行是哪個提交、誰、什麼時候改的」。它不是用來追究責任（名字只是個比喻），而是用來**理解一行程式碼為什麼會這樣寫**。

```bash
git blame hello.txt
```

輸出大致如下：

```text
8f3c2a1 (Alan Chen 2026-12-16 10:12:03 +0800 1) Hello, Git!
1a2b3c4 (Mei Chen  2026-12-16 11:03:45 +0800 2) This is my second change.
1a2b3c4 (Mei Chen  2026-12-16 11:03:45 +0800 3) Line three.
```

欄位依序是：短 hash、作者、日期、行號、內容。

常用選項：

```bash
git blame -L 5,10 hello.txt     # 只看第 5 到 10 行
git blame -w hello.txt          # 忽略空白變更
git log -p -L 5,10:hello.txt    # 看那幾行的完整修改歷史
```

看到某一行有問題時，下一步通常是：

```bash
git show 1a2b3c4
```

看那個提交的完整訊息與差異，常常會發現訊息裡寫了原因或連結到 Issue。`git blame` 是起點，不是終點。

:::tip[💡 小技巧]
`git blame` 適合在程式碼裡看到一行「看不懂為什麼這樣寫」時使用；它常能帶你找到當初的 commit 訊息或 Issue 討論。請把重點放在程式碼，不要用來責怪同事。
:::

:::warning[⚠️ 常見錯誤]
`git blame` 預設會把「格式化、空白調整」也算成最後一次修改，導致真正的改動被覆蓋。加上 `-w` 忽略空白，可以把焦點放在內容變更。
:::

:::example[📝 例題 1：讀懂 blame 輸出]
**題目**：`git blame` 顯示：

```text
9d8e7f6 (Hua Wang 2026-12-15 09:00:00 +0800 12) retry_count = 3
```

這一行是哪一個提交、誰、什麼時候修改的？

**步驟**：

1. `9d8e7f6` 是提交的短 hash。
2. `Hua Wang` 是作者，時間是 2026-12-15 09:00。
3. 行號 12，內容是 `retry_count = 3`。

**解答**：提交 `9d8e7f6`，作者 Hua Wang，於 2026-12-15 09:00 修改，是檔案第 12 行。
:::

:::example[📝 例題 2：下一步要查什麼？]
**題目**：小美用 `git blame` 發現一行奇怪的程式碼來自提交 `abc1234`。她想了解為什麼要這樣寫，下一步該輸入什麼？

**步驟**：

1. 用 `git show abc1234` 查看該提交的訊息與差異。
2. 如果訊息裡有 `Closes #12`，到 GitHub 看 Issue #12 的討論。
3. 也可以 `git log -p -L 行號,行號:檔案` 看那行程式的完整演變。

**解答**：執行 `git show abc1234`，並依訊息中的 Issue 編號查閱討論。
:::

:::quiz[🧠 小測 8-3]
**1. `git blame hello.txt` 會顯示什麼？**
- [x] 檔案的每一行是由哪個提交、誰、何時修改的
- [ ] 檔案的所有內容差異
- [ ] 檔案的建立時間

> 解析：blame 會逐行標示最後一次修改該行的提交與作者資訊。

**2. 想只看檔案第 5 到 10 行的 blame，應使用？**
- [x] `git blame -L 5,10 hello.txt`
- [ ] `git blame -5 hello.txt`
- [ ] `git blame hello.txt --all`

> 解析：`-L` 指定行數範圍，格式為 `起始,結束`。

**3. `git blame -w` 的用途是？**
- [x] 忽略空白變更
- [ ] 只顯示警告
- [ ] 寫入後不儲存

> 解析：`-w` 會忽略純空白（縮排、空格）造成的差異，讓 blame 聚焦在真正的內容變更。

**4. 發現某一行有問題，接著最適合做什麼？**
- [x] 用 `git show <hash>` 查看該提交的訊息與差異
- [ ] 立刻刪除整個專案
- [ ] 更改同事的密碼

> 解析：`git show` 能揭示當初修改的內容與說明，是理解該行程式的好方法。
:::

## 8-4 git bisect：二分搜尋找出壞掉的提交

程式昨天還好好的，今天突然壞了，而且這中間可能有幾十個提交。一個一個試太慢——**git bisect** 用「二分搜尋法」幫你找：每次檢查中間的提交，把可能範圍縮小一半。

基本流程：

```bash
git bisect start
git bisect bad                 # 目前這個提交是壞的
git bisect good v1.0.0         # 這個標籤（或 hash）是好的
```

Git 會自動切換到中間的提交，請你測試。測試完後告訴 Git：

```bash
git bisect good   # 這個提交是好的
# 或
git bisect bad    # 這個提交是壞的
```

持續這個過程，Git 最後會印出：

```text
abc1234 is the first bad commit
```

那就是第一個引入問題的提交。最後記得退出 bisect 模式：

```bash
git bisect reset
```

如果你能寫一個自動測試的指令（回傳值 0 表示通過、非 0 表示失敗），可以讓 bisect 全自動：

```bash
git bisect run python3 test_all.py
```

Git 會替你重複「切換、跑測試、縮小範圍」直到找出問題提交。

小算盤：如果有 64 個候選提交，bisect 最多只需要約 6 次檢查（2⁶ = 64）；有 1000 個提交也只要約 10 次。

:::tip[💡 小技巧]
在執行 bisect 之前，先確認「壞掉的狀態是穩定可重現的」。如果問題只是偶爾發生，bisect 的結果就不可靠。
:::

:::warning[⚠️ 常見錯誤]
bisect 期間 Git 會切換到不同的提交（分離 HEAD 狀態），工作區的檔案會跟著改變——記得先 `git stash` 保存未提交的修改，或在乾淨的儲存庫上操作。測試完畢別忘了 `git bisect reset` 回到原本的分支。
:::

:::example[📝 例題 1：需要幾次？]
**題目**：在 100 個提交的範圍內用二分搜尋找壞掉的提交，最壞情況下需要檢查幾次？

**步驟**：

1. 二分搜尋每次把範圍縮小一半。
2. 100 → 50 → 25 → 12 → 6 → 3 → 1。
3. 大約 7 次。

**解答**：約 7 次（每次縮小一半）。
:::

:::example[📝 例題 2：bisect 的指令順序]
**題目**：小華知道目前 `main` 壞了，而三個月前的標籤 `v1.0.0` 是好的。請寫出 bisect 的開始指令與結束指令。

**步驟**：

1. 開始：`git bisect start`。
2. 標示目前是壞的：`git bisect bad`。
3. 標示好版本：`git bisect good v1.0.0`。
4. 依 Git 的提示測試並回報 good／bad，找到後 `git bisect reset` 退出。

**解答**：

```bash
git bisect start
git bisect bad
git bisect good v1.0.0
# 依提示測試並回報 good / bad
git bisect reset
```
:::

:::quiz[🧠 小測 8-4]
**1. `git bisect` 用什麼方法找出有問題的提交？**
- [x] 二分搜尋法，每次把範圍縮小一半
- [ ] 隨機挑選一個提交
- [ ] 一次檢查所有提交

> 解析：bisect 是用二分搜尋法：每次檢查中間的提交，逐步鎖定第一個壞的提交。

**2. 開始 bisect 時，要標示目前是壞的，應輸入？**
- [x] `git bisect bad`
- [ ] `git bisect reset`
- [ ] `git bisect good`

> 解析：`git bisect bad` 標示目前這個提交有問題；`good` 則標示正常。

**3. 找到第一個壞的提交後，要怎麼退出 bisect 模式？**
- [x] `git bisect reset`
- [ ] `git bisect start`
- [ ] `git rebase --abort`

> 解析：`git bisect reset` 會結束 bisect 並把 HEAD 帶回原本的分支。

**4. `git bisect run ./test.sh` 的作用是什麼？**
- [x] 自動執行測試腳本並依結果判斷 good／bad，直到找出問題提交
- [ ] 執行一次測試就結束
- [ ] 刪除測試腳本

> 解析：`bisect run` 讓 Git 自動重複切換與執行腳本；回傳 0 代表好、非 0 代表壞。
:::

:::try[🧪 試試看]
1. 在 `git-practice` 裡做一個標籤：`git tag -a v0.1.0 -m "first tag"`，輸入 `git tag` 確認。
2. 用 `git log --oneline --grep="..."` 搜尋你先前寫過的 commit 訊息。
3. 輸入 `git blame hello.txt`，找出每一行分別是哪些提交所寫的。
4. 建議做一個練習專案：寫一個小程式（例如加總 1 到 10 的函式），在好幾個提交中故意在某一次改壞它，然後用 `git bisect` 找出那一次（或用 `git bisect run` 自動化）。
5. 最後輸入 `git bisect reset` 離開 bisect。
:::

:::challenge[🔥 挑戰題]
1. 建立一個 `calc.py`，先寫一個能運作的加法函式並 commit、打上 `v1.0.0` 標籤；之後做 5 個小修改，其中第 3 個故意寫錯。用 `git bisect` 找出它。
2. 用 `git log -S "某個字串" --oneline` 找找看你的練習專案裡，哪個提交刪掉了哪一行。
3. 用 `git tag` 建立 `v1.0.0`，再用 `git push origin v1.0.0` 推到 GitHub，並在 GitHub 的「Releases」頁面看看它出現的樣子。
:::

:::key[🔑 名詞卡]
**標籤（tag）**：固定在某個提交上的名字，用於標記版本。**輕量標籤**：只是名字的標籤。**附註標籤**：帶有作者、日期與訊息的標籤（`git tag -a`）。**語意化版本（SemVer）**：`主版本.次版本.修訂號` 的版本號慣例。**`git push origin v1.0.0`**：推送單一標籤。**`git log --grep`**：依提交訊息搜尋。**`git log -S`**：pickaxe，找字串次數改變的提交。**`git log -L`**：追蹤特定行的歷史。**`git blame`**：逐行顯示最後修改的提交與作者。**`git bisect`**：二分搜尋找出壞掉的提交。**`git bisect run`**：自動化 bisect。**`git bisect reset`**：退出 bisect 模式。
:::

:::exam[🏆 大測：第 8 章]
**1. 建立包含訊息、作者與日期的標籤，應使用？**
- [x] `git tag -a v1.0.0 -m "Release"`
- [ ] `git tag v1.0.0`
- [ ] `git branch v1.0.0`

> 解析：`-a` 表示附註標籤，會保存作者、日期與訊息；不加 `-a` 只是輕量標籤。

**2. 把單一標籤推上 GitHub，指令為？**
- [x] `git push origin v1.0.0`
- [ ] `git push`（會自動推所有標籤）
- [ ] `git tag push v1.0.0`

> 解析：標籤要另外推送；`git push --tags` 可推送全部標籤。

**3. 版本從 1.2.3 變成 2.0.0，代表發生什麼？**
- [x] 有向後不相容的重大變更
- [ ] 只修了一個錯字
- [ ] 新增了一個小功能

> 解析：主版本（MAJOR）增加表示有不相容變更；小功能是 MINOR，修錯是 PATCH。

**4. `git log --author="Alan"` 的作用是？**
- [x] 只顯示作者是 Alan 的提交
- [ ] 把提交作者改成 Alan
- [ ] 搜尋檔案中 Alan 的字串

> 解析：`--author` 會依作者名稱過濾提交紀錄。

**5. 想找出某段文字是在哪個提交被刪掉的，最直接的工具是？**
- [x] `git log -S "那段文字" --oneline`
- [ ] `git status`
- [ ] `git branch -d`

> 解析：`-S`（pickaxe）會列出該字串出現次數有變動的提交，適合追蹤新增或刪除。

**6. `git blame` 輸出中每一行包含哪些資訊？**
- [x] 提交 hash、作者、日期、行號與內容
- [ ] 只有內容
- [ ] 只有檔名

> 解析：blame 會在每一行前面標上最後修改該行的提交、作者與時間。

**7. `git blame -w` 為什麼有用？**
- [x] 忽略空白變更，避免只看得到格式化的修改
- [ ] 把檔案轉成 Word 格式
- [ ] 只顯示警告訊息

> 解析：空白調整常造成「不是真正的變更」，`-w` 可忽略它們。

**8. `git bisect` 的效率優勢是什麼？**
- [x] 每次把候選範圍縮小一半
- [ ] 一次列出所有提交的內容
- [ ] 把儲存庫壓縮成一半大小

> 解析：bisect 是二分搜尋，範圍 100 個提交只需約 7 次檢查。

**9. 開始 bisect 時，標示「好的」版本的指令是？**
- [x] `git bisect good <hash 或標籤>`
- [ ] `git bisect bad`
- [ ] `git bisect reset`

> 解析：`git bisect good` 標示已知正常的提交，`bad` 標示目前壞的提交。

**10. 要自動化 bisect，通常使用哪個指令？**
- [x] `git bisect run <指令>`
- [ ] `git bisect start --auto`
- [ ] `git bisect reset --all`

> 解析：`git bisect run` 會自動執行測試指令，依回傳值判斷 good 或 bad。

**11. 在 bisect 進行中，為什麼建議先 stash 修改？**
- [x] bisect 會切換提交，未提交的修改可能被影響
- [ ] bisect 會刪除未提交的檔案
- [ ] stash 會加速二分搜尋

> 解析：bisect 會切換到不同提交的版本，stash 能保護你尚未提交的工作。
:::
