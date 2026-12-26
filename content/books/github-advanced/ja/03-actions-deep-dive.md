---
title: 'GitHub Actions 深掘り'
order: 3
level: 3
minutes: 26
summary: 'GitHub Actions の workflow を深く設計します。トリガー条件を正確に設定し、job と step を分割し、matrix と cache で高速化し、artifact で成果物を受け渡し、secrets とデプロイ環境を安全に管理し、権限・コスト・デバッグの流れを制御します。'
---

:::note[📌 この章のポイント]
この章では、読者が workflow ファイルを `.github/workflows/` に置くことを知っていて、最も基本的な CI を書いたことがある前提で進めます。重点はもう「どうやって動かすか」ではなく、「どう設計すれば信頼できて、速く、安全で、安いか」です。トリガー条件は正確に、job 同士の依存関係は明確に、繰り返しの作業は matrix と cache で処理し、機密データは secrets と環境保護で守り、権限は最小範囲に絞り、エラーが起きたら log から素早く問題を特定できるようにします。
:::

## 3-1 Workflow の設計：トリガー、job、step

workflow は 3 つの層からなります。**トリガー（trigger）**がいつ実行するかを決め、**job** は独立した仮想マシン上で実行される一まとまりの作業、**step** は job の中で順に実行される 1 つ 1 つの手順です。設計のときにまずこの 3 層を考えておくと、ファイルが書くほどに散らかることはありません。

**トリガー条件は正確に書きます。** よく使うトリガーには `push`、`pull_request`、`workflow_dispatch`（手動トリガー）、`schedule`（スケジュール、cron は UTC）があります。さらに `branches`、`paths`、`types` で範囲を狭め、ドキュメントを 1 つ直しただけで高価なテスト一式が走るのを避けます。

```yaml
name: CI
on:
  push:
    branches: [main]
    paths: ['src/**', 'package.json', '.github/workflows/ci.yml']
  pull_request: {branches: [main]}
  workflow_dispatch:   # 手動觸發，可再加 inputs 讓操作者選參數
  schedule: [{cron: '0 2 * * 1'}]   # 每週一 UTC 02:00

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: {node-version: 20, cache: npm}
      - run: npm ci && npm test
```

- `paths` のフィルタには注意が必要です。あるチェックがブランチ保護の必須チェック（required check）に設定されていて、パスが合わないために実行されなかった場合、PR はそのチェックを待ち続けてマージできなくなることがあります。その場合は workflow を常にトリガーし、job の中で条件判定して重い作業をスキップします。
- `pull_request` はデフォルトで PR の作成、新しいコミットのプッシュ、再オープン時にトリガーされます。それ以外のタイミング（例えばラベル付け）は `types` に明示します。`schedule` はデフォルトブランチでのみ実行され、遅れることもあるため、分単位の正確さが要る作業には向きません。`workflow_dispatch` は `inputs` と組み合わせると手動操作パネルになり、デプロイやデータ修復など、人がパラメータを決める作業に適しています。

**job 同士の依存関係は `needs` で表します。** 依存関係のない job は並列に実行され、`needs` を書いた job は前の job がすべて成功するまで待ちます。「テスト」と「ビルド」を並列に走らせ、最後にデプロイすれば、全体の時間を大幅に短縮できます。

```yaml
jobs:
  lint:
    runs-on: ubuntu-latest
    steps: [{uses: actions/checkout@v4}, {run: npm ci && npm run lint}]
  test:
    runs-on: ubuntu-latest
    steps: [{uses: actions/checkout@v4}, {run: npm ci && npm test}]
  deploy:
    needs: [lint, test]
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps: [{run: echo "lint 與 test 都通過，開始部署"}]
```

各 job はまっさらな仮想マシン上で実行され、ファイルシステムを共有しません。データを渡すには artifact（3-2 節）か job outputs が必要です。job outputs は、ビルドで生まれたバージョン番号のような少量の文字列を渡すのに適しています。

```yaml
jobs:
  build:
    runs-on: ubuntu-latest
    outputs: {version: "${{ steps.meta.outputs.version }}"}
    steps:
      - id: meta
        run: echo "version=1.2.3" >> "$GITHUB_OUTPUT"
  release:
    needs: build
    runs-on: ubuntu-latest
    steps: [{run: 'echo "發布版本 ${{ needs.build.outputs.version }}"'}]
```

**step には `uses` と `run` の 2 種類があります。** `uses` は既存の action（例えば `actions/checkout@v4`）を参照し、`run` は shell コマンドを直接実行します。step には `if` で条件を付けたり、`env` で環境変数を設定したり、`working-directory` で作業ディレクトリを指定したりできます。複数行のコマンドは `run: |` ブロックで書きます。**式と context**（`${{ github.ref }}`、`${{ github.event_name }}`、`${{ runner.os }}`）では実行時に情報を取得でき、`if:` の後ろでは `${{ }}` を省略できます。

設計原則は 3 つです。**1 つの workflow は 1 つのことだけをする**（CI、デプロイ、スケジュールによるクリーンアップを分ける）。**速く失敗する**、安いチェックを前に置くか並列に実行する。**再現可能にする**、action のバージョンを固定し（厳密にはコミット SHA に固定し）、宣言していないプリインストールツールのバージョンに依存しない。
:::tip[💡 ヒント]
よく使う step の組み合わせを composite action（`.github/actions/` の下）に切り出すか、workflow 全体を reusable workflow（`workflow_call` でトリガー）に切り出すと、複数のリポジトリで同じ CI ロジックを共有でき、修正は 1 か所だけで済みます。
:::
:::warning[⚠️ よくある間違い]
`if` 条件で文字列を書き間違えたり引用符を忘れたりするのは、workflow が「黙って実行されない」よくある原因です。例えば `if: github.ref == 'refs/heads/main'` が正しく、`refs/head/main` と書いたり `refs/heads/` の接頭辞を落としたりすると、条件は永遠に成立せず、job はエラーもなくスキップされます。調べるときはまず Actions ページで job が skipped と表示されていないか確認しましょう。
:::
:::example[📝 例題 1：トリガー条件を設計する]
**問題**：あるプロジェクトでは、`main` へのプッシュで CI を走らせ、PR を開いたときにも CI を走らせ、毎晩 UTC 18:00 に完全な回帰テストを 1 回走らせ、メンテナが手動でもトリガーできるようにしたいとします。`on` ブロックを書いてください。

**手順**：

1. `push` と `pull_request` の両方を `branches: [main]` に限定します。
2. `schedule` は cron で毎日 18:00 UTC を表す `'0 18 * * *'` を使い、さらに `workflow_dispatch` で手動トリガーを提供します。

**解答**：

```yaml
on:
  push:
    branches: [main]
  pull_request:
    branches: [main]
  schedule:
    - cron: '0 18 * * *'
  workflow_dispatch:
```
:::
:::example[📝 例題 2：並列と依存関係]
**問題**：workflow に `lint`、`test`、`build`、`deploy` の 4 つの job があります。要件は、最初の 3 つは並列に実行し、`deploy` は 3 つすべてが成功するまで待ち、しかも `main` ブランチでのみ実行することです。job の骨組みを書いてください。

**手順**：

1. `lint`、`test`、`build` には `needs` を書かず、自然に並列にします。
2. `deploy` には `needs: [lint, test, build]` と書き、`if: github.ref == 'refs/heads/main'` を加えます。

**解答**：

```yaml
jobs:
  lint:
    runs-on: ubuntu-latest
    steps: [{uses: actions/checkout@v4}, {run: npm run lint}]
  test:
    runs-on: ubuntu-latest
    steps: [{uses: actions/checkout@v4}, {run: npm test}]
  build:
    runs-on: ubuntu-latest
    steps: [{uses: actions/checkout@v4}, {run: npm run build}]
  deploy:
    needs: [lint, test, build]
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps: [{run: echo "deploy"}]
```
:::
:::quiz[🧠 小テスト 3-1]
**1. 2 つの job の間に `needs` を書かなかった場合、実行方法はどうなりますか？**
- [x] 並列に実行され、それぞれ独立した仮想マシン上で動く
- [ ] ファイルに現れる順序で順に実行される
- [ ] 最初の 1 つだけが実行される

> 解説：job はデフォルトで並列に実行されます。`needs` で依存関係を明示して初めて、前の job の成功を待ちます。

**2. `schedule` トリガーの cron 時刻はどのタイムゾーンを使いますか？**
- [x] UTC
- [ ] リポジトリ所有者のローカルタイムゾーン
- [ ] 仮想マシンがある地域のタイムゾーン

> 解説：GitHub Actions のスケジュールはすべて UTC で計算されます。ローカル時刻に換算するときは時差に注意しましょう。

**3. job 同士でバージョン番号の文字列を 1 つ渡すのに、最も適しているのは何ですか？**
- [x] job outputs と `$GITHUB_OUTPUT` の組み合わせ
- [ ] 別の job のファイルシステムを直接読む
- [ ] バージョン番号をコミットメッセージに書いて解析する

> 解説：各 job はまっさらな仮想マシン上で実行され、ファイルを共有しません。少量の文字列は outputs、大量のファイルは artifact を使います。

**4. 必須チェックが `paths` フィルタのために実行されなかった場合、PR に何が起こる可能性がありますか？**
- [x] そのチェックを待ち続けてマージできなくなる
- [ ] GitHub が自動でそのチェックを合格にする
- [ ] PR が自動で閉じられる

> 解説：ブランチ保護が要求するチェックが実行されないと待機状態になります。解決策は workflow を常にトリガーし、job の中で条件によりスキップすることです。
:::

## 3-2 Matrix、cache、artifact

同じテストを複数のバージョン、複数の OS で走らせる必要があるとき、job を 1 つずつコピーするのが最悪のやり方です。**matrix** を使うと、1 つの定義から複数の job の組み合わせを展開できます。

```yaml
jobs:
  test:
    runs-on: ${{ matrix.os }}
    strategy:
      fail-fast: false
      max-parallel: 4
      matrix:  # 以下組合相乘展開
        os: [ubuntu-latest, windows-latest, macos-latest]
        node: [18, 20, 22]
        exclude: [{os: macos-latest, node: 18}]
        include: [{os: ubuntu-latest, node: 22, experimental: true}]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: {node-version: "${{ matrix.node }}", cache: npm}
      - run: npm ci && npm test
```

- `fail-fast: false` は、ある組み合わせが失敗しても他の組み合わせを最後まで走らせるという意味です（デフォルトの `true` は残りの組み合わせをキャンセルします）。`max-parallel` は同時に実行する組み合わせ数を制限し、`exclude` は不要な組み合わせを取り除き、`include` は組み合わせの追加フィールドを新規追加または補充します。
- 組み合わせ数は掛け算になります。3 つの OS × 3 つのバージョン = 9 つの job です。設計では節度を持ち、本当にサポートする組み合わせだけをテストしましょう。そうしないとコストも待ち時間も膨らみます。

**cache は繰り返しのダウンロードを速くするために使います。** 毎回の実行はまっさらな仮想マシンなので、依存パッケージのダウンロードし直しが最も遅い手順になりがちです。多くの `setup-*` action には cache オプションが組み込まれています。例えば `actions/setup-node` の `cache: npm` です。より細かく制御したいときは `actions/cache` を使います。

```yaml
      - uses: actions/cache@v4
        with:
          path: ~/.npm
          key: "${{ runner.os }}-npm-${{ hashFiles('package-lock.json') }}"
          restore-keys: "${{ runner.os }}-npm-"
      - run: npm ci
```

`key` はキャッシュの識別文字列で、`hashFiles` を使ってロックファイルの内容を含めるのが一般的です。ロックファイルが変わらなければ完全なキャッシュにヒットし、ロックファイルが変わると key が異なるため、`restore-keys` の接頭辞で最も近い古いキャッシュを探し、差分を補います。注意点は 3 つあります。第一に、cache は**高速化の手段であって正確さの保証ではありません**。キャッシュがなくても workflow は正しく実行できなければなりません。第二に、キャッシュには容量上限と淘汰の仕組みがあり、長く使われていないキャッシュは削除されます。第三に、**機密データを cache に入れないでください**。workflow をトリガーできる人が読めてしまう可能性があるからです。

**artifact はファイルを保存し受け渡すために使います。** ビルド成果物、テストレポート、カバレッジレポートのような「実行後に残して見たい、または次の job に渡したい」ファイルは、`actions/upload-artifact` でアップロードし、`actions/download-artifact` でダウンロードします。

```yaml
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm ci && npm run build
      - uses: actions/upload-artifact@v4
        with: {name: "dist-${{ github.sha }}", path: dist/, retention-days: 7}
  deploy:
    needs: build
    runs-on: ubuntu-latest
    steps:
      - uses: actions/download-artifact@v4
        with: {name: "dist-${{ github.sha }}", path: dist/}
      - run: echo "部署 dist/ 的內容"
```

cache と artifact は混同しやすいので、役割分担を覚えましょう。**cache は次回の実行を速くするためのもの（依存パッケージ）、artifact は今回の実行の成果物（ビルド結果、レポート）**です。artifact には `if: always()` を設定して、テストが失敗したときにもレポートをアップロードし、後から調べられるようにもできます。`retention-days` は保持日数を制御し、際限なく溜まるのを防ぎます。
:::tip[💡 ヒント]
テストが失敗したときに log とスクリーンショットを自動でアップロードしましょう。upload-artifact の step に `if: failure()` を付けると、普段は容量を使わず、問題が起きたときには証拠がそろいます。
:::
:::warning[⚠️ よくある間違い]
`key` を固定文字列（例えば `key: npm-cache`）にすると、キャッシュは最初の内容のまま止まってしまい、その後依存パッケージが更新されても新しいバージョンを読めず、「ローカルでは正常、CI では奇妙」という問題が起きます。key には、ロックファイルの `hashFiles` のように、内容の変化を反映できる要素を含めなければなりません。
:::
:::example[📝 例題 1：matrix の組み合わせ数を計算する]
**問題**：matrix の定義が `os: [ubuntu-latest, windows-latest]`、`python: ['3.11', '3.12', '3.13']` で、`windows-latest` + `3.11` の 1 組を `exclude` しています。合計で何個の job が生まれますか？

**手順**：

1. 基本の組み合わせ：2 × 3 = 6。
2. `exclude` で 1 組を取り除き、6 − 1 = 5。

**解答**：5 個の job です。
:::
:::example[📝 例題 2：cache か artifact か？]
**問題**：次の 3 種類のファイルは、それぞれ cache と artifact のどちらが適していますか？A. ダウンロード済みの npm パッケージキャッシュ。B. ビルド済みの `dist/` で、deploy job に渡すもの。C. テスト失敗時のスクリーンショットレポート。

**手順**：

1. A は次回の実行を速くするため → cache。
2. B、C は今回の実行の成果物と証拠で、job をまたいで渡したり残して見たりするもの → artifact（C には `if: failure()` を付けられます）。

**解答**：A は cache、B と C は artifact を使います。
:::
:::quiz[🧠 小テスト 3-2]
**1. `fail-fast: false` の役割は何ですか？**
- [x] ある matrix の組み合わせが失敗しても、他の組み合わせは最後まで実行される
- [ ] すべての組み合わせを速く実行させる
- [ ] 失敗したときに自動で 1 回再実行する

> 解説：デフォルトの fail-fast は残りの組み合わせをキャンセルします。false にすると、すべての組み合わせの結果を一度に確認できます。

**2. cache の `key` になぜ `hashFiles('package-lock.json')` を含めるのですか？**
- [x] ロックファイルが変わったときに新しい key を生み、古い依存パッケージのキャッシュを読むのを避けるため
- [ ] key をプロらしく見せるため
- [ ] key には固定文字列を含められないから

> 解説：key は内容の変化を反映しなければなりません。ロックファイルが変われば新しいキャッシュを使い、`restore-keys` と組み合わせれば古いキャッシュに部分的にヒットもできます。

**3. ビルド成果物を次の job に渡してデプロイするには、何を使うべきですか？**
- [x] `actions/upload-artifact` と `actions/download-artifact`
- [ ] cache。速いから
- [ ] 成果物をリポジトリにコミットする

> 解説：artifact は job をまたいで今回の成果物を渡す仕組みです。cache は将来の実行を速くするためのものです。

**4. 次のうち、cache に入れるべきでないのはどれですか？**
- [x] デプロイ用のアクセストークン
- [ ] ダウンロード済みの依存パッケージ
- [ ] コンパイラの中間成果物

> 解説：cache は workflow をトリガーできる人に読まれる可能性があります。機密データは secrets に置き、cache に入れてはいけません。
:::

## 3-3 Secrets、環境、デプロイ承認

デプロイにはトークン、パスワード、署名鍵のような機密データが必要です。**secrets** は GitHub が提供する暗号化ストレージです。リポジトリ（または組織、環境）の設定で作成し、workflow の中で `${{ secrets.名前 }}` と参照すると、実行 log では値が自動でマスクされます。

```yaml
    steps:
      - name: 部署
        env: {DEPLOY_TOKEN: "${{ secrets.DEPLOY_TOKEN }}"}
        run: ./deploy.sh
```

- **機密をコードや workflow ファイルに絶対に書かないでください**。テストのために `echo` で出力するのもいけません。マスクは万全ではなく、エンコードしたり分割したりした値はマスクをすり抜けることがあります。`env` 経由でコマンドに渡し、`run` 文字列に直接埋め込まないでください。
- **secrets**（機密）と **vars**（デプロイ先リージョンや機能スイッチのような非機密の設定。`${{ vars.名前 }}` で参照し、公開して確認できます）を区別しましょう。fork からの PR は **secrets を取得できません**。これは意図した安全設計です。「fork PR でもデプロイできなければならない」ような流れを設計しないでください。

**環境（environment）はデプロイ先を第一級の存在にします。** リポジトリ設定で `staging`、`production` などの環境を作成すると、job は `environment: production` と宣言でき、次の 3 種類の保護を受けられます。

1. **必須レビュアー（required reviewers）**：job の実行前に誰かの承認が必要で、本番環境へのデプロイに適しています。
2. **待機時間（wait timer）**と**デプロイブランチ制限**：承認後さらに一定時間待ってから実行し（キャンセルの余地を残し）、特定のブランチやタグからだけその環境へデプロイできるようにします。

環境には専用の secrets と vars もあり、`production` のトークンは `staging` の job からは読めません。環境には URL も設定でき、デプロイ完了後に PR とリポジトリのページにリンクが表示されます。

```yaml
  deploy-production:
    needs: build
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    environment: {name: production, url: https://example.com}
    steps:
      - uses: actions/download-artifact@v4
        with: {name: dist}
      - name: 部署到正式環境
        env: {DEPLOY_TOKEN: "${{ secrets.DEPLOY_TOKEN }}"}
        run: ./deploy.sh
```

同名 secret の優先順位は、環境レベルがリポジトリレベルを上書きし、リポジトリレベルが組織レベルを上書きします。

さらに進んだ方法が **OIDC（OpenID Connect）**です。workflow が GitHub から短命の ID トークンを取得し、クラウドプロバイダーで一時的な認証情報と交換するので、長期保存するクラウド鍵がまったく不要になります。有効化するには job の `permissions` に `id-token: write` を加え、クラウドプロバイダーが提供するログイン action を使います。OIDC が使えるときは優先しましょう。長期鍵がなければ、鍵の漏洩やローテーションの煩わしさもありません。
:::tip[💡 ヒント]
「ビルド」と「デプロイ」を 2 つの job に分け、その間を artifact で成果物を受け渡しましょう。こうするとデプロイ承認を待つ間に再ビルドする必要がなく、承認者が見るのはまさにこれからデプロイされる成果物そのものです。
:::
:::warning[⚠️ よくある間違い]
デバッグのために step で secrets を出力する（たとえ一部だけでも）のは非常に危険な習慣です。正しいやり方は、「値が何か」ではなく「設定されているかどうか」を確認することです。例えば長さを出力したり、空かどうかだけを出力したりします。本当に値が間違っていると疑うなら、設定ページで直接入れ直しましょう。
:::
:::example[📝 例題 1：secrets か vars か？]
**問題**：次の設定はそれぞれ secrets と vars のどちらに置くべきですか？A. デプロイトークン。B. デプロイ先リージョン `ap-east-1`。C. データベースのパスワード。D. 新しい画面を有効にするかどうかのスイッチ。

**手順**：

1. A、C は機密の認証情報 → secrets。B、D は非機密の設定で、公開されても問題ない → vars。

**解答**：A、C は secrets、B、D は vars を使います。
:::
:::example[📝 例題 2：本番環境の保護を設計する]
**問題**：チームの要件は、`main` ブランチだけが本番環境へデプロイでき、デプロイ前にメンテナ 1 人の承認が必要で、本番環境のトークンは他の job から読めないことです。設定方法を説明してください。

**手順**：

1. `production` environment を作成し、デプロイブランチは `main` のみを許可し、required reviewers をメンテナに設定します。
2. トークンを `production` 環境専用の secret として保存し、デプロイ job で `environment: production` と宣言します。

**解答**：environment のブランチ制限＋必須レビュアー＋環境専用 secret の 3 つを組み合わせて実現します。
:::
:::quiz[🧠 小テスト 3-3]
**1. fork からの PR でトリガーされた workflow が secrets を取得できないのはなぜですか？**
- [x] 見知らぬ人が PR を使ってリポジトリの機密認証情報を手に入れるのを防ぐため
- [ ] fork のネットワークが遅いから
- [ ] secrets はスケジュールトリガーでしか使えないから

> 解説：これは意図した安全設計です。fork PR のコードは信頼されていないため、機密に触れてはいけません。

**2. 非機密の設定値（例えばデプロイ先リージョン）はどこに置くべきですか？**
- [x] vars に置き、`${{ vars.名前 }}` で参照する
- [ ] secrets に置く。安全だから
- [ ] すべてのコマンドに直接書き込む

> 解説：vars は非機密の設定専用に設計されていて、公開して確認できます。secrets には本当の機密だけを入れるべきです。

**3. environment の required reviewers にはどんな役割がありますか？**
- [x] job の実行前に誰かの承認が必要で、本番環境へのデプロイに適している
- [ ] コード品質を自動でレビューする
- [ ] job の実行を速くする

> 解説：必須レビュアーはデプロイ承認の仕組みで、job は指定された人の承認を待って一時停止します。

**4. OIDC が長期保存するクラウド鍵に比べて優れている点は何ですか？**
- [x] 短命トークンで一時的な認証情報と交換し、長期鍵の保存とローテーションが不要
- [ ] 実行速度が速い
- [ ] ネットワーク接続が不要

> 解説：OIDC では workflow が短命の ID で一時的な認証情報と交換するため、長期鍵漏洩のリスクがなくなります。
:::

## 3-4 権限、コスト、デバッグ

**権限は最小範囲に絞ります。** 各 job は自動生成された `GITHUB_TOKEN` を受け取りますが、デフォルトの権限は必要なものより多いことがあります。workflow または job のレベルで `permissions` を宣言し、必要な権限だけを与えましょう。

```yaml
permissions: {contents: read}

jobs:
  release:
    runs-on: ubuntu-latest
    permissions: {contents: write, pull-requests: write}  # 建 release、留言
    steps: [{uses: actions/checkout@v4}, {run: echo "建立 release"}]
```

読み取り専用の CI には `contents: read` だけを与え、コメント、release の作成、パッケージのプッシュが必要なときだけ、その job で追加で開きます。権限が小さいほど、万一サードパーティ action に問題が起きたり侵害されたりしても、被害の範囲は限られます。同様に、サードパーティ action はバージョンを固定し、厳密には完全なコミット SHA に固定して、タグが移動したときに別のコードにひそかに差し替わるのを避けましょう。

**concurrency で衝突を避けます。** 同じ PR に連続して何度もプッシュすると、古い CI がまだ終わらないうちに新しいものが始まり、リソースを無駄にするだけでなく、デプロイが互いを上書きすることもあります。`concurrency` を使うと、同じグループの実行を直列化したり、古いものをキャンセルしたりできます。

```yaml
concurrency: {group: "ci-${{ github.ref }}", cancel-in-progress: true}
```

`group` はグループ分けのキーで、同じブランチの実行が同じグループに入ります。`cancel-in-progress: true` は、新しい実行が始まったときに同じグループの古い実行をキャンセルするという意味で、CI に適しています。デプロイでは通常 `false` にし、進行中のデプロイを最後まで走らせ、新しいものは順番待ちにして、デプロイの途中で切断されるのを避けます。
**timeout で無限の待機を防ぎます。** job はデフォルトで最長 6 時間走れるため、固まったコマンドが大量の分数を無駄に消費することがあります。job と重要な step に `timeout-minutes` を設定し、異常を早めに失敗させましょう。
```yaml
jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v4
      - {run: npm test, timeout-minutes: 10}
```

**コストは主に実行分数から来ます。** プライベートリポジトリの Actions 分数には上限と課金があり、OS ごとに倍率が違います（Linux が最も安く、Windows と macOS は順に高くなります）。そのため、Linux で走らせられるものは macOS で走らせず、matrix の組み合わせは節度を持ち、`paths` フィルタで無関係な変更をスキップし、cache で毎回の実行を短くし、concurrency で古くなった実行をキャンセルしましょう。公開リポジトリで標準 runner を使う場合は通常無料ですが、待ち時間そのものがコストなので、無意味な無駄はやはり避けるべきです。

**デバッグは log から始めます。** Actions ページでは step ごとに log を展開でき、失敗した step は赤く表示されます。実用的なデバッグ手法には次のようなものがあります。

- **失敗した job を再実行する**（Re-run failed jobs）：失敗した部分だけを再実行するもので、一時的なネットワーク障害に適しています。ただし毎回再実行して初めて通るなら、テストが不安定だということで、再実行の習慣を付けるのではなくテストを直すべきです。
- **デバッグ log を有効にし、context を確認する**：secrets または vars に `ACTIONS_STEP_DEBUG: true` を加えて詳細な log を取得します。一時的に step を加えて `github.event_name`、`github.ref` などの非機密 context を出力し、条件判定が想定どおりか確認します。
- **ローカルで再現し、先に YAML を検証する**：step のコマンドをローカルで 1 つずつ実行し、コマンドの誤りと環境の差異を切り分けます。インデントの誤りは workflow が起動できないよくある原因なので、プッシュ前にエディタの YAML 拡張機能や `actionlint` で確認しましょう。
:::tip[💡 ヒント]
各 step に分かりやすい `name` を付けましょう。log で長いコマンドを見るより「ユニットテストを実行」と見るほうが失敗箇所を特定しやすく、チームメンバーも流れを理解しやすくなります。
:::
:::warning[⚠️ よくある間違い]
`permissions` を `write-all` にしたり、まったく宣言しなかったりするのは、最もよくある権限が広すぎる問題です。特に外部入力を処理する workflow（例えば Issue の内容に応じて自動でコメントするもの）では、広すぎる権限がリポジトリの改ざんに悪用される可能性があります。原則は、デフォルトは読み取り専用、書き込みが必要な job だけ項目ごとに開くことです。
:::
:::example[📝 例題 1：concurrency の設定を選ぶ]
**問題**：A は PR の CI、B は本番環境へのデプロイです。それぞれどのような `concurrency` 設定が適していますか？

**手順**：

1. CI は最新のコミットだけに関心があり、古い実行はキャンセルできます → `group` にはブランチか PR 番号を使い、`cancel-in-progress: true`。デプロイは中断できません → `group` には環境名を使い、`cancel-in-progress: false`。

**解答**：CI は古い実行をキャンセルし、デプロイは順番待ちにします。
:::
:::example[📝 例題 2：CI が 5 時間走ってから失敗する]
**問題**：ある job がときどき数時間固まってからタイムアウトで失敗し、大量の分数を無駄にしています。どう改善すべきですか？

**手順**：

1. 通常の実行時間（例えば 8 分）に応じて job に `timeout-minutes: 15` を設定し、疑わしい step にはもっと短いタイムアウトを設定します。
2. デバッグ log を有効にするか、失敗時の log artifact をアップロードして、固まっているコマンドを見つけ、根本原因を直します。

**解答**：まず timeout で止血し、それから log で固まる原因を見つけます。
:::
:::quiz[🧠 小テスト 3-4]
**1. `permissions: contents: read` の意図は何ですか？**
- [x] GITHUB_TOKEN を読み取り専用に絞り、サードパーティ action に問題が起きたときの被害を減らす
- [ ] workflow の実行を速くする
- [ ] リポジトリを読み取り専用にし、誰もプッシュできなくする

> 解説：permissions が制御するのは、その実行で使うトークンの権限です。最小権限が基本的な安全原則です。

**2. 本番環境へのデプロイで concurrency を通常 `cancel-in-progress: false` にするのはなぜですか？**
- [x] デプロイの途中でキャンセルされるのを避け、新しいデプロイは順番待ちにするため
- [ ] デプロイでは concurrency が使えないから
- [ ] デプロイを速く走らせるため

> 解説：CI は古い実行をキャンセルできますが、デプロイの中断は不整合な状態を残す可能性があるため、順番待ちにすべきです。

**3. `timeout-minutes` は主にどんな問題を解決しますか？**
- [x] コマンドが固まったときに早めに失敗させ、数時間分の分数を無駄に消費するのを避ける
- [ ] ネットワークが遅いときに自動で高速化する
- [ ] スケジュールをより正確にする

> 解説：job はデフォルトで最長 6 時間走れます。適切なタイムアウトを設定すると、異常を早めに表に出し、コストも制御できます。

**4. workflow がまったく起動せず、Actions ページにも記録が見つからないとき、まず何を疑いますか？**
- [x] YAML の構文やインデントの誤りで、ファイルが解析できない
- [ ] リポジトリのスター数が少なすぎる
- [ ] パソコンのタイムゾーン設定が間違っている

> 解説：YAML の解析に失敗すると workflow は登録されません。プッシュ前にエディタの拡張機能や actionlint で確認すれば避けられます。
:::
:::try[🧪 やってみよう]
1. 練習用リポジトリに CI workflow を作成しましょう。`main` への `push` と `pull_request` でトリガーされ、lint と test の 2 つの並列 job を含みます。
2. test job を matrix に変え、少なくとも 2 つのバージョンをカバーし、`fail-fast: false` を設定しましょう。
3. 依存パッケージに cache を加え、key にロックファイルの `hashFiles` を含めて、2 回の実行時間の差を比べましょう。
4. `staging` environment を作成し、required reviewers を自分に設定して、その environment を宣言するデプロイ job を加え、プッシュ後に Actions ページで承認の流れを完了しましょう。
5. workflow に `permissions: contents: read`、`concurrency`、`timeout-minutes` を加え、連続して 2 回プッシュして、古い実行がキャンセルされるか観察しましょう。
:::
:::challenge[🔥 チャレンジ]
1. CI の共通手順を composite action または reusable workflow に切り出し、2 つのリポジトリで共有して、バージョンをどう管理するか考えましょう。
2. 「タグのプッシュ時だけ実行される」リリース workflow を設計しましょう。ビルドし、artifact を生成し、release を作成します。権限はどの項目を開く必要があるか説明してください。
3. matrix が 3 つの OS × 4 つのバージョンの workflow が、トリガーのたびに何個の job を生むか見積りましょう。各 job が平均 5 分かかるとして、組み合わせの削減と cache でどうコストを下げるか議論してください。
:::
:::key[🔑 用語カード]
**workflow**：自動化フローの定義で、`.github/workflows/` に置きます。**trigger**：workflow をトリガーするイベントで、`push`、`pull_request`、`schedule` などです。**job**：独立した仮想マシン上で実行される一まとまりの作業で、`needs` で依存関係を宣言できます。**step**：job の中で順に実行される 1 つ 1 つの手順で、`uses` と `run` の 2 種類があります。**matrix**：1 つの定義から複数のバージョン／OS の組み合わせを展開する仕組みです。**cache**：依存パッケージなどを保存して次回の実行を速くします。**artifact**：今回の実行の成果物ファイルで、job をまたいで渡したりダウンロードして見たりできます。**secrets**：暗号化して保存される機密値で、log では自動でマスクされます。**vars**：非機密の設定値です。**environment**：デプロイ先で、承認、待機時間、ブランチ制限を設定できます。**OIDC**：短命の ID トークンでクラウドの一時的な認証情報と交換し、長期鍵の保存が不要です。**permissions**：`GITHUB_TOKEN` の権限範囲を制限する宣言です。**concurrency**：同じグループの実行を直列化したり、古い実行をキャンセルしたりする仕組みです。**timeout-minutes**：job または step の最長実行時間です。
:::
:::exam[🏆 大テスト：第 3 章]
**1. 次のうち、「メンテナが手動でボタンを押したときだけデプロイする」に適したトリガーはどれですか？**
- [x] `workflow_dispatch`
- [ ] `push`
- [ ] `schedule`

> 解説：`workflow_dispatch` は手動トリガーを提供し、inputs と組み合わせて操作者にパラメータを選ばせることもできます。

**2. job A は job B が成功してから実行しなければなりません。どう書くべきですか？**
- [x] A に `needs: B` と宣言する
- [ ] A を B の後ろに書けばよい
- [ ] A に `after: B` と宣言する

> 解説：job はデフォルトで並列です。依存関係は `needs` で明示しなければなりません。

**3. matrix が 2 つの OS × 3 つのバージョンで、削減をしていない場合、何個の job が生まれますか？**
- [x] 6 個
- [ ] 5 個
- [ ] 3 個

> 解説：matrix の組み合わせ数は掛け算になります。2 × 3 = 6 です。

**4. cache と artifact の役割分担は何ですか？**
- [x] cache は次回の実行を速くし、artifact は今回の成果物を保存する
- [ ] cache は成果物を保存し、artifact は次回の実行を速くする
- [ ] 2 つはまったく同じで、名前が違うだけ

> 解説：依存パッケージは cache に、ビルド結果とレポートは artifact に入れます。

**5. 機密トークンを workflow で最も安全に渡す方法は何ですか？**
- [x] `env` 経由でコマンドに渡し、出力せず、ファイルにも書かない
- [ ] `run` コマンド文字列に直接書く
- [ ] コードに書いて `.gitignore` で除外する

> 解説：環境変数経由で渡すと、shell に展開されたりプロセス一覧に現れたりするのを避けられます。機密は絶対にバージョン管理に入れません。

**6. 本番環境へのデプロイ前に手作業の承認が必要な場合、何を使うべきですか？**
- [x] environment の required reviewers
- [ ] コマンドに `sleep` を加えて待つ
- [ ] デプロイ job を 2 つに分けて書く

> 解説：environment の必須レビュアーは job を承認待ちで一時停止させる、標準的なデプロイ承認の仕組みです。

**7. 読み取り専用 CI の `permissions` として推奨される設定は何ですか？**
- [x] `contents: read`
- [ ] `write-all`
- [ ] 宣言しない。デフォルトが最も安全

> 解説：最小権限の原則です。デフォルトは読み取り専用、書き込みが必要なときだけその job で項目ごとに開きます。

**8. 同じ PR に連続してプッシュし、古い CI がまだ終わっていないとき、最も適した対処は何ですか？**
- [x] `concurrency` でグループ分けし、`cancel-in-progress: true` にする
- [ ] 古い CI が終わるまで待つ
- [ ] PR を削除して開き直す

> 解説：CI は最新のコミットだけに関心があるので、古くなった実行をキャンセルすると時間と分数を節約できます。

**9. 次のうち、プライベートリポジトリの Actions コストを最も下げるのはどれですか？**
- [x] Linux runner を使い、matrix の組み合わせに節度を持ち、cache とパスフィルタを活用する
- [ ] すべて macOS runner に変える
- [ ] すべての job を 1 つの超長い job にまとめる

> 解説：分数に OS の倍率を掛けたものが主なコストです。組み合わせを減らし、時間を短くし、無関係なトリガーをスキップするのが最も効果的です。

**10. テストがときどき失敗し、再実行すると通る場合、正しい姿勢は何ですか？**
- [x] 不安定なテストとみなし、根本原因を見つけて直す
- [ ] 毎回再実行する習慣を付ければよい
- [ ] そのテストを削除する

> 解説：再実行で対処できるのは偶発的なインフラ障害だけです。繰り返し不安定なら、テストかコードに問題があるので直さなければなりません。
:::
