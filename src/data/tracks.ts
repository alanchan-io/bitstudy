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
];

export function getTrack(id: string): Track | undefined {
  return tracks.find((t) => t.id === id);
}
