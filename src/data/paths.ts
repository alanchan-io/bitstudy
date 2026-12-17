import type { Locale } from '../i18n/ui';

export interface PathStep {
  title: Record<Locale, string>;
  /** 對應的書（book slug）；有填就變成連到書本頁的連結 */
  book?: string;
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
      'zh-hant': '完全沒碰過電腦？從開機、檔案、上網到安全防詐。',
      'zh-hans': '完全没碰过电脑？从开机、文件、上网到安全防诈。',
      en: 'Never used a computer? Start from booting, files, the web and staying safe.',
      ja: 'パソコンはじめて？ 電源オンからファイル、ネット、安全まで。',
    },
    steps: [
      { title: { 'zh-hant': '電腦的第一堂課', 'zh-hans': '电脑的第一堂课', en: 'The First Computer Lesson', ja: 'はじめてのコンピューター' }, book: 'first-computer-lesson' },
      { title: { 'zh-hant': '檔案、資料夾與雲端硬碟', 'zh-hans': '文件、文件夹与云盘', en: 'Files, Folders & Cloud Drives', ja: 'ファイル・フォルダ・クラウド' } },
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
      'zh-hant': '想自己組一台電腦、看懂規格。',
      'zh-hans': '想自己组一台电脑、看懂规格。',
      en: 'Build your own PC and make sense of the specs.',
      ja: '自分でパソコンを組みたい、スペックを読み解きたい。',
    },
    steps: [
      { title: { 'zh-hant': '拆開一台電腦：零件總覽', 'zh-hans': '拆开一台电脑：零件总览', en: 'Inside a PC: Parts Overview', ja: 'パソコンの中身：部品の全体像' }, book: 'inside-a-pc' },
      { title: { 'zh-hant': 'CPU 如何思考', 'zh-hans': 'CPU 如何思考', en: 'How a CPU Thinks', ja: 'CPU の考え方' } },
      { title: { 'zh-hant': 'DIY 組裝與選購指南', 'zh-hans': 'DIY 组装与选购指南', en: 'DIY Build & Buying Guide', ja: '自作とパーツ選びガイド' } },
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
      'zh-hant': '從第一個 HTML 頁面到 React 與部署。',
      'zh-hans': '从第一个 HTML 页面到 React 与部署。',
      en: 'From your first HTML page to React and deployment.',
      ja: '最初の HTML ページから React、デプロイまで。',
    },
    steps: [
      { title: { 'zh-hant': '第一個 HTML/CSS 頁面', 'zh-hans': '第一个 HTML/CSS 页面', en: 'Your First HTML/CSS Page', ja: 'はじめての HTML/CSS ページ' }, book: 'what-is-a-website' },
      { title: { 'zh-hant': 'JavaScript 入門', 'zh-hans': 'JavaScript 入门', en: 'JavaScript Basics', ja: 'JavaScript 入門' }, book: 'javascript-intro' },
      { title: { 'zh-hant': '版本控制與 Git', 'zh-hans': '版本控制与 Git', en: 'Version Control with Git', ja: 'バージョン管理と Git' }, book: 'git-version-control' },
      { title: { 'zh-hant': '現代前端框架 React', 'zh-hans': '现代前端框架 React', en: 'Modern Front-end with React', ja: 'モダンフロントエンド React' } },
      { title: { 'zh-hant': '部署與上線', 'zh-hans': '部署与上线', en: 'Deploy & Go Live', ja: 'デプロイと公開' } },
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
      'zh-hant': 'Python、SQL、後端開發到雲端部署。',
      'zh-hans': 'Python、SQL、后端开发到云端部署。',
      en: 'Python, SQL, back-end development and cloud deployment.',
      ja: 'Python、SQL、バックエンド開発からクラウドデプロイまで。',
    },
    steps: [
      { title: { 'zh-hant': 'Python 入門', 'zh-hans': 'Python 入门', en: 'Python Basics', ja: 'Python 入門' }, book: 'python-intro' },
      { title: { 'zh-hant': 'Python 進階', 'zh-hans': 'Python 进阶', en: 'Python Advanced', ja: 'Python 応用' }, book: 'python-advanced' },
      { title: { 'zh-hant': 'Python 專案實戰', 'zh-hans': 'Python 项目实战', en: 'Python in Practice', ja: 'Python プロジェクト実践' }, book: 'python-projects' },
      { title: { 'zh-hant': 'SQL 與關聯式資料庫', 'zh-hans': 'SQL 与关系型数据库', en: 'SQL & Relational Databases', ja: 'SQL とリレーショナルデータベース' }, book: 'sql-relational-databases' },
      { title: { 'zh-hant': '後端開發與資料庫', 'zh-hans': '后端开发与数据库', en: 'Back-end Development & Databases', ja: 'バックエンド開発とデータベース' } },
      { title: { 'zh-hant': '雲端平台入門', 'zh-hans': '云平台入门', en: 'Cloud Platforms 101', ja: 'クラウドプラットフォーム入門' } },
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
      'zh-hant': '密碼、加密、網路攻防與 Web 安全。',
      'zh-hans': '密码、加密、网络攻防与 Web 安全。',
      en: 'Passwords, encryption, network attacks and web security.',
      ja: 'パスワード、暗号、ネットワーク攻防、Web セキュリティ。',
    },
    steps: [
      { title: { 'zh-hant': '密碼與帳號安全', 'zh-hans': '密码与账号安全', en: 'Passwords & Account Security', ja: 'パスワードとアカウントの安全' }, book: 'internet-safety-basics' },
      { title: { 'zh-hant': '加密與網路安全', 'zh-hans': '加密与网络安全', en: 'Cryptography & Network Security', ja: '暗号とネットワークセキュリティ' }, book: 'cryptography-network-security' },
      { title: { 'zh-hant': 'Web 安全實作', 'zh-hans': 'Web 安全实践', en: 'Web Security in Practice', ja: 'Web セキュリティ実践' } },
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
      'zh-hant': '看懂 AI、學會用工具、走向機器學習。',
      'zh-hans': '看懂 AI、学会用工具、走向机器学习。',
      en: 'Understand AI, use the tools, and move toward machine learning.',
      ja: 'AI を理解し、ツールを使いこなし、機械学習へ。',
    },
    steps: [
      { title: { 'zh-hant': 'AI 是什麼', 'zh-hans': 'AI 是什么', en: 'What Is AI?', ja: 'AI とは何か' }, book: 'what-is-ai' },
      { title: { 'zh-hant': '用 AI 工具提升工作效率', 'zh-hans': '用 AI 工具提升工作效率', en: 'Boost Your Productivity with AI Tools', ja: 'AI ツールで仕事の効率を上げる' }, book: 'ai-tools-productivity' },
      { title: { 'zh-hant': '大型語言模型與生成式 AI', 'zh-hans': '大语言模型与生成式 AI', en: 'LLMs & Generative AI', ja: '大規模言語モデルと生成 AI' }, book: 'llm-generative-ai' },
      { title: { 'zh-hant': '機器學習入門', 'zh-hans': '机器学习入门', en: 'Machine Learning Basics', ja: '機械学習入門' } },
    ],
  },
  {
    id: 'sysadmin-cloud',
    track: 'sysadmin',
    icon: '☁️',
    name: {
      'zh-hant': '伺服器與雲端管理',
      'zh-hans': '服务器与云管理',
      en: 'Servers & Cloud',
      ja: 'サーバーとクラウド管理',
    },
    description: {
      'zh-hant': 'Linux、Docker、CI/CD 到雲端平台。',
      'zh-hans': 'Linux、Docker、CI/CD 到云平台。',
      en: 'Linux, Docker, CI/CD and cloud platforms.',
      ja: 'Linux、Docker、CI/CD からクラウドまで。',
    },
    steps: [
      { title: { 'zh-hant': '伺服器是什麼', 'zh-hans': '服务器是什么', en: 'What Is a Server?', ja: 'サーバーとは何か' } },
      { title: { 'zh-hant': 'Linux 伺服器架設', 'zh-hans': 'Linux 服务器架设', en: 'Setting Up a Linux Server', ja: 'Linux サーバー構築' } },
      { title: { 'zh-hant': '容器與 Docker', 'zh-hans': '容器与 Docker', en: 'Containers & Docker', ja: 'コンテナと Docker' } },
    ],
  },
];
