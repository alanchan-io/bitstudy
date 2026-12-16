---
title: 自動メール送信と通知
order: 7
level: 3
minutes: 24
summary: 'smtplib で添付ファイル付きのメールを送り、アカウントとパスワードは環境変数に置き、OS 標準のツールで定期実行を設定します。'
---

:::note[📌 この章のポイント]
ツールができたら、「自分から結果を教えてくれる」ようにしておくと便利です。毎朝、要約を自分のメールボックスに届けましょう。この章では、標準ライブラリの `smtplib` でメールを送る方法、添付ファイルと HTML コンテンツの付け方、パスワードを環境変数に安全に置く方法を学び、最後に Windows のタスク スケジューラや macOS のスケジュール設定で毎日自動実行させます。
:::

## 7-1 SMTP とは

メールはどうやってあなたのパソコンから相手のメールボックスまで届くのでしょうか。その間をつなぐのが **SMTP（Simple Mail Transfer Protocol、簡易メール転送プロトコル）** です。

1. あなたのプログラムが**送信サーバー**（たとえば Gmail の `smtp.gmail.com`）に接続します。
2. アカウントとパスワードの認証を通過したら、メールをサーバーに渡します。
3. 送信サーバーが、受け取る人のメールボックスがあるサーバーへメールを届けます。

メールを送るのに必要な情報は次のとおりです。

| 項目 | 例（Gmail） | 説明 |
| --- | --- | --- |
| SMTP サーバー | `smtp.gmail.com` | メールを送るときに接続するホスト |
| ポート | `465`（SSL）または `587`（STARTTLS） | 暗号化接続の 2 つの方式 |
| アカウント | あなたの Gmail アドレス全体 | SMTP へのログインに使う |
| パスワード | **アプリパスワード** | Google アカウントのパスワードではない |

**アプリパスワード（App Password）** は、Google や Outlook などのサービスが用意している専用のパスワードです。まず「2 段階認証プロセス」を有効にしてから、セキュリティ設定で 16 桁のパスワードを生成し、プログラムからのメール送信専用に使います。こうしておけば、万一パスワードが漏れてもその 1 つだけを取り消せ、メインのアカウントには影響しません。

:::tip[💡 ヒント]
メールサービスの SMTP 設定はそれぞれ異なります。Gmail は `smtp.gmail.com:465`、Outlook は `smtp.office365.com:587` です。プログラムを書く前に、メールサービスの「ヘルプセンター」で「SMTP 設定」を調べましょう。
:::

:::warning[⚠️ よくある間違い]
ふだんメールにログインするときのメインパスワードは使わないでください。今のサービスの多くは、メール送信プログラムに「アプリパスワード」を使うことを求めていて、メインパスワードではそもそも SMTP にログインできません。
:::

:::example[📝 例題 1：必要な接続情報を見つける]
**問題**：Gmail アカウントでメールを送るとき、必要な 4 つの情報は何ですか。

**手順**：

1. SMTP サーバー：`smtp.gmail.com`。
2. ポート：465（SSL）。
3. アカウント：Gmail アドレス全体。
4. パスワード：Google アカウントのセキュリティ設定で生成したアプリパスワード。

**解答**：サーバー、ポート、アカウント、アプリパスワード。
:::

:::example[📝 例題 2：なぜアプリパスワードを使うのか？]
**問題**：アミが Google アカウントのパスワードをそのままプログラムに書いてしまったら、どんな危険がありますか。

**手順**：

1. コードが共有されたり、ネットにアップロードされたり、共用のパソコンに残ったりする可能性があります。
2. メインパスワードが漏れると、Google アカウント全体（メール、Google ドライブ）に影響します。
3. アプリパスワードなら、その 1 つだけを取り消せるうえ、権限も限られています。

**解答**：メインパスワードが漏れるとリスクが大きいので、個別に取り消せるアプリパスワードを使い、コードではなく環境変数に置くべきです。
:::

:::quiz[🧠 小テスト 7-1]
**1. SMTP とは何ですか？**
- [x] メールを送るためのプロトコル
- [ ] 一種の圧縮ファイル形式
- [ ] ブラウザ

**2. Gmail の SMTP サーバーとポートは？**
- [x] `smtp.gmail.com`、465（SSL）
- [ ] `gmail.com`、80
- [ ] `mail.google.com`、21

**3. プログラムからメールを送るときは、どのパスワードを使うべきですか？**
- [x] アプリパスワード
- [ ] Google アカウントのログインパスワード
- [ ] パスワードは不要
:::

## 7-2 smtplib で最初の 1 通を送る

`smtplib` は Python に組み込まれているメール送信モジュールで、`email.message.EmailMessage` はメールを組み立てるために使います。

```python
import os
import smtplib
from email.message import EmailMessage

sender = os.environ["MAIL_USERNAME"]
password = os.environ["MAIL_PASSWORD"]

msg = EmailMessage()
msg["Subject"] = "毎日の要約"
msg["From"] = sender
msg["To"] = sender
msg.set_content("今日の要約です。\n\n天気：晴れ、24 度。")

with smtplib.SMTP_SSL("smtp.gmail.com", 465) as server:
    server.login(sender, password)
    server.send_message(msg)

print("送信しました")
```

1 行ずつ見てみましょう。

- `msg["Subject"]`、`msg["From"]`、`msg["To"]`：メールの件名、差出人、宛先です。自分に送るときは `To` を `From` と同じにできます。
- `msg.set_content(...)`：メールのプレーンテキストの本文です。
- `smtplib.SMTP_SSL("smtp.gmail.com", 465)`：SSL で暗号化して Gmail に接続します。
- `server.login(sender, password)`：SMTP にログインします。
- `server.send_message(msg)`：メールを送信します。

サーバーによっては 587 番ポートで STARTTLS を使います。

```python
import os
import smtplib
from email.message import EmailMessage

sender = os.environ["MAIL_USERNAME"]
password = os.environ["MAIL_PASSWORD"]

msg = EmailMessage()
msg["Subject"] = "テストメール"
msg["From"] = sender
msg["To"] = sender
msg.set_content("Hello from Python!")

with smtplib.SMTP("smtp.example.com", 587) as server:
    server.starttls()
    server.login(sender, password)
    server.send_message(msg)
```

メール送信は失敗することがあります（ネットワーク、パスワードの誤り、ブロックなど）。実際に使うときは `try / except` で囲みましょう。

```python
try:
    with smtplib.SMTP_SSL("smtp.gmail.com", 465) as server:
        server.login(sender, password)
        server.send_message(msg)
    print("送信しました")
except smtplib.SMTPAuthenticationError:
    print("アカウントまたはアプリパスワードが正しくありません")
except (smtplib.SMTPException, OSError) as e:
    print("送信に失敗しました：", e)
```

:::tip[💡 ヒント]
初めてテストするときは、宛先を自分の別のメールアドレス（または同じアドレス）にして、書式に問題がないか確認してから他の人に送りましょう。
:::

:::warning[⚠️ よくある間違い]
`os.environ["MAIL_USERNAME"]` は、変数が存在しないと `KeyError` をそのまま出します。わかりやすいメッセージが欲しいときは、`os.environ.get("MAIL_USERNAME")` に変えて `None` かどうかを確認しましょう。
:::

:::example[📝 例題 1：件名と本文を付ける]
**問題**：件名が「毎日の天気」、本文が「今日の最高気温は 28 度」のメールを自分宛てに組み立てなさい。

**手順**：

1. `EmailMessage()` を作る。
2. `Subject`、`From`、`To` を設定する。
3. `set_content` でプレーンテキストの本文を設定する。

**解答**：

```python
from email.message import EmailMessage

msg = EmailMessage()
msg["Subject"] = "毎日の天気"
msg["From"] = "me@example.com"
msg["To"] = "me@example.com"
msg.set_content("今日の最高気温は 28 度")
```
:::

:::example[📝 例題 2：環境変数があるか確認する]
**問題**：環境変数から `MAIL_USERNAME` と `MAIL_PASSWORD` を読み込み、どちらかが欠けていたらメッセージを表示して終了しなさい。

**手順**：

1. `os.environ.get` で 2 つの変数を読む。
2. `if not sender or not password:` で確認する。
3. 欠けていたら `raise SystemExit("...")` する。

**解答**：

```python
import os

sender = os.environ.get("MAIL_USERNAME")
password = os.environ.get("MAIL_PASSWORD")

if not sender or not password:
    raise SystemExit("先に環境変数 MAIL_USERNAME と MAIL_PASSWORD を設定してください")

print("設定はそろっています")
```
:::

:::quiz[🧠 小テスト 7-2]
**1. `smtplib.SMTP_SSL("smtp.gmail.com", 465)` で接続するとき、どの暗号化方式を使っていますか？**
- [x] SSL
- [ ] 暗号化しない
- [ ] パスワードだけ暗号化する

**2. メールの本文を設定しているのはどの行ですか？**
- [x] `msg.set_content("...")`
- [ ] `msg["To"] = ...`
- [ ] `server.login(...)`

**3. `server.login()` が失敗したとき、どの例外が投げられますか？**
- [x] `smtplib.SMTPAuthenticationError`
- [ ] `ValueError`
- [ ] `ImportError`
:::

## 7-3 添付ファイルと HTML メール

メールにはプレーンテキストだけでなく、**添付ファイル**と **HTML コンテンツ**も付けられます。`EmailMessage` の `add_attachment` と `add_alternative` を使います。

```python
from email.message import EmailMessage
from pathlib import Path

report = Path(__file__).parent / "output" / "report.csv"

msg = EmailMessage()
msg["Subject"] = "今週のレポート"
msg["From"] = "me@example.com"
msg["To"] = "me@example.com"
msg.set_content("今週のレポートは添付ファイルをご覧ください。")
msg.add_attachment(
    report.read_bytes(),
    maintype="text",
    subtype="csv",
    filename=report.name,
)
```

HTML コンテンツのメールは、まず `set_content` でプレーンテキスト版を書き、それから `add_alternative` で HTML 版を追加します（受け取る側が HTML に対応していないときはプレーンテキスト版が表示されます）。

```python
from email.message import EmailMessage

msg = EmailMessage()
msg["Subject"] = "毎日の要約"
msg["From"] = "me@example.com"
msg["To"] = "me@example.com"
msg.set_content("天気：晴れ、24 度。")
msg.add_alternative(
    "<h1>毎日の要約</h1><p>天気：<strong>晴れ</strong>、24 度。</p>",
    subtype="html",
)
```

添付ファイルはどんなファイルでもかまいません。Excel、画像、PDF などです。`read_bytes()` はファイルをバイナリの内容として読み込み、`maintype` と `subtype` は MIME タイプです（CSV は `text/csv`、Excel は `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`、PNG は `image/png`）。よく使うものは次のとおりです。

| ファイル | maintype | subtype |
| --- | --- | --- |
| `.csv` | `text` | `csv` |
| `.pdf` | `application` | `pdf` |
| `.png` | `image` | `png` |
| `.xlsx` | `application` | `vnd.openxmlformats-officedocument.spreadsheetml.sheet` |

:::tip[💡 ヒント]
添付ファイルの名前には拡張子を付けるのを忘れないでください（`filename=report.name`）。拡張子がないと、受け取った人のパソコンがどのプログラムで開けばいいかわからなくなることがあります。
:::

:::warning[⚠️ よくある間違い]
ファイルが存在しないとき、`report.read_bytes()` は `FileNotFoundError` を投げます。添付する前に `report.exists()` で確認するか、全体を `try / except FileNotFoundError` で囲みましょう。
:::

:::example[📝 例題 1：添付ファイルを付ける]
**問題**：`output/summary.pdf` を添付ファイルとしてメールに付けなさい。

**手順**：

1. `Path(__file__).parent / "output" / "summary.pdf"` でファイルのパスを取得する。
2. `msg.add_attachment(path.read_bytes(), maintype="application", subtype="pdf", filename=path.name)` を呼び出す。

**解答**：

```python
from email.message import EmailMessage
from pathlib import Path

path = Path(__file__).parent / "output" / "summary.pdf"
msg = EmailMessage()
msg["Subject"] = "要約"
msg["From"] = "me@example.com"
msg["To"] = "me@example.com"
msg.set_content("添付ファイルをご覧ください")

msg.add_attachment(
    path.read_bytes(),
    maintype="application",
    subtype="pdf",
    filename=path.name,
)
```
:::

:::example[📝 例題 2：HTML 版を付ける]
**問題**：プレーンテキストの本文が「レポート完了」のメールに、`<p>レポート<strong>完了</strong></p>` という HTML 版を付けなさい。

**手順**：

1. `msg.set_content("レポート完了")`。
2. `msg.add_alternative("<p>レポート<strong>完了</strong></p>", subtype="html")`。

**解答**：

```python
from email.message import EmailMessage

msg = EmailMessage()
msg["Subject"] = "レポート"
msg["From"] = "me@example.com"
msg["To"] = "me@example.com"
msg.set_content("レポート完了")
msg.add_alternative("<p>レポート<strong>完了</strong></p>", subtype="html")
```
:::

:::quiz[🧠 小テスト 7-3]
**1. `EmailMessage` に添付ファイルを付けるには、どのメソッドを使いますか？**
- [x] `add_attachment`
- [ ] `add_file`
- [ ] `set_content`

**2. HTML 版の内容を付けるとき、`subtype` には何を入れますか？**
- [x] `"html"`
- [ ] `"text"`
- [ ] `"plain"`

**3. 添付ファイルを付ける前に、なぜファイルの存在を確認するのですか？**
- [x] ファイルが存在しないと `read_bytes()` が `FileNotFoundError` を投げるから
- [ ] 確認しないと送信できないから
- [ ] メール送信の決まりだから
:::

## 7-4 パスワードの安全とスケジュール実行の入門

**パスワードは絶対にプログラムの中に書かない**ようにします。正しい方法は**環境変数**（第 5 章で学びました）に置き、プログラムからは `os.environ.get()` で読み取ることです。

```python
import os

sender = os.environ.get("MAIL_USERNAME")
password = os.environ.get("MAIL_PASSWORD")
if not sender or not password:
    raise SystemExit("環境変数 MAIL_USERNAME と MAIL_PASSWORD を設定してください")
```

**定時実行を設定**して、ツールが毎日自動で動くようにしましょう。

- **Windows：タスク スケジューラ（Task Scheduler）**（グラフィック画面）
  1. スタートメニューで「タスク スケジューラ」を検索して開く。
  2. 右側の「基本タスクの作成」→ 名前を入力（例：`bitstudy 毎日の要約`）。
  3. トリガーで「毎日」を選び、時刻を設定（例：08:00）。
  4. 操作で「プログラムの開始」を選び、プログラムに Python の `python.exe` のパス、引数にスクリプトのフルパス、開始位置にスクリプトのあるフォルダーを入力。
  5. 完了したら一覧で右クリック →「実行」で一度テストする。
- **macOS**：「Automator（オートメーション）」でカレンダー通知のスクリプトを作るか、`launchd` の plist で設定します。ターミナルで `crontab -e` を使うこともできます。
- **Linux／macOS の cron**（任意）：

```bash
# 毎朝 8 時に実行（crontab -e にこの行を追加）
0 8 * * * cd /home/me/my_tools && /usr/bin/python3 daily_report.py
```

cron の 5 つの数字は、順に「分、時、日、月、曜日」です（`*` は「すべて」を表します）。`0 8 * * *` は毎日 08:00 という意味です。

:::tip[💡 ヒント]
スケジュール実行がうまくいかないいちばんの原因は「作業ディレクトリが違う」ことです。スクリプトの中のパスは必ず `Path(__file__).parent` から組み立て、現在の作業フォルダーに依存しないようにしましょう。
:::

:::warning[⚠️ よくある間違い]
スケジュール実行はバックグラウンドで動くため、環境変数がターミナルで設定したものと違うことがあります（特に Windows）。環境変数が読めないときは、システム環境変数（ユーザーレベル）で設定するか、スケジュール設定の中で指定しましょう。
:::

:::example[📝 例題 1：cron 式を読み解く]
**問題**：`30 7 * * 1` はいつ実行されますか。

**手順**：

1. 最初の数字 `30`：分。
2. 次の `7`：時（07:30）。
3. `*`：毎日、毎月。
4. 最後の `1`：月曜日。

**解答**：毎週月曜日の朝 07:30。
:::

:::example[📝 例題 2：アカウントとパスワードをコードの外へ出す]
**問題**：次のプログラムはパスワードをコードの中に書いています。環境変数から読み取るように書き換えなさい。

```python
password = "abcd efgh ijkl mnop"
```

**手順**：

1. `os` をインポートする。
2. `os.environ.get("MAIL_PASSWORD")` を使う。
3. `None` または空文字列かどうかを確認する。

**解答**：

```python
import os

password = os.environ.get("MAIL_PASSWORD")
if not password:
    raise SystemExit("環境変数 MAIL_PASSWORD を設定してください")
```
:::

:::try[🧪 やってみよう]
自分のメールアドレスで（2 段階認証を有効にしてアプリパスワードを生成するのを忘れずに）、7-2 節のサンプルを使って件名が「Python テストメール」のメールを自分宛てに送ってみましょう。成功したら、`MAIL_USERNAME` と `MAIL_PASSWORD` を環境変数に設定し、もう一度実行してプログラムから読めることを確認しましょう。
:::

:::challenge[🔥 チャレンジ]
`daily_report.py` を書きなさい：`output/report.csv` を読み込み（存在しなければメッセージを表示して終了）、そのファイルを添付ファイルとして自分に送る。件名には今日の日付を含める（`date.today().isoformat()` を使う）。送信に成功したときも失敗したときも、はっきりしたメッセージを表示すること。
:::

:::key[🔑 キーワード]
**SMTP**：メールを送るためのプロトコル。**SMTP サーバー／ポート**：たとえば `smtp.gmail.com:465`。**SSL／STARTTLS**：暗号化接続の方式。**アプリパスワード**：プログラムからのメール送信専用に生成したパスワード。**`smtplib`**：Python に組み込まれたメール送信モジュール。**`EmailMessage`**：メールの内容を組み立てるクラス。**`set_content`**：プレーンテキストの本文を設定する。**`add_alternative`**：HTML 版を追加する。**`add_attachment`**：添付ファイルを付ける。**スケジュール実行**：決めた時刻にプログラムを自動で実行させること（Windows のタスク スケジューラ、cron）。
:::

:::quiz[🧠 小テスト 7-4]
**1. なぜパスワードをコードの中に書いてはいけないのですか？**
- [x] コードが共有されたりアップロードされたりすると、パスワードが漏れるから
- [ ] コードが遅くなるから
- [ ] Python が対応していないから

**2. Windows でグラフィック画面から毎日の自動実行を設定するには、どのツールを使いますか？**
- [x] タスク スケジューラ
- [ ] コントロール パネル
- [ ] エクスプローラー

**3. cron の `0 8 * * *` は何を意味しますか？**
- [x] 毎日 08:00
- [ ] 1 時間に 8 回
- [ ] 8 日ごとに 1 回
:::

:::exam[🏆 章末テスト：第 7 章]
**1. メールを送る前に接続するのはどのサーバーですか？**
- [x] SMTP サーバー
- [ ] DNS サーバー
- [ ] ファイルサーバー

**2. Gmail の SMTP でよく使われるポートと暗号化方式は？**
- [x] 465、SSL
- [ ] 80、暗号化なし
- [ ] 22、SSH

**3. 次のうち、組み込みのメール送信モジュールはどれですか？**
- [x] `smtplib`
- [ ] `emailjs`
- [ ] `sendmail.py`

**4. メールの件名を設定するのはどの行ですか？**
- [x] `msg["Subject"] = "..."`
- [ ] `msg.subject("...")`
- [ ] `subject = "..."`

**5. SMTP サーバーへのログインを担当するメソッドはどれですか？**
- [x] `server.login(sender, password)`
- [ ] `server.auth(...)`
- [ ] `smtplib.login(...)`

**6. HTML コンテンツのメールを送りたいとき、呼び出すメソッドはどれですか？**
- [x] `add_alternative(..., subtype="html")`
- [ ] `set_html(...)`
- [ ] `add_html(...)`

**7. `msg.add_attachment(...)` の用途は何ですか？**
- [x] 添付ファイルを付ける
- [ ] 宛先を設定する
- [ ] メールを送信する

**8. パスワードを安全に保管する方法は次のどれですか？**
- [x] 環境変数に置き、プログラムから `os.environ.get()` で読み取る
- [ ] コードの変数に書く
- [ ] README に書く

**9. Windows で毎日スクリプトを自動実行するのに最も適したツールは？**
- [x] タスク スケジューラ
- [ ] メモ帳
- [ ] コマンド プロンプト

**10. スケジュール実行が失敗する最もよくある原因は？**
- [x] 作業ディレクトリやパスが手動実行のときと違う
- [ ] Python はスケジュール実行できない
- [ ] スケジュールは 1 回しか実行できない
:::
