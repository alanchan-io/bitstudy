---
title: 'Fork、Clone とローカル環境'
order: 3
level: 2
minutes: 20
summary: 'GitHub でプロジェクトを Fork し、ローカルへ Clone する。upstream と origin を設定して同期し、独立したブランチを作って依存関係を導入・実行する。最後に環境や権限のよくある問題を整理して切り分ける。'
---

:::note[📌 この章のポイント]
イシューが決まったら、次はプロジェクトを自分のパソコンへ安全に移す番です。この章は「Fork → Clone → リモート設定 → upstream 同期 → ブランチ作成 → 起動」の道筋に沿って、三つのリポジトリ（upstream・自分の Fork・ローカル）の役割、`origin` と `upstream` による同期の仕組み、本線を汚さずに作業ブランチを作って動かす方法を説明し、最後に権限・依存・バージョンの問題を手順立てて切り分ける方法を学びます。
:::

## 3-1 Fork と upstream リポジトリの関係

GitHub の **Fork** ボタンを押すと、**自分のアカウントの下に**完全なリポジトリの副本が作られます。コード・commit 履歴・ブランチ・タグは複製されますが、元プロジェクトの Issue、Pull Request、Actions の履歴、star、Discussion は複製されません。これらはコミュニティのやり取りの状態であり、Git のデータそのものではないからです。Fork した副本に対しては自分が完全に管理でき、ブランチを作り commit や push を自由に行えます。ただし（共同作業者に招待されない限り）元プロジェクトへ直接書き込む権限はありません。

元の作者のリポジトリを **upstream リポジトリ**と呼び、プロジェクトの権威ある版です。世界中の貢献者が修正を upstream へ送り続けるため、自分の Fork は時間とともに遅れていきます。**upstream → 自分の Fork → ローカル** の三者関係を理解することが、オープンソース協働全体の土台です。

| 役割 | 所在 | 直接 push できる人 | 工作流での位置づけ |
| --- | --- | --- | --- |
| upstream | 元作者・組織のアカウント | メンテナーと招待された共同作業者 | 権威ある版、Pull Request のマージ先 |
| 自分の Fork（`origin`） | 自分の個人アカウント | 自分だけ | 作業用の副本、Pull Request の元 |
| ローカル | 自分のパソコン | 自分だけ | 実際にコードを直しテストを動かす場所 |

データの流れは前へ進み、Pull Request で還る循環です。**まず upstream の新しい commit をローカルへ取り込み、ローカルの変更を自分の Fork へ push し、最後に Fork から upstream へ Pull Request を出す**。重要なのは、upstream と Fork は**自動では同期されない**ことです。揃えるにはローカルを経由するか、GitHub の Fork ページの「Sync fork」を手動で押す必要があります。

Fork する前に、数分でプロジェクトの健全性を眺めるのをおすすめします。直近の commit はいつか、`CONTRIBUTING.md` はあるか、ライセンスは明確か、Issue や PR に返信があるか。動いていて初心者に開かれたプロジェクトなら、最初の貢献はずっとスムーズです。

| 確認項目 | 大切な理由 |
| --- | --- |
| 最終 commit の時期 | 長く更新がなければ保守停止で、PR が誰も見ない恐れがある |
| `CONTRIBUTING.md` | 環境要件・ブランチ規約・commit の慣例が分かり、遠回りを減らせる |
| `LICENSE` | コードの利用と配布を決める。ライセンス不明のプロジェクトは避ける |
| Issue と PR の返信状況 | メンテナーが活発で、新人に丁寧かどうかが分かる |
| 既存 Fork の有無 | 同じアカウントが同じプロジェクトを重複 Fork する利点はない |

最後に、よく混同される二つの言葉を分けましょう。**Fork はクラウド、Clone はローカル**です。Fork は GitHub のサーバー上に副本を作る操作、Clone はリモートリポジトリを自分のディスクへダウンロードする操作です。どちらも必要ですが、 解く問題は異なります。

:::tip[💡 ヒント]
Fork が終わったら、早めに upstream を第二のリモート（次の節の `upstream`）として登録しましょう。GitHub の Fork ページにある「Sync fork」ボタンで手動同期することもできますが、コマンドを覚えれば同期の時期と方法を自在にコントロールできます。
:::

:::warning[⚠️ よくある間違い]
もっとも多い誤解は「Fork すれば upstream の更新が自動で追いつく」「修正したら元プロジェクトへ直接 push できる」というものです。Fork はその時点のスナップショットにすぎず、upstream の新 commit は自分では増えません。書き込み権限がない相手への push は拒否されます。正しい道は「ローカルへ同期 → 自分の Fork へ push → Pull Request」です。
:::

:::example[📝 例題 1：三つのリポジトリの役割を見分ける]
**問題**：アンは GitHub で `alanchan-io/bitstudy` を見て Fork し `xiaonan/bitstudy` を得、それをパソコンの `~/projects/bitstudy` へダウンロードしました。それぞれが upstream・origin・local のどれか、また修正後にどこへ push すべきか答えてください。

**ステップ**：

1. `alanchan-io/bitstudy` は元作者のリポジトリ＝upstream。
2. `xiaonan/bitstudy` はアンのアカウント下の副本＝ローカルから見た `origin`。
3. `~/projects/bitstudy` はディスク上＝ローカルリポジトリ。
4. push 先は書き込み権限のある自分のリモート＝`xiaonan/bitstudy`（`origin`）。

**解答**：upstream は `alanchan-io/bitstudy`、origin は `xiaonan/bitstudy`、local は `~/projects/bitstudy` です。アンは origin へ push してから、origin から upstream へ Pull Request を出します。upstream への直接 push は権限がなく、協働の流れにも反します。
:::

:::example[📝 例題 2：Fork 前に確認すべきか]
**問題**：華は良さそうなプロジェクトを見つけましたが、最終 commit は一年以上前、`LICENSE` がなく、Issue にも誰も返信していません。「まず遊びで Fork するだけだから始めていい？」と聞かれました。理由付きで助言してください。

**ステップ**：

1. 活発さ：一年以上 commit がなければ、メンテナーは PR を見ていない可能性が高い。
2. ライセンス：`LICENSE` がない場合、法的にはすべての権利が留保され、貢献や再利用に不安がある。
3. 返信：Issue が無回答なら、詰まったときに助けを得にくい。
4. 総合：時間を掛ける前に、活発で明確なライセンスの別プロジェクトを選ぶか、保守が続いているか丁寧に尋ねる。

**解答**：そのままの投入はおすすめしません。長く眠っていたプロジェクトが復活することもありますが、初貢献にはリスクが高すぎます。直近数か月に更新があり、`CONTRIBUTING.md` と `LICENSE` を備え、Issue に返信するメンテナーのプロジェクトを優先し、レビューされマージされる場所へ力を使いましょう。
:::

:::quiz[🧠 小テスト 3-1]
**1. GitHub で Fork を押すと何が得られますか。**
- [x] 自分のアカウント下にあり、自由に push できるリポジトリの副本
- [ ] 元プロジェクトの共同メンテナー権限
- [ ] ディスクへ直接ダウンロードされた作業ディレクトリ

> 解説：Fork はクラウド上に自分の副本を作り、コードと履歴を含みます。元への書き込み権限は与えず、ローカルの Clone とも異なります。

**2. upstream と自分の Fork について、正しい記述はどれですか。**
- [x] upstream に新 commit が増えても Fork は自動更新されず、積極的に同期する必要がある
- [ ] 両者は自動で常に一致する
- [ ] upstream の Issue や star も Fork へ複製される

> 解説：Fork は作った時点のスナップショットです。ローカルまたは GitHub の「Sync fork」で手動同期し、Issue・PR・star などの状態は複製されません。

**3. 修正を元プロジェクトへ戻す正しい経路はどれですか。**
- [x] まず自分の Fork へ push し、Fork から元プロジェクトへ Pull Request を出す
- [ ] upstream の main へ直接 push する
- [ ] ローカルで commit すれば元プロジェクトへ通知される

> 解説：貢献者には通常 upstream の書き込み権限がありません。Fork へ push して PR でマージを請い、ローカル commit は誰にも自動通知されません。
:::

## 3-2 Clone、リモート、upstream の同期

**Clone** はリモートリポジトリをローカルへ丸ごとダウンロードする操作で、作業ディレクトリと `.git` 内の全履歴が手に入ります。ここで重要な詳細があります。**`git clone` に渡す URL は upstream ではなく、自分の Fork を指すべき**です。うっかり upstream を clone しても読み取りはできますが、後で push すると権限がなく失敗します。

Clone が終わると、Git は取得元を **`origin`** という**リモート（remote）**として自動登録します。貢献者にとって `origin` は自分の Fork です。そこへ手動で第二のリモート `upstream` を元プロジェクトへ向けて追加します。二つの別名があれば、ローカルは upstream の最新を受け取りつつ、成果を自分の Fork へ push できます。

| コマンド | 用途 |
| --- | --- |
| `git remote -v` | 全リモートの名前と fetch／push の URL を一覧 |
| `git remote add upstream <URL>` | upstream を指すリモート別名を追加 |
| `git remote set-url origin <URL>` | origin の URL を修正（ Clone 先を間違えたときなど） |
| `git fetch upstream` | 作業ディレクトリを触らずに upstream の新 commit とブランチを取得 |
| `git merge upstream/main` | 取得済みの upstream main を現在のブランチへマージ |
| `git pull --rebase upstream main` | upstream を取り込み、自分の commit を最新の上へ積み直す |
| `git branch -vv` | 各ブランチの追跡リモートと先行／遅延を確認 |

同期の標準的な順序は、**`git fetch upstream` で新オブジェクトを取得 → 現在のブランチを確認 → マージまたは rebase → `git push origin main`** です。`fetch` は `upstream/main` のような遠隔追跡ブランチだけを更新し、編集中のファイルは触らないため非常に安全です。一方 `git pull` は「fetch＋自動マージ」であり、作業ディレクトリが綺麗でないと意図しないマージ commit を作ることがあります。

次のコマンドは、Clone から `upstream` 登録、`main` の同期までの一連の流れです（`YOUR-NAME`、`ORG`、`PROJECT` を実名に置き換えてください）。

```bash
# Clone your fork, not the upstream repository
git clone https://github.com/YOUR-NAME/PROJECT.git
cd PROJECT

# Register the upstream repository for future syncs
git remote add upstream https://github.com/ORG/PROJECT.git
git remote -v

# Fetch upstream updates and bring main up to date
git fetch upstream
git checkout main
git merge upstream/main
git push origin main
```

同期のタイミングも大切です。**新しいブランチを作る前と、Pull Request を出す前**に、それぞれ一度 `main` を同期しましょう。その間に誰か別の変更が upstream へマージされていても、最新の上に作業すれば衝突の確率は大きく下がります。

| 操作 | 作業ディレクトリを変更するか | 典型的な使いどころ |
| --- | --- | --- |
| `git fetch upstream` | いいえ | まず upstream の更新を眺め、处理方式を決めたい |
| `git merge upstream/main` | はい（マージ commit を生成） | 双方に変更があり、両方の履歴を残したい |
| `git pull --rebase upstream main` | はい（ローカル commit を再適用） | 未 push の commit があり、直線的な履歴を保ちたい |
| `git push origin main` | いいえ（リモートを更新） | 同期後の main を自分の Fork へ push |

:::tip[💡 ヒント]
こまめに `git remote -v` で、`origin` が自分、`upstream` が公式を指していることを確認しましょう。間違って upstream を clone しても削除して最初からやり直す必要はなく、`git remote set-url origin https://github.com/YOUR-NAME/PROJECT.git` で origin を自分の Fork へ直し、`upstream` を足せば済みます。
:::

:::warning[⚠️ よくある間違い]
`main` 上のファイルを直接編集して PR の内容にしないでください。また、未 commit の変更が残った状態で upstream に `git pull` や `git merge` を実行しないでください。前者は本線が upstream と分岐して後から同期しづらくなり、後者は非 fast-forward の衝突や混在した変更の持ち込みを招きます。まず `git status` で綺麗なことを確認し、別ブランチを切りましょう。
:::

:::example[📝 例題 1：`git remote -v` から clone 間違いに気づく]
**問題**：華はチュートリアルどおりに進め、`git remote -v` で次の二行を見ました。

```text
origin  https://github.com/ORG/PROJECT.git (fetch)
origin  https://github.com/ORG/PROJECT.git (push)
```

修正後に push するつもりです。何が起き、どう直せばよいでしょうか。

**ステップ**：

1. `origin` は一つだけで、`ORG/PROJECT`（upstream）を指しており、華自身の Fork ではない。
2. 華は `ORG/PROJECT` に書き込み権限がないため、push すると `Permission denied` になる。
3. `git remote set-url origin https://github.com/XIAOHUA/PROJECT.git` で自分の Fork へ向ける。
4. `git remote add upstream https://github.com/ORG/PROJECT.git` で公式リポジトリを upstream として登録する。

**解答**：upstream を clone したため、そのまま push は拒否されます。origin を自分の Fork へ直し、upstream に `ORG/PROJECT` を追加して、最後に `git remote -v` で二つのリモートが正しいことを確認します。
:::

:::example[📝 例題 2：PR 前に安全に upstream を同期する]
**問題**：アンは二日前に `main` を同期し、今日 PR を出そうとしています。`git fetch upstream` すると `upstream/main` に三件の新 commit があり、自分の `main` にローカル変更はありません。最も適切な同期手順を書いてください。

**ステップ**：

1. 作業ディレクトリが綺麗なことを確認：`git status`。
2. 本線へ切り替え：`git checkout main`。
3. すでに fetch 済みなのでそのままマージ（fast-forward となりマージ commit は作られない）：`git merge upstream/main`。
4. 更新後の main を自分の Fork へ push：`git push origin main`。
5. その最新 main から作業ブランチを作る。

**解答**：`git status`、`git checkout main`、`git merge upstream/main`、`git push origin main` の順に実行します。`main` にローカル commit がないため履歴は綺麗な fast-forward になり、そこから新しいブランチを切れば、古い版を基に開発したときの衝突を避けられます。
:::

:::quiz[🧠 小テスト 3-2]
**1. オープンソースを Clone するとき、`git clone` の URL はどこを指すべきですか。**
- [x] 自分のアカウント下の Fork
- [ ] upstream リポジトリ
- [ ] ほかの貢献者のローカルフォルダー

> 解説：自分の Fork を clone すれば `origin` が書き込み可能なリモートになります。upstream は読めますが、後で自分の変更を push できません。

**2. `git fetch upstream` と `git pull` の決定的な違いは何ですか。**
- [x] `fetch` は更新をダウンロードするだけで作業ディレクトリを変えず、`pull` は自動マージも行う
- [ ] `fetch` は自動で origin へ push し、`pull` はしない
- [ ] 綴りが違うだけでまったく同じ

> 解説：`fetch` はまず安全に新オブジェクトを受け取り、マージ方法を選べます。`pull` は fetch ＋マージで、汚れた作業ディレクトリでは思わぬ衝突を招きます。

**3. upstream の更新を受け取りつつ自分の成果を push するには、リモートをどう設定すべきですか。**
- [x] `origin` を自分の Fork、`upstream` を元プロジェクトに向ける
- [ ] 二つとも元プロジェクトに向ける
- [ ] `origin` だけがあればよく、`upstream` は不要

> 解説：`origin` は clone 時に自動で作られ push 用、`upstream` は手動で追加して fetch・同期用に使い、役割がはっきり分かれます。
:::

## 3-3 ブランチ作成とプロジェクトの起動

upstream と同期した綺麗な `main` が用意できたら、このイシュー用の**独立したブランチ**を作りましょう。ブランチは並行する別の時間軸です。その上でどんな修正・commit・失敗した実験をしても `main` には影響せず、ほかの作業ともぶつかりません。検証が終わったらそのブランチから Pull Request を出し、レビュー側には綺麗で集中した差分が見えます。

ブランチ名は短く目的が伝わるものにし、種別の接頭辞にイシュー番号を添える慣例がよく使われます。

| 接頭辞 | 使う場面 | 例 |
| --- | --- | --- |
| `fix/` | バグ・誤字・誤った挙動の修正 | `fix/issue-42-typo` |
| `feat/` | 新機能の追加 | `feat/add-search-filter` |
| `docs/` | ドキュメント・チュートリアル・翻訳 | `docs/update-readme` |
| `test/` | テストの追加・調整 | `test/parser-edge-cases` |
| `chore/` | ビルド設定・依存更新などの雑務 | `chore/bump-deps` |

ブランチを作ったら次の関門は**プロジェクトをローカルで動かすこと**です。初めて触るプロジェクトではすぐにコードを書かず、`README.md` の「Getting Started／Development」と `CONTRIBUTING.md` の環境要件を読み、必要な言語版と道具を確認してから、依存の導入・環境変数の設定・テストの実行を順に進めましょう。

| 設定ファイル | 分かること |
| --- | --- |
| `README.md` | 目的、導入と起動の手順、基本の使い方 |
| `CONTRIBUTING.md` | 開発環境、ブランチと commit の規約、テストコマンド |
| `package.json` | Node.js の scripts、依存、要求される Node 版 |
| `pyproject.toml`／`requirements.txt` | Python の依存と開発ツール |
| `.env.example` | 必要な環境変数。`.env` へ複製してローカル値を記入 |
| `.gitignore` | 版管理から除外するファイル（`node_modules`、`.env` など） |
| `.nvmrc`／`.python-version` | 推奨の言語版。nvm や pyenv で揃えられる |

例として BitStudy のリポジトリ自体は Node.js と Astro を使います。`npm install` で依存を入れ、`npm run dev` でローカルサーバーを起動し（既定は `http://localhost:4321`）、教材は `python scripts/validate-content.py` で検査できます。プロジェクトによってコマンドは異なるため、**決まった型を当てはめるのでなく、そのプロジェクトの文書に従う**のが肝心です。

次のコマンドは、同期済みの本線から作業ブランチを切り、依存を導入して検査と開発サーバーを動かす例です（実際のコマンドは `README.md` に合わせてください）。

```bash
# Create a topic branch from an up-to-date main
git checkout main
git pull --rebase upstream main
git checkout -b fix/readme-typo

# Install dependencies and run the project's checks
npm install
npm test
npm run dev
```

`.env.example` があれば `.env` へ複製してローカル設定を記入します。`.env` は通常 `.gitignore` に含まれ、API キーやデータベースのパスワードを置くため、絶対に commit してはいけません。CI と結果を揃えるため、`CONTRIBUTING.md` と同じ言語版とテストコマンドを使い、ローカルの検査がすべて通ってから修正に進みましょう。

:::tip[💡 ヒント]
ブランチ名にイシュー番号を入れる（例 `fix/issue-42-typo`）と、後から議論や PR 説明と照合しやすくなります。作業の途中で別の用事が入ったら、commit か stash をして `git checkout main` へ。後で元のブランチへ戻れば途切れなく再開できます。
:::

:::warning[⚠️ よくある間違い]
`.env`、API token、`node_modules`、ビルド成果物を commit するのは初心者がもっともよく犯す過ちの一つです。うっかり機密を commit した場合、**ファイルを消すだけでは不十分**で、履歴に残り続けます。直ちにサービス側で鍵を失効・再発行（rotate）し、プロジェクトの手順に従って履歴を整理しましょう。
:::

:::example[📝 例題 1：「README の誤字修正」のブランチを作って起動する]
**問題**：アンは「README の誤字を一つ直す」イシューを引き受けし、Fork・Clone・同期を終えました。ブランチ作成からローカル実行確認までの完全な手順を書いてください。

**ステップ**：

1. 同期済みの `main` へ：`git checkout main`。
2. main から新ブランチを作って切り替え：`git checkout -b fix/issue-42-typo`。
3. README に従い依存を導入：`npm install`。
4. 出発点が緑であることをテストで確認：`npm test`。
5. 開発サーバーを起動し `http://localhost:4321` を確認：`npm run dev`。

**解答**：main が最新であることを確かめ、`git checkout -b fix/issue-42-typo` でブランチを切り、`npm install`、`npm test`、`npm run dev` を順に実行します。まず綺麗な出発点を動かしてから誤字を直せば、後に出るエラーが自分の変更によるものか環境の既存問題かを即座に見分けられます。
:::

:::example[📝 例題 2：初めての Python プロジェクトの設定ファイルを読む]
**問題**：華が初めて Python プロジェクトを Clone すると、`README.md`、`pyproject.toml`、`.env.example`、`.gitignore` があり、`package.json` はありません。どう導入・設定すべきでしょうか。

**ステップ**：

1. `README.md` と `CONTRIBUTING.md` を読み、推奨 Python 版と導入コマンドを確認する。
2. `package.json` ではなく `pyproject.toml` があるので Python プロジェクトと判断し、`npm` ではなく `pip` や `uv` を使う。
3. `.env.example` を `.env` へ複製し、必要なローカル変数を埋める。
4. `.gitignore` が `.env` を無視していることを確認し、文書どおりテスト（例 `pytest`）を動かす。

**解答**：これは Node.js ではなく Python です。`README.md` の指示に従い `pip install -e ".[dev]"`（または指定の方法）で依存を入れ、`.env.example` を `.env` へ複製して無視設定を確認し、最後に `pytest` で検証します。生態系が違うときは固定の型ではなく、そのプロジェクトの設定ファイルと文書を頼りにしましょう。
:::

:::quiz[🧠 小テスト 3-3]
**1. イシューごとに独立ブランチを作るのはなぜですか。**
- [x] 変更を隔離し、main を upstream と一致させ、PR に今回の差分だけを載せるため
- [ ] Git が main への commit を禁じているため
- [ ] ブランチを作ると CI が自動で通るため

> 解説：ブランチは作業と本線を分け、複数課題の並行、main の同期、PR 差分の明確化を可能にします。

**2. `.env.example` を見つけたときの正しい扱いはどれですか。**
- [x] `.env` へ複製してローカル値を入れ、`.env` が `.gitignore` で無視されることを確認する
- [ ] `.env.example` をそのままリネームして commit する
- [ ] 本物の API キーを `.env.example` に書いて commit する

> 解説：`.env.example` は変数名だけの雛形です。実際の値は commit しないローカルの `.env` に置き、機密漏えいを防ぎます。

**3. 初めて触る未知のプロジェクトで、もっとも確かな始め方はどれですか。**
- [x] まず `README.md` と `CONTRIBUTING.md` を読み、文書どおりに依存を導入しテストを動かす
- [ ] いきなり `npm install` と `npm run dev` を試す
- [ ] 適当な一行を書き換えて壊れるか見る

> 解説：言語・版・コマンドはプロジェクトごとに異なります。まず文書を読んで正しい道具と版で環境を整えるのが確実です。
:::

## 3-4 よくある環境問題の切り分け

文書どおりに進めても、初回の環境構築では権限・バージョン・依存で詰まることがあります。大切なのはすべてのエラーを暗記することではなく、**安定した順序を持つこと**です。まずエラー全文を読み、次に「場所 → 版 → 依存 → 設定 → 権限」の順で一層ずつ調べます。たいていの問題はこの流れで位置が特定できます。

| 症状・エラー | 考えられる原因 | 確認コマンド | 対処の方向 |
| --- | --- | --- | --- |
| `Permission denied (publickey)` | SSH 鍵未設定、または GitHub に未登録 | `ssh -T git@github.com` | SSH 鍵を設定して GitHub へ登録、または HTTPS URL を使う |
| `remote: Permission to ORG/PROJECT denied` | upstream へ push、または clone URL の誤り | `git remote -v` | `origin` が自分の Fork であることを確認し `origin` へ push |
| `fatal: not a git repository` | プロジェクトのルートにいない | `pwd`、`ls -a` | `.git` があるディレクトリへ `cd` してから操作 |
| `command not found: npm`／`node` | 実行環境未導入、または PATH 未設定 | `node -v`、`npm -v` | 対応版を導入し nvm で管理、または端末を開き直す |
| `Cannot find module`／`ModuleNotFoundError` | 依存未導入、または版不一致 | `npm install`／`pip install -e ".[dev]"` | ルートで文書どおり再導入、必要ならキャッシュを消す |
| `failed to push some refs` | リモートにローカルが持たない commit がある | `git fetch upstream`、`git status` | 同期して rebase／merge してから再 push |
| `CONFLICT (content)` | 同じ箇所が両側で変更された | `git status` | 手動で解消し衝突マーカーを消して add・commit |
| ローカルは緑、CI が赤 | 言語版・OS の差、または commit 漏れ | `git status`、`node -v` | CI 設定に合わせ、漏れた commit を補う |

助けを求める前に、次のコマンドで環境情報を集めましょう。自分でも手がかりが見つかりやすくなり、他人にも状況が一目で伝わります。

```bash
# Gather diagnostics before asking for help
pwd
git status
git remote -v
git log --oneline -5
node -v
npm -v

# Test SSH authentication to GitHub
ssh -T git@github.com
```

オープンソースのコミュニティに質問するとき、**情報を十分に添えるのがマナー**であり、返答の速さにも直結します。「動かない」ではなく「実行したコマンド、エラー全文、OS と道具の版、すでに試したこと」を貼りましょう。同時に、出力に token・パスワード・私的な `.env` 値が含まれていないかを確認し、貼る前に伏せ字にしてください。

| 報告に添える情報 | 例 |
| --- | --- |
| 実行したコマンド全文 | `git push origin main` |
| エラー原文（一行だけではない） | `remote: Permission to ORG/PROJECT.git denied to xiaohua` |
| OS と版 | Windows 11、Node.js 22.11、Git 2.47 |
| 試した手順 | `git remote -v` を確認し、origin は自分の Fork だった |
| 関連する設定・ブランチ状態 | `git status` と `git branch -vv` の出力 |

:::tip[💡 ヒント]
「まず `git status`」を反射的にしましょう。初心者がもっとも戸惑う「ディレクトリ違い、ブランチ違い、未 commit の変更、未追跡ファイル」は、ほぼこの一行で即座に分かります。環境を再インストールするよりずっと早いものです。
:::

:::warning[⚠️ よくある間違い]
端末の出力を公開イシューへそのまま貼り、アクセス token・非公開 URL・`.env` の中身が混ざっていないか確認しないのは機密漏えいにつながります。もう一つよくあるのはエラーを読まずに同じコマンドを繰り返すことです。最初の一行を理解するほうが、五回再試行するよりたいてい早く解決します。
:::

:::example[📝 例題 1：`Permission denied (publickey)` を切り分ける]
**問題**：アンが `git clone git@github.com:XIAOHUA/PROJECT.git` を実行すると `Permission denied (publickey)` が出ました。順を追って確認・解決する手順を書いてください。

**ステップ**：

1. SSH 認証の問題か確認：`ssh -T git@github.com`。失敗するならローカルの鍵が GitHub に受け入れられていない。
2. ローカルに鍵があるか：`ls ~/.ssh`。なければ `ssh-keygen -t ed25519` で生成。
3. 公開鍵（`~/.ssh/id_ed25519.pub`）を GitHub アカウントの SSH keys 設定へ追加。
4. もう一度 `ssh -T git@github.com` で歓迎メッセージを確認し、clone をやり直す。
5. 当面 SSH の設定が難しければ、HTTPS URL で clone し、GitHub の案内に沿って個人アクセストークンを設定する。

**解答**：SSH 鍵が未設定か GitHub に登録されていないのが原因です。公開鍵を追加して接続を検証すれば解決し、SSH を扱わないなら HTTPS＋認証情報という代替もあります。まずエラーの種類（`publickey`）を見て、URL の書き間違いと決めつけないことがポイントです。
:::

:::example[📝 例題 2：ローカルは緑、CI は赤]
**問題**：華のローカルでは `npm test` がすべて通るのに、PR を出すと CI のテスト段階で失敗しました。条理立てて原因を探すにはどうすればよいでしょうか。

**ステップ**：

1. まず CI のエラーログを読み、導入・型検査・lint・テストのどこで失敗したか特定する。
2. `git status` と `git diff` で、commit 漏れ（新規テストや設定ファイル）がないか確認する。
3. 版を比べる：CI 設定（例 `.github/workflows/ci.yml`）の Node.js 版とローカルの `node -v` が一致するか見る。
4. OS や環境変数の差を比べ、必要なら `nvm use` で CI と同じ版に切り替えて再実行。
5. ローカルで失敗を再現して直し、再び通ってから push する。

**解答**：まず CI ログで失敗段階を特定し、「commit 漏れ → 言語版の不一致 → OS・環境の差」の順に調べます。よくあるのはローカルと CI の Node.js 版違いや、新規ファイルの `git add` 忘れです。環境を揃えて赤を再現してから修正し、運任せで push を繰り返さないでください。
:::

:::quiz[🧠 小テスト 3-4]
**1. `Permission denied (publickey)` が出たとき、まず何で問題を確認するのが適切ですか。**
- [x] `ssh -T git@github.com`
- [ ] `git log --oneline`
- [ ] `npm install`

> 解説：このエラーは SSH 認証に関するもので、`ssh -T git@github.com` がローカル鍵の受理可否を直接試せます。鍵の問題と URL の問題を素早く分けられます。

**2. `remote: Permission to ORG/PROJECT denied` のもっとも多い原因は？**
- [x] 書き込み権限のない upstream へ push した、または origin が upstream を指している
- [ ] ローカルディスクの容量不足
- [ ] ブランチ名が長すぎる

> 解説：この拒否は push 先が自分の Fork でないことを示します。`git remote -v` で origin を確認し、自分の Fork へ push しましょう。

**3. 公開イシューへエラーを貼る前にすべきことは？**
- [x] 出力に含まれる token・パスワード・私的環境変数を確認して伏せ字にする
- [ ] 分析してもらうため `.env` 全体を貼る
- [ ] エラー原文を付けず短い説明だけ書く

> 解説：公開すると機密が漏れる恐れがあるため伏せ字は必須です。同時に全文と環境情報を添えることで、協力者が的確に判断できます。
:::

:::try[🧪 やってみよう]
本当に興味のあるオープンソースの道具を一つ選び、一巡を実際にやってみましょう。Fork → 自分の Fork の URL をコピーして `git clone` → `upstream` リモートを追加 → `git remote -v` で二つを確認 → 同期済み `main` から `docs/` または `fix/` ブランチを作成 → `README.md` に従って依存を導入しテストを実行。`git remote -v` とテスト結果を記録し、今後の PR の基準にしてください。
:::

:::challenge[🔥 チャレンジ問題]
「upstream が進んだ」場面をシミュレーションしましょう。まず作業ブランチで本線に影響しない小さな変更を commit し、`main` に戻って `git fetch upstream` で `upstream/main` の動きを確認します。次に `git merge` と `git pull --rebase` の履歴の違いを `git log --oneline --graph` で比べます。続いて意図的にローカルの環境エラーを一つ再現し（存在しないディレクトリで `git status`、あるいは誤ったリモートへ push）、解答を見ずに「場所 → 版 → 依存 → 設定 → 権限」の順で自分で切り分け、診断の過程を書き出してください。
:::

:::key[🔑 用語カード]
**Fork**：GitHub 上に自分のアカウントで作る遠隔リポジトリの副本。**upstream リポジトリ**：プロジェクトの権威ある元リポジトリで、Pull Request のマージ先。**origin**：clone 時に自動作成されるリモート別名で、貢献者にとっては自分の Fork。**Clone**：リモートをローカルへ取得し、作業ツリーと全履歴を得ること。**remote**：ローカルに記録された遠隔リポジトリの別名。**fetch**：更新を取得するだけで作業ディレクトリを変えない。**pull**：fetch に自動マージを加えたもの。**rebase**：ローカル commit を別ブランチの最新の上へ積み直す。**ブランチ（branch）**：変更を隔離する並行開発線。**依存パッケージ（dependency）**：実行に必要な外部ライブラリ。**`.env.example`／`.env`**：環境変数の雛形とローカルの実設定ファイル。**SSH 鍵**：鍵の組で GitHub と認証する方式。**non-fast-forward**：リモートにローカルが持たない commit があり、同期してからでないと push できない状態。
:::

:::exam[🏆 大テスト：第 3 章]
**1. Fork について正しい記述はどれですか。**
- [x] 自分のアカウント下に、コードと履歴を含む遠隔の副本を作る
- [ ] 元プロジェクトへの push 権限を自動で与える
- [ ] 元プロジェクトの Issue や star も複製する

> 解説：Fork はクラウド上の副本でコードと commit 履歴を含みますが、upstream への書き込み権限は与えず、Issue・PR・star などは複製されません。

**2. upstream・自分の Fork・ローカルの間で、変更が upstream へ戻る正しい経路はどれですか。**
- [x] ローカルから自分の Fork へ push し、Fork から upstream へ Pull Request を出す
- [ ] ローカルから upstream へ直接 push する
- [ ] 自分の Fork が自動で upstream へ同期する

> 解説：Fork と upstream は自動同期しません。自分の Fork へ push し、PR でマージを請うのが協働の道です。

**3. 自分の変更を push できるように、`git clone` はどこを指すべきですか。**
- [x] 自分のアカウント下の Fork
- [ ] upstream リポジトリ
- [ ] 任意の共同作業者のローカルフォルダー

> 解説：自分の Fork を clone すれば `origin` は書き込み可能なリモートになります。upstream を clone すると後の push が拒否されます。

**4. upstream の更新取得と自分の成果の push を両立するリモート設定はどれですか。**
- [x] `origin` を自分の Fork、`upstream` を元プロジェクトに向ける
- [ ] `origin` を元プロジェクト、`upstream` を自分の Fork に向ける
- [ ] 元プロジェクトを指す一つのリモートだけでよい

> 解説：`origin` は clone 時に自動で作られ push 用、`upstream` は手動追加で fetch・同期用です。

**5. 作業ディレクトリを変えずに upstream の更新だけをダウンロードするコマンドはどれですか。**
- [x] `git fetch upstream`
- [ ] `git pull upstream main`
- [ ] `git merge upstream/main`

> 解説：`fetch` は遠隔追跡ブランチだけを更新し安全です。`pull` と `merge` は現在のブランチと作業ディレクトリを変更します。

**6. 誤って upstream を clone してしまったときの最も簡単な救済策は？**
- [x] `git remote set-url origin` で自分の Fork へ向け直し、`upstream` を追加する
- [ ] ディスクを消して OS を再インストールする
- [ ] upstream リポジトリ自体の URL を変える

> 解説：リモート別名は変更可能な設定です。origin を直して upstream を足せば、最初からやり直す必要はありません。

**7. PR を出す前に `main` を同期するのはなぜですか。**
- [x] 変更を upstream の最新の上に置き、マージ衝突を減らすため
- [ ] CI のテストを自動でスキップさせるため
- [ ] Git が古い main からのブランチ作成を禁じているため

> 解説：先に同期すれば古いコードを基に開発するのを避け、ほかのマージ済み変更との衝突確率を下げられます。

**8. イシューに独立ブランチを作る主な利点は何ですか。**
- [x] 変更を隔離し、main を upstream と一致させ、PR の差分を集中させる
- [ ] ブランチが自動で upstream へマージされる
- [ ] ブランチがテストの代わりになる

> 解説：ブランチは各作業を互いに干渉させず、本線を同期可能な状態に保ち、レビュー者に変更を明確に見せます。

**9. `.env.example` があるとき、安全なやり方はどれですか。**
- [x] `.env` へ複製してローカル値を入れ、`.env` が `.gitignore` にあることを確認する
- [ ] 本物の鍵を `.env.example` に書いて commit する
- [ ] チーム共有のため `.env` を強制的に版管理へ加える

> 解説：`.env.example` には変数名だけ、実機の機密は commit しない `.env` へ。commit した機密は直ちに失効させる必要があります。

**10. ローカルのテストは通るのに CI が赤いとき、最も合理的な第一歩は？**
- [x] CI のエラーログで失敗段階を特定し、commit 漏れと版の差を確認する
- [ ] 見ずに push を繰り返して運を試す
- [ ] CI の検査を無効にする

> 解説：ログで導入・lint・テストのどこかを判断し、`git status`・言語版・OS の差を比べることで根拠を持って修正できます。
:::
