import type { Locale } from '../i18n/ui';

export interface PathStep {
  title: Record<Locale, string>;
  /** 對應的書（book slug） */
  book: string;
}

export interface LearningPath {
  id: string;
  icon: string;
  /** 對應的方向（track id）；用來連到方向頁 */
  track: string;
  name: Record<Locale, string>;
  description: Record<Locale, string>;
  steps: PathStep[];
}

export const paths: LearningPath[] = [
  {
    id: 'beginner-14-days',
    track: 'basics',
    icon: '🚀',
    name: {
      'zh-hant': '電腦新手 14 天',
      'zh-hans': '电脑新手 14 天',
      en: '14 Days to Computer Confidence',
      ja: 'はじめてのコンピューター 14 日',
    },
    description: {
      'zh-hant': '完全沒碰過電腦？從開機、上網到安全防詐。',
      'zh-hans': '完全没碰过电脑？从开机、上网到安全防诈。',
      en: 'Never used a computer? Start from booting and going online to staying safe.',
      ja: 'パソコンはじめて？ 電源オンからネット、安全まで。',
    },
    steps: [
      { title: { 'zh-hant': '電腦的第一堂課', 'zh-hans': '电脑的第一堂课', en: 'The First Computer Lesson', ja: 'はじめてのコンピューター' }, book: 'first-computer-lesson' },
      { title: { 'zh-hant': '安全上網與防詐入門', 'zh-hans': '安全上网与防诈入门', en: 'Safe Browsing & Scam Basics', ja: '安全なネット利用と詐欺対策' }, book: 'internet-safety-basics' },
    ],
  },
  {
    id: 'hardware-diy',
    track: 'hardware',
    icon: '🛠️',
    name: {
      'zh-hant': '硬體 DIY 玩家',
      'zh-hans': '硬件 DIY 玩家',
      en: 'Hardware DIY',
      ja: 'ハードウェア自作派',
    },
    description: {
      'zh-hant': '想拆開電腦，看懂裡面有哪些零件。',
      'zh-hans': '想拆开电脑，看懂里面有哪些零件。',
      en: 'Want to open up a PC and understand the parts inside?',
      ja: 'パソコンの中身と部品を知りたい人へ。',
    },
    steps: [
      { title: { 'zh-hant': '拆開一台電腦：零件總覽', 'zh-hans': '拆开一台电脑：零件总览', en: 'Inside a PC: Parts Overview', ja: 'パソコンの中身：部品の全体像' }, book: 'inside-a-pc' },
    ],
  },
  {
    id: 'frontend',
    track: 'web',
    icon: '🎨',
    name: {
      'zh-hant': '網頁前端工程師',
      'zh-hans': '网页前端工程师',
      en: 'Front-end Web Developer',
      ja: 'フロントエンドエンジニア',
    },
    description: {
      'zh-hant': '從第一個 HTML/CSS 頁面到 JavaScript、完整網站開發，再到 Git 與 WebGPU。',
      'zh-hans': '从第一个 HTML/CSS 页面到 JavaScript、完整网站开发，再到 Git 与 WebGPU。',
      en: 'From your first HTML/CSS page to JavaScript, full web development, Git and WebGPU.',
      ja: '最初の HTML/CSS ページから JavaScript、Web 開発、Git、WebGPU まで。',
    },
    steps: [
      { title: { 'zh-hant': '第一個 HTML/CSS 頁面', 'zh-hans': '第一个 HTML/CSS 页面', en: 'Your First HTML/CSS Page', ja: 'はじめての HTML/CSS ページ' }, book: 'what-is-a-website' },
      { title: { 'zh-hant': 'JavaScript 入門', 'zh-hans': 'JavaScript 入门', en: 'JavaScript Basics', ja: 'JavaScript 入門' }, book: 'javascript-intro' },
      { title: { 'zh-hant': '網站開發：從零到上線', 'zh-hans': '网站开发：从零到上线', en: 'Web Development: From Zero to Launch', ja: 'Web 開発：ゼロから公開まで' }, book: 'web-development' },
      { title: { 'zh-hant': '版本控制與 Git', 'zh-hans': '版本控制与 Git', en: 'Version Control with Git', ja: 'バージョン管理と Git' }, book: 'git-version-control' },
      { title: { 'zh-hant': '做一個自己的網站：域名、部署與搜尋引擎', 'zh-hans': '做一个自己的网站：域名、部署与搜索引擎', en: 'Build Your Own Website: Domain, Deployment & SEO', ja: '自分のサイトを作る：ドメイン・デプロイ・検索エンジン' }, book: 'website-deployment-seo' },
      { title: { 'zh-hant': 'WebGPU 進階：著色器與運算', 'zh-hans': 'WebGPU 进阶：着色器与运算', en: 'WebGPU Advanced: Shaders and Compute', ja: 'WebGPU 応用：シェーダーと計算処理' }, book: 'webgpu-advanced' },
    ],
  },
  {
    id: 'backend-data',
    track: 'programming',
    icon: '🗄️',
    name: {
      'zh-hant': '後端與資料庫',
      'zh-hans': '后端与数据库',
      en: 'Back-end & Databases',
      ja: 'バックエンドとデータベース',
    },
    description: {
      'zh-hant': 'Python 入門到專案實戰，再到 SQL、資料庫、GitHub 協作與開源貢獻。',
      'zh-hans': 'Python 入门到项目实战，再到 SQL、数据库、GitHub 协作与开源贡献。',
      en: 'Python from basics to real projects, then SQL, databases, GitHub collaboration and open-source contribution.',
      ja: 'Python 入門からプロジェクト実践、SQL、データベース、GitHub での協働、オープンソースへの貢献まで。',
    },
    steps: [
      { title: { 'zh-hant': 'Python 入門', 'zh-hans': 'Python 入门', en: 'Python Basics', ja: 'Python 入門' }, book: 'python-intro' },
      { title: { 'zh-hant': 'Python 進階', 'zh-hans': 'Python 进阶', en: 'Python Advanced', ja: 'Python 応用' }, book: 'python-advanced' },
      { title: { 'zh-hant': 'Python 專案實戰', 'zh-hans': 'Python 项目实战', en: 'Python in Practice', ja: 'Python プロジェクト実践' }, book: 'python-projects' },
      { title: { 'zh-hant': '資料庫入門：表格、查詢與設計', 'zh-hans': '数据库入门：表格、查询与设计', en: 'Database Basics: Tables, Queries & Design', ja: 'データベース入門：テーブル・クエリ・設計' }, book: 'database-basics' },
      { title: { 'zh-hant': 'SQL 與關聯式資料庫', 'zh-hans': 'SQL 与关系型数据库', en: 'SQL & Relational Databases', ja: 'SQL とリレーショナルデータベース' }, book: 'sql-relational-databases' },
      { title: { 'zh-hant': '資料庫進階：索引、交易與效能', 'zh-hans': '数据库进阶：索引、事务与性能', en: 'Database Advanced: Indexes, Transactions & Performance', ja: 'データベース応用：インデックス・トランザクション・性能' }, book: 'database-advanced' },
      { title: { 'zh-hant': 'GitHub 入門', 'zh-hans': 'GitHub 入门', en: 'Getting Started with GitHub', ja: 'GitHub 入門' }, book: 'github-intro' },
      { title: { 'zh-hant': 'GitHub 進階', 'zh-hans': 'GitHub 进阶', en: 'Advanced GitHub', ja: 'GitHub 上級' }, book: 'github-advanced' },
      { title: { 'zh-hant': '開源參與實戰', 'zh-hans': '开源参与实战', en: 'Contributing to Open Source', ja: 'オープンソース貢献実戦' }, book: 'open-source-contribute' },
      { title: { 'zh-hant': '開源維護', 'zh-hans': '开源维护', en: 'Maintaining Open Source', ja: 'オープンソースの維持管理' }, book: 'open-source-maintain' },
    ],
  },
  {
    id: 'security',
    track: 'security',
    icon: '🛡️',
    name: {
      'zh-hant': '資安入門到實務',
      'zh-hans': '安全入门到实务',
      en: 'Security: Basics to Practice',
      ja: 'セキュリティ入門から実践まで',
    },
    description: {
      'zh-hant': '密碼、加密與網路安全。',
      'zh-hans': '密码、加密与网络安全。',
      en: 'Passwords, encryption and network security.',
      ja: 'パスワード、暗号、ネットワークセキュリティ。',
    },
    steps: [
      { title: { 'zh-hant': '密碼與帳號安全', 'zh-hans': '密码与账号安全', en: 'Passwords & Account Security', ja: 'パスワードとアカウントの安全' }, book: 'internet-safety-basics' },
      { title: { 'zh-hant': '資訊安全實務：保護帳號與資料', 'zh-hans': '信息安全实务：保护账号与数据', en: 'Security in Practice: Protecting Accounts & Data', ja: '情報セキュリティ実務：アカウントとデータの保護' }, book: 'security-in-practice' },
      { title: { 'zh-hant': '加密與網路安全', 'zh-hans': '加密与网络安全', en: 'Cryptography & Network Security', ja: '暗号とネットワークセキュリティ' }, book: 'cryptography-network-security' },
    ],
  },
  {
    id: 'ai-literacy',
    track: 'ai',
    icon: '🤖',
    name: {
      'zh-hant': 'AI 素養與應用',
      'zh-hans': 'AI 素养与应用',
      en: 'AI Literacy & Practice',
      ja: 'AI リテラシーと活用',
    },
    description: {
      'zh-hant': '看懂 AI、學會用工具、認識大型語言模型，再學會與 AI 協作並打造 AI Agent。',
      'zh-hans': '看懂 AI、学会用工具、认识大语言模型，再学会与 AI 协作并打造 AI Agent。',
      en: 'Understand AI, use the tools, get to know LLMs, then learn to collaborate with AI and build agents.',
      ja: 'AI を理解し、ツールを使いこなし、大規模言語モデルを知り、AI との協働とエージェント作りへ。',
    },
    steps: [
      { title: { 'zh-hant': 'AI 是什麼', 'zh-hans': 'AI 是什么', en: 'What Is AI?', ja: 'AI とは何か' }, book: 'what-is-ai' },
      { title: { 'zh-hant': '用 AI 工具提升工作效率', 'zh-hans': '用 AI 工具提升工作效率', en: 'Boost Your Productivity with AI Tools', ja: 'AI ツールで仕事の効率を上げる' }, book: 'ai-tools-productivity' },
      { title: { 'zh-hant': '大型語言模型與生成式 AI', 'zh-hans': '大语言模型与生成式 AI', en: 'LLMs & Generative AI', ja: '大規模言語モデルと生成 AI' }, book: 'llm-generative-ai' },
      { title: { 'zh-hant': '如何使用 AI：提問、驗證與協作', 'zh-hans': '如何使用 AI：提问、验证与协作', en: 'How to Use AI', ja: 'AI の使い方' }, book: 'ai-ask-verify-collaborate' },
      { title: { 'zh-hant': 'AI Agent：從聊天機器人到自主工作', 'zh-hans': 'AI Agent：从聊天机器人到自主工作', en: 'AI Agents: From Chatbots to Autonomous Work', ja: 'AIエージェント：チャットボットから自律的な仕事へ' }, book: 'ai-agent' },
    ],
  },
  {
    id: 'cs-foundations',
    track: 'programming',
    icon: '🧮',
    name: {
      'zh-hant': '電腦科學基本功',
      'zh-hans': '计算机科学基本功',
      en: 'Computer Science Foundations',
      ja: 'コンピュータサイエンスの基礎',
    },
    description: {
      'zh-hant': '建立解題思維，再看懂資料如何在網路裡流動。',
      'zh-hans': '建立解题思维，再看懂数据如何在网络里流动。',
      en: 'Build problem-solving thinking, then understand how data moves across networks.',
      ja: '問題解決の考え方を身につけ、データがネットワークを流れる仕組みを理解する。',
    },
    steps: [
      { title: { 'zh-hant': '演算法：排序、搜尋與解題思維', 'zh-hans': '算法：排序、搜索与解题思维', en: 'Algorithms: Sorting, Searching & Problem Solving', ja: 'アルゴリズム：ソート・探索・問題解決' }, book: 'algorithms' },
      { title: { 'zh-hant': '網路原理：從瀏覽器到伺服器', 'zh-hans': '网络原理：从浏览器到服务器', en: 'Networking Fundamentals: From Browser to Server', ja: 'ネットワークの仕組み：ブラウザからサーバーへ' }, book: 'networking-basics' },
    ],
  },
];
