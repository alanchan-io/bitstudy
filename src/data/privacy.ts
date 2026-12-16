export type PrivacySection = {
  heading: string;
  body: string[];
};

export type PrivacyDoc = {
  title: string;
  updated: string;
  intro: string;
  sections: PrivacySection[];
};

export const privacyContent: Record<'zh-hant' | 'zh-hans' | 'en' | 'ja', PrivacyDoc> = {
  'zh-hant': {
    title: '隱私權政策與資料說明',
    updated: '最後更新：2026-12-16',
    intro:
      '本頁說明「位元書房 BitStudy」在提供閱讀、匿名回饋、在線人數統計與可選登入功能時，會處理哪些資料、為什麼處理、保存多久，以及你可以如何要求查詢或刪除。',
    sections: [
      {
        heading: '1. 本站是什麼',
        body: [
          'BitStudy 是一個開放的電腦知識電子書庫，主要網站運行於 Cloudflare Workers（含 D1 資料庫），並提供 GitHub Pages 靜態鏡像作為備援。',
          '本頁所稱「本站」指主要網站；靜態鏡像沒有後端 API，不會收集匿名回饋、在線心跳或帳號資料，但你的瀏覽器仍可能在 localStorage 儲存主題、語言、收藏與閱讀進度（僅留在你的裝置）。',
        ],
      },
      {
        heading: '2. 我們處理哪些資料',
        body: [
          '匿名回饋：你透過章節頁的「建議修改／回報問題」提交內容時，我們會儲存章節路徑、回饋類型、內容文字、你選填的聯絡方式、經雜湊處理的 IP 位址（用於每日 100 則的防濫用限流，無法還原為原始 IP）與提交時間。用途是審閱並修正教材內容。',
          '在線人數心跳：頁面載入與可見時，瀏覽器會產生一組隨機訪客 ID（存在 localStorage）並傳送目前頁面路徑與時間給本站，用於站長後台顯示即時在線人數（5 分鐘內視為在線）。此資料不對外公開，不用於追蹤跨站行為。',
          '可選帳號功能（目前因尚未設定寄信服務而未啟用）：若日後啟用電子郵件驗證碼登入，本站會處理電子郵件（正規化後以 SHA-256 雜湊儲存、另存部分遮蔽提示）、顯示名稱、登入工作階段（HttpOnly Cookie `bs_session`）、驗證碼雜湊與用於限流的 IP 雜湊；登入後可同步讚、收藏與閱讀進度。',
          '僅存於你裝置的資料：主題、語言偏好、讚、收藏、閱讀進度、學習路徑進度與訪客 ID 存在瀏覽器的 localStorage，不會上傳（登入同步啟用且你登入時，讚、收藏、閱讀進度除外）。',
          '伺服器記錄：Cloudflare 與 GitHub Pages 可能依其政策記錄 IP 位址、瀏覽器 User-Agent、請求網址與時間等，用於安全防護與服務運作。',
        ],
      },
      {
        heading: '3. Cookie 與第三方服務',
        body: [
          '本站不使用廣告、第三方追蹤或分析 Cookie。唯一的 Cookie 是啟用登入功能後的 `bs_session`（HttpOnly、SameSite=Lax），用於維持登入狀態。',
          '第三方服務：Cloudflare（主機與資料庫）、GitHub Pages（靜態鏡像）；若日後啟用 Email 驗證碼登入，會使用 Resend 寄送驗證信。除此之外不會將你的資料提供給第三方用於行銷。',
        ],
      },
      {
        heading: '4. 保存期限',
        body: [
          '匿名回饋：保存在 D1 資料庫，直到站長處理完成或主動刪除；可能標記為已處理或垃圾，不會自動公開。',
          '在線心跳：同一訪客 ID 只保留最新一筆紀錄（以 visitor_id 覆蓋）；超過 5 分鐘的紀錄不再計入在線人數，仍可能留在資料庫中直到定期清理。',
          '登入資料（啟用後）：驗證碼 10 分鐘後失效；一般登入工作階段 30 天、站長後台工作階段 12 小時；登出會刪除對應工作階段。',
        ],
      },
      {
        heading: '5. 你的權利與選擇',
        body: [
          '你可以隨時在瀏覽器設定中清除本站的 localStorage，或使用「我的收藏」頁的「清除本裝置的資料」。',
          '若你想查詢、更正或刪除你曾提交的匿名回饋（可透過你填寫的聯絡方式或回饋內容辨識），請在各章節頁使用「建議修改／回報問題」提交請求並註明來意；站長審核後會處理。',
          '若不希望傳送在線心跳或回饋，你可以只使用 GitHub Pages 靜態鏡像閱讀全部內容；鏡像不執行任何回饋或心跳請求。',
        ],
      },
      {
        heading: '6. 兒童與未成年人',
        body: [
          '本站是一般電腦知識教材，並非專為兒童設計，不會刻意收集兒童的個人資料。若你是未成年人，請在家長或監護人同意與指導下使用本站及提交回饋。',
        ],
      },
      {
        heading: '7. 安全與變更',
        body: [
          '本站以 HTTPS 提供服務，管理後台僅限持有站長金鑰的人員使用；但任何網路服務都無法保證百分之百安全，請避免在回饋內容中填寫敏感個人資料（如身分證號、密碼、金融帳號）。',
          '本政策可能因功能變更而更新；重大變更會在本頁更新日期並於「關於」頁註明。使用本站即表示你了解以上資料處理方式。',
        ],
      },
    ],
  },
  'zh-hans': {
    title: '隐私权政策与数据说明',
    updated: '最后更新：2026-12-16',
    intro:
      '本页说明“位元书房 BitStudy”在提供阅读、匿名反馈、在线人数统计与可选登录功能时，会处理哪些数据、为什么处理、保存多久，以及你可以如何要求查询或删除。',
    sections: [
      {
        heading: '1. 本站是什么',
        body: [
          'BitStudy 是一个开放的电脑知识电子书库，主要网站运行于 Cloudflare Workers（含 D1 数据库），并提供 GitHub Pages 静态镜像作为备用。',
          '本页所称“本站”指主要网站；静态镜像没有后端 API，不会收集匿名反馈、在线心跳或账号数据，但你的浏览器仍可能在 localStorage 保存主题、语言、收藏与阅读进度（仅留在你的设备）。',
        ],
      },
      {
        heading: '2. 我们处理哪些数据',
        body: [
          '匿名反馈：你通过章节页的“建议修改／报告问题”提交内容时，我们会保存章节路径、反馈类型、内容文字、你选填的联系方式、经哈希处理的 IP 地址（用于每日 100 条的防滥用限流，无法还原为原始 IP）与提交时间。用途是审阅并修正教材内容。',
          '在线人数心跳：页面加载与可见时，浏览器会生成一组随机访客 ID（存在 localStorage）并传送目前页面路径与时间给本站，用于站长后台显示实时在线人数（5 分钟内视为在线）。此数据不对外公开，不用于追踪跨站行为。',
          '可选账号功能（目前因尚未设置发信服务而未启用）：若日后启用电子邮件验证码登录，本站会处理电子邮件（规范化后以 SHA-256 哈希保存、另存部分遮蔽提示）、显示名称、登录会话（HttpOnly Cookie `bs_session`）、验证码哈希与用于限流的 IP 哈希；登录后可同步赞、收藏与阅读进度。',
          '仅保存在你设备的数据：主题、语言偏好、赞、收藏、阅读进度、学习路径进度与访客 ID 存在浏览器的 localStorage，不会上传（登录同步启用且你登录时，赞、收藏、阅读进度除外）。',
          '服务器记录：Cloudflare 与 GitHub Pages 可能依其政策记录 IP 地址、浏览器 User-Agent、请求网址与时间等，用于安全防护与服务运行。',
        ],
      },
      {
        heading: '3. Cookie 与第三方服务',
        body: [
          '本站不使用广告、第三方追踪或分析 Cookie。唯一的 Cookie 是启用登录功能后的 `bs_session`（HttpOnly、SameSite=Lax），用于维持登录状态。',
          '第三方服务：Cloudflare（主机与数据库）、GitHub Pages（静态镜像）；若日后启用 Email 验证码登录，会使用 Resend 寄送验证信。除此之外不会将你的数据提供给第三方用于营销。',
        ],
      },
      {
        heading: '4. 保存期限',
        body: [
          '匿名反馈：保存在 D1 数据库，直到站长处理完成或主动删除；可能标记为已处理或垃圾，不会自动公开。',
          '在线心跳：同一访客 ID 只保留最新一条记录（以 visitor_id 覆盖）；超过 5 分钟的记录不再计入在线人数，仍可能留在数据库中直到定期清理。',
          '登录数据（启用后）：验证码 10 分钟后失效；一般登录会话 30 天、站长后台会话 12 小时；退出登录会删除对应会话。',
        ],
      },
      {
        heading: '5. 你的权利与选择',
        body: [
          '你可以随时在浏览器设置中清除本站的 localStorage，或使用“我的收藏”页的“清除本设备的数据”。',
          '若你想查询、更正或删除你曾提交的匿名反馈（可通过你填写的联系方式或反馈内容辨识），请在各章节页使用“建议修改／报告问题”提交请求并注明来意；站长审核后会处理。',
          '若不希望传送在线心跳或反馈，你可以只使用 GitHub Pages 静态镜像阅读全部内容；镜像不执行任何反馈或心跳请求。',
        ],
      },
      {
        heading: '6. 儿童与未成年人',
        body: [
          '本站是一般电脑知识教材，并非专为儿童设计，不会刻意收集儿童的个人数据。若你是未成年人，请在家属或监护人同意与指导下使用本站及提交反馈。',
        ],
      },
      {
        heading: '7. 安全与变更',
        body: [
          '本站以 HTTPS 提供服务，管理后台仅限持有站长密钥的人员使用；但任何网络服务都无法保证百分之百安全，请避免在反馈内容中填写敏感个人数据（如身份证号、密码、金融账号）。',
          '本政策可能因功能变更而更新；重大变更会在本页更新日期并于“关于”页注明。使用本站即表示你了解以上数据处理方式。',
        ],
      },
    ],
  },
  en: {
    title: 'Privacy Policy & Data Notice',
    updated: 'Last updated: 2026-12-16',
    intro:
      'This page explains what data “BitStudy” processes when you read, send anonymous feedback, use online-presence counting or optionally sign in — why we process it, how long we keep it, and how you can ask us to access or delete it.',
    sections: [
      {
        heading: '1. What this site is',
        body: [
          'BitStudy is an open library of computer-knowledge e-books. The main site runs on Cloudflare Workers with a D1 database, with a static GitHub Pages mirror as a fallback.',
          '“This site” on this page means the main site. The static mirror has no backend API and does not collect feedback, presence heartbeats or account data; your browser may still keep theme, language, saved books and reading progress in localStorage on your device only.',
        ],
      },
      {
        heading: '2. What data we process',
        body: [
          'Anonymous feedback: when you submit the “Suggest an edit / Report a problem” form on a chapter page, we store the chapter path, feedback type, message text, optional contact details you provide, a hashed IP address (used for the daily 100-submission anti-abuse limit; it cannot be turned back into the original IP) and the submission time. It is used to review and fix lesson content.',
          'Presence heartbeat: when a page loads or becomes visible, your browser generates a random visitor ID (stored in localStorage) and sends the current page path and time. It is used only for the owner dashboard’s online count (active within 5 minutes), is not shown publicly and is not used for cross-site tracking.',
          'Optional account features (currently disabled because no email service is configured): if email-code sign-in is enabled later, we process your email address (stored as a SHA-256 hash of the normalised address, plus a masked hint), display name, login session (HttpOnly `bs_session` cookie), hashed verification codes and a hashed IP for rate limiting; after signing in, likes, favourites and reading progress can sync.',
          'Data kept only on your device: theme, language preference, likes, favourites, reading progress, learning-path progress and visitor ID live in browser localStorage and are not uploaded (except likes, favourites and reading progress when sign-in sync is enabled and you are signed in).',
          'Server logs: Cloudflare and GitHub Pages may log IP address, browser User-Agent, request URL and time under their own policies for security and service operation.',
        ],
      },
      {
        heading: '3. Cookies and third-party services',
        body: [
          'This site uses no advertising, third-party tracking or analytics cookies. The only cookie is `bs_session` (HttpOnly, SameSite=Lax) after sign-in is enabled, used to keep you signed in.',
          'Third-party services: Cloudflare (hosting and database) and GitHub Pages (static mirror); if email-code sign-in is enabled later, Resend will be used to send verification emails. We do not give your data to third parties for marketing.',
        ],
      },
      {
        heading: '4. Retention',
        body: [
          'Anonymous feedback: kept in the D1 database until the site owner resolves or deletes it; it may be marked reviewed or spam and is never published automatically.',
          'Presence heartbeat: only the latest record per visitor ID is kept (overwritten by visitor_id). Records older than 5 minutes no longer count toward the online count but may remain in the database until periodic cleanup.',
          'Sign-in data (once enabled): verification codes expire after 10 minutes; normal sessions last 30 days and owner-dashboard sessions 12 hours; signing out deletes the matching session.',
        ],
      },
      {
        heading: '5. Your choices and rights',
        body: [
          'You can clear this site’s localStorage at any time in your browser settings, or use “Clear data on this device” on the My Library page.',
          'To access, correct or delete anonymous feedback you submitted (identifiable by the contact details or message you provided), send a request through the “Suggest an edit / Report a problem” form on any chapter page and explain what you need; the site owner will handle it after review.',
          'If you prefer not to send presence heartbeats or feedback, you can read everything on the GitHub Pages static mirror, which makes no feedback or heartbeat requests.',
        ],
      },
      {
        heading: '6. Children',
        body: [
          'This is a general computer-knowledge library, not a child-directed service, and we do not intentionally collect personal data from children. If you are a minor, please use the site and submit feedback with the consent and guidance of a parent or guardian.',
        ],
      },
      {
        heading: '7. Security and changes',
        body: [
          'The site is served over HTTPS and the admin dashboard is restricted to holders of the owner key. No online service can be guaranteed completely secure, so please do not put sensitive personal data (national ID numbers, passwords, bank details) in feedback messages.',
          'This policy may be updated as features change; material changes will update the date on this page and be noted on the About page. By using this site you acknowledge the data practices described above.',
        ],
      },
    ],
  },
  ja: {
    title: 'プライバシーポリシーとデータの説明',
    updated: '最終更新：2026-12-16',
    intro:
      'このページでは、「ビット書房 BitStudy」が閲覧・匿名フィードバック・オンライン人数の集計・任意ログインを提供する際に、どのようなデータを取り扱い、その目的・保存期間、閲覧や削除を求める方法について説明します。',
    sections: [
      {
        heading: '1. 当サイトについて',
        body: [
          'BitStudy はオープンなコンピューター知識の電子書庫です。メインサイトは Cloudflare Workers（D1 データベースを含む）で動作し、予備として GitHub Pages の静的ミラーを提供しています。',
          'このページでいう「当サイト」はメインサイトを指します。静的ミラーにはバックエンド API がなく、フィードバック・オンライン心拍・アカウントデータを収集しません。ただしテーマ・言語・保存・読書の進捗はお使いの端末の localStorage にのみ保存される場合があります。',
        ],
      },
      {
        heading: '2. 取り扱うデータ',
        body: [
          '匿名フィードバック：章ページの「編集を提案／問題を報告」から送信された場合、章のパス、種類、本文、任意で入力された連絡先、ハッシュ化した IP アドレス（1 日 100 件の乱用防止制限に使用。元の IP には戻せません）、送信日時を保存します。教材内容の確認と修正に利用します。',
          'オンライン心拍：ページの読み込み時や表示時に、ブラウザがランダムな訪問者 ID（localStorage に保存）を生成し、現在のページパスと時刻を送信します。運営者ダッシュボードの同時オンライン人数表示（5 分以内をオンラインとみなす）にのみ使用し、公開せず、サイトをまたぐ追跡には使いません。',
          '任意のアカウント機能（現在はメール送信サービス未設定のため無効）：将来メール認証コードログインを有効にした場合、メールアドレス（正規化後に SHA-256 でハッシュ化して保存し、一部伏せたヒントも保存）、表示名、ログインセッション（HttpOnly Cookie `bs_session`）、認証コードのハッシュ、制限用の IP ハッシュを処理します。ログイン後は「いいね」・保存・読書の進捗を同期できます。',
          '端末内のみのデータ：テーマ、言語設定、いいね、保存、読書の進捗、学習パスの進捗、訪問者 ID はブラウザの localStorage に保存され、アップロードされません（ログイン同期が有効でログイン中の場合は、いいね・保存・読書の進捗を除く）。',
          'サーバーログ：Cloudflare と GitHub Pages は、各社のポリシーに従い、セキュリティとサービス運用のため IP アドレス、User-Agent、リクエスト URL、時刻などを記録する場合があります。',
        ],
      },
      {
        heading: '3. Cookie と第三者サービス',
        body: [
          '当サイトは広告・第三者トラッキング・分析 Cookie を使用しません。唯一の Cookie は、ログイン機能の有効化後の `bs_session`（HttpOnly、SameSite=Lax）で、ログイン状態の維持に使います。',
          '第三者サービス：Cloudflare（ホスティングとデータベース）、GitHub Pages（静的ミラー）。将来メール認証コードログインを有効にする場合は Resend で認証メールを送信します。それ以外に、マーケティング目的でデータを第三者に提供することはありません。',
        ],
      },
      {
        heading: '4. 保存期間',
        body: [
          '匿名フィードバック：運営者が対応を完了するか削除するまで D1 データベースに保存されます。確認済み・スパムとして印を付けることはありますが、自動で公開されることはありません。',
          'オンライン心拍：同じ訪問者 ID については最新の 1 件のみ保存します（visitor_id で上書き）。5 分を過ぎた記録はオンライン人数に含まれませんが、定期的な整理までデータベースに残る場合があります。',
          'ログインデータ（有効化後）：認証コードは 10 分で失効、通常のセッションは 30 日、運営者ダッシュボードのセッションは 12 時間です。ログアウトすると対応するセッションを削除します。',
        ],
      },
      {
        heading: '5. 選択と権利',
        body: [
          'ブラウザの設定から当サイトの localStorage をいつでも削除できます。または「マイライブラリ」ページの「この端末のデータを消去」もご利用ください。',
          '送信した匿名フィードバックの開示・訂正・削除を希望される場合は、入力した連絡先や内容で特定できますので、いずれかの章ページの「編集を提案／問題を報告」からご希望を明記して送信してください。運営者が確認のうえ対応します。',
          'オンライン心拍やフィードバックの送信を望まない場合は、GitHub Pages の静的ミラーだけを利用してすべての内容を読めます。ミラーはフィードバックや心拍のリクエストを一切行いません。',
        ],
      },
      {
        heading: '6. 子ども・未成年者',
        body: [
          '当サイトは一般的なコンピューター知識の教材であり、子ども向けに設計されたものではありません。子どもの個人データを意図的に収集することはありません。未成年の方は保護者の同意と指導のもとで利用・送信してください。',
        ],
      },
      {
        heading: '7. セキュリティと変更',
        body: [
          '当サイトは HTTPS で提供し、管理画面は運営者キーを持つ者に限定しています。ただし、どんなオンラインサービスも完全な安全を保証できません。フィードバック本文に機密の個人情報（本人確認番号、パスワード、金融口座など）を書かないでください。',
          '本ポリシーは機能の変更に応じて更新されることがあります。重要な変更は本ページの更新日と「このサイトについて」ページに記載します。当サイトを利用することで、上記のデータの取り扱いを理解したものとみなします。',
        ],
      },
    ],
  },
};
