# CLAUDE.md

本專案是「位元書房 BitStudy」（Astro 5 靜態網站 + 四語教材）。

**請先完整閱讀 [`AGENTS.md`](./AGENTS.md)**，那裡有：專案結構、建置指令、內容寫作規範（四語系、frontmatter、`:::` 提示框、`quiz` 的正確答案語法）、前端行為、部署／Git token 位置、目前狀態與下一步、已知坑。

重點速記：

- 四個語系（zh-hant／zh-hans／en／ja）要同步。
- 內容在 `content/books/<book>/<locale>/`；`book.md` 是書，其他是章節。
- 每節結尾要有 `:::quiz[...]`（`- [x]` 標正確選項）、每章結尾 `:::exam[...]`。
- 改完跑 `npx astro build`，通過才完成。
- 使用者不想自己打指令：直接幫他改、commit、push（token 在 `../.secrets/github_token`）。
- 回覆使用者用繁體中文。
