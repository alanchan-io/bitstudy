---
title: 'GitHub に接続する：リモートリポジトリの push・pull・clone'
order: 5
level: 2
minutes: 25
summary: 'ローカルとリモートのリポジトリ、origin と追跡ブランチを理解します。GitHub のリポジトリを作成して SSH を設定し、git push でアップロード、clone・fetch・pull でダウンロードと更新を行います。'
---

:::note[📌 この章のポイント]
これまでの章はすべて自分のパソコンの中だけで操作していました。今度はプロジェクトを GitHub に置き、「リモートリポジトリ」にします。そうすれば別のパソコンから作業でき、ほかの人と協力でき、公開して共有することもできます。この章では `git remote`、`git push`、`git clone`、`git fetch`、`git pull` を学び、GitHub のログイン方法も設定します。
:::

## 5-1 リモートリポジトリと origin

これまでの commit は、すべてあなたのパソコンの `.git` フォルダーの中にありました。**リモートリポジトリ（remote repository）** とは、同じリポジトリを別のコンピューター（たとえば GitHub のサーバー）に置いたもので、両者はお互いに同期できます。

```text
   あなたのパソコン              GitHub
 ┌──────────────────┐          ┌──────────────────┐
 │ 手元のリポジトリ │  push →  │ リモート(origin) │
 │ (あなたのcommit) │ ← pull   │ (みんなのcommit) │
 └──────────────────┘          └──────────────────┘
```

**`origin`** は、Git が「リモートリポジトリの場所」につける既定の名前です。特別な機能ではなく、ただの別名です。本名が長い友だちに「アキ」とあだ名をつけるのと同じです。`origin` を別の名前に変えることもできますが、みんな慣習的に `origin` を使っています。

よく使うコマンド：

| コマンド | はたらき |
| --- | --- |
| `git remote -v` | リモートリポジトリの名前と URL を一覧表示する |
| `git remote add origin <URL>` | origin という名前でリモートの場所を追加する |
| `git remote remove origin` | リモートとの結びつきを外す（GitHub 上のものは消えない） |
| `git remote show origin` | リモートのブランチと追跡の状況を表示する |

作りたてのプロジェクトにはまだリモートがないので、`git remote -v` は何も出力しません。接続すると次のように表示されます：

```text
origin  git@github.com:alan/git-practice.git (fetch)
origin  git@github.com:alan/git-practice.git (push)
```

もうひとつ大切な考え方が**追跡ブランチ（upstream branch）**です。手元の `main` は「自分がリモートのどのブランチに対応するか」（ふつうは `origin/main`）を覚えておくことができます。設定すれば、`main` で `git push` や `git pull` と入力するだけで、ブランチ名を書かなくてよくなります。

```bash
git branch -vv
```

```text
* main 8f3c2a1 [origin/main] Add first hello file
```

角かっこの中の `[origin/main]` が追跡先です。

:::tip[💡 ヒント]
1 つのプロジェクトを複数のリモートに同時につなぐこともできます。たとえば `origin` が自分の fork、`upstream` が元のプロジェクトです（第 10 章で使います）。`git remote -v` で一度にすべて確認できます。
:::

:::warning[⚠️ よくある間違い]
`git remote remove origin` は「手元とリモート」の結びつきを切るだけで、**GitHub 上のリポジトリは削除されません**。GitHub のプロジェクトを削除するには、GitHub のサイトの Settings から操作する必要があります。
:::

:::example[📝 例題 1：git remote -v の出力を読む]
**問題**：小華が `git remote -v` と入力すると、次のように表示されました：

```text
origin  git@github.com:xiaohua/notes.git (fetch)
origin  git@github.com:xiaohua/notes.git (push)
```

この 2 行は何を意味するか説明しなさい。

**手順**：

1. 1 列目の `origin` はリモートの別名です。
2. URL は GitHub 上の `xiaohua/notes` というリポジトリを指しています。
3. `(fetch)` と `(push)` は、同じ場所を取得（fetch）と送信（push）の両方に使うことを示します。

**解答**：手元の `origin` リモートは `github.com:xiaohua/notes.git` を指しており、そこから更新をダウンロードすることも、そこへ push することもできます。
:::

:::example[📝 例題 2：origin とは何か？]
**問題**：小明が「`origin` は GitHub の公式なサーバー名ですか？」と聞いてきました。答えなさい。

**手順**：

1. `origin` は、リモートリポジトリにつけたただの名前です。
2. Git はリモートを追加するとき既定で `origin` という名前を使うので、みんな習慣的にそう呼んでいます。
3. 好きな名前に変えられますし、複数のリモートを持つこともできます。

**解答**：いいえ。`origin` は「主要なリモートリポジトリ」を表す、慣習的な別名にすぎません。
:::

:::quiz[🧠 小テスト 5-1]
**1. 現在つないでいるリモートリポジトリを確認できるコマンドはどれですか？**
- [x] `git remote -v`
- [ ] `git status -v`
- [ ] `git show -v`

> 解説：`git remote -v` はすべてのリモートの名前と URL を一覧表示します。

**2. Git における `origin` の意味は何ですか？**
- [x] リモートリポジトリの既定の別名
- [ ] 変更できない種類のブランチ名
- [ ] 元の作者のアカウント

> 解説：`origin` は既定のリモート名にすぎません。自分で名前をつけたり、別のリモートを追加したりできます。

**3. `git branch -vv` の出力にある `[origin/main]` は何を表しますか？**
- [x] 手元の main がリモートの origin/main ブランチを追跡している
- [ ] このブランチは存在しない
- [ ] リモートに 3 つの commit がある

> 解説：角かっこの中は上流（upstream）ブランチで、手元のブランチが対応するリモートのブランチを示します。

**4. `git remote remove origin` を実行するとどうなりますか？**
- [x] 手元とリモートの結びつきが外れ、GitHub 上のリポジトリには影響しない
- [ ] GitHub 上のリポジトリが削除される
- [ ] 手元のすべての commit が消える

> 解説：リモートを外すと手元の設定が消えるだけです。GitHub 上のプロジェクトを消すにはサイトで操作する必要があります。

:::

## 5-2 GitHub アカウントとリポジトリを作る

**ステップ 1：アカウントを作る。** <https://github.com> で「Sign up」をクリックし、指示に従ってメールアドレス、パスワード、ユーザー名（username）を入力し、認証を完了します。ユーザー名は URL や commit の署名に表示されるので、好きな英字の名前を選びましょう。

**ステップ 2：リポジトリを作る。** ログイン後、右上の「＋」→「New repository」をクリックし、次のとおり入力します：

- **Repository name**：英小文字とハイフン。例：`git-practice`。
- **Description**：一文で説明（空欄でも可）。
- **Public／Private**：公開か非公開か。公開（Public）は誰でも見られ、非公開（Private）は本人と追加した共同作業者だけが見られます。練習用のプロジェクトはどちらでも構いませんが、**パスワード・鍵・個人情報を含むファイルは公開してはいけません**。
- **Initialize this repository with**：手元にすでに commit がある場合、ここで「Add a README file」などに**チェックを入れないでください**（入れないと両者の履歴がずれ、最初の push で困ります）。まったく新しく手元に何もない場合は、チェックしても構いません。

作成が終わると、GitHub に 2 種類の形式の URL が表示されます：

```text
https://github.com/あなたのアカウント/git-practice.git    （HTTPS）
git@github.com:あなたのアカウント/git-practice.git        （SSH）
```

**どちらを選ぶ？** HTTPS は最初の push でユーザー名とパスワードを求められますが、GitHub はかなり前から**通常のパスワードを受け付けていません**。代わりに「個人アクセストークン（Personal Access Token、PAT）」を使う必要があります。SSH は一組の鍵ファイルを使い、一度設定すればパスワードを聞かれなくなります。本書は SSH を勧めます。GitHub Desktop を入れているなら、そのサインインボタンで自動処理することもできます。

**SSH を設定する（一度だけ）**：ターミナルで次を入力します：

```bash
ssh-keygen -t ed25519 -C "あなたの@email.com"
```

Enter を 3 回押します（既定の場所、パスフレーズなし）。次に公開鍵を表示してコピーします：

```bash
cat ~/.ssh/id_ed25519.pub
```

Windows の PowerShell なら `type $env:USERPROFILE\.ssh\id_ed25519.pub` でも構いませんし、メモ帳で `C:\Users\あなたのアカウント\.ssh\id_ed25519.pub` を開いてもかまいません。`ssh-ed25519` で始まる行をまるごとコピーし、GitHub の **Settings → SSH and GPG keys → New SSH key** に貼り付けて保存します。最後にテストします：

```bash
ssh -T git@github.com
```

`Hi あなたのアカウント! You've successfully authenticated...` と表示されたら成功です。

:::tip[💡 ヒント]
鍵やトークンをまったく触りたくない場合は GitHub Desktop をインストールしましょう。サインインすれば認証は自動で処理され、push もボタンひとつです。本書はターミナルで指示を打つ方法を中心に進めますが、この代わりの手段があることを知っておくとよいでしょう。
:::

:::warning[⚠️ よくある間違い]
GitHub のリポジトリ作成時に「Add a README file」にチェックを入れると、手元にすでに commit がある場合は最初の push が拒否されます（`Updates were rejected`）。リモートに手元にはない commit ができてしまうからです。対処法は `git pull --rebase origin main` を実行してから push するか、リモートのリポジトリを削除してやり直すことです。
:::

:::example[📝 例題 1：Public と Private のどちらを選ぶ？]
**問題**：小美は Git の練習をしたいと思っています。プロジェクトにあるのは練習用のテキストファイルだけですが、後で自分のアカウントのパスワードを書いた `.env` ファイルを置くかもしれません。公開と非公開をどう選び、何に注意すべきですか？

**手順**：

1. 練習用のファイルは公開してもかまいません。ただし公開するなら、**絶対に** `.env` を commit してはいけません。
2. `.gitignore` に `.env` を書いて除外するのが最低限の防御です。
3. まだ慣れていないなら、まず Private を選ぶと安心です。

**解答**：Private を選んでも構いません。Public にする場合は、必ず `.env` などの機密ファイルを `.gitignore` に書き、一度も commit していないことを確認してください。
:::

:::example[📝 例題 2：認証方法は二択]
**問題**：小華は SSH 鍵を設定したくないので、GitHub の HTTPS の URL を使いたいと思っています。何を用意する必要がありますか？

**手順**：

1. GitHub は push の認証にアカウントのパスワードを受け付けなくなりました。
2. HTTPS では repo 権限を持つ Personal Access Token が必要です。
3. GitHub の Settings → Developer settings → Personal access tokens で生成し、push でパスワードを聞かれたときにトークンを入力します。

**解答**：Personal Access Token（PAT）が必要です。push でパスワードを求められたら、アカウントのパスワードではなくトークンを入力します。
:::

:::quiz[🧠 小テスト 5-2]
**1. GitHub のリポジトリを作るとき、手元にすでに commit がある場合、チェックを「入れない」べき項目はどれですか？**
- [x] Add a README file
- [ ] Repository name
- [ ] Description

> 解説：初期化の項目にチェックを入れると、リモートに手元にはない commit ができ、最初の push が拒否されます。空のままにするか、後で対処したほうが簡単です。

**2. SSH 認証で GitHub にコピーするのはどのファイルですか？**
- [x] 公開鍵 `id_ed25519.pub`
- [ ] 秘密鍵 `id_ed25519`
- [ ] あなたのシステムのパスワード

> 解説：公開鍵（`.pub`）は GitHub に貼り付けられます。秘密鍵（`.pub` のないほう）は誰にも渡さず秘密にします。

**3. HTTPS で push するとき、GitHub が現在パスワードとして受け付けるものは？**
- [x] Personal Access Token
- [ ] あなたの GitHub のログインパスワード
- [ ] ターミナルの表示パスワード

> 解説：GitHub はパスワード認証を廃止しました。HTTPS では適切な権限を持つ Personal Access Token が必要です。

**4. リポジトリを Private に設定するとは、どういう意味ですか？**
- [x] あなたと追加した共同作業者だけが見られる
- [ ] 誰でも検索で見つけられる
- [ ] commit しなくても保存できる

> 解説：Private はアクセスできる人を制限します。Public でも Private でも、バージョン管理の操作方法は同じです。

:::

## 5-3 手元のリポジトリを GitHub へ push する：git push

自分の `git-practice` フォルダーにすでにいくつかの commit があり、GitHub にも空の `git-practice` リポジトリを作ったとします。両者をつないで push します：

```bash
git remote add origin git@github.com:あなたのアカウント/git-practice.git
git branch -M main
git push -u origin main
```

1 行ずつ説明します：

1. `git remote add origin ...`：GitHub の URL を `origin` という名前で覚えます。（そのリモートがすでに存在すると already exists と表示されます。そのときは `git remote set-url origin <新しい URL>` で変更できます。）
2. `git branch -M main`：現在のブランチの名前を `main` に変えます（大文字の `-M` は、同じ名前がすでに存在しても強制的に改名する意味です）。手元のブランチがすでに `main` なら、この行は省略できます。
3. `git push -u origin main`：手元の `main` を push します。`-u` は「上流ブランチを設定する」という意味で、これ以降は同じブランチで `git push` や `git pull` と入力するだけで済みます。

出力は次のようになります：

```text
Enumerating objects: 8, done.
...
To github.com:alan/git-practice.git
 * [new branch]      main -> main
branch 'main' set up to track 'origin/main'.
```

GitHub のページを再読み込みすると、ファイルと commit の履歴が表示されます。

これからは新しい commit を作ったら `main` で次を入力するだけです：

```bash
git push
```

これで完了です。新しいブランチの場合は、最初の push でブランチ名を指定します：

```bash
git push -u origin feature/greeting
```

push が済むと、GitHub のページに「Compare & pull request」という表示が出ます。Pull Request は次の章で紹介します。

**push が拒否されたら？** よくある原因は 3 つです：

| メッセージ | 原因 | 対処 |
| --- | --- | --- |
| `rejected ... (fetch first)` | リモートに手元にはない新しい commit がある | 先に `git pull` でマージしてから `git push` |
| `remote contains work that you do not have` | 同上 | 同上 |
| `Permission denied (publickey)` | SSH 鍵の設定ができていない | 5-2 の SSH 設定に戻って確認する |

:::tip[💡 ヒント]
`git push` のあとに `git status` と入力すると、`Your branch is up to date with 'origin/main'.` と表示され、手元とリモートが同期していることがわかります。
:::

:::warning[⚠️ よくある間違い]
**push は「公開する」操作だと考えましょう。** 公開リポジトリに push すると、誰でもすべての commit（削除した内容も含む）を見られます。push の前に `git log` と `git status` で機密情報がないか確認しましょう。
:::

:::example[📝 例題 1：`-u` とは何か？]
**問題**：小芳は最初に `main` を push するとき `git push -u origin main` と入力しましたが、2 回目は `git push` だけで済みました。なぜでしょうか？`-u` は何をしたのですか？

**手順**：

1. `git push -u origin main` は push すると同時に、手元の main の「上流」を origin/main に設定します。
2. 追跡関係ができたので、main ブランチで `git push` と入力するだけで、Git は origin/main に push すべきだとわかります。
3. そのため 2 回目は `remote` とブランチ名を書かなくてよくなります。

**解答**：`-u` が追跡（upstream）の関係を設定し、以後そのブランチで `git push` と入力すると自動的に origin/main へ push されるようになります。
:::

:::example[📝 例題 2：push できない？]
**問題**：小華が `git push` と入力すると、次のように表示されました：

```text
! [rejected]        main -> main (fetch first)
error: failed to push some refs to 'github.com:xiaohua/git-practice.git'
```

ヒントに `fetch first` と書かれています。どうすればよいですか？

**手順**：

1. これはリモートに手元にはない新しい commit があることを意味します（たとえば GitHub のページで直接ファイルを編集した場合）。
2. まず `git pull` でリモートの新しい commit を取り込んでマージします。
3. マージが成功してから `git push` します。

**解答**：先に `git pull`（衝突が出たら解決する）を実行し、それから `git push` します。
:::

:::quiz[🧠 小テスト 5-3]
**1. 手元の main を初めて GitHub に push し、追跡を設定するには？**
- [x] `git push -u origin main`
- [ ] `git pull origin main`
- [ ] `git remote add main`

> 解説：`git push -u origin main` は push と同時に上流を設定します。`-u` のおかげで以後は `git push` だけで済みます。

**2. `git remote add origin git@github.com:alan/git-practice.git` のはたらきは？**
- [x] この GitHub の URL をリモートの別名 origin として登録する
- [ ] GitHub 上のリポジトリをダウンロードする
- [ ] プロジェクトを公開に設定する

> 解説：これは「リモートの追加」で、URL と別名 origin を結びつけます。ダウンロードには `git clone` を使います。

**3. push が拒否され、メッセージに `fetch first` とあるとき、最も一般的な対処は？**
- [x] 先に `git pull` してから `git push`
- [ ] ファイルをすべて消してやり直す
- [ ] `git init` で最初からやり直す

> 解説：リモートに手元にはない commit があるので、pull でマージしてから手元の commit を push します。

**4. 新しいブランチ `feature/greeting` を初めて GitHub に push するコマンドは？**
- [x] `git push -u origin feature/greeting`
- [ ] `git switch feature/greeting`
- [ ] `git branch feature/greeting`

> 解説：ブランチをリモートへ push するには `git push -u origin <ブランチ名>` を使います。

:::

## 5-4 取得と更新：clone、fetch、pull

ここまでで、手元の内容を push する方法を学びました。今度は逆に、GitHub 上の内容を取り込んだり、手元を更新したりする方法です。3 つのコマンドを区別しましょう：

| コマンド | 何をするか | ファイルは変わるか |
| --- | --- | --- |
| `git clone <URL>` | リポジトリ全体（履歴を含む）を新しいフォルダーに複製する | 新しいフォルダーを作る |
| `git fetch` | リモートの新しい commit をダウンロードするが、現在のブランチにはマージしない | 変わらない |
| `git pull` | fetch してから、リモートの新しい commit をマージ（または並べ替え）する | 作業ツリーが更新される |

**clone：別のパソコン、または初めてのダウンロード**

```bash
cd ~
git clone git@github.com:あなたのアカウント/git-practice.git
cd git-practice
```

`clone` は `git-practice` という名前のフォルダーを作り、すべての commit、ブランチ、`origin` の設定まで含めて用意してくれます。`git init` や `git remote add` は不要です。フォルダー名を変えたいときは最後につけます：`git clone <URL> my-folder`。

**fetch：リモートの変化をまず見る**

```bash
git fetch
git log --oneline HEAD..origin/main
```

`fetch` は「リモートの情報」（たとえば `origin/main`）を更新するだけで、自分の作業ツリーはまったく変わりません。上の 2 行目は「リモートにあって、あなたにはまだない」commit を一覧表示します。問題ないと確認できたら、次を実行します：

```bash
git merge origin/main
```

または `git pull` で一度に済ませます。

**pull：取得してマージ**

```bash
git pull
```

これは `git fetch` に `git merge origin/main` を足したものです。手元に新しい commit がなければ、`pull` はたいてい fast-forward になります。両方に新しい commit があれば、マージが行われたり衝突を解決したりする必要があります（第 4 章と同じです）。

`pull` で最もきれいな直線の履歴にしたいなら、rebase に設定します：

```bash
git pull --rebase
git config --global pull.rebase true
```

**よい習慣**：毎日仕事を始める前に `git pull`、仕事が終わったら `git push`。そうすればほかの人の更新を取り込めるうえ、自分の成果もまわりの人が見られます。

:::tip[💡 ヒント]
`git fetch` はとても安全です。ファイルに触れないので、「リモートに何があるか先に見て、マージするか決めたい」場面に向いています。`git pull` するか迷ったら、まず `git fetch` を実行しましょう。
:::

:::warning[⚠️ よくある間違い]
`git clone` は「ZIP をダウンロード」とは違います。ZIP にはファイルの内容だけで `.git` の履歴がなく、commit を見たり GitHub に push し返したりできません。開発に参加するには、ZIP ではなく `git clone` を使ってください。
:::

:::example[📝 例題 1：どのコマンドを使う？]
**問題**：小美は会社の GitHub にあるプロジェクトを家の新しいパソコンに持ってきて続けたいと思っています。`git clone`、`git fetch`、`git pull` のどれを使うべきですか？

**手順**：

1. 新しいパソコンにはまだこのプロジェクトがない → 完全なダウンロードが必要です。
2. `fetch` と `pull` は、すでにリポジトリがあるフォルダーの中でしか効きません。
3. プロジェクトがない場所では `git clone <URL>` を使います。

**解答**：`git clone <URL>`。フォルダーを作り、完全な履歴を含めて複製します。
:::

:::example[📝 例題 2：fetch と pull の違い]
**問題**：小華は会社のパソコンで commit を 1 つ `push` しました。家のパソコンで、リモートに何が増えたか先に見たいだけで、すぐファイルは変えたくありません。どのコマンドを使いますか？

**手順**：

1. 情報だけダウンロードして作業ツリーを変えない → `git fetch`。
2. `git log --oneline HEAD..origin/main` でリモートに増えた commit を確認できます。
3. 決めてから `git merge` または `git pull` をします。

**解答**：まず `git fetch`。確認してから `git merge origin/main` でマージします。
:::

:::quiz[🧠 小テスト 5-4]
**1. GitHub のリポジトリを手元の新しいフォルダーに丸ごと複製するには？**
- [x] `git clone <URL>`
- [ ] `git fetch <URL>`
- [ ] `git push <URL>`

> 解説：`git clone` は新しいフォルダーを作り、すべての履歴をダウンロードし、origin も設定します。

**2. `git fetch` と `git pull` の最も重要な違いは？**
- [x] `fetch` は情報をダウンロードするだけで作業ツリーを変えない。`pull` は fetch してマージする
- [ ] `fetch` はアップロード、`pull` はダウンロードする
- [ ] 両者はまったく同じ

> 解説：`pull` は `fetch` にマージ（または rebase）を加えたものです。`fetch` 自体はファイルを変えません。

**3. `git clone <URL>` を実行したあと、`git init` をする必要はありますか？**
- [x] いいえ。clone が完全なリポジトリを作っている
- [ ] はい。しかも 2 回する
- [ ] はい。でないと push できない

> 解説：clone はリポジトリ全体（`.git` とリモート設定を含む）をそのまま作るので、init は不要です。

**4. `git pull` のあと、手元のファイルはどうなりますか？**
- [x] リモートの新しい commit が現在のブランチにマージされ、作業ツリーのファイルも更新される
- [ ] 手元の commit がすべて消える
- [ ] ファイルはデスクトップにダウンロードされるだけ

> 解説：pull はリモートの新しい commit を現在のブランチにマージするので、作業ツリーのファイルも最新版になります。
:::

:::try[🧪 やってみよう]
1. GitHub に新しいリポジトリ `git-practice` を作ります（README などの初期化オプションはチェックしない）。まだなら 5-2 のとおり SSH を設定します。
2. `git-practice` フォルダーで `git remote add origin <URL>`、`git branch -M main`、`git push -u origin main` を実行します。
3. GitHub のページで、ファイルと commit の両方が表示されていることを確認します。
4. `cd ~` で 1 つ上の階層に戻り、`git clone <URL> git-practice-copy` を実行します。`git-practice-copy` の中の `hello.txt` を開いて中身を見てみましょう。
5. 元のフォルダーでファイルを 1 つ編集し、commit、`git push` します。そのあと `git-practice-copy` で `git pull` と入力し、気づいたことを説明してみましょう。
:::

:::challenge[🔥 チャレンジ]
1. GitHub のページで `hello.txt` を直接編集して commit し、それから手元で `git fetch` と `git log --oneline HEAD..origin/main` を実行して、その commit が見えるか確認しましょう。
2. 同じファイルに両側で別々の変更を加えます（片方は手元で commit、もう片方は GitHub のページで編集）。そのうえで `git pull` を試し、何が起きるか観察して、第 4 章の手順で衝突を解決しましょう。
3. `git remote show origin` でリモートのブランチの状況を確認し、`Local ref`、`Local branch` などの欄の意味を説明してみましょう。
:::

:::key[🔑 キーワード]
**リモートリポジトリ（remote repository）**：別のコンピューターやサービス上にあるリポジトリ。**origin**：リモートリポジトリの既定の別名。**`git remote -v`**：リモートと URL を一覧表示する。**`git remote add`**：リモートを追加する。**追跡ブランチ（upstream）**：手元のブランチが対応するリモートのブランチ。例：`origin/main`。**`git push`**：手元の commit をリモートへ送る。**`git push -u`**：push して追跡関係を設定する。**`git clone`**：リモートリポジトリを丸ごと複製する。**`git fetch`**：リモートの更新をダウンロードするが、マージしない。**`git pull`**：fetch してマージする。**SSH 鍵**：パスワードなしの認証に使う公開鍵／秘密鍵の組。**Personal Access Token**：HTTPS 認証に使う個人用トークン。
:::

:::exam[🏆 章末テスト：第 5 章]
**1. リモートリポジトリの URL を表示するコマンドはどれですか？**
- [x] `git remote -v`
- [ ] `git push -v`
- [ ] `git branch -v`

> 解説：`git remote -v` は各リモートの名前と fetch／push の URL を一覧表示します。

**2. 手元の新しい commit を GitHub へ送るには？**
- [x] `git push`
- [ ] `git pull`
- [ ] `git clone`

> 解説：`push` は手元の commit をリモートへ送ります。`pull` と `clone` はダウンロード系のコマンドです。

**3. `git push -u origin main` の `-u` は何をしますか？**
- [x] 手元の main が origin/main を追跡するよう設定し、以後は `git push` だけで済むようにする
- [ ] リモートのブランチを削除する
- [ ] プロジェクトを Public に設定する

> 解説：`-u`（upstream）は追跡関係を作り、以後の push／pull でリモート名とブランチ名を省略できるようにします。

**4. GitHub にすでにあるリポジトリの内容を新しいフォルダーにダウンロードする正しいコマンドは？**
- [x] `git clone <URL>`
- [ ] `git init`
- [ ] `git push <URL>`

> 解説：`git clone` は新しいフォルダーを作り、完全な履歴とリモート設定を複製します。

**5. `git fetch` の特徴は何ですか？**
- [x] リモートの新しい commit をダウンロードするが、現在の作業ツリーは変わらない
- [ ] 手元の commit をアップロードする
- [ ] 現在のブランチを削除する

> 解説：fetch はリモートの追跡情報だけを更新します。マージするには merge を実行するか、pull を直接使います。

**6. `git pull` の構成として最も正しいものは？**
- [x] `fetch` にマージ（または rebase）を加えたもの
- [ ] `push` だけ
- [ ] `clone` に `init` を加えたもの

> 解説：pull はまずリモートの更新を取り込み、それを現在のブランチにマージします。

**7. GitHub のリポジトリを作るとき、手元にすでに commit がある場合、チェックすべきでないものは？**
- [x] Add a README file
- [ ] Repository name
- [ ] Private

> 解説：チェックするとリモートに手元にはない commit ができ、最初の push はマージしないと成功しません。

**8. HTTPS で push するとき、GitHub が現在求める「パスワード」は何ですか？**
- [x] Personal Access Token
- [ ] パソコンの起動パスワード
- [ ] GitHub のログインパスワード

> 解説：GitHub はパスワード認証を廃止しました。repo 権限を持つ個人アクセストークンが必要です。

**9. push で `Permission denied (publickey)` と表示された最も考えられる原因は？**
- [x] SSH 鍵がまだ GitHub に追加されていない、または鍵を正しく生成していない
- [ ] パソコンにターミナルが入っていない
- [ ] プロジェクトのフォルダー名が違う

> 解説：これは GitHub があなたの SSH 鍵を認識していないという意味です。公開鍵を GitHub に貼ったか確認し、`ssh -T git@github.com` でテストしましょう。

**10. GitHub のリポジトリで、Public repo とはどういう意味ですか？**
- [x] 誰でも中のファイルと履歴を見られる
- [ ] 自分だけが見られる
- [ ] 誰でも権限なしでブランチを変更できる

> 解説：Public リポジトリは誰でも読めます。変更するには権限が必要か、fork して Pull Request を出します。
:::
