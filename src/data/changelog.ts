import type { Locale } from '../i18n/ui';

export interface ChangelogEntry {
  version: string;
  /** YYYY-MM-DD */
  date: string;
  title: Record<Locale, string>;
  items: Record<Locale, string[]>;
}

/** 網站更新日誌（最新在前）。 */
export const changelog: ChangelogEntry[] = [
  {
    version: 'v3.30',
    date: '2026-12-26',
    title: {
      'zh-hant': '新書《如何使用 AI》《AI Agent》《開源參與實戰》《開源維護》',
      'zh-hans': '新书《如何使用 AI》《AI Agent》《开源参与实战》《开源维护》',
      en: 'New books: How to Use AI, AI Agents, Contributing to Open Source & Maintaining Open Source',
      ja: '新刊『AI の使い方』『AIエージェント』『オープンソース貢献実戦』『オープンソースの維持管理』',
    },
    items: {
      'zh-hant': [
        '新書《如何使用 AI：提問、驗證與協作的方法》上架（10 章 × 4 語，L2）：建立正確心態、把需求問清楚、追問與拆解迭代、辨識幻覺與風險分級、交叉查證，最後把 AI 放進人機分工的工作流程並守住責任與隱私。',
        '新書《AI Agent：從聊天機器人到自主工作》上架（10 章 × 4 語，L2–L3）：Agent 的運作迴圈、工具呼叫與 MCP、記憶與上下文、系統提示與護欄、規劃與推理、多 Agent 協作、工作流整合、評測與安全，最後完成一個能自主完成任務的 Agent 專案。',
        '新書《開源參與實戰：從第一個 Pull Request 開始》上架（10 章 × 4 語，L2）：從心態、尋找新手議題、Fork 與本地環境、讀懂程式碼與貢獻指南、第一個修復、測試與 CI、Pull Request、程式碼審查、文件與翻譯等非程式碼貢獻，到持續參與。',
        '新書《開源維護：社群、版本與治理》上架（10 章 × 4 語，L3）：維護者的角色、專案文件與基礎建設、議題與 PR 分流、審查與品質把關、語意化版本與發布、CI/CD 自動化、安全與相依管理、社群經營、治理模型與可持續維護。',
        '書架由 17 本增至 21 本；學習路徑「AI 素養與應用」接上兩本 AI 新書，「後端與資料庫」接上兩本開源新書；四本書均有四語封面。',
      ],
      'zh-hans': [
        '新书《如何使用 AI：提问、验证与协作的方法》上架（10 章 × 4 语，L2）：建立正确心态、把需求问清楚、追问与拆解迭代、识别幻觉与风险分级、交叉查证，最后把 AI 放进人机分工的工作流程并守住责任与隐私。',
        '新书《AI Agent：从聊天机器人到自主工作》上架（10 章 × 4 语，L2–L3）：Agent 的运作循环、工具调用与 MCP、记忆与上下文、系统提示与护栏、规划与推理、多 Agent 协作、工作流整合、评测与安全，最后完成一个能自主完成任务的 Agent 项目。',
        '新书《开源参与实战：从第一个 Pull Request 开始》上架（10 章 × 4 语，L2）：从心态、寻找新手议题、Fork 与本地环境、读懂代码与贡献指南、第一个修复、测试与 CI、Pull Request、代码审查、文档与翻译等非代码贡献，到持续参与。',
        '新书《开源维护：社群、版本与治理》上架（10 章 × 4 语，L3）：维护者的角色、项目文档与基础设施、议题与 PR 分流、审查与质量把关、语义化版本与发布、CI/CD 自动化、安全与依赖管理、社群经营、治理模型与可持续维护。',
        '书架由 17 本增至 21 本；学习路径“AI 素养与应用”接上两本 AI 新书，“后端与数据库”接上两本开源新书；四本书均有四语封面。',
      ],
      en: [
        'New book: How to Use AI: Methods for Asking, Verifying, and Collaborating (10 chapters × 4 languages, L2): build the right mindset, frame requests clearly, iterate with follow-ups and decomposition, spot hallucinations and grade risks, cross-check facts, and finally place AI in a human–AI workflow while protecting accountability and privacy.',
        'New book: AI Agents: From Chatbots to Autonomous Work (10 chapters × 4 languages, L2–L3): the agent loop, tool calling and MCP, memory and context, system prompts and guardrails, planning and reasoning, multi-agent collaboration, workflow integration, evaluation and safety, ending with a capstone agent project.',
        'New book: Contributing to Open Source: From Your First Pull Request (10 chapters × 4 languages, L2): mindset, finding beginner issues, Fork and local setup, reading code and contribution guides, your first fix, tests and CI, Pull Requests, code review, non-code contributions such as docs and translation, and sustaining participation.',
        'New book: Maintaining Open Source: Community, Releases and Governance (10 chapters × 4 languages, L3): the maintainer role, project docs and foundation, issue and PR triage, review and quality gates, semantic versioning and releases, CI/CD automation, security and dependency management, community stewardship, governance models and sustainable maintenance.',
        'The shelf grows from 17 to 21 books; the AI Literacy & Practice path now continues into two AI books, and Back-end & Databases into two open-source books; all four have per-language covers.',
      ],
      ja: [
        '新刊『AI の使い方：質問・検証・協働の方法』を公開（10 章 × 4 言語、L2）：正しい心構え、要件を明確に伝える質問、追問と分解による反復、幻覚の見抜きとリスク分類、照合による検証、そして人間と AI の役割分担・責任・プライバシーまで。',
        '新刊『AIエージェント：チャットボットから自律的な仕事へ』を公開（10 章 × 4 言語、L2–L3）：エージェントのループ、ツール呼び出しと MCP、記憶とコンテキスト、システムプロンプトとガードレール、計画と推論、マルチエージェント協働、ワークフロー統合、評価と安全、最後に自律タスクを完成させる実践プロジェクト。',
        '新刊『オープンソース貢献実戦：最初の Pull Request から』を公開（10 章 × 4 言語、L2）：心構え、初心者向けイシューの探し方、Fork とローカル環境、コードと貢献ガイドの読み方、最初の修正、テストと CI、Pull Request、コードレビュー、ドキュメント・翻訳などの非コード貢献、継続的な参加まで。',
        '新刊『オープンソースの維持管理：コミュニティ・リリース・ガバナンス』を公開（10 章 × 4 言語、L3）：メンテナーの役割、プロジェクト文書と基盤、イシューと PR のトリアージ、レビューと品質管理、セマンティックバージョニングとリリース、CI/CD 自動化、セキュリティと依存管理、コミュニティ運営、ガバナンスモデル、持続可能な保守。',
        '書架は 17 冊から 21 冊へ。学習パス「AI リテラシーと活用」に AI 新刊 2 冊、「バックエンドとデータベース」にオープンソース新刊 2 冊を追加。4 冊とも 4 言語版カバー付き。',
      ],
    },
  },
  {
    version: 'v3.29',
    date: '2026-12-26',
    title: {
      'zh-hant': '新書《GitHub 入門》與《GitHub 進階》',
      'zh-hans': '新书《GitHub 入门》与《GitHub 进阶》',
      en: 'New books: Getting Started with GitHub & Advanced GitHub',
      ja: '新刊『GitHub 入門』と『GitHub 上級』',
    },
    items: {
      'zh-hant': [
        '新書《GitHub 入門：從個人主頁到第一次 Pull Request》上架（10 章 × 4 語，L2）：平台與 Git 的分別、帳號與個人主頁、儲存庫、Issue 與討論、Pull Request、Code Review、GitHub Pages、GitHub Actions、開源禮儀與 AI 使用披露、由學生到貢獻者。先修：《版本控制與 Git》。',
        '新書《GitHub 進階：自動化、協作與組織管理》上架（10 章 × 4 語，L3）：進階 Pull Request 與 Code Review、分支保護與 CODEOWNERS、Actions 深入、API 與自動化、Releases 與 Packages、Issues 與 Projects、安全、組織與團隊管理、Copilot 與 AI 輔助開發、維護開源社群。先修：《GitHub 入門》。',
        '書架由 15 本增至 17 本；學習路徑「後端與資料庫」接上兩本新書；兩本書均有四語封面。',
        '工具與網站指南擴充至 31 個工具並加入方向篩選；全部書本封面改為四語版本；首頁加入福澤諭吉名言。',
      ],
      'zh-hans': [
        '新书《GitHub 入门：从个人主页到第一次 Pull Request》上架（10 章 × 4 语，L2）：平台与 Git 的区别、账号与个人主页、仓库、Issue 与讨论、Pull Request、Code Review、GitHub Pages、GitHub Actions、开源礼仪与 AI 使用披露、从学生到贡献者。先修：《版本控制与 Git》。',
        '新书《GitHub 进阶：自动化、协作与组织管理》上架（10 章 × 4 语，L3）：进阶 Pull Request 与 Code Review、分支保护与 CODEOWNERS、Actions 深入、API 与自动化、Releases 与 Packages、Issues 与 Projects、安全、组织与团队管理、Copilot 与 AI 辅助开发、维护开源社区。先修：《GitHub 入门》。',
        '书架由 15 本增至 17 本；学习路径“后端与数据库”接上两本新书；两本书均有四语封面。',
        '工具与网站指南扩充至 31 个工具并加入方向筛选；全部书籍封面改为四语版本；首页加入福泽谕吉名言。',
      ],
      en: [
        'New book: Getting Started with GitHub: From Your Profile to Your First Pull Request (10 chapters × 4 languages, L2): GitHub vs Git, accounts and profiles, repositories, Issues and Discussions, Pull Requests, Code Review, GitHub Pages, GitHub Actions, open-source etiquette and AI disclosure, and the path from student to contributor. Prerequisite: Version Control with Git.',
        'New book: Advanced GitHub: Automation, Collaboration and Organization Management (10 chapters × 4 languages, L3): advanced Pull Requests and Code Review, branch protection and CODEOWNERS, GitHub Actions in depth, the GitHub API and automation, Releases and Packages, Issues and Projects, security, organization and team management, Copilot and AI-assisted development, and maintaining an open-source community. Prerequisite: Getting Started with GitHub.',
        'The shelf grows from 15 to 17 books; the Back-end & Databases path now continues into both new books; both have per-language covers.',
        'The tools guide now lists 31 tools with a track filter; every book cover now comes in four language versions; a Yukichi Fukuzawa quote joins the home page.',
      ],
      ja: [
        '新刊『GitHub 入門：プロフィールから最初の Pull Request まで』を公開（10 章 × 4 言語、L2）：GitHub と Git の違い、アカウントとプロフィール、リポジトリ、Issue と Discussion、Pull Request、Code Review、GitHub Pages、GitHub Actions、オープンソースのマナーと AI 利用の開示、学生からコントリビューターへ。前提：『バージョン管理と Git』。',
        '新刊『GitHub 上級：自動化・協働・組織管理』を公開（10 章 × 4 言語、L3）：応用 Pull Request と Code Review、ブランチ保護と CODEOWNERS、Actions 詳細、API と自動化、Releases と Packages、Issues と Projects、セキュリティ、組織とチーム管理、Copilot と AI 支援開発、オープンソースコミュニティの運営。前提：『GitHub 入門』。',
        '書架は 15 冊から 17 冊へ。学習パス「バックエンドとデータベース」に新刊 2 冊を追加。どちらも 4 言語版カバー付き。',
        'ツールガイドは 31 ツール＋分野フィルターに拡充。全書籍のカバーが 4 言語版になり、ホームに福沢諭吉の言葉を追加。',
      ],
    },
  },
  {
    version: 'v3.28',
    date: '2026-12-17',
    title: {
      'zh-hant': '網站收尾：書架定案，移除未出版的規劃',
      'zh-hans': '网站收尾：书架定案，移除未出版的规划',
      en: 'Site wrap-up: the shelf is final, unpublished plans removed',
      ja: 'サイトの総仕上げ：書架を確定し、未公開の計画を削除',
    },
    items: {
      'zh-hant': [
        '專案收尾：網站目前收錄 15 本書（7 個方向、4 個等級、4 種語言），不再顯示尚未出版的書目。',
        '方向頁移除「規劃中書目」清單與統計，改為只顯示已上線的冊數。',
        '學習路徑只保留已上架的書；尚未上架的步驟已移除。',
        '移除 5 個沒有書本的方向（作業系統與檔案管理、網路與網際網路、軟體應用與生產力、系統管理與雲端、電腦科學核心），首頁與書庫改為 7 個方向。',
        '清理未出版的書單、路線圖與功能待辦等規劃文件。',
      ],
      'zh-hans': [
        '项目收尾：网站目前收录 15 本书（7 个方向、4 个等级、4 种语言），不再显示尚未出版的书目。',
        '方向页移除“规划中书目”清单与统计，改为只显示已上线的册数。',
        '学习路径只保留已上架的书；尚未上架的步骤已移除。',
        '移除 5 个没有书籍的方向（操作系统与文件管理、网络与互联网、软件应用与生产力、系统管理与云、计算机科学核心），首页与书库改为 7 个方向。',
        '清理未出版的书单、路线图与功能待办等规划文件。',
      ],
      en: [
        'Project wrap-up: the site now presents 15 books across 7 tracks, 4 levels and 4 languages, with no more listings of unpublished titles.',
        'Track pages no longer show a “planned titles” list or count; they now show only how many published books the track has.',
        'Learning paths now include only published books; steps without a book have been removed.',
        'Removed the 5 tracks that had no books (Operating Systems & Files, Networks & the Internet, Software & Productivity, Sysadmin & Cloud, Computer Science Core); the home page and library now list 7 tracks.',
        'Removed the planning documents for unpublished books and future features.',
      ],
      ja: [
        'プロジェクトの総仕上げ：現在 15 冊（7 分野・4 レベル・4 言語）を公開し、未公開の書名は表示しなくなりました。',
        '分野ページから「計画中の書名」の一覧と統計を外し、公開済みの冊数のみを表示します。',
        '学習パスのステップは公開済みの本のみになり、未公開のステップを削除しました。',
        '本のない 5 分野（オペレーティングシステムとファイル管理、ネットワークとインターネット、ソフトウェアと生産性、システム管理とクラウド、コンピュータサイエンスの核心）を削除し、ホームと書籍一覧は 7 分野になりました。',
        '未公開の書単・ロードマップ・機能バックログなどの計画文書を削除しました。',
      ],
    },
  },
  {
    version: 'v3.27',
    date: '2026-12-17',
    title: {
      'zh-hant': '新書《大型語言模型與生成式 AI》',
      'zh-hans': '新书《大型语言模型与生成式 AI》',
      en: 'New book: Large Language Models & Generative AI',
      ja: '新刊『大規模言語モデルと生成 AI』',
    },
    items: {
      'zh-hant': [
        '新書《大型語言模型與生成式 AI》上架（10 章 × 4 語，L2）：大型語言模型是什麼 → 分詞、詞向量與上下文 → Transformer 與注意力 → 預訓練與對齊 → 提示工程 → 檢索增強與工具呼叫 → 文字生圖（擴散模型）→ 語音、影片與多模態 → 幻覺、偏誤與評測 → 提示注入、安全與模型生態（含 API 範例）。',
        '每節 2 個例題與小測、章末大測 10 題，每題附「解析」。',
        '先修：《AI 是什麼：不用數學也能懂》；書本歸入「人工智慧與新科技」方向（type: ai）；學習路徑「AI 素養與應用」第 2 步接上本書。',
        '新增封面 `covers/llm-generative-ai.svg`。',
      ],
      'zh-hans': [
        '新书《大型语言模型与生成式 AI》上架（10 章 × 4 语，L2）：大型语言模型是什么 → 分词、词向量与上下文 → Transformer 与注意力 → 预训练与对齐 → 提示工程 → 检索增强与工具调用 → 文字生图（扩散模型）→ 语音、影片与多模态 → 幻觉、偏差与评测 → 提示注入、安全与模型生态（含 API 示例）。',
        '每节 2 个例题与小测、章末大测 10 题，每题附“解析”。',
        '先修：《AI 是什么：不用数学也能懂》；本书归入“人工智能与新科技”方向（type: ai）；学习路径“AI 素养与应用”第 2 步接上本书。',
        '新增封面 `covers/llm-generative-ai.svg`。',
      ],
      en: [
        'New book: Large Language Models & Generative AI (10 chapters × 4 languages, L2): what a large language model is → tokens, embeddings and context → Transformers and attention → pre-training and alignment → prompt engineering → retrieval augmentation and tool calling → text-to-image (diffusion models) → speech, video and multimodality → hallucination, bias and evaluation → prompt injection, safety and the model ecosystem (with an API example).',
        'Two worked examples and a quiz in every section, a 10-question exam at the end of each chapter, and an explanation for every question.',
        'Prerequisite: What Is AI?; filed under the AI & Emerging Tech track (type: ai); it is now step 2 of the AI Literacy & Practice path.',
        'New cover art: `covers/llm-generative-ai.svg`.',
      ],
      ja: [
        '新刊『大規模言語モデルと生成 AI』（10 章 × 4 言語、L2）を公開：大規模言語モデルとは何か → トークン化・単語ベクトル・文脈 → Transformer とアテンション → 事前訓練とアラインメント → プロンプトエンジニアリング → 検索拡張とツール呼び出し → テキストからの画像生成（拡散モデル）→ 音声・動画・マルチモーダル → 幻覚・バイアス・評価 → プロンプトインジェクション・安全・モデル生態系（API の例付き）。',
        '各節に例題 2 題と小テスト、章末に大テスト 10 題、各問には「解説」付き。',
        '前提：『AI とは何か：数学なしでわかる』。分類は「人工知能と新技術」の方向（type: ai）。学習パス「AI リテラシーと活用」の第 2 ステップに本書を接続。',
        '表紙 `covers/llm-generative-ai.svg` を追加しました。',
      ],
    },
  },
  {
    version: 'v3.26',
    date: '2026-12-17',
    title: {
      'zh-hant': '新書《加密與網路安全：對稱、非對稱、雜湊與 VPN》',
      'zh-hans': '新书《加密与网络安全：对称、非对称、哈希与 VPN》',
      en: 'New book: Cryptography & Network Security',
      ja: '新刊『暗号とネットワークセキュリティ』',
    },
    items: {
      'zh-hant': [
        '新書《加密與網路安全：對稱、非對稱、雜湊與 VPN》上架（10 章 × 4 語，L2）：威脅模型與古典密碼 → 對稱式加密（AES 與區塊模式）→ 金鑰交換（Diffie–Hellman）→ 公開金鑰密碼學（RSA 與橢圓曲線）→ 雜湊與密碼儲存 → 數位簽章與憑證 → TLS 與 HTTPS → Wi-Fi 安全（WEP、WPA2、WPA3）→ VPN 與 WireGuard → 實務、金鑰管理與後量子密碼。',
        '每節 2 個例題與小測、章末大測 10 題，每題附「解析」。',
        '書本歸入「資訊安全與隱私」方向（type: security）；學習路徑「資安入門到實務」第 2 步接上本書；先修：無。',
        '新增封面 `covers/cryptography-network-security.svg`。',
      ],
      'zh-hans': [
        '新书《加密与网络安全：对称、非对称、哈希与 VPN》上架（10 章 × 4 语，L2）：威胁模型与古典密码 → 对称加密（AES 与分组模式）→ 密钥交换（Diffie–Hellman）→ 公钥密码学（RSA 与椭圆曲线）→ 哈希与密码存储 → 数字签名与证书 → TLS 与 HTTPS → Wi-Fi 安全（WEP、WPA2、WPA3）→ VPN 与 WireGuard → 实务、密钥管理与后量子密码。',
        '每节 2 个例题与小测、章末大测 10 题，每题附“解析”。',
        '本书归入“信息安全与隐私”方向（type: security）；学习路径“安全入门到实务”第 2 步接上本书；先修：无。',
        '新增封面 `covers/cryptography-network-security.svg`。',
      ],
      en: [
        'New book: Cryptography & Network Security: Symmetric, Asymmetric, Hashing and VPNs (10 chapters × 4 languages, L2): threat models and classical ciphers → symmetric encryption (AES and block modes) → key exchange (Diffie–Hellman) → public-key cryptography (RSA and elliptic curves) → hashing and password storage → digital signatures and certificates → TLS and HTTPS → Wi-Fi security (WEP, WPA2, WPA3) → VPNs and WireGuard → cryptography in practice, key management and post-quantum cryptography.',
        'Two worked examples and a quiz in every section, a 10-question exam at the end of each chapter, and an explanation for every question.',
        'Filed under the Security & Privacy track (type: security); it is now step 2 of the Security: Basics to Practice path, with no prerequisites.',
        'New cover art: `covers/cryptography-network-security.svg`.',
      ],
      ja: [
        '新刊『暗号とネットワークセキュリティ：対称暗号・非対称暗号・ハッシュ・VPN』（10 章 × 4 言語、L2）を公開：脅威モデルと古典暗号 → 対称暗号（AES とブロックモード）→ 鍵交換（Diffie–Hellman）→ 公開鍵暗号（RSA と楕円曲線）→ ハッシュとパスワード保存 → デジタル署名と証明書 → TLS と HTTPS → Wi-Fi の安全性（WEP・WPA2・WPA3）→ VPN と WireGuard → 実務・鍵管理・ポスト量子暗号。',
        '各節に例題 2 題と小テスト、章末に大テスト 10 題、各問には「解説」付き。',
        '「情報セキュリティとプライバシー」の方向（type: security）に分類。学習パス「セキュリティ入門から実践まで」の第 2 ステップに本書を接続。前提知識は不要です。',
        '表紙 `covers/cryptography-network-security.svg` を追加しました。',
      ],
    },
  },
  {
    version: 'v3.25',
    date: '2026-12-17',
    title: {
      'zh-hant': '新書《什麼是網站：第一個 HTML/CSS 頁面》',
      'zh-hans': '新书《什么是网站：第一个 HTML/CSS 页面》',
      en: 'New book: What Is a Website? Your First HTML/CSS Page',
      ja: '新刊『Web サイトとは何か：はじめての HTML/CSS ページ』',
    },
    items: {
      'zh-hant': [
        '新書《什麼是網站：第一個 HTML/CSS 頁面》上架（10 章 × 4 語，L1）：網站與網頁 → 第一個 HTML 頁面 → 文字與清單 → 連結與圖片 → 表格與語意標籤 → CSS 入門 → 盒子模型 → Flexbox 與 Grid 版面 → 響應式設計 → 實作專案：個人作品集首頁。',
        '從用記事本寫出第一個 HTML 檔開始，逐步學會標籤、屬性、相對路徑與語意標籤；再用 CSS 的顏色、字體、盒子模型、Flexbox／Grid 與 media query，做出一頁在手機上也好看的作品集。',
        '每節 2 個例題與小測、章末大測 10 題，每題附「解析」。',
        '書本歸入「網頁與應用開發」方向（type: devdata）；學習路徑「網頁前端工程師」第 1 步接上本書；先修：無。',
        '新增封面 `covers/what-is-a-website.svg`。',
      ],
      'zh-hans': [
        '新书《什么是网站：第一个 HTML/CSS 页面》上架（10 章 × 4 语，L1）：网站与网页 → 第一个 HTML 页面 → 文字与清单 → 链接与图片 → 表格与语义标签 → CSS 入门 → 盒子模型 → Flexbox 与 Grid 布局 → 响应式设计 → 实战项目：个人作品集首页。',
        '从用记事本写出第一个 HTML 文件开始，逐步学会标签、属性、相对路径与语义标签；再用 CSS 的颜色、字体、盒子模型、Flexbox／Grid 与 media query，做出一页在手机上也很漂亮的作品集。',
        '每节 2 个例题与小测、章末大测 10 题，每题附“解析”。',
        '本书归入“网页与应用开发”方向（type: devdata）；学习路径“网页前端工程师”第 1 步接上本书；先修：无。',
        '新增封面 `covers/what-is-a-website.svg`。',
      ],
      en: [
        'New book: What Is a Website? Your First HTML/CSS Page (10 chapters × 4 languages, L1): websites and web pages → your first HTML page → text and lists → links and images → tables and semantic tags → CSS basics → the box model → Flexbox and Grid layout → responsive design → a hands-on project: a personal portfolio home page.',
        'Starting from writing your first HTML file in Notepad, you learn tags, attributes, relative paths and semantic markup step by step, then use CSS colour, fonts, the box model, Flexbox/Grid and media queries to build a portfolio page that looks good on a phone too.',
        'Two worked examples and a quiz in every section, a 10-question exam at the end of each chapter, and an explanation for every question.',
        'Filed under the Web & App Development track (type: devdata); it is now step 1 of the Front-end Web Developer path, with no prerequisites.',
        'New cover art: `covers/what-is-a-website.svg`.',
      ],
      ja: [
        '新刊『Web サイトとは何か：はじめての HTML/CSS ページ』（10 章 × 4 言語、L1）を公開：Web サイトと Web ページ → はじめての HTML ページ → 文字とリスト → リンクと画像 → 表と意味付けタグ → CSS 入門 → ボックスモデル → Flexbox と Grid のレイアウト → レスポンシブデザイン → 実践プロジェクト：個人ポートフォリオのトップページ。',
        'メモ帳で最初の HTML ファイルを書くところから始め、タグ・属性・相対パス・意味付けタグを順に学びます。続いて CSS の色・フォント・ボックスモデル・Flexbox／Grid・メディアクエリを使って、スマートフォンでも見やすいポートフォリオページを作ります。',
        '各節に例題 2 題と小テスト、章末に大テスト 10 題、各問には「解説」付き。',
        '「Web とアプリ開発」の方向（type: devdata）に分類。学習パス「フロントエンドエンジニア」の第 1 ステップに本書を接続。前提知識は不要です。',
        '表紙 `covers/what-is-a-website.svg` を追加しました。',
      ],
    },
  },
  {
    version: 'v3.24',
    date: '2026-12-17',
    title: {
      'zh-hant': '新書《用 AI 工具提升工作效率》與《拆開一台電腦：零件總覽》',
      'zh-hans': '新书《用 AI 工具提升工作效率》与《拆开一台电脑：零件总览》',
      en: 'New books: Boost Your Productivity with AI Tools & Inside a PC: A Tour of the Parts',
      ja: '新刊『AI ツールで仕事の効率を上げる』『パソコンの中身：部品の全体像』',
    },
    items: {
      'zh-hant': [
        '新書《用 AI 工具提升工作效率》上架（10 章 × 4 語，L1）：認識 AI 工具 → 提示詞基本功 → 摘要與閱讀長文件 → 寫信、回覆與報告 → 試算表、公式與資料整理 → 簡報大綱、投影片與講稿 → 圖片與視覺素材 → 會議紀錄與逐字稿 → 查資料與事實查核 → 工作流、隱私與 30 天導入計畫。',
        '新書《拆開一台電腦：零件總覽》上架（10 章 × 4 語，L1）：先看電腦裡有什麼 → CPU → 主機板 → 記憶體 → 硬碟與固態硬碟 → 顯示卡與螢幕 → 電源、機殼與散熱 → 連接埠與周邊 → 筆電、手機與迷你電腦的零件 → 看懂規格、升級與選購。',
        '每節 2 個例題與小測、章末大測 10 題，每題附「解析」。',
        '《用 AI 工具提升工作效率》歸入「人工智慧與新科技」方向（type: ai），學習路徑「AI 素養與應用」第 2 步；《拆開一台電腦：零件總覽》歸入「硬體與電腦組成」方向（type: systems），學習路徑「硬體 DIY 玩家」第 1 步。',
        '新增封面 `covers/ai-tools-productivity.svg`、`covers/inside-a-pc.svg`。',
      ],
      'zh-hans': [
        '新书《用 AI 工具提升工作效率》上架（10 章 × 4 语，L1）：认识 AI 工具 → 提示词基本功 → 摘要与阅读长文档 → 写信、回复与报告 → 电子表格、公式与资料整理 → 演示文稿大纲、幻灯片与讲稿 → 图片与视觉素材 → 会议记录与逐字稿 → 查资料与事实核查 → 工作流、隐私与 30 天导入计划。',
        '新书《拆开一台电脑：零件总览》上架（10 章 × 4 语，L1）：先看电脑里有什么 → CPU → 主板 → 内存 → 硬盘与固态硬盘 → 显卡与屏幕 → 电源、机箱与散热 → 接口与外设 → 笔记本、手机与迷你电脑的零件 → 读懂规格、升级与选购。',
        '每节 2 个例题与小测、章末大测 10 题，每题附“解析”。',
        '《用 AI 工具提升工作效率》归入“人工智能与新科技”方向（type: ai），学习路径“AI 素养与应用”第 2 步；《拆开一台电脑：零件总览》归入“硬件与电脑组成”方向（type: systems），学习路径“硬件 DIY 玩家”第 1 步。',
        '新增封面 `covers/ai-tools-productivity.svg`、`covers/inside-a-pc.svg`。',
      ],
      en: [
        'New book: Boost Your Productivity with AI Tools (10 chapters × 4 languages, L1): getting to know AI tools → prompt basics → summarising and reading long documents → emails, replies and reports → spreadsheets, formulas and tidy data → presentation outlines, slides and speaker notes → images and visual assets → meeting notes and transcripts → research and fact-checking → workflows, privacy and a 30-day adoption plan.',
        'New book: Inside a PC: A Tour of the Parts (10 chapters × 4 languages, L1): a tour of what is inside a computer → CPU → motherboard → memory → hard drives and SSDs → graphics cards and monitors → power supply, case and cooling → ports and peripherals → the parts inside laptops, phones and mini PCs → reading specs, upgrading and buying.',
        'Two worked examples and a quiz in every section, a 10-question exam at the end of each chapter, and an explanation for every question.',
        'Boost Your Productivity with AI Tools is filed under the AI & Emerging Tech track (type: ai) and is step 2 of the AI Literacy & Practice path; Inside a PC is filed under the Hardware track (type: systems) and is step 1 of the Hardware DIY path.',
        'New cover art: `covers/ai-tools-productivity.svg` and `covers/inside-a-pc.svg`.',
      ],
      ja: [
        '新刊『AI ツールで仕事の効率を上げる』（10 章 × 4 言語、L1）：AI ツールを知る → プロンプトの基本 → 長い文書の要約と読解 → メール・返信・レポート → 表計算・数式・データ整理 → プレゼンの構成・スライド・原稿 → 画像とビジュアル素材 → 会議メモと文字起こし → 調べものとファクトチェック → 仕事の流れ・プライバシー・30 日導入計画。',
        '新刊『パソコンの中身：部品の全体像』（10 章 × 4 言語、L1）：パソコンの部品を見渡す → CPU → マザーボード → メモリ → ハードディスクと SSD → グラフィックカードとモニター → 電源・ケース・冷却 → ポートと周辺機器 → ノートパソコン・スマートフォン・ミニ PC の部品 → スペックの読み方・アップグレード・購入。',
        '各節に例題 2 題と小テスト、章末に大テスト 10 題、各問には「解説」付き。',
        '『AI ツールで仕事の効率を上げる』は「人工知能と新技術」の方向（type: ai）で学習パス「AI リテラシーと活用」の第 2 ステップ、『パソコンの中身：部品の全体像』は「ハードウェアとパソコンの仕組み」の方向（type: systems）で学習パス「ハードウェア自作派」の第 1 ステップです。',
        '表紙 `covers/ai-tools-productivity.svg` と `covers/inside-a-pc.svg` を追加しました。',
      ],
    },
  },
  {
    version: 'v3.23',
    date: '2026-12-16',
    title: {
      'zh-hant': '新書《SQL 與關聯式資料庫》',
      'zh-hans': '新书《SQL 与关系型数据库》',
      en: 'New book: SQL & Relational Databases',
      ja: '新刊『SQL とリレーショナルデータベース』',
    },
    items: {
      'zh-hant': [
        '新書《SQL 與關聯式資料庫》上架（10 章 × 4 語，L2）：資料庫是什麼 → 建立資料表與寫入資料 → 條件篩選與排序 → 函式、彙總與分組 → 用 JOIN 串起多張表 → 子查詢、CTE 與檢視表 → 新增、修改、刪除與交易 → 資料表設計與正規化 → 索引、效能與 SQL 注入 → 實戰專案：書店資料庫。',
        '以 SQLite 為主要練習環境（並說明 MySQL／PostgreSQL 的差異）；範例資料庫「書香書店」的五張表貫穿全書，範例 SQL 皆可實際執行。',
        '每節 2 個例題與小測、章末大測 10 題，每題附「解析」。',
        '書本歸入「資料與資料庫」方向（type: devdata）；學習路徑「後端與資料庫」第 4 步接上本書；先修：無。',
        '新增封面 `covers/sql-relational-databases.svg`。',
      ],
      'zh-hans': [
        '新书《SQL 与关系型数据库》上架（10 章 × 4 语，L2）：数据库是什么 → 建立数据表与写入数据 → 条件筛选与排序 → 函数、汇总与分组 → 用 JOIN 串起多张表 → 子查询、CTE 与视图 → 新增、修改、删除与事务 → 数据表设计与规范化 → 索引、性能与 SQL 注入 → 实战项目：书店数据库。',
        '以 SQLite 为主要练习环境（并说明 MySQL／PostgreSQL 的差异）；示例数据库「书香书店」的五张表贯穿全书，示例 SQL 皆可实际执行。',
        '每节 2 个例题与小测、章末大测 10 题，每题附“解析”。',
        '本书归入“数据与数据库”方向（type: devdata）；学习路径“后端与数据库”第 4 步接上本书；先修：无。',
        '新增封面 `covers/sql-relational-databases.svg`。',
      ],
      en: [
        'New book: SQL & Relational Databases (10 chapters × 4 languages, L2): what a database is → creating tables and writing data → filtering and sorting → functions, aggregates and grouping → joining tables → subqueries, CTEs and views → inserting, updating, deleting and transactions → schema design and normalisation → indexes, performance and SQL injection → a hands-on bookstore database project.',
        'Practice is done in SQLite (with notes on MySQL / PostgreSQL differences); one sample bookstore database of five tables runs through the whole book, and every SQL example can actually be executed.',
        'Two worked examples and a quiz in every section, a 10-question exam at the end of each chapter, and an explanation for every question.',
        'Filed under the Data & Databases track (type: devdata); it is now step 4 of the Back-end & Databases path, with no prerequisites.',
        'New cover art: `covers/sql-relational-databases.svg`.',
      ],
      ja: [
        '新刊『SQL とリレーショナルデータベース』（10 章 × 4 言語、L2）を公開：データベースとは何か → テーブルの作成とデータの書き込み → 条件による絞り込みと並べ替え → 関数・集計・グループ化 → JOIN で複数のテーブルをつなぐ → サブクエリ・CTE・ビュー → 追加・更新・削除とトランザクション → テーブル設計と正規化 → インデックス・性能・SQL インジェクション → 実践プロジェクト：書店データベース。',
        '演習は主に SQLite で行い（MySQL／PostgreSQL との違いも解説）、5 つのテーブルからなる書店のサンプルデータベースを全巻で一貫して使います。サンプルの SQL はすべて実際に実行できます。',
        '各節に例題 2 題と小テスト、章末に大テスト 10 題、各問には「解説」付き。',
        '「データとデータベース」の方向（type: devdata）に分類。学習パス「バックエンドとデータベース」の第 4 ステップに本書を接続。前提知識は不要です。',
        '表紙 `covers/sql-relational-databases.svg` を追加しました。',
      ],
    },
  },
  {
    version: 'v3.20',
    date: '2026-12-16',
    title: {
      'zh-hant': '新書《AI 是什麼：不用數學也能懂》',
      'zh-hans': '新书《AI 是什么：不用数学也能懂》',
      en: 'New book: What Is AI? — No Math Required',
      ja: '新刊『AI とは何か：数学なしでわかる』',
    },
    items: {
      'zh-hant': [
        '新書《AI 是什麼：不用數學也能懂》上架（10 章 × 4 語，L1，不需要任何數學公式）：從生活裡認出 AI、規則式程式與機器學習的差別、資料如何變成答案、分類與預測、模型與訓練、神經網路與深度學習、生成式 AI 與大型語言模型、偏誤與幻覺等限制，最後談怎麼和 AI 一起工作。',
        '每節至少 2 個例題與小測，每題附「解析」；章末大測 10 題。',
        '書本歸入「人工智慧與新科技」方向（type: ai）；學習路徑「AI 素養與應用」第 1 步接上本書；先修：無。',
        '新增封面 `covers/what-is-ai.svg`。',
      ],
      'zh-hans': [
        '新书《AI 是什么：不用数学也能懂》上架（10 章 × 4 语，L1，不需要任何数学公式）：从生活里认出 AI、规则式程序与机器学习的差别、数据如何变成答案、分类与预测、模型与训练、神经网络与深度学习、生成式 AI 与大语言模型、偏差与幻觉等限制，最后谈怎么和 AI 一起工作。',
        '每节至少 2 个例题与小测，每题附“解析”；章末大测 10 题。',
        '本书归入“人工智能与新科技”方向（type: ai）；学习路径“AI 素养与应用”第 1 步接上本书；先修：无。',
        '新增封面 `covers/what-is-ai.svg`。',
      ],
      en: [
        'New book: What Is AI? — No Math Required (10 chapters × 4 languages, L1, no math): recognizing AI in everyday life, rule-based programs versus machine learning, how data becomes answers, classification and prediction, models and training, a plain-language look at neural networks and deep learning, generative AI and large language models, the limits of AI (bias, hallucination, privacy), and how to work with AI.',
        'Every section has at least two worked examples and a quiz, every question includes an explanation shown after you check your answer, and each chapter ends with a 10-question exam.',
        'Filed under the AI & Emerging Tech track (type: ai); it is now step 1 of the AI Literacy & Practice path, with no prerequisites.',
        'New cover art: `covers/what-is-ai.svg`.',
      ],
      ja: [
        '新刊『AI とは何か：数学なしでわかる』（10 章 × 4 言語、L1、数式は一切不要）を公開：身近なところで AI を見つけることから始め、ルール型プログラムと機械学習の違い、データが答えに変わる仕組み、分類と予測、モデルと訓練、ニューラルネットワークと深層学習、生成 AI と大規模言語モデル、バイアスやハルシネーションなどの限界、そして AI との付き合い方までを解説します。',
        '各節に例題 2 題以上と小テスト、各問には答え合わせ後に表示される「解説」付き。章末に大テスト 10 題。',
        '「人工知能と新しいテクノロジー」の方向（type: ai）に分類。学習パス「AI リテラシーと活用」の第 1 ステップに本書を接続。前提知識は不要です。',
        '表紙 `covers/what-is-ai.svg` を追加しました。',
      ],
    },
  },
  {
    version: 'v3.21',
    date: '2026-12-16',
    title: {
      'zh-hant': '新書《安全上網、密碼與防詐入門》',
      'zh-hans': '新书《安全上网、密码与防诈入门》',
      en: 'New book: Staying Safe Online — Passwords and Scam Defence',
      ja: '新刊『安全なネット利用・パスワード・詐欺対策入門』',
    },
    items: {
      'zh-hant': [
        '新書《安全上網、密碼與防詐入門》上架（10 章 × 4 語，L1）：先認識網路風險與「停、查、不給、問」四字口訣，再學會密碼句、密碼管理器、兩步驟驗證與通行金鑰，認出釣魚網站與假訊息、電話與網購等詐騙、惡意程式與可疑下載，保護個資與裝置，最後知道被盜、被騙之後該怎麼處理。',
        '每節至少 2 個例題與小測，每題附「解析」；章末大測 10 題。',
        '書本歸入「數位入門與電腦素養」方向（type: literacy），並以新欄位 `extraTracks` 同時列在「資訊安全與隱私」方向：方向頁與書庫目錄的方向篩選都會包含共用的書；學習路徑「電腦新手 14 天」第 3 步與「資安入門到實務」第 1 步接上本書；先修：無。',
        '新增封面 `covers/internet-safety-basics.svg`。',
      ],
      'zh-hans': [
        '新书《安全上网、密码与防诈入门》上架（10 章 × 4 语，L1）：先认识网络风险与“停、查、不给、问”四字口诀，再学会密码句、密码管理器、两步验证与通行密钥，认出钓鱼网站与假信息、电话与网购等诈骗、恶意程序与可疑下载，保护个人信息与设备，最后知道被盗、被骗之后该怎么处理。',
        '每节至少 2 个例题与小测，每题附“解析”；章末大测 10 题。',
        '本书归入“数字入门与电脑素养”方向（type: literacy），并以新字段 `extraTracks` 同时列在“信息安全与隐私”方向：方向页与书库目录的方向筛选都会包含共用的书；学习路径“电脑新手 14 天”第 3 步与“安全入门到实务”第 1 步接上本书；先修：无。',
        '新增封面 `covers/internet-safety-basics.svg`。',
      ],
      en: [
        'New book: Staying Safe Online — Passwords and Scam Defence (10 chapters × 4 languages, L1): start with the risks online and the four-word rule “Stop, Check, Don’t give, Ask”, then learn passphrases, password managers, two-step verification and passkeys, how to spot phishing sites and fake messages, phone, shopping, investment and romance scams, malware and risky downloads, protecting personal data and devices, and what to do after an account is hacked or you are tricked.',
        'Every section has at least two worked examples and a quiz, every question includes an explanation shown after you check your answer, and each chapter ends with a 10-question exam.',
        'Filed under the Digital Basics & Literacy track (type: literacy) and also listed in Security & Privacy through the new `extraTracks` field, which the track pages and the library’s track filter now honour. Linked from step 3 of the 14 Days to Computer Confidence path and step 1 of Security: Basics to Practice. No prerequisites.',
        'New cover art: `covers/internet-safety-basics.svg`.',
      ],
      ja: [
        '新刊『安全なネット利用・パスワード・詐欺対策入門』（10 章 × 4 言語、L1）を公開：ネット上のリスクと「止まる・確かめる・渡さない・聞く」の四つの心得から始め、パスフレーズ、パスワード管理ツール、二段階認証、パスキー、フィッシングサイトや偽メッセージの見分け方、電話・ネットショッピング・投資・恋愛詐欺、マルウェアと危険なダウンロード、個人情報と端末の守り方、そしてアカウントが乗っ取られたとき・だまされたときの対処までを解説します。',
        '各節に例題 2 題以上と小テスト、各問には答え合わせ後に表示される「解説」付き。章末に大テスト 10 題。',
        '「デジタル入門とリテラシー」の方向（type: literacy）に分類し、新しく追加した `extraTracks` により「情報セキュリティとプライバシー」の方向にも掲載。学習パス「はじめてのコンピューター 14 日」のステップ 3 と「セキュリティ入門から実践まで」のステップ 1 に本書を接続しました。前提知識は不要です。',
        '表紙 `covers/internet-safety-basics.svg` を追加しました。',
      ],
    },
  },
  {
    version: 'v3.18',
    date: '2026-12-16',
    title: {
      'zh-hant': '新書《版本控制與 Git：從第一個 commit 到 GitHub 協作》',
      'zh-hans': '新书《版本控制与 Git：从第一个 commit 到 GitHub 协作》',
      en: 'New book: Version Control with Git — From Your First Commit to GitHub Collaboration',
      ja: '新刊『バージョン管理と Git：最初のコミットから GitHub での協働まで』',
    },
    items: {
      'zh-hant': [
        '新書《版本控制與 Git》上架（10 章 × 4 語，L2）：為什麼要版本控制、開啟終端機與安裝 Git、第一個儲存庫、diff 與 restore、分支與合併、GitHub 遠端、Pull Request 與 Code Review、stash／amend／rebase／reflog、標籤與 bisect、hooks 與 GitHub Actions、開源貢獻。',
        '配合讀者需求，終端機的開啟方式分別說明 Windows、macOS 與 Linux；操作以終端機指令為主，並適時附上 VS Code 圖形介面的對照。',
        '每節至少 2 個例題與小測，每題附「解析」；章末大測 10–11 題。',
        '書本歸入「程式設計基礎」方向（type: language）；學習路徑「網頁前端工程師」第 3 步接上本書；先修：無。',
        '新增封面 `covers/git-version-control.svg`。',
      ],
      'zh-hans': [
        '新书《版本控制与 Git》上架（10 章 × 4 语，L2）：为什么需要版本控制、打开终端与安装 Git、第一个仓库、diff 与 restore、分支与合并、GitHub 远程、Pull Request 与 Code Review、stash／amend／rebase／reflog、标签与 bisect、hooks 与 GitHub Actions、开源贡献。',
        '按读者需求，终端打开方式分别说明 Windows、macOS 与 Linux；操作以终端命令为主，并适时附上 VS Code 图形界面的对照。',
        '每节至少 2 个例题与小测，每题附“解析”；章末大测 10–11 题。',
        '本书归入“程序设计基础”方向（type: language）；学习路径“网页前端工程师”第 3 步接上本书；先修：无。',
        '新增封面 `covers/git-version-control.svg`。',
      ],
      en: [
        'New book: Version Control with Git (10 chapters × 4 languages, L2): why version control, opening a terminal and installing Git, your first repository, diff and restore, branches and merging, GitHub remotes, pull requests and code review, stash / amend / rebase / reflog, tags and bisect, hooks and GitHub Actions, and contributing to open source.',
        'At the reader’s request, opening a terminal is explained separately for Windows, macOS and Linux. Operations are taught with terminal commands as the main path, with VS Code’s graphical interface noted alongside.',
        'Every section has at least two worked examples and a quiz; every question includes an explanation shown after you check your answer, and each chapter ends with a 10–11-question exam.',
        'Filed under the Programming Fundamentals track (type: language) and wired into step 3 of the Front-end Web Developer learning path. No prerequisites.',
        'New cover art: `covers/git-version-control.svg`.',
      ],
      ja: [
        '新刊『バージョン管理と Git』（10 章 × 4 言語、L2）を公開：なぜバージョン管理が必要か、ターミナルの開き方と Git のインストール、最初のリポジトリ、diff と restore、ブランチとマージ、GitHub のリモート、Pull Request とコードレビュー、stash／amend／rebase／reflog、タグと bisect、hooks と GitHub Actions、オープンソースへの貢献まで。',
        '読者の要望に合わせ、ターミナルの開き方は Windows・macOS・Linux それぞれを説明。操作はターミナルのコマンドを主軸にし、VS Code のグラフィカルな画面にも随時触れています。',
        '各節に例題 2 題以上と小テスト、各問には答え合わせ後に表示される「解説」を用意。章末には 10–11 題の大テストがあります。',
        '「プログラミングの基礎」の方向（type: language）に分類し、学習パス「フロントエンドエンジニア」のステップ 3 に組み込みました。前提知識は不要です。',
        '表紙 `covers/git-version-control.svg` を追加しました。',
      ],
    },
  },
  {
    version: 'v3.17',
    date: '2026-12-16',
    title: {
      'zh-hant': '新書《JavaScript 入門》',
      'zh-hans': '新书《JavaScript 入门》',
      en: 'New book: JavaScript Basics — From Your First Line to the DOM and Async',
      ja: '新刊『JavaScript 入門：最初の一行から DOM・非同期まで』',
    },
    items: {
      'zh-hant': [
        '新書《JavaScript 入門》上架（10 章 × 4 語，L2）：第一行程式、值與型別、運算子與條件、迴圈、函式、陣列、物件、字串與模組、DOM 與事件、非同步與 fetch，最後用 localStorage 完成待辦清單小專案。',
        '每節至少 2 個例題與小測，每題附「解析」；章末大測 12 題。',
        '書本歸入「程式設計基礎」方向（type: language）；學習路徑「網頁前端工程師」第 2 步接上本書；先修：無。',
        '新增封面 `covers/javascript-intro.svg`。',
      ],
      'zh-hans': [
        '新书《JavaScript 入门》上架（10 章 × 4 语，L2）：第一行程序、值与类型、运算符与条件、循环、函数、数组、对象、字符串与模块、DOM 与事件、异步与 fetch，最后用 localStorage 完成待办清单小项目。',
        '每节至少 2 个例题与小测，每题附“解析”；章末大测 12 题。',
        '本书归入“程序设计基础”方向（type: language）；学习路径“网页前端工程师”第 2 步接上本书；先修：无。',
        '新增封面 `covers/javascript-intro.svg`。',
      ],
      en: [
        'New book: JavaScript Basics (10 chapters × 4 languages, L2): your first line of code, values and types, operators and conditionals, loops, functions, arrays, objects, strings and modules, DOM and events, async and fetch — ending with a to-do list mini-project built on localStorage.',
        'Every section has at least two worked examples and a quiz, each question comes with an explanation shown after you check your answer, and every chapter ends with a 12-question exam.',
        'Filed under the Programming Fundamentals track (type: language); it now fills step 2 of the Front-end Web Developer learning path. No prerequisites.',
        'New cover art: `covers/javascript-intro.svg`.',
      ],
      ja: [
        '新刊『JavaScript 入門』（10 章 × 4 言語、L2）を公開：最初の 1 行のプログラム、値と型、演算子と条件分岐、ループ、関数、配列、オブジェクト、文字列とモジュール、DOM とイベント、非同期と fetch、そして localStorage で作る ToDo リストのミニプロジェクトまで。',
        '各節に例題 2 題以上と小テスト、各問には答え合わせ後に表示される「解説」を用意。章末には 12 題の大テストがあります。',
        '「プログラミングの基礎」の方向（type: language）に分類し、学習パス「フロントエンドエンジニア」のステップ 2 に組み込みました。前提知識は不要です。',
        '表紙 `covers/javascript-intro.svg` を追加しました。',
      ],
    },
  },
  {
    version: 'v3.16',
    date: '2026-12-16',
    title: {
      'zh-hant': '新書《用試算表做資料分析》',
      'zh-hans': '新书《用电子表格做数据分析》',
      en: 'New book: Data Analysis with Spreadsheets — From Your First Table to Pivot Tables and Charts',
      ja: '新刊『表計算でデータ分析：最初の表からピボットテーブルとグラフまで』',
    },
    items: {
      'zh-hant': [
        '新書《用試算表做資料分析》上架（10 章 × 4 語，L1）：試算表是什麼、輸入與格式化、公式入門、常用函式、查表與參照、清理資料、排序與篩選、圖表、樞紐分析表，最後完成一份分析報告。',
        '每節至少 2 個例題與小測，章末大測 10 題；範例同時適用 Microsoft Excel 與 Google 試算表。',
        '書本歸入「資料與資料庫」方向（type: devdata），先修：無。',
        '新增封面 `covers/spreadsheet-data-analysis.svg`。',
      ],
      'zh-hans': [
        '新书《用电子表格做数据分析》上架（10 章 × 4 语，L1）：电子表格是什么、输入与格式化、公式入门、常用函数、查表与引用、清理数据、排序与筛选、图表、数据透视表，最后完成一份分析报告。',
        '每节至少 2 个例题与小测，章末大测 10 题；范例同时适用于 Microsoft Excel 与 Google 表格。',
        '本书归入“数据与数据库”方向（type: devdata），先修：无。',
        '新增封面 `covers/spreadsheet-data-analysis.svg`。',
      ],
      en: [
        'New book: Data Analysis with Spreadsheets (10 chapters × 4 languages, L1): what a spreadsheet is, entering and formatting data, formulas, everyday functions, lookups and references, cleaning data, sorting and filtering, charts, pivot tables, and a final analysis report.',
        'Every section has at least two worked examples and a quiz, and each chapter ends with a 10-question exam. The examples work in both Microsoft Excel and Google Sheets.',
        'Filed under the Data & Databases track (type: devdata), no prerequisites.',
        'New cover art: `covers/spreadsheet-data-analysis.svg`.',
      ],
      ja: [
        '新刊『表計算でデータ分析』（10 章 × 4 言語、L1）を公開：表計算とは何か、入力と書式設定、数式入門、よく使う関数、検索と参照、データの整理、並べ替えとフィルター、グラフ、ピボットテーブル、そして分析レポートの作成まで。',
        '各節に例題 2 題以上と小テスト、章末に大テスト 10 題。例は Microsoft Excel と Google スプレッドシートの両方で使えます。',
        '「データとデータベース」の方向（type: devdata）に分類。前提知識は不要です。',
        '表紙 `covers/spreadsheet-data-analysis.svg` を追加しました。',
      ],
    },
  },
  {
    version: 'v3.15',
    date: '2026-12-16',
    title: {
      'zh-hant': '測驗獨立成頁，每題解析答完才顯示',
      'zh-hans': '测验独立成页，每题解析答完才显示',
      en: 'Quizzes move to dedicated pages — with explanations shown after you check',
      ja: 'テストを専用ページに分離し、答え合わせ後に解説を表示',
    },
    items: {
      'zh-hant': [
        '章節閱讀頁只留內文，不再穿插小測與大測；章尾新增「本章測驗」入口卡，章首、側欄目錄與本頁目錄也加上測驗連結。',
        '新增章節測驗頁（/books/…/quiz/）：一頁到底作答，可用測驗組標籤跳轉，並顯示每組與整章的最佳成績。',
        '新增書本測驗總覽（/books/<書>/quiz/）：列出各章小測與大測數量、最佳分與進度條；書本頁加入口按鈕。',
        '每題可寫「解析」（在該題選項清單後加一段 blockquote）；按「核對答案」後才顯示已作答題目的解析，按「重新作答」會再收起。',
        '搜尋索引不再收錄測驗區塊；sitemap 加入兩個新頁面。',
      ],
      'zh-hans': [
        '章节阅读页只留正文，不再穿插小测与大测；章尾新增“本章测验”入口卡片，章首、侧栏目录与本页目录也加上测验链接。',
        '新增章节测验页（/books/…/quiz/）：一页到底作答，可用测验组标签跳转，并显示每组与整章的最佳成绩。',
        '新增书本测验总览（/books/<书>/quiz/）：列出各章小测与大测数量、最佳分与进度条；书本页加入口按钮。',
        '每题可写“解析”（在该题选项清单后加一段 blockquote）；按“核对答案”后才显示已作答题目的解析，按“重新作答”会再收起。',
        '搜索索引不再收录测验区块；sitemap 加入两个新页面。',
      ],
      en: [
        'Chapter reading pages now carry only the text — section quizzes and the chapter exam moved out. A “Chapter quiz” entry card sits at the end of the chapter, with extra links in the header, sidebar and page table of contents.',
        'New chapter quiz page (/books/…/quiz/): all quizzes and the exam on one page, with jump chips and best scores per quiz and for the whole chapter.',
        'New book quiz overview (/books/<book>/quiz/) listing each chapter’s quiz count, best score and progress bar, plus an entry button on the book page.',
        'Each question can include an explanation (a blockquote after its options). Explanations appear only after you press “Check answers”, for the questions you answered, and hide again on “Try again”.',
        'The search index no longer includes quiz blocks; the sitemap lists the new pages.',
      ],
      ja: [
        '章の本文ページは本文だけになり、小テストと大テストは移動しました。章末に「この章のテスト」への入口カードを置き、章の上部・サイドバー・ページ内目次にもリンクを追加しました。',
        '章のテストページ（/books/…/quiz/）を新設：すべてのテストを 1 ページにまとめ、テストごとのチップで移動、各テストと章全体のベストスコアを表示します。',
        '本のテスト一覧（/books/<書>/quiz/）を新設：各章の小テスト・大テストの数、ベストスコア、進捗バーを表示。本のページに入口ボタンを追加しました。',
        '各問に「解説」を書けるようになりました（選択肢の後に blockquote を追加）。「答え合わせ」を押すと、解答した問題の解説だけが表示され、「もう一度」で再び隠れます。',
        '検索インデックスはテストのブロックを含めなくなりました。sitemap に新しいページを追加しました。',
      ],
    },
  },
  {
    version: 'v3.14',
    date: '2026-12-16',
    title: {
      'zh-hant': '新書《電腦的第一堂課：從開機到上網》',
      'zh-hans': '新书《电脑的第一堂课：从开机到上网》',
      en: 'New book: Your First Computer Lesson — From Power-On to Online',
      ja: '新刊『はじめてのコンピューター：電源オンからインターネットまで』',
    },
    items: {
      'zh-hant': [
        '新書《電腦的第一堂課：從開機到上網》上架（10 章 × 4 語，L1）：認識電腦、開機與桌面、滑鼠鍵盤、視窗操作、檔案與資料夾、安裝應用程式、瀏覽器與搜尋、帳號密碼、雲端備份、數位安全與求助。',
        '學習路徑「電腦新手 14 天」第一步加入這本書。',
        '新增封面 `covers/first-computer-lesson.svg`。',
      ],
      'zh-hans': [
        '新书《电脑的第一堂课：从开机到上网》上架（10 章 × 4 语，L1）：认识电脑、开机与桌面、鼠标键盘、窗口操作、文件与文件夹、安装应用程序、浏览器与搜索、账号密码、云盘备份、数字安全与求助。',
        '学习路径“电脑新手 14 天”第一步加入这本书。',
        '新增封面 `covers/first-computer-lesson.svg`。',
      ],
      en: [
        'New book: Your First Computer Lesson — From Power-On to Online (10 chapters × 4 languages, L1): meet the computer, power on and the desktop, mouse and keyboard, windows, files and folders, installing apps, browser and search, accounts and passwords, cloud backup, and digital safety.',
        'Added the book as step 1 of the “14 Days to Computer Confidence” learning path.',
        'New cover art: `covers/first-computer-lesson.svg`.',
      ],
      ja: [
        '新刊『はじめてのコンピューター：電源オンからインターネットまで』（10 章 × 4 言語、L1）を公開：パソコンの各部、電源とデスクトップ、マウスとキーボード、ウィンドウ、ファイルとフォルダー、アプリのインストール、ブラウザーと検索、アカウントとパスワード、クラウドバックアップ、デジタル安全。',
        '学習パス「はじめてのコンピューター 14 日」の第 1 歩にこの本を追加しました。',
        '表紙 `covers/first-computer-lesson.svg` を追加しました。',
      ],
    },
  },
  {
    version: 'v3.13',
    date: '2026-12-16',
    title: {
      'zh-hant': '讀者建議修改：線上編輯並自動開 GitHub Pull Request',
      'zh-hans': '读者建议修改：在线编辑并自动开 GitHub Pull Request',
      en: 'Suggest edits: edit online and open a GitHub Pull Request automatically',
      ja: '読者の編集提案：オンラインで編集し GitHub Pull Request を自動作成',
    },
    items: {
      'zh-hant': [
        '章節頁「建議修改」現在會開啟 Markdown 編輯器：直接修改原文、查看行級差異、填寫暱稱與修改說明後送出，系統自動在 GitHub 建立 `suggestion/<短碼>` 分支與 Pull Request，免登入。',
        '站長後台新增「修改建議（GitHub Pull Request）」：可檢視 diff、一鍵合併（squash，合併後自動重新部署）或關閉（可留留言），並新增待審修改建議統計。',
        '同一裝置送出的提案會記在瀏覽器（`bitstudy:proposals`），在對話框可查看待審核／已合併／已關閉狀態。',
      ],
      'zh-hans': [
        '章节页“建议修改”现在会打开 Markdown 编辑器：直接修改原文、查看行级差异、填写昵称与修改说明后提交，系统自动在 GitHub 创建 `suggestion/<短码>` 分支与 Pull Request，无需登录。',
        '站长后台新增“修改建议（GitHub Pull Request）”：可查看 diff、一键合并（squash，合并后自动重新部署）或关闭（可留留言），并新增待审核修改建议统计。',
        '同一设备提交的提案会记在浏览器（`bitstudy:proposals`），在对话框可查看待审核／已合并／已关闭状态。',
      ],
      en: [
        'The “Suggest an edit” link on chapter pages now opens a Markdown editor: edit the source, view a line diff, add a display name and a note, and submit — a `suggestion/<short id>` branch and Pull Request are created on GitHub automatically, with no sign-in.',
        'New admin section “Edit suggestions (GitHub Pull Requests)”: review the diff, merge with one click (squash; the site redeploys automatically) or close with an optional comment, plus a pending-suggestions stat.',
        'Proposals sent from a device are recorded in the browser (`bitstudy:proposals`) so the dialog can show their pending / merged / closed status.',
      ],
      ja: [
        '章ページの「編集を提案」が Markdown エディターを開くようになりました。原文を編集し、行単位の差分を確認し、ニックネームと説明を入力して送信すると、GitHub に `suggestion/<短いID>` ブランチと Pull Request が自動作成されます（ログイン不要）。',
        '管理者向けに「編集提案（GitHub Pull Request）」セクションを追加：差分の確認、ワンクリックでのマージ（squash、マージ後は自動で再デプロイ）、任意のコメント付きクローズ、確認待ち件数の表示。',
        '同じ端末から送った提案はブラウザー（`bitstudy:proposals`）に記録され、ダイアログで「確認待ち／マージ済み／クローズ済み」の状態を確認できます。',
      ],
    },
  },
  {
    version: 'v3.12',
    date: '2026-12-16',
    title: {
      'zh-hant': '入門與進階每章新增實用小技巧',
      'zh-hans': '入门与进阶每章新增实用小技巧',
      en: 'Practical tips added to every chapter of the intro and advanced books',
      ja: '入門・応用の各章に実用的なヒントを追加',
    },
    items: {
      'zh-hant': [
        '《Python 入門》與《Python 進階》每章各新增一則實用小技巧（四語）：例如 `map(int, input().split())`、`divmod`、`for ... else`、生成器表達式、`dataclasses.asdict()`、`pytest.approx`、`collections.deque`、`match / case` 結構化比對等。',
      ],
      'zh-hans': [
        '《Python 入门》与《Python 进阶》每章各新增一则实用小技巧（四语）：例如 `map(int, input().split())`、`divmod`、`for ... else`、生成器表达式、`dataclasses.asdict()`、`pytest.approx`、`collections.deque`、`match / case` 结构化比对等。',
      ],
      en: [
        'Each chapter of Python from Scratch and Python Advanced now has one extra practical tip (all four languages): e.g. `map(int, input().split())`, `divmod`, `for ... else`, generator expressions, `dataclasses.asdict()`, `pytest.approx`, `collections.deque`, and `match / case` structural matching.',
      ],
      ja: [
        '『Python 入門』と『Python 応用』の各章に実用的なヒントを 1 つずつ追加しました（4 言語対応）：`map(int, input().split())`、`divmod`、`for ... else`、ジェネレーター式、`dataclasses.asdict()`、`pytest.approx`、`collections.deque`、`match / case` による構造マッチングなど。',
      ],
    },
  },
  {
    version: 'v3.11',
    date: '2026-12-16',
    title: {
      'zh-hant': '新書《Python 專案實戰：自動化、資料與 API》',
      'zh-hans': '新书《Python 项目实战：自动化、数据与 API》',
      en: 'New book: Python in Practice — Automation, Data & APIs',
      ja: '新刊『Python プロジェクト実践：自動化・データ・API』',
    },
    items: {
      'zh-hant': [
        '新書《Python 專案實戰：自動化、資料與 API》上架（10 章 × 4 語，L2–L3）：專案思維、檔案自動化、CSV／Excel、文字與 PDF、Web API、網頁擷取、寄信排程、命令列工具、Tkinter 與 pytest、整合專案。',
        '學習路徑「後端與資料庫」加入這本書。',
        '新增封面 `covers/python-projects.svg`。',
      ],
      'zh-hans': [
        '新书《Python 项目实战：自动化、数据与 API》上架（10 章 × 4 语，L2–L3）：项目思维、文件自动化、CSV／Excel、文字与 PDF、Web API、网页抓取、发信排程、命令行工具、Tkinter 与 pytest、整合项目。',
        '学习路径“后端与数据库”加入这本书。',
        '新增封面 `covers/python-projects.svg`。',
      ],
      en: [
        'New book: Python in Practice — Automation, Data & APIs (10 chapters × 4 languages, L2–L3): project thinking, file automation, CSV/Excel, text & PDF, web APIs, web scraping, email & scheduling, CLI tools, Tkinter & pytest, and a capstone project.',
        'Added the book to the “Back-end & Databases” learning path.',
        'New cover art: `covers/python-projects.svg`.',
      ],
      ja: [
        '新刊『Python プロジェクト実践：自動化・データ・API』（10 章 × 4 言語、L2–L3）を公開：プロジェクト思考、ファイル自動化、CSV／Excel、テキストと PDF、Web API、ウェブ取得、メールとスケジュール、CLI ツール、Tkinter と pytest、総合プロジェクト。',
        '「バックエンドとデータベース」学習パスにこの本を追加しました。',
        '表紙 `covers/python-projects.svg` を追加しました。',
      ],
    },
  },
  {
    version: 'v3.10',
    date: '2026-12-16',
    title: {
      'zh-hant': '自訂 404 頁、分享預覽圖、本節連結',
      'zh-hans': '自定义 404 页、分享预览图、本节链接',
      en: 'Custom 404 page, share image, section links',
      ja: '404 ページ・シェア画像・セクションリンク',
    },
    items: {
      'zh-hant': [
        '新增自訂 404 頁面（附回首頁、書庫目錄與站內搜尋連結）。',
        '新增 1200×630 分享預覽圖（og:image／Twitter card），分享連結時會顯示圖片。',
        '每個章節標題旁新增「複製本節連結」按鈕。',
        '補上 LICENSE：程式碼 MIT、教材內容 CC BY-SA 4.0。',
      ],
      'zh-hans': [
        '新增自定义 404 页面（附返回首页、书库目录与站内搜索链接）。',
        '新增 1200×630 分享预览图（og:image／Twitter card），分享链接时会显示图片。',
        '每个章节标题旁新增“复制本节链接”按钮。',
        '补上 LICENSE：代码 MIT、教材内容 CC BY-SA 4.0。',
      ],
      en: [
        'New custom 404 page with links to the home page, book catalog and site search.',
        'New 1200×630 social share image (og:image / Twitter card).',
        'A “Copy link to this section” button next to each section heading.',
        'Added a LICENSE file (code MIT, lesson content CC BY-SA 4.0).',
      ],
      ja: [
        'カスタム 404 ページを追加しました（ホーム・書庫・サイト内検索へのリンク付き）。',
        '1200×630 のシェア画像（og:image／Twitter card）を追加しました。',
        '各節の見出しの横に「この節へのリンクをコピー」ボタンを追加しました。',
        'LICENSE を追加しました（コードは MIT、教材内容は CC BY-SA 4.0）。',
      ],
    },
  },
  {
    version: 'v3.9',
    date: '2026-12-16',
    title: {
      'zh-hant': '移除登入與列印樣式、修正離線快取',
      'zh-hans': '移除登录与打印样式、修正离线缓存',
      en: 'Sign-in and print styles removed; offline cache fixes',
      ja: 'ログインと印刷用スタイルを廃止、オフラインキャッシュを修正',
    },
    items: {
      'zh-hant': [
        '移除讀者登入功能：不再有帳號頁、Email 驗證碼與雲端同步；讚、收藏與閱讀進度只儲存在你的瀏覽器。',
        '移除列印專用樣式（離線閱讀與 PWA 安裝仍可使用）。',
        '修正：已安裝 PWA 的讀者更新後不再看到舊封面或舊圖示。',
        '更新隱私權政策：本站沒有讀者帳號，只保留站長後台的工作階段 Cookie。',
      ],
      'zh-hans': [
        '移除读者登录功能：不再有账号页、Email 验证码与云端同步；赞、收藏与阅读进度只保存在你的浏览器。',
        '移除打印专用样式（离线阅读与 PWA 安装仍可使用）。',
        '修正：已安装 PWA 的读者更新后不再看到旧封面或旧图标。',
        '更新隐私权政策：本站没有读者账号，只保留站长后台的会话 Cookie。',
      ],
      en: [
        'Reader sign-in has been removed: no account page, email codes or sync — likes, favourites and reading progress stay in your browser.',
        'Print-specific styles removed (offline reading and PWA install remain).',
        'Fix: installed PWAs no longer show old covers or icons after an update.',
        'Privacy policy updated: there are no reader accounts; only the owner admin session cookie remains.',
      ],
      ja: [
        '読者ログイン機能を廃止しました：アカウントページ、メール認証コード、同期はなくなり、いいね・保存・読書の進捗はブラウザ内にのみ保存されます。',
        '印刷専用のスタイルを削除しました（オフライン閲覧・PWA インストールは引き続き利用できます）。',
        '修正：PWA をインストールしている場合、更新後に古い表紙やアイコンが表示され続ける問題を解消しました。',
        'プライバシーポリシーを更新：読者アカウントはなく、運営者用のセッション Cookie のみが残ります。',
      ],
    },
  },
  {
    version: 'v3.8.1',
    date: '2026-12-16',
    title: {
      'zh-hant': '作者署名與登入暫停',
      'zh-hans': '作者署名与登录暂停',
      en: 'Author credit and sign-in paused',
      ja: '著者クレジットとログインの一時停止',
    },
    items: {
      'zh-hant': [
        '全站加上作者署名：Alan Chan（頁尾、首頁、關於頁、書本頁與封面）。',
        '登入功能暫停：收起帳號入口（其後於 v3.9 完全移除）。',
      ],
      'zh-hans': [
        '全站加上作者署名：Alan Chan（页尾、首页、关于页、书本页与封面）。',
        '登录功能暂停：收起账号入口（其后于 v3.9 完全移除）。',
      ],
      en: [
        'Author credit added across the site: Alan Chan (footer, home page, About page, book pages and covers).',
        'Sign-in paused: the account link was hidden (later fully removed in v3.9).',
      ],
      ja: [
        'サイト全体に著者クレジット「Alan Chan」を追加しました（フッター、ホーム、About ページ、書籍ページ、表紙）。',
        'ログイン機能を一時停止し、アカウントへの入口を隠しました（のちに v3.9 で完全に廃止）。',
      ],
    },
  },
  {
    version: 'v3.8',
    date: '2026-12-16',
    title: {
      'zh-hant': '搜尋同義詞、推薦、更新日誌與離線閱讀',
      'zh-hans': '搜索同义词、推荐、更新日志与离线阅读',
      en: 'Search synonyms, recommendations, changelog and offline reading',
      ja: '検索同義語・おすすめ・更新履歴・オフライン閲覧',
    },
    items: {
      'zh-hant': [
        '站內搜尋加入四語同義詞：輸入「函式」也會找到「函數」、「function」等相關內容。',
        '書本頁新增「相關書本」，書庫目錄依收藏與閱讀進度顯示「為你推薦」（在本機計算）。',
        '新增更新日誌頁與 RSS 訂閱。',
        '站長後台可為匿名回饋加上回覆紀錄。',
        '支援 PWA 安裝與離線閱讀：可把網站加到主畫面，離線時仍可開啟看過的頁面。',
      ],
      'zh-hans': [
        '站内搜索加入四语同义词：输入“函数”也会找到“function”等相关内容。',
        '书本页新增“相关书籍”，书库目录依收藏与阅读进度显示“为你推荐”（在本机计算）。',
        '新增更新日志页与 RSS 订阅。',
        '站长后台可为匿名反馈加上回复记录。',
        '支持 PWA 安装与离线阅读：可将网站加到主画面，离线时仍可打开看过的页面。',
      ],
      en: [
        'Search now understands four-language synonyms: searching for “function” also finds “函式”, “函數” and related entries.',
        'Book pages show related books, and the library catalog offers “Recommended for you” based on your favourites and reading progress (computed on your device).',
        'New changelog page and RSS feed.',
        'Site admins can add a reply note to anonymous feedback.',
        'PWA support and offline reading: install the site and reopen pages you have visited while offline.',
      ],
      ja: [
        '検索が4言語の同義語に対応しました。「関数」で「function」や「函式」などもヒットします。',
        '書籍ページに関連書籍を追加し、書庫ではお気に入りと進捗に基づく「あなたへのおすすめ」を表示します（端末内で計算）。',
        '更新履歴ページと RSS フィードを追加しました。',
        '管理者は匿名フィードバックに返信メモを記録できるようになりました。',
        'PWA とオフライン閲覧に対応しました。ホーム画面に追加でき、オフライン時も閲覧済みのページを開けます。',
      ],
    },
  },
  {
    version: 'v3.7',
    date: '2026-12-16',
    title: {
      'zh-hant': '品質工具、搜尋分片、術語字典與書庫目錄',
      'zh-hans': '质量工具、搜索分片、术语字典与书库目录',
      en: 'Quality tooling, sharded search, glossary and book catalog',
      ja: '品質ツール・検索シャード・用語辞典・書庫カタログ',
    },
    items: {
      'zh-hant': [
        '內容品質 CI 與寫書工具：檢查內容結構、譯文一致性與程式碼語法。',
        '搜尋索引改為分片載入；測驗最佳成績會保存。',
        '新增術語字典與書庫目錄，書本頁顯示先修關係。',
        '無障礙巡檢、CSP 安全標頭、後台使用者管理與操作紀錄。',
        '閱讀工具：複製程式碼、字體大小、繼續閱讀、列印樣式。',
      ],
      'zh-hans': [
        '内容质量 CI 与写书工具：检查内容结构、译文一致性与代码语法。',
        '搜索索引改为分片加载；测验最佳成绩会保存。',
        '新增术语字典与书库目录，书本页显示先修关系。',
        '无障碍巡检、CSP 安全标头、后台用户管理与操作记录。',
        '阅读工具：复制代码、字体大小、继续阅读、打印样式。',
      ],
      en: [
        'Content quality CI and authoring tools check structure, translation consistency and code syntax.',
        'Search indexes now load in shards; best quiz scores are saved.',
        'New glossary and book catalog pages; book pages show prerequisite links.',
        'Accessibility audit, CSP headers, and admin user management with an audit log.',
        'Reading tools: copy code, font size, continue reading, print styles.',
      ],
      ja: [
        'コンテンツ品質 CI と執筆ツールを追加（構造・翻訳の一致・コード構文を検査）。',
        '検索インデックスをシャード読み込みに変更し、クイズのベストスコアを保存するようにしました。',
        '用語辞典と書庫カタログを追加し、書籍ページに前提関係を表示します。',
        'アクセシビリティ監査、CSP ヘッダー、管理画面の利用者管理と操作ログを追加しました。',
        '読書ツール：コードのコピー、文字サイズ、続きから読む、印刷用スタイル。',
      ],
    },
  },
  {
    version: 'v3.6',
    date: '2026-12-16',
    title: {
      'zh-hant': '隱私權政策、SEO 與安全標頭',
      'zh-hans': '隐私政策、SEO 与安全标头',
      en: 'Privacy policy, SEO and security headers',
      ja: 'プライバシーポリシー・SEO・セキュリティヘッダー',
    },
    items: {
      'zh-hant': [
        '新增隱私權政策頁與頁尾連結。',
        '書本頁顯示先修書連結與版本審閱資訊；學習路徑可勾選進度。',
        '後台回饋可分頁、篩選、搜尋並匯出 CSV。',
        '新增 sitemap、robots 與結構化資料；套用安全標頭。',
      ],
      'zh-hans': [
        '新增隐私政策页与页脚链接。',
        '书本页显示先修书链接与版本审阅信息；学习路径可勾选进度。',
        '后台反馈可分页、筛选、搜索并导出 CSV。',
        '新增 sitemap、robots 与结构化数据；应用安全标头。',
      ],
      en: [
        'New privacy policy page with a footer link.',
        'Book pages link prerequisites and show review details; learning paths can be ticked off.',
        'Admin feedback list supports paging, filtering, search and CSV export.',
        'Added sitemap, robots and structured data; applied security headers.',
      ],
      ja: [
        'プライバシーポリシーのページとフッターのリンクを追加しました。',
        '書籍ページに前提書籍のリンクとレビュー情報を表示し、学習パスの進捗をチェックできるようにしました。',
        '管理画面のフィードバックをページ送り・絞り込み・検索・CSV 書き出しに対応しました。',
        'サイトマップ・robots・構造化データを追加し、セキュリティヘッダーを適用しました。',
      ],
    },
  },
  {
    version: 'v3.5',
    date: '2026-12-16',
    title: {
      'zh-hant': '站內搜尋與 AI 生成內容聲明',
      'zh-hans': '站内搜索与 AI 生成内容声明',
      en: 'Site search and AI content notice',
      ja: 'サイト内検索と AI 生成コンテンツの声明',
    },
    items: {
      'zh-hant': [
        '新增站內搜尋（文字與程式碼，依書分組）。',
        '頁尾與「關於」頁新增 AI 生成內容聲明。',
        'Python 兩本教材四語審查修正；新增下一本書規劃。',
      ],
      'zh-hans': [
        '新增站内搜索（文字与代码，按书分组）。',
        '页脚与“关于”页新增 AI 生成内容声明。',
        'Python 两本教材四语审查修正；新增下一本书规划。',
      ],
      en: [
        'New site search for text and code, grouped by book.',
        'AI-generated content notice added to the footer and About page.',
        'Four-language review and fixes for both Python books; plan for the next book.',
      ],
      ja: [
        'テキストとコードを対象にしたサイト内検索を追加しました（書籍ごとに表示）。',
        'フッターと「このサイトについて」ページに AI 生成コンテンツの声明を追加しました。',
        'Python の2冊を4言語で見直し修正しました。次に書く書籍の計画も追加しています。',
      ],
    },
  },
  {
    version: 'v3.4',
    date: '2026-12-15',
    title: {
      'zh-hant': '站長後台、在線人數與工具指南',
      'zh-hans': '站长后台、在线人数与工具指南',
      en: 'Admin dashboard, presence and tool guide',
      ja: '管理画面・オンライン人数・ツールガイド',
    },
    items: {
      'zh-hant': [
        '站長後台：即時在線人數、匿名回饋管理與使用者清單。',
        '新增工具指南：新手不用終端機的路線。',
      ],
      'zh-hans': [
        '站长后台：实时在线人数、匿名反馈管理与用户列表。',
        '新增工具指南：新手不用终端的路线。',
      ],
      en: [
        'Admin dashboard with live presence, anonymous feedback management and user list.',
        'New tool guide: a beginner route without the terminal.',
      ],
      ja: [
        '管理画面でリアルタイムのオンライン人数、匿名フィードバックの管理、利用者一覧を確認できます。',
        'ツールガイドを追加：ターミナルを使わない初心者向けのルートです。',
      ],
    },
  },
  {
    version: 'v3.3',
    date: '2026-12-15',
    title: {
      'zh-hant': '匿名回饋、錯誤提示與靜態鏡像',
      'zh-hans': '匿名反馈、错误提示与静态镜像',
      en: 'Anonymous feedback, error toasts and static mirror',
      ja: '匿名フィードバック・エラー通知・静的ミラー',
    },
    items: {
      'zh-hant': [
        '章節頁新增匿名回饋表單。',
        'API 錯誤改用全站提示顯示。',
        'GitHub Pages 靜態鏡像備援網站上線。',
        '教材重整：《Python 入門》L1–L2、《Python 進階》L3–L4，四語同步。',
      ],
      'zh-hans': [
        '章节页新增匿名反馈表单。',
        'API 错误改用全站提示显示。',
        'GitHub Pages 静态镜像备用网站上线。',
        '教材重整：《Python 入门》L1–L2、《Python 进阶》L3–L4，四语同步。',
      ],
      en: [
        'Anonymous feedback form on chapter pages.',
        'API errors now appear as site-wide toasts.',
        'GitHub Pages static mirror launched as a fallback.',
        'Curriculum reorganized: Python Intro L1–L2, Python Advanced L3–L4, in four languages.',
      ],
      ja: [
        '章ページに匿名フィードバックのフォームを追加しました。',
        'API エラーをサイト全体のトーストで通知するようにしました。',
        'GitHub Pages の静的ミラーを予備サイトとして公開しました。',
        '教材を再構成：Python 入門 L1–L2、Python 進階 L3–L4、4言語同期。',
      ],
    },
  },
  {
    version: 'v3.2',
    date: '2026-12-15',
    title: {
      'zh-hant': '兩本 Python 教材完成，可選登入',
      'zh-hans': '两本 Python 教材完成，可选登录',
      en: 'Two Python books completed with optional sign-in',
      ja: 'Python 教材2冊と任意ログイン',
    },
    items: {
      'zh-hant': [
        '《Python 入門》12 章與《Python 進階》8 章（四語）。',
        '可選登入（Email 驗證碼）、雲端同步與匿名回饋。',
      ],
      'zh-hans': [
        '《Python 入门》12 章与《Python 进阶》8 章（四语）。',
        '可选登录（Email 验证码）、云端同步与匿名反馈。',
      ],
      en: [
        'Python Intro (12 chapters) and Python Advanced (8 chapters) in four languages.',
        'Optional sign-in (email code), cloud sync and anonymous feedback.',
      ],
      ja: [
        '『Python 入門』12章と『Python 進階』8章（4言語）。',
        '任意のログイン（メール認証コード）、クラウド同期、匿名フィードバック。',
      ],
    },
  },
  {
    version: 'v3.1',
    date: '2026-12-15',
    title: {
      'zh-hant': 'MVP 上線',
      'zh-hans': 'MVP 上线',
      en: 'MVP launch',
      ja: 'MVP 公開',
    },
    items: {
      'zh-hant': ['網站 MVP 上線：首頁、12 方向、閱讀頁、學習路徑（四語）。'],
      'zh-hans': ['网站 MVP 上线：首页、12 方向、阅读页、学习路径（四语）。'],
      en: ['Site MVP launched: home page, 12 tracks, reading pages and learning paths (four languages).'],
      ja: ['サイトの MVP を公開：ホーム、12分野、読書ページ、学習パス（4言語）。'],
    },
  },
];
