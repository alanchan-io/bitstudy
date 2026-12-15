import type { Locale } from '../i18n/ui';

export interface Track {
  id: string;
  icon: string;
  /** 書脊顏色（HSL 色相） */
  hue: number;
  name: Record<Locale, string>;
  description: Record<Locale, string>;
}

export const tracks: Track[] = [
  {
    id: 'basics',
    icon: '🖥️',
    hue: 20,
    name: {
      'zh-hant': '數位入門與電腦素養',
      'zh-hans': '数字入门与电脑素养',
      en: 'Digital Basics & Literacy',
      ja: 'デジタル入門とリテラシー',
    },
    description: {
      'zh-hant': '從開機到上網，學會安全、自信地使用電腦。',
      'zh-hans': '从开机到上网，学会安全、自信地使用电脑。',
      en: 'From first boot to going online: use a computer safely and confidently.',
      ja: '電源オンからネット接続まで、安全で自信のある使い方を学ぶ。',
    },
  },
  {
    id: 'hardware',
    icon: '🧩',
    hue: 44,
    name: {
      'zh-hant': '硬體與電腦組成',
      'zh-hans': '硬件与电脑组成',
      en: 'Hardware & How Computers Work',
      ja: 'ハードウェアとコンピューターの仕組み',
    },
    description: {
      'zh-hant': 'CPU、記憶體、儲存、主機板到 DIY 組裝，看懂電腦裡有什麼。',
      'zh-hans': '从 CPU、内存、存储、主板到 DIY 组装，看懂电脑里有什么。',
      en: "CPU, memory, storage, motherboards and DIY builds — what's really inside.",
      ja: 'CPU・メモリ・ストレージ・マザーボードから自作まで、中身を知る。',
    },
  },
  {
    id: 'os',
    icon: '🗂️',
    hue: 140,
    name: {
      'zh-hant': '作業系統與檔案管理',
      'zh-hans': '操作系统与文件管理',
      en: 'Operating Systems & Files',
      ja: 'OS とファイル管理',
    },
    description: {
      'zh-hant': 'Windows、macOS、Linux、檔案系統與命令列。',
      'zh-hans': 'Windows、macOS、Linux、文件系统与命令行。',
      en: 'Windows, macOS, Linux, file systems and the command line.',
      ja: 'Windows・macOS・Linux、ファイルシステム、コマンドライン。',
    },
  },
  {
    id: 'network',
    icon: '🌐',
    hue: 198,
    name: {
      'zh-hant': '網路與網際網路',
      'zh-hans': '网络与互联网',
      en: 'Networks & the Internet',
      ja: 'ネットワークとインターネット',
    },
    description: {
      'zh-hant': 'IP、DNS、HTTP、路由器與家中網路設定。',
      'zh-hans': 'IP、DNS、HTTP、路由器与家庭网络设置。',
      en: 'IP, DNS, HTTP, routers and setting up your home network.',
      ja: 'IP・DNS・HTTP・ルーター、家庭内ネットワークの設定。',
    },
  },
  {
    id: 'programming',
    icon: '💻',
    hue: 232,
    name: {
      'zh-hant': '程式設計基礎',
      'zh-hans': '编程基础',
      en: 'Programming Fundamentals',
      ja: 'プログラミングの基礎',
    },
    description: {
      'zh-hant': '程式思維、Python、JavaScript、Git 與除錯。',
      'zh-hans': '编程思维、Python、JavaScript、Git 与调试。',
      en: 'Computational thinking, Python, JavaScript, Git and debugging.',
      ja: 'プログラミング的思考、Python、JavaScript、Git、デバッグ。',
    },
  },
  {
    id: 'web',
    icon: '🕸️',
    hue: 272,
    name: {
      'zh-hant': '網頁與應用開發',
      'zh-hans': '网页与应用开发',
      en: 'Web & App Development',
      ja: 'Web とアプリ開発',
    },
    description: {
      'zh-hant': 'HTML、CSS、JavaScript、框架、後端與部署。',
      'zh-hans': 'HTML、CSS、JavaScript、框架、后端与部署。',
      en: 'HTML, CSS, JavaScript, frameworks, backends and deployment.',
      ja: 'HTML・CSS・JavaScript、フレームワーク、バックエンド、デプロイ。',
    },
  },
  {
    id: 'data',
    icon: '📊',
    hue: 174,
    name: {
      'zh-hant': '資料與資料庫',
      'zh-hans': '数据与数据库',
      en: 'Data & Databases',
      ja: 'データとデータベース',
    },
    description: {
      'zh-hant': '試算表、SQL、資料模型、NoSQL 與視覺化。',
      'zh-hans': '电子表格、SQL、数据模型、NoSQL 与可视化。',
      en: 'Spreadsheets, SQL, data modelling, NoSQL and visualisation.',
      ja: '表計算、SQL、データモデル、NoSQL、可視化。',
    },
  },
  {
    id: 'security',
    icon: '🔐',
    hue: 350,
    name: {
      'zh-hant': '資訊安全與隱私',
      'zh-hans': '信息安全与隐私',
      en: 'Security & Privacy',
      ja: '情報セキュリティとプライバシー',
    },
    description: {
      'zh-hant': '密碼、加密、網路攻防、Web 安全與個資保護。',
      'zh-hans': '密码、加密、网络攻防、Web 安全与隐私保护。',
      en: 'Passwords, encryption, attacks, web security and privacy.',
      ja: 'パスワード、暗号、攻撃と防御、Web セキュリティ。',
    },
  },
  {
    id: 'ai',
    icon: '🤖',
    hue: 306,
    name: {
      'zh-hant': '人工智慧與新科技',
      'zh-hans': '人工智能与新科技',
      en: 'AI & Emerging Tech',
      ja: 'AI と新しいテクノロジー',
    },
    description: {
      'zh-hant': 'AI 素養、大型語言模型、雲端、區塊鏈與量子運算。',
      'zh-hans': 'AI 素养、大语言模型、云计算、区块链与量子计算。',
      en: 'AI literacy, LLMs, cloud, blockchain and quantum computing.',
      ja: 'AI リテラシー、大規模言語モデル、クラウド、ブロックチェーン、量子コンピューティング。',
    },
  },
  {
    id: 'productivity',
    icon: '📝',
    hue: 56,
    name: {
      'zh-hant': '軟體應用與生產力',
      'zh-hans': '软件应用与生产力',
      en: 'Software & Productivity',
      ja: 'ソフトウェアと生産性',
    },
    description: {
      'zh-hant': '文書、試算表、簡報、協作與影音編輯。',
      'zh-hans': '文档、表格、演示、协作与影音编辑。',
      en: 'Documents, spreadsheets, slides, collaboration and media editing.',
      ja: '文書、表計算、プレゼン、コラボレーション、メディア編集。',
    },
  },
  {
    id: 'sysadmin',
    icon: '🛠️',
    hue: 96,
    name: {
      'zh-hant': '系統管理與雲端',
      'zh-hans': '系统管理与云',
      en: 'Sysadmin & Cloud',
      ja: 'システム管理とクラウド',
    },
    description: {
      'zh-hant': '伺服器、Linux 管理、Docker、CI/CD 與雲端平台。',
      'zh-hans': '服务器、Linux 管理、Docker、CI/CD 与云平台。',
      en: 'Servers, Linux administration, Docker, CI/CD and cloud platforms.',
      ja: 'サーバー、Linux 管理、Docker、CI/CD、クラウド。',
    },
  },
  {
    id: 'cs',
    icon: '🧮',
    hue: 322,
    name: {
      'zh-hant': '電腦科學核心',
      'zh-hans': '计算机科学核心',
      en: 'Computer Science Core',
      ja: 'コンピュータサイエンスの核心',
    },
    description: {
      'zh-hant': '二進位、演算法、編譯器、計算理論與密碼學數學。',
      'zh-hans': '二进制、算法、编译器、计算理论与密码学数学。',
      en: 'Binary, algorithms, compilers, computation theory and cryptography math.',
      ja: '2 進法、アルゴリズム、コンパイラ、計算理論、暗号の数学。',
    },
  },
];

export function getTrack(id: string): Track | undefined {
  return tracks.find((t) => t.id === id);
}
