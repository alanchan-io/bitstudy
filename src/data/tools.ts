import type { Locale } from '../i18n/ui';

export interface Tool {
  id: string;
  icon: string;
  name: Record<Locale, string>;
  url: string;
  level: string;
  track: string;
  audience: Record<Locale, string>;
  install: Record<Locale, string>;
  price: Record<Locale, string>;
  terminal: Record<Locale, string>;
  summary: Record<Locale, string>;
  steps: Record<Locale, string[]>;
}

export const tools: Tool[] = [
{
    id: "khan-academy",
    icon: "🧮",
    name: {
        "zh-hant": "Khan Academy",
        "zh-hans": "Khan Academy",
        "en": "Khan Academy",
        "ja": "Khan Academy"
    },
    url: "https://www.khanacademy.org/",
    level: "L1",
    track: "basics",
    audience: {
        "zh-hant": "想免費補強數學、科學或電腦基礎的人",
        "zh-hans": "想免费补强数学、科学或电脑基础的人",
        "en": "Strengthening maths, science or computing basics for free",
        "ja": "数学、科学、コンピューターの基礎を無料で補いたい人"
    },
    install: {
        "zh-hant": "免安裝（追蹤進度需帳號）",
        "zh-hans": "免安装（追踪进度需账号）",
        "en": "No install (account needed to track progress)",
        "ja": "インストール不要（進捗記録にはアカウントが必要）"
    },
    price: {
        "zh-hant": "免費",
        "zh-hans": "免费",
        "en": "Free",
        "ja": "無料"
    },
    terminal: {
        "zh-hant": "不需要",
        "zh-hans": "不需要",
        "en": "Not needed",
        "ja": "不要"
    },
    summary: {
        "zh-hant": "非牟利免費學習平台，提供數學、科學、電腦等課程影片與練習。",
        "zh-hans": "非营利免费学习平台，提供数学、科学、电脑等课程视频与练习。",
        "en": "A non-profit free learning platform with videos and exercises in maths, science, computing and more.",
        "ja": "非営利の無料学習プラットフォーム。数学、科学、コンピューターなどの動画と演習があります。"
    },
    steps: {
        "zh-hant": [
            "開啟 https://www.khanacademy.org/",
            "搜尋想學的科目或課題，例如代數或程式設計",
            "觀看教學影片並完成練習",
            "註冊帳號以保存進度，逐步完成整個單元"
        ],
        "zh-hans": [
            "打开 https://www.khanacademy.org/",
            "搜索想学的科目或课题，例如代数或程序设计",
            "观看教学视频并完成练习",
            "注册账号以保存进度，逐步完成整个单元"
        ],
        "en": [
            "Open https://www.khanacademy.org/",
            "Search for a subject or topic, such as algebra or programming",
            "Watch the lessons and complete the exercises",
            "Create an account to save progress and finish units step by step"
        ],
        "ja": [
            "https://www.khanacademy.org/ を開く",
            "代数やプログラミングなど、学びたい科目を検索",
            "動画を見て演習を解く",
            "アカウントを作って進捗を保存し、単元を順に進める"
        ]
    },
  },
{
    id: "cs50",
    icon: "🎓",
    name: {
        "zh-hant": "CS50（哈佛大學）",
        "zh-hans": "CS50（哈佛大学）",
        "en": "CS50 (Harvard University)",
        "ja": "CS50（ハーバード大学）"
    },
    url: "https://cs50.harvard.edu/",
    level: "L1–L2",
    track: "basics",
    audience: {
        "zh-hant": "想有系統地入門電腦科學、跟大學課程學習的人",
        "zh-hans": "想有系统地入门计算机科学、跟大学课程学习的人",
        "en": "Learning computer science systematically through a university course",
        "ja": "大学の講義でコンピューターサイエンスを体系的に学びたい人"
    },
    install: {
        "zh-hant": "免安裝（報讀課程需帳號）",
        "zh-hans": "免安装（报读课程需账号）",
        "en": "No install (account needed to enrol)",
        "ja": "インストール不要（受講登録にはアカウントが必要）"
    },
    price: {
        "zh-hant": "課程免費旁聽（證書需付費，可選）",
        "zh-hans": "课程免费旁听（证书需付费，可选）",
        "en": "Free to audit (paid certificate optional)",
        "ja": "講義は無料で受講可（修了証は有料で任意）"
    },
    terminal: {
        "zh-hant": "可選",
        "zh-hans": "可选",
        "en": "Optional",
        "ja": "任意"
    },
    summary: {
        "zh-hant": "哈佛大學的電腦科學入門課程系列，經 edX 免費提供講座與習題；官方連結會轉址至 edX 的 CS50 頁面。",
        "zh-hans": "哈佛大学的计算机科学入门课程系列，经 edX 免费提供讲座与习题；官方链接会跳转至 edX 的 CS50 页面。",
        "en": "Harvard University's introductory computer science courses, with free lectures and problem sets via edX; the official link redirects to the CS50 page on edX.",
        "ja": "ハーバード大学のコンピューターサイエンス入門講座。edX で講義と課題を無料受講でき、公式リンクは edX の CS50 ページへ転送されます。"
    },
    steps: {
        "zh-hant": [
            "開啟 https://cs50.harvard.edu/（會轉址至 edX）",
            "選擇入門課程，例如 CS50x 電腦科學導論",
            "註冊 edX 帳號並免費旁聽報讀",
            "觀看講座並完成每週習題（Problem Set）"
        ],
        "zh-hans": [
            "打开 https://cs50.harvard.edu/（会跳转至 edX）",
            "选择入门课程，例如 CS50x 计算机科学导论",
            "注册 edX 账号并免费旁听报读",
            "观看讲座并完成每周习题（Problem Set）"
        ],
        "en": [
            "Open https://cs50.harvard.edu/ (redirects to edX)",
            "Choose an introductory course such as CS50x",
            "Create an edX account and enrol in the free audit track",
            "Watch the lectures and complete each problem set"
        ],
        "ja": [
            "https://cs50.harvard.edu/ を開く（edX へ転送）",
            "CS50x など入門講座を選ぶ",
            "edX アカウントを作り無料受講で登録",
            "講義を見て毎週の課題（Problem Set）を解く"
        ]
    },
  },
{
    id: 'python-shell',
    icon: '🌐',
    name: {
      'zh-hant': 'Python 官方線上直譯器',
      'zh-hans': 'Python 官方线上解释器',
      en: 'Official Python Online Shell',
      ja: 'Python 公式オンラインシェル',
    },
    url: 'https://www.python.org/shell/',
    level: 'L1',
    track: 'programming',
    audience: {
      'zh-hant': '想立刻試寫幾行、使用不能安裝軟體的電腦',
      'zh-hans': '想立刻试写几行、使用不能安装软件的电脑',
      en: 'Trying a few lines immediately, or using a computer where software cannot be installed',
      ja: 'すぐに数行試したい人、ソフトを入れられないパソコンを使う人',
    },
    install: { 'zh-hant': '免安裝', 'zh-hans': '免安装', en: 'No install', ja: 'インストール不要' },
    price: { 'zh-hant': '免費', 'zh-hans': '免费', en: 'Free', ja: '無料' },
    terminal: {
      'zh-hant': '不需要',
      'zh-hans': '不需要',
      en: 'Not needed',
      ja: '不要',
    },
    summary: {
      'zh-hant': 'Python 官方網站提供的互動式 Shell，開啟網頁即可輸入程式。',
      'zh-hans': 'Python 官方网站提供的交互式 Shell，打开网页即可输入程序。',
      en: 'An interactive shell provided by the official Python website — open the page and type.',
      ja: 'Python 公式サイトの対話型シェル。ページを開くだけで入力できます。',
    },
    steps: {
      'zh-hant': [
        '開啟 https://www.python.org/shell/',
        '在 >>> 後輸入 print("Hello")',
        '按 Enter，立即看到結果',
        '重新整理頁面後內容會清空，只適合短練習',
      ],
      'zh-hans': [
        '打开 https://www.python.org/shell/',
        '在 >>> 后输入 print("Hello")',
        '按 Enter，立即看到结果',
        '刷新页面后内容会清空，只适合短练习',
      ],
      en: [
        'Open https://www.python.org/shell/',
        'Type print("Hello") after >>>',
        'Press Enter to see the result immediately',
        'Refreshing clears everything — best for short practice',
      ],
      ja: [
        'https://www.python.org/shell/ を開く',
        '>>> の後ろに print("Hello") と入力する',
        'Enter を押すとすぐに結果が表示される',
        'ページを再読み込みすると消えるので短い練習向き',
      ],
    },
  },
{
    id: 'colab',
    icon: '📒',
    name: {
      'zh-hant': 'Google Colab',
      'zh-hans': 'Google Colab',
      en: 'Google Colab',
      ja: 'Google Colab',
    },
    url: 'https://colab.research.google.com/',
    level: 'L1–L2',
    track: 'programming',
    audience: {
      'zh-hant': '想用瀏覽器做筆記、儲存程式，之後學資料分析的人',
      'zh-hans': '想用浏览器做笔记、保存程序，之后学数据分析的人',
      en: 'Learners who want browser notebooks, saved code and later data analysis',
      ja: 'ブラウザでノートを作り、コードを保存して後でデータ分析もしたい人',
    },
    install: {
      'zh-hant': '免安裝（需 Google 帳號）',
      'zh-hans': '免安装（需 Google 账号）',
      en: 'No install (Google account required)',
      ja: 'インストール不要（Google アカウントが必要）',
    },
    price: { 'zh-hant': '免費', 'zh-hans': '免费', en: 'Free', ja: '無料' },
    terminal: {
      'zh-hant': '不需要',
      'zh-hans': '不需要',
      en: 'Not needed',
      ja: '不要',
    },
    summary: {
      'zh-hant': '瀏覽器中的 Python 筆記本，程式與輸出可保存到雲端硬碟。',
      'zh-hans': '浏览器中的 Python 笔记本，程序与输出可保存到云端硬盘。',
      en: 'Python notebooks in the browser; code and output are saved to cloud storage.',
      ja: 'ブラウザで使う Python ノートブック。コードと出力をクラウドに保存できます。',
    },
    steps: {
      'zh-hant': [
        '開啟 https://colab.research.google.com/ 並登入 Google 帳號',
        '按「新增筆記本」',
        '在儲存格輸入 print("Hello")',
        '按 Shift+Enter 執行，結果顯示在下方',
      ],
      'zh-hans': [
        '打开 https://colab.research.google.com/ 并登录 Google 账号',
        '按「新建笔记本」',
        '在单元格输入 print("Hello")',
        '按 Shift+Enter 执行，结果显示在下方',
      ],
      en: [
        'Open https://colab.research.google.com/ and sign in with Google',
        'Click “New notebook”',
        'Type print("Hello") in a cell',
        'Press Shift+Enter to run it and see the result below',
      ],
      ja: [
        'https://colab.research.google.com/ を開き Google アカウントでログイン',
        '「新しいノートブック」をクリック',
        'セルに print("Hello") と入力',
        'Shift+Enter で実行し、下に結果を確認',
      ],
    },
  },
{
    id: 'thonny',
    icon: '🐍',
    name: {
      'zh-hant': 'Thonny（最推薦新手）',
      'zh-hans': 'Thonny（最推荐新手）',
      en: 'Thonny (best for beginners)',
      ja: 'Thonny（初心者に一番おすすめ）',
    },
    url: 'https://thonny.org/',
    level: 'L1–L2',
    track: 'programming',
    audience: {
      'zh-hant': '完全新手、想在自己的電腦長期練習的人',
      'zh-hans': '完全新手、想在自己的电脑长期练习的人',
      en: 'Complete beginners who want to practise long-term on their own computer',
      ja: '完全な初心者で、自分のパソコンで長く練習したい人',
    },
    install: {
      'zh-hant': '需安裝（已內建 Python）',
      'zh-hans': '需安装（已内置 Python）',
      en: 'Install (Python bundled)',
      ja: 'インストール必要（Python 同梱）',
    },
    price: { 'zh-hant': '免費', 'zh-hans': '免费', en: 'Free', ja: '無料' },
    terminal: {
      'zh-hant': '不需要',
      'zh-hans': '不需要',
      en: 'Not needed',
      ja: '不要',
    },
    summary: {
      'zh-hant': '為初學者設計的圖形介面編輯器，安裝後即可寫程式、按鈕執行，不必使用終端機。',
      'zh-hans': '为初学者设计的图形界面编辑器，安装后即可写程序、按钮运行，不必使用终端机。',
      en: 'A beginner-friendly graphical editor: install it, write code and click Run — no terminal needed.',
      ja: '初心者向けのグラフィカルなエディター。インストール後、書いて実行ボタンを押すだけで端末は不要です。',
    },
    steps: {
      'zh-hant': [
        '開啟 https://thonny.org/，下載對應系統的安裝檔並安裝',
        '開啟 Thonny，在上方編輯區輸入 print("Hello")',
        '按 F5 或綠色執行鈕',
        '下方 Shell 顯示結果；按 Ctrl+S 儲存為 .py 檔',
      ],
      'zh-hans': [
        '打开 https://thonny.org/，下载对应系统的安装文件并安装',
        '打开 Thonny，在上方编辑区输入 print("Hello")',
        '按 F5 或绿色运行按钮',
        '下方 Shell 显示结果；按 Ctrl+S 保存为 .py 文件',
      ],
      en: [
        'Open https://thonny.org/, download the installer for your system and install it',
        'Open Thonny and type print("Hello") in the editor above',
        'Press F5 or the green Run button',
        'See the result in the Shell below; press Ctrl+S to save as a .py file',
      ],
      ja: [
        'https://thonny.org/ を開き、OS 用のインストーラーをダウンロードしてインストール',
        'Thonny を開き、上のエディターに print("Hello") と入力',
        'F5 か緑の実行ボタンを押す',
        '下の Shell に結果が出る。Ctrl+S で .py ファイルとして保存',
      ],
    },
  },
{
    id: 'idle',
    icon: '📝',
    name: {
      'zh-hant': 'IDLE（Python 附帶）',
      'zh-hans': 'IDLE（Python 附带）',
      en: 'IDLE (bundled with Python)',
      ja: 'IDLE（Python 付属）',
    },
    url: 'https://www.python.org/downloads/',
    level: 'L1–L2',
    track: 'programming',
    audience: {
      'zh-hant': '已從 python.org 安裝 Python，想用最簡單編輯器的人',
      'zh-hans': '已从 python.org 安装 Python，想用最简单编辑器的人',
      en: 'People who installed Python from python.org and want the simplest editor',
      ja: 'python.org から Python を入れた人で、最も簡単なエディターを使いたい人',
    },
    install: {
      'zh-hant': '隨 Python 安裝附帶',
      'zh-hans': '随 Python 安装附带',
      en: 'Included with Python',
      ja: 'Python のインストールに付属',
    },
    price: { 'zh-hant': '免費', 'zh-hans': '免费', en: 'Free', ja: '無料' },
    terminal: {
      'zh-hant': '不需要',
      'zh-hans': '不需要',
      en: 'Not needed',
      ja: '不要',
    },
    summary: {
      'zh-hant': 'Python 官方附帶的簡易編輯器，功能陽春但完全不需要終端機。',
      'zh-hans': 'Python 官方附带的简易编辑器，功能简单但完全不需要终端机。',
      en: 'The simple editor shipped with Python — basic, but no terminal required.',
      ja: 'Python に付属する簡易エディター。機能は最小限ですが端末は不要です。',
    },
    steps: {
      'zh-hant': [
        '從 https://www.python.org/downloads/ 安裝 Python（Windows 記得勾選 Add python.exe to PATH）',
        '在開始功能表或應用程式清單開啟 IDLE',
        '選 File → New File，輸入 print("Hello")',
        '按 F5（Run → Run Module），依提示存成 .py 檔',
      ],
      'zh-hans': [
        '从 https://www.python.org/downloads/ 安装 Python（Windows 记得勾选 Add python.exe to PATH）',
        '在开始菜单或应用程序列表打开 IDLE',
        '选 File → New File，输入 print("Hello")',
        '按 F5（Run → Run Module），按提示保存为 .py 文件',
      ],
      en: [
        'Install Python from https://www.python.org/downloads/ (on Windows tick Add python.exe to PATH)',
        'Open IDLE from the Start menu or Applications list',
        'Choose File → New File and type print("Hello")',
        'Press F5 (Run → Run Module) and save as a .py file when asked',
      ],
      ja: [
        'https://www.python.org/downloads/ から Python をインストール（Windows は Add python.exe to PATH にチェック）',
        'スタートメニューまたはアプリ一覧から IDLE を開く',
        'File → New File を選び print("Hello") と入力',
        'F5（Run → Run Module）を押し、指示に従って .py で保存',
      ],
    },
  },
{
    id: 'vscode',
    icon: '💻',
    name: {
      'zh-hant': 'Visual Studio Code',
      'zh-hans': 'Visual Studio Code',
      en: 'Visual Studio Code',
      ja: 'Visual Studio Code',
    },
    url: 'https://code.visualstudio.com/',
    level: 'L3–L4',
    track: 'programming',
    audience: {
      'zh-hant': '開始做專案、想用專業編輯器與多種語言的人',
      'zh-hans': '开始做项目、想用专业编辑器与多种语言的人',
      en: 'Learners starting projects who want a professional multi-language editor',
      ja: 'プロジェクトを始めたい人、本格的な多言語エディターを使いたい人',
    },
    install: {
      'zh-hant': '需安裝（另加 Python 擴充）',
      'zh-hans': '需安装（另加 Python 扩展）',
      en: 'Install (plus Python extension)',
      ja: 'インストール必要（Python 拡張機能も追加）',
    },
    price: { 'zh-hant': '免費', 'zh-hans': '免费', en: 'Free', ja: '無料' },
    terminal: {
      'zh-hant': '可選（用右上角執行鈕即可）',
      'zh-hans': '可选（用右上角运行按钮即可）',
      en: 'Optional (use the Run button at top-right)',
      ja: '任意（右上の実行ボタンで可）',
    },
    summary: {
      'zh-hant': '通用程式編輯器，安裝 Python 擴充後可寫較大型專案。',
      'zh-hans': '通用程序编辑器，安装 Python 扩展后可写较大型项目。',
      en: 'A general-purpose editor; add the Python extension for larger projects.',
      ja: '汎用エディター。Python 拡張機能を入れると大きめのプロジェクトも書けます。',
    },
    steps: {
      'zh-hant': [
        '至 https://code.visualstudio.com/ 下載並安裝',
        '開啟擴充功能，搜尋 Python 並安裝（Microsoft 官方）',
        '開啟資料夾，新增 hello.py，輸入 print("Hello")',
        '按右上角 ▷ Run Python File 執行，結果顯示在下方終端面板',
      ],
      'zh-hans': [
        '到 https://code.visualstudio.com/ 下载并安装',
        '打开扩展，搜索 Python 并安装（Microsoft 官方）',
        '打开文件夹，新建 hello.py，输入 print("Hello")',
        '按右上角 ▷ Run Python File 运行，结果显示在下方终端面板',
      ],
      en: [
        'Download and install from https://code.visualstudio.com/',
        'Open Extensions, search for Python and install the official Microsoft extension',
        'Open a folder, create hello.py and type print("Hello")',
        'Click ▷ Run Python File at top-right; output appears in the panel below',
      ],
      ja: [
        'https://code.visualstudio.com/ からダウンロードしてインストール',
        '拡張機能で Python を検索し、Microsoft 公式の拡張をインストール',
        'フォルダーを開き hello.py を作成して print("Hello") と入力',
        '右上の ▷ Run Python File を押すと下のパネルに結果が出る',
      ],
    },
  },
{
    id: 'pycharm',
    icon: '🧰',
    name: {
      'zh-hant': 'PyCharm Community',
      'zh-hans': 'PyCharm Community',
      en: 'PyCharm Community',
      ja: 'PyCharm Community',
    },
    url: 'https://www.jetbrains.com/pycharm/download/',
    level: 'L3–L4',
    track: 'programming',
    audience: {
      'zh-hant': '做較大型 Python 專案、需要除錯與專案管理的人',
      'zh-hans': '做较大型 Python 项目、需要调试与项目管理的人',
      en: 'Larger Python projects that benefit from debugging and project management',
      ja: '大きめの Python プロジェクトで、デバッグやプロジェクト管理をしたい人',
    },
    install: {
      'zh-hant': '需安裝',
      'zh-hans': '需安装',
      en: 'Install',
      ja: 'インストール必要',
    },
    price: {
      'zh-hant': 'Community 免費；Pro 付費',
      'zh-hans': 'Community 免费；Pro 付费',
      en: 'Community free; Pro paid',
      ja: 'Community 無料、Pro 有料',
    },
    terminal: {
      'zh-hant': '可選（多數操作由介面按鈕完成）',
      'zh-hans': '可选（多数操作由界面按钮完成）',
      en: 'Optional (most actions have menu buttons)',
      ja: '任意（多くの操作はボタンで可能）',
    },
    summary: {
      'zh-hant': '專業 Python 整合開發環境，功能完整但對新手較複雜。',
      'zh-hans': '专业 Python 集成开发环境，功能完整但对新手较复杂。',
      en: 'A full Python IDE — powerful, but more complex for beginners.',
      ja: '本格的な Python 統合開発環境。高機能ですが初心者には少し複雑です。',
    },
    steps: {
      'zh-hant': [
        '至 https://www.jetbrains.com/pycharm/download/ 下載 Community 版',
        '安裝後開啟，建立 New Project',
        '在專案中新增 hello.py，輸入 print("Hello")',
        '按右上角綠色 ▷ 執行，結果顯示在下方 Run 面板',
      ],
      'zh-hans': [
        '到 https://www.jetbrains.com/pycharm/download/ 下载 Community 版',
        '安装后打开，新建 New Project',
        '在项目中新建 hello.py，输入 print("Hello")',
        '按右上角绿色 ▷ 运行，结果显示在下方 Run 面板',
      ],
      en: [
        'Download the Community edition from https://www.jetbrains.com/pycharm/download/',
        'Open it after installing and choose New Project',
        'Add hello.py to the project and type print("Hello")',
        'Click the green ▷ at top-right; output appears in the Run panel below',
      ],
      ja: [
        'https://www.jetbrains.com/pycharm/download/ から Community 版をダウンロード',
        'インストール後に開き、New Project を作成',
        'プロジェクトに hello.py を追加し print("Hello") と入力',
        '右上の緑の ▷ で実行し、下の Run パネルで結果を確認',
      ],
    },
  },
{
    id: "github",
    icon: "🐙",
    name: {
        "zh-hant": "GitHub",
        "zh-hans": "GitHub",
        "en": "GitHub",
        "ja": "GitHub"
    },
    url: "https://github.com/",
    level: "L2",
    track: 'programming',
    audience: {
        "zh-hant": "想保存專案、與人協作、參與開源的人",
        "zh-hans": "想保存项目、与人协作、参与开源的人",
        "en": "Saving projects, collaborating and joining open source",
        "ja": "プロジェクト保存、共同作業、オープンソース参加をしたい人"
    },
    install: {
        "zh-hant": "免安裝（需帳號）",
        "zh-hans": "免安装（需账号）",
        "en": "No install (account required)",
        "ja": "インストール不要（アカウントが必要）"
    },
    price: {
        "zh-hant": "免費（付費方案可選）",
        "zh-hans": "免费（付费方案可选）",
        "en": "Free (paid plans optional)",
        "ja": "無料（有料プランは任意）"
    },
    terminal: {
        "zh-hant": "可選",
        "zh-hans": "可选",
        "en": "Optional",
        "ja": "任意"
    },
    summary: {
        "zh-hant": "全球最大的程式碼託管與協作平台，可管理倉庫、Issue 與 Pull Request。",
        "zh-hans": "全球最大的代码托管与协作平台，可管理仓库、Issue 与 Pull Request。",
        "en": "The largest code hosting and collaboration platform for repositories, issues and pull requests.",
        "ja": "リポジトリ、Issue、Pull Request を扱う世界最大級のコード共有・共同作業プラットフォームです。"
    },
    steps: {
        "zh-hant": [
            "開啟 https://github.com/ 並註冊帳號",
            "按 New repository 建立倉庫",
            "上傳檔案或用 Git 推送程式",
            "用 Issue 討論問題，用 Pull Request 提出修改"
        ],
        "zh-hans": [
            "打开 https://github.com/ 并注册账号",
            "按 New repository 新建仓库",
            "上传文件或用 Git 推送程序",
            "用 Issue 讨论问题，用 Pull Request 提出修改"
        ],
        "en": [
            "Open https://github.com/ and sign up",
            "Click New repository to create one",
            "Upload files or push code with Git",
            "Discuss in Issues and propose changes with Pull Requests"
        ],
        "ja": [
            "https://github.com/ を開きアカウント登録",
            "New repository でリポジトリ作成",
            "ファイルをアップロードするか Git で push",
            "Issue で相談し、Pull Request で変更を提案"
        ]
    },
  },
{
    id: "git",
    icon: "🌿",
    name: {
        "zh-hant": "Git",
        "zh-hans": "Git",
        "en": "Git",
        "ja": "Git"
    },
    url: "https://git-scm.com/downloads",
    level: "L2",
    track: 'programming',
    audience: {
        "zh-hant": "學版本控制、想保存程式歷史的人",
        "zh-hans": "学版本控制、想保存程序历史的人",
        "en": "Learning version control and saving code history",
        "ja": "バージョン管理を学び、コードの履歴を残したい人"
    },
    install: {
        "zh-hant": "需安裝",
        "zh-hans": "需安装",
        "en": "Install",
        "ja": "インストール必要"
    },
    price: {
        "zh-hant": "免費",
        "zh-hans": "免费",
        "en": "Free",
        "ja": "無料"
    },
    terminal: {
        "zh-hant": "需要終端機",
        "zh-hans": "需要终端机",
        "en": "Terminal needed",
        "ja": "端末が必要"
    },
    summary: {
        "zh-hant": "分散式版本控制工具，記錄每一次修改，可分支、合併與還原。",
        "zh-hans": "分布式版本控制工具，记录每一次修改，可分支、合并与还原。",
        "en": "Distributed version control that records changes and supports branching, merging and restoring.",
        "ja": "変更を記録し、ブランチ・マージ・復元ができる分散型バージョン管理ツールです。"
    },
    steps: {
        "zh-hant": [
            "從 https://git-scm.com/downloads 下載並安裝",
            "開啟終端機，輸入 git --version 確認",
            "在專案資料夾輸入 git init",
            "修改後用 git add 與 git commit 保存版本"
        ],
        "zh-hans": [
            "从 https://git-scm.com/downloads 下载并安装",
            "打开终端机，输入 git --version 确认",
            "在项目文件夹输入 git init",
            "修改后用 git add 与 git commit 保存版本"
        ],
        "en": [
            "Download and install from https://git-scm.com/downloads",
            "Open a terminal and run git --version",
            "Run git init in your project folder",
            "Save versions with git add and git commit"
        ],
        "ja": [
            "https://git-scm.com/downloads からダウンロードしてインストール",
            "端末を開き git --version で確認",
            "プロジェクトフォルダーで git init",
            "git add と git commit で版を保存"
        ]
    },
  },
{
    id: "nodejs",
    icon: "🟢",
    name: {
        "zh-hant": "Node.js",
        "zh-hans": "Node.js",
        "en": "Node.js",
        "ja": "Node.js"
    },
    url: "https://nodejs.org/",
    level: "L2–L3",
    track: 'programming',
    audience: {
        "zh-hant": "想在瀏覽器外執行 JavaScript、做工具或伺服器的人",
        "zh-hans": "想在浏览器外运行 JavaScript、做工具或服务器的人",
        "en": "Running JavaScript outside the browser for tools or servers",
        "ja": "ブラウザ外で JavaScript を実行し、ツールやサーバーを作りたい人"
    },
    install: {
        "zh-hant": "需安裝",
        "zh-hans": "需安装",
        "en": "Install",
        "ja": "インストール必要"
    },
    price: {
        "zh-hant": "免費",
        "zh-hans": "免费",
        "en": "Free",
        "ja": "無料"
    },
    terminal: {
        "zh-hant": "需要終端機",
        "zh-hans": "需要终端机",
        "en": "Terminal needed",
        "ja": "端末が必要"
    },
    summary: {
        "zh-hant": "JavaScript 執行環境，附帶 npm 套件管理工具。",
        "zh-hans": "JavaScript 运行环境，附带 npm 包管理工具。",
        "en": "A JavaScript runtime that includes the npm package manager.",
        "ja": "npm パッケージマネージャーを含む JavaScript 実行環境です。"
    },
    steps: {
        "zh-hant": [
            "從 https://nodejs.org/ 下載 LTS 版並安裝",
            "開啟終端機，輸入 node --version 確認",
            "建立 hello.js，輸入 console.log(\"Hello\")",
            "輸入 node hello.js 執行"
        ],
        "zh-hans": [
            "从 https://nodejs.org/ 下载 LTS 版并安装",
            "打开终端机，输入 node --version 确认",
            "新建 hello.js，输入 console.log(\"Hello\")",
            "输入 node hello.js 运行"
        ],
        "en": [
            "Download the LTS version from https://nodejs.org/ and install it",
            "Open a terminal and run node --version",
            "Create hello.js with console.log(\"Hello\")",
            "Run node hello.js"
        ],
        "ja": [
            "https://nodejs.org/ から LTS 版をダウンロードしてインストール",
            "端末で node --version を確認",
            "hello.js に console.log(\"Hello\") と書く",
            "node hello.js で実行"
        ]
    },
  },
{
    id: "jupyter",
    icon: "📓",
    name: {
        "zh-hant": "JupyterLab 線上試用",
        "zh-hans": "JupyterLab 在线试用",
        "en": "JupyterLab Online Try",
        "ja": "JupyterLab オンライン体験"
    },
    url: "https://jupyter.org/try",
    level: "L1–L2",
    track: "programming",
    audience: {
        "zh-hant": "想在瀏覽器試 Python、做資料分析或寫筆記式程式的人",
        "zh-hans": "想在浏览器试 Python、做数据分析或写笔记式程序的人",
        "en": "Trying Python in the browser for data analysis or notebook-style code",
        "ja": "ブラウザで Python を試し、データ分析やノート形式のコードを書きたい人"
    },
    install: {
        "zh-hant": "免安裝（線上試用）",
        "zh-hans": "免安装（在线试用）",
        "en": "No install (online try)",
        "ja": "インストール不要（オンライン体験）"
    },
    price: {
        "zh-hant": "免費",
        "zh-hans": "免费",
        "en": "Free",
        "ja": "無料"
    },
    terminal: {
        "zh-hant": "不需要",
        "zh-hans": "不需要",
        "en": "Not needed",
        "ja": "不要"
    },
    summary: {
        "zh-hant": "Jupyter 官方線上試用頁，可在瀏覽器開啟 JupyterLab，把程式、文字說明與圖表放在同一份筆記中逐段執行。",
        "zh-hans": "Jupyter 官方在线试用页，可在浏览器打开 JupyterLab，把程序、文字说明与图表放在同一份笔记中逐段运行。",
        "en": "The official Jupyter try page: open JupyterLab in the browser and run code, notes and charts section by section in one notebook.",
        "ja": "Jupyter 公式の体験ページ。ブラウザで JupyterLab を開き、コード・説明・グラフを1つのノートで順に実行できます。"
    },
    steps: {
        "zh-hant": [
            "開啟 https://jupyter.org/try",
            "選擇在瀏覽器中試用 JupyterLab",
            "新增筆記本，在儲存格輸入 Python 程式",
            "逐格執行，查看輸出與圖表"
        ],
        "zh-hans": [
            "打开 https://jupyter.org/try",
            "选择在浏览器中试用 JupyterLab",
            "新建笔记本，在单元格输入 Python 程序",
            "逐格运行，查看输出与图表"
        ],
        "en": [
            "Open https://jupyter.org/try",
            "Choose to try JupyterLab in the browser",
            "Create a notebook and type Python code in a cell",
            "Run cells one by one and check the output and charts"
        ],
        "ja": [
            "https://jupyter.org/try を開く",
            "ブラウザで JupyterLab を試す方を選ぶ",
            "ノートブックを作成し、セルに Python コードを書く",
            "セルごとに実行し、出力とグラフを確認"
        ]
    },
  },
{
    id: "replit",
    icon: "💻",
    name: {
        "zh-hant": "Replit",
        "zh-hans": "Replit",
        "en": "Replit",
        "ja": "Replit"
    },
    url: "https://replit.com/",
    level: "L1",
    track: "programming",
    audience: {
        "zh-hant": "不想安裝環境、想在瀏覽器直接寫和執行程式的初學者",
        "zh-hans": "不想安装环境、想在浏览器直接写和运行程序的初学者",
        "en": "Beginners who want to write and run code in the browser without installing anything",
        "ja": "環境を入れず、ブラウザで直接コードを書いて実行したい初心者"
    },
    install: {
        "zh-hant": "免安裝（需帳號）",
        "zh-hans": "免安装（需账号）",
        "en": "No install (account required)",
        "ja": "インストール不要（アカウントが必要）"
    },
    price: {
        "zh-hant": "免費版（功能有限，付費方案可選）",
        "zh-hans": "免费版（功能有限，付费方案可选）",
        "en": "Free plan (limited; paid plans optional)",
        "ja": "無料プラン（制限あり、有料プランは任意）"
    },
    terminal: {
        "zh-hant": "可選（內置主控台）",
        "zh-hans": "可选（内置控制台）",
        "en": "Optional (built-in console)",
        "ja": "任意（コンソール内蔵）"
    },
    summary: {
        "zh-hant": "瀏覽器中的線上開發環境，支援多種語言，可即時執行程式並分享作品；免費版有使用限制。",
        "zh-hans": "浏览器中的在线开发环境，支持多种语言，可即时运行程序并分享作品；免费版有使用限制。",
        "en": "An online development environment in the browser supporting many languages, with instant runs and sharing; the free plan has limits.",
        "ja": "ブラウザのオンライン開発環境。多くの言語に対応し、すぐ実行して共有できます。無料プランには制限があります。"
    },
    steps: {
        "zh-hant": [
            "開啟 https://replit.com/ 並註冊帳號",
            "建立新專案並選擇語言",
            "在編輯器輸入程式",
            "按 Run 執行，在主控台查看結果"
        ],
        "zh-hans": [
            "打开 https://replit.com/ 并注册账号",
            "新建项目并选择语言",
            "在编辑器输入程序",
            "按 Run 运行，在控制台查看结果"
        ],
        "en": [
            "Open https://replit.com/ and sign up",
            "Create a new project and pick a language",
            "Type your code in the editor",
            "Click Run and check the result in the console"
        ],
        "ja": [
            "https://replit.com/ を開きアカウント登録",
            "新しいプロジェクトを作成し言語を選ぶ",
            "エディタにコードを書く",
            "Run を押してコンソールで結果を確認"
        ]
    },
  },
{
    id: "freecodecamp",
    icon: "🔥",
    name: {
        "zh-hant": "freeCodeCamp",
        "zh-hans": "freeCodeCamp",
        "en": "freeCodeCamp",
        "ja": "freeCodeCamp"
    },
    url: "https://www.freecodecamp.org/",
    level: "L1",
    track: "programming",
    audience: {
        "zh-hant": "想免費自學程式、按課程逐步練習的初學者",
        "zh-hans": "想免费自学程序、按课程逐步练习的初学者",
        "en": "Beginners learning to code for free with step-by-step courses",
        "ja": "無料でプログラミングを自習し、コースで段階的に練習したい初心者"
    },
    install: {
        "zh-hant": "免安裝（保存進度需帳號）",
        "zh-hans": "免安装（保存进度需账号）",
        "en": "No install (account to save progress)",
        "ja": "インストール不要（進捗保存にはアカウントが必要）"
    },
    price: {
        "zh-hant": "免費",
        "zh-hans": "免费",
        "en": "Free",
        "ja": "無料"
    },
    terminal: {
        "zh-hant": "不需要",
        "zh-hans": "不需要",
        "en": "Not needed",
        "ja": "不要"
    },
    summary: {
        "zh-hant": "免費互動課程平台，涵蓋網頁開發、Python、資料分析等，完成專案可取得證書；課程以英文為主。",
        "zh-hans": "免费互动课程平台，涵盖网页开发、Python、数据分析等，完成项目可取得证书；课程以英文为主。",
        "en": "Free interactive courses covering web development, Python, data analysis and more, with certificates for completed projects; courses are mainly in English.",
        "ja": "Web 開発、Python、データ分析などの無料インタラクティブコース。プロジェクト完了で証明書も取得できます。主に英語です。"
    },
    steps: {
        "zh-hant": [
            "開啟 https://www.freecodecamp.org/",
            "註冊帳號以保存學習進度",
            "選擇一門課程，從第一課開始",
            "邊學邊在瀏覽器完成練習與專案"
        ],
        "zh-hans": [
            "打开 https://www.freecodecamp.org/",
            "注册账号以保存学习进度",
            "选择一门课程，从第一课开始",
            "边学边在浏览器完成练习与项目"
        ],
        "en": [
            "Open https://www.freecodecamp.org/",
            "Sign up to save your progress",
            "Pick a course and start from the first lesson",
            "Complete exercises and projects in the browser as you learn"
        ],
        "ja": [
            "https://www.freecodecamp.org/ を開く",
            "アカウント登録して進捗を保存",
            "コースを選び、最初のレッスンから開始",
            "ブラウザで演習とプロジェクトを進める"
        ]
    },
  },
{
    id: "github-desktop",
    icon: "🖥️",
    name: {
        "zh-hant": "GitHub Desktop",
        "zh-hans": "GitHub Desktop",
        "en": "GitHub Desktop",
        "ja": "GitHub Desktop"
    },
    url: "https://github.com/apps/desktop",
    level: "L1–L2",
    track: "programming",
    audience: {
        "zh-hant": "想用圖形介面做 Git 版本控制、同步 GitHub 倉庫的人",
        "zh-hans": "想用图形界面做 Git 版本控制、同步 GitHub 仓库的人",
        "en": "Using Git version control and syncing GitHub repositories through a graphical interface",
        "ja": "画面操作で Git のバージョン管理をし、GitHub リポジトリと同期したい人"
    },
    install: {
        "zh-hant": "需安裝（連 GitHub 需帳號）",
        "zh-hans": "需安装（连 GitHub 需账号）",
        "en": "Install (GitHub account to sync)",
        "ja": "インストール必要（同期には GitHub アカウントが必要）"
    },
    price: {
        "zh-hant": "免費",
        "zh-hans": "免费",
        "en": "Free",
        "ja": "無料"
    },
    terminal: {
        "zh-hant": "可選",
        "zh-hans": "可选",
        "en": "Optional",
        "ja": "任意"
    },
    summary: {
        "zh-hant": "GitHub 官方桌面程式，以圖形介面完成複製倉庫、提交、分支與推送，不必先學 Git 指令。",
        "zh-hans": "GitHub 官方桌面程序，以图形界面完成克隆仓库、提交、分支与推送，不必先学 Git 命令。",
        "en": "GitHub's official desktop app for cloning, committing, branching and pushing through a graphical interface, without learning Git commands first.",
        "ja": "GitHub 公式デスクトップアプリ。クローン、コミット、ブランチ、push を画面操作で行え、Git コマンドを先に覚える必要がありません。"
    },
    steps: {
        "zh-hant": [
            "從 https://github.com/apps/desktop 下載並安裝",
            "登入 GitHub 帳號",
            "複製現有倉庫或建立新倉庫",
            "修改檔案後寫提交訊息並推送"
        ],
        "zh-hans": [
            "从 https://github.com/apps/desktop 下载并安装",
            "登录 GitHub 账号",
            "克隆现有仓库或新建仓库",
            "修改文件后写提交信息并推送"
        ],
        "en": [
            "Download and install from https://github.com/apps/desktop",
            "Sign in with your GitHub account",
            "Clone an existing repository or create a new one",
            "Edit files, write a commit message and push"
        ],
        "ja": [
            "https://github.com/apps/desktop からダウンロードしてインストール",
            "GitHub アカウントでサインイン",
            "既存リポジトリをクローンするか新規作成",
            "ファイルを変更し、コミットメッセージを書いて push"
        ]
    },
  },
{
    id: "mdn",
    icon: "📚",
    name: {
        "zh-hant": "MDN Web Docs",
        "zh-hans": "MDN Web Docs",
        "en": "MDN Web Docs",
        "ja": "MDN Web Docs"
    },
    url: "https://developer.mozilla.org/",
    level: "L1–L3",
    track: 'web',
    audience: {
        "zh-hant": "學 HTML、CSS、JavaScript，需要查文件的人",
        "zh-hans": "学 HTML、CSS、JavaScript，需要查文档的人",
        "en": "Learning HTML, CSS or JavaScript and needing references",
        "ja": "HTML、CSS、JavaScript を学び、資料を調べたい人"
    },
    install: {
        "zh-hant": "免安裝",
        "zh-hans": "免安装",
        "en": "No install",
        "ja": "インストール不要"
    },
    price: {
        "zh-hant": "免費",
        "zh-hans": "免费",
        "en": "Free",
        "ja": "無料"
    },
    terminal: {
        "zh-hant": "不需要",
        "zh-hans": "不需要",
        "en": "Not needed",
        "ja": "不要"
    },
    summary: {
        "zh-hant": "Mozilla 維護的權威 Web 文件，含教學、參考與範例。",
        "zh-hans": "Mozilla 维护的权威 Web 文档，含教程、参考与示例。",
        "en": "Authoritative web documentation by Mozilla, with guides, references and examples.",
        "ja": "Mozilla が保守する信頼できる Web ドキュメント。ガイド、リファレンス、例があります。"
    },
    steps: {
        "zh-hant": [
            "開啟 https://developer.mozilla.org/",
            "搜尋想查的標籤、屬性或函式",
            "閱讀範例並在頁面中試改",
            "收藏常用頁面，寫網站時隨時查"
        ],
        "zh-hans": [
            "打开 https://developer.mozilla.org/",
            "搜索想查的标签、属性或函数",
            "阅读示例并在页面中试改",
            "收藏常用页面，写网站时随时查"
        ],
        "en": [
            "Open https://developer.mozilla.org/",
            "Search for a tag, property or function",
            "Read the examples and try editing them",
            "Bookmark pages you use while building sites"
        ],
        "ja": [
            "https://developer.mozilla.org/ を開く",
            "タグ、プロパティ、関数を検索",
            "例を読んでページ上で試す",
            "よく使うページをブックマーク"
        ]
    },
  },
{
    id: "excalidraw",
    icon: "✏️",
    name: {
        "zh-hant": "Excalidraw",
        "zh-hans": "Excalidraw",
        "en": "Excalidraw",
        "ja": "Excalidraw"
    },
    url: "https://excalidraw.com/",
    level: "L1",
    track: 'web',
    audience: {
        "zh-hant": "想畫流程圖、系統圖、整理想法的人",
        "zh-hans": "想画流程图、系统图、整理想法的人",
        "en": "Drawing flowcharts, system diagrams and ideas",
        "ja": "フローチャートやシステム図、アイデア整理をしたい人"
    },
    install: {
        "zh-hant": "免安裝",
        "zh-hans": "免安装",
        "en": "No install",
        "ja": "インストール不要"
    },
    price: {
        "zh-hant": "免費",
        "zh-hans": "免费",
        "en": "Free",
        "ja": "無料"
    },
    terminal: {
        "zh-hant": "不需要",
        "zh-hans": "不需要",
        "en": "Not needed",
        "ja": "不要"
    },
    summary: {
        "zh-hant": "瀏覽器中的手繪風白板，適合畫圖解與架構圖，可匯出圖片。",
        "zh-hans": "浏览器中的手绘风白板，适合画图解与架构图，可导出图片。",
        "en": "A hand-drawn style whiteboard in the browser for diagrams and architecture sketches, with image export.",
        "ja": "ブラウザの手描き風ホワイトボード。図解や構成図を描き、画像に書き出せます。"
    },
    steps: {
        "zh-hant": [
            "開啟 https://excalidraw.com/",
            "用形狀與箭頭畫出想法",
            "雙擊形狀加入文字",
            "從選單匯出 PNG 或 SVG"
        ],
        "zh-hans": [
            "打开 https://excalidraw.com/",
            "用形状与箭头画出想法",
            "双击形状加入文字",
            "从菜单导出 PNG 或 SVG"
        ],
        "en": [
            "Open https://excalidraw.com/",
            "Sketch ideas with shapes and arrows",
            "Double-click a shape to add text",
            "Export PNG or SVG from the menu"
        ],
        "ja": [
            "https://excalidraw.com/ を開く",
            "図形と矢印でアイデアを描く",
            "図形をダブルクリックして文字追加",
            "メニューから PNG や SVG を書き出す"
        ]
    },
  },
{
    id: "codepen",
    icon: "🖊️",
    name: {
        "zh-hant": "CodePen",
        "zh-hans": "CodePen",
        "en": "CodePen",
        "ja": "CodePen"
    },
    url: "https://codepen.io/",
    level: "L1",
    track: "web",
    audience: {
        "zh-hant": "學 HTML、CSS、JavaScript，想即時預覽網頁效果的人",
        "zh-hans": "学 HTML、CSS、JavaScript，想即时预览网页效果的人",
        "en": "Learning HTML, CSS and JavaScript with instant page previews",
        "ja": "HTML、CSS、JavaScript を学び、ページの見た目をすぐ確認したい人"
    },
    install: {
        "zh-hant": "免安裝（儲存作品需帳號）",
        "zh-hans": "免安装（保存作品需账号）",
        "en": "No install (account to save work)",
        "ja": "インストール不要（保存にはアカウントが必要）"
    },
    price: {
        "zh-hant": "免費版（付費 PRO 可選）",
        "zh-hans": "免费版（付费 PRO 可选）",
        "en": "Free plan (paid PRO optional)",
        "ja": "無料プラン（有料 PRO は任意）"
    },
    terminal: {
        "zh-hant": "不需要",
        "zh-hans": "不需要",
        "en": "Not needed",
        "ja": "不要"
    },
    summary: {
        "zh-hant": "線上前端編輯器，在同一畫面寫 HTML、CSS、JavaScript 並即時預覽，也可觀摩他人作品。",
        "zh-hans": "在线前端编辑器，在同一画面写 HTML、CSS、JavaScript 并即时预览，也可观摩他人作品。",
        "en": "An online front-end editor: write HTML, CSS and JavaScript on one screen with live preview, and browse other people's work.",
        "ja": "オンラインのフロントエンドエディタ。HTML、CSS、JavaScript を1画面で書き、すぐプレビューでき、他人の作品も見られます。"
    },
    steps: {
        "zh-hant": [
            "開啟 https://codepen.io/",
            "建立新的 Pen",
            "分別在 HTML、CSS、JS 欄位輸入程式",
            "查看即時預覽，註冊後可儲存分享"
        ],
        "zh-hans": [
            "打开 https://codepen.io/",
            "新建一个 Pen",
            "分别在 HTML、CSS、JS 栏位输入程序",
            "查看即时预览，注册后可保存分享"
        ],
        "en": [
            "Open https://codepen.io/",
            "Create a new Pen",
            "Type code into the HTML, CSS and JS panels",
            "Watch the live preview; sign up to save and share"
        ],
        "ja": [
            "https://codepen.io/ を開く",
            "新しい Pen を作成",
            "HTML、CSS、JS の各欄にコードを書く",
            "プレビューを確認し、登録すれば保存・共有可能"
        ]
    },
  },
{
    id: "w3schools",
    icon: "🎓",
    name: {
        "zh-hant": "W3Schools",
        "zh-hans": "W3Schools",
        "en": "W3Schools",
        "ja": "W3Schools"
    },
    url: "https://www.w3schools.com/",
    level: "L1",
    track: "web",
    audience: {
        "zh-hant": "初學網頁開發，想邊看教學邊試範例的人",
        "zh-hans": "初学网页开发，想边看教程边试示例的人",
        "en": "Web beginners who want tutorials with examples to try",
        "ja": "Web 開発の初心者で、チュートリアルを見ながら例を試したい人"
    },
    install: {
        "zh-hant": "免安裝",
        "zh-hans": "免安装",
        "en": "No install",
        "ja": "インストール不要"
    },
    price: {
        "zh-hant": "教學免費（付費課程與證書可選）",
        "zh-hans": "教程免费（付费课程与证书可选）",
        "en": "Free tutorials (paid courses and certificates optional)",
        "ja": "チュートリアルは無料（有料コース・証明書は任意）"
    },
    terminal: {
        "zh-hant": "不需要",
        "zh-hans": "不需要",
        "en": "Not needed",
        "ja": "不要"
    },
    summary: {
        "zh-hant": "網頁技術教學網站，含 HTML、CSS、JavaScript 等入門教學與可即時試改的範例；內容以英文為主。",
        "zh-hans": "网页技术教程网站，含 HTML、CSS、JavaScript 等入门教程与可即时试改的示例；内容以英文为主。",
        "en": "A web technology tutorial site with beginner guides to HTML, CSS, JavaScript and more, plus examples you can edit and run; mainly in English.",
        "ja": "HTML、CSS、JavaScript などの入門チュートリアルと、編集して試せる例がある Web 技術学習サイト。主に英語です。"
    },
    steps: {
        "zh-hant": [
            "開啟 https://www.w3schools.com/",
            "選擇想學的主題，例如 HTML",
            "閱讀教學並按 Try it Yourself 試範例",
            "改動範例程式，觀察結果變化"
        ],
        "zh-hans": [
            "打开 https://www.w3schools.com/",
            "选择想学的主题，例如 HTML",
            "阅读教程并按 Try it Yourself 试示例",
            "改动示例程序，观察结果变化"
        ],
        "en": [
            "Open https://www.w3schools.com/",
            "Pick a topic to learn, such as HTML",
            "Read the tutorial and click Try it Yourself on examples",
            "Change the example code and see how the result changes"
        ],
        "ja": [
            "https://www.w3schools.com/ を開く",
            "HTML など学びたいテーマを選ぶ",
            "チュートリアルを読み、Try it Yourself で例を試す",
            "例のコードを変えて結果の変化を見る"
        ]
    },
  },
{
    id: "figma",
    icon: "🎨",
    name: {
        "zh-hant": "Figma",
        "zh-hans": "Figma",
        "en": "Figma",
        "ja": "Figma"
    },
    url: "https://www.figma.com/",
    level: "L1–L2",
    track: "web",
    audience: {
        "zh-hant": "想設計網站或應用程式介面、製作原型的人",
        "zh-hans": "想设计网站或应用程序界面、制作原型的人",
        "en": "Designing website or app interfaces and prototypes",
        "ja": "Web サイトやアプリの画面設計、試作品づくりをしたい人"
    },
    install: {
        "zh-hant": "免安裝（需帳號）",
        "zh-hans": "免安装（需账号）",
        "en": "No install (account required)",
        "ja": "インストール不要（アカウントが必要）"
    },
    price: {
        "zh-hant": "免費 Starter 方案可用（功能有限；付費方案可選）",
        "zh-hans": "免费 Starter 方案可用（功能有限；付费方案可选）",
        "en": "Free Starter plan available (with limits; paid plans optional)",
        "ja": "無料 Starter プランあり（制限あり。有料プランは任意）"
    },
    terminal: {
        "zh-hant": "不需要",
        "zh-hans": "不需要",
        "en": "Not needed",
        "ja": "不要"
    },
    summary: {
        "zh-hant": "瀏覽器中的介面設計與原型工具，可畫版面、連接頁面流程，並與他人即時協作。",
        "zh-hans": "浏览器中的界面设计与原型工具，可画版面、连接页面流程，并与他人实时协作。",
        "en": "An interface design and prototyping tool in the browser for layouts, page flows and real-time collaboration.",
        "ja": "ブラウザの画面設計・試作ツール。レイアウトや画面遷移を作り、他の人と同時編集できます。"
    },
    steps: {
        "zh-hant": [
            "開啟 https://www.figma.com/ 並註冊帳號",
            "建立 Design 檔案，加入畫框（Frame）",
            "用形狀與文字排出版面",
            "在 Prototype 分頁連接畫框，預覽點擊流程"
        ],
        "zh-hans": [
            "打开 https://www.figma.com/ 并注册账号",
            "新建 Design 文件，加入画框（Frame）",
            "用形状与文字排出版面",
            "在 Prototype 标签连接画框，预览点击流程"
        ],
        "en": [
            "Open https://www.figma.com/ and sign up",
            "Create a Design file and add a Frame",
            "Lay out the page with shapes and text",
            "Connect frames in the Prototype tab and preview the click flow"
        ],
        "ja": [
            "https://www.figma.com/ を開きアカウント登録",
            "Design ファイルを作り Frame を追加",
            "図形と文字でレイアウト",
            "Prototype タブで Frame をつなぎ、クリックの流れをプレビュー"
        ]
    },
  },
{
    id: "db-browser-sqlite",
    icon: "🗄️",
    name: {
        "zh-hant": "DB Browser for SQLite",
        "zh-hans": "DB Browser for SQLite",
        "en": "DB Browser for SQLite",
        "ja": "DB Browser for SQLite"
    },
    url: "https://sqlitebrowser.org/",
    level: "L2",
    track: 'data',
    audience: {
        "zh-hant": "學 SQL、想用圖形介面查看資料庫的人",
        "zh-hans": "学 SQL、想用图形界面查看数据库的人",
        "en": "Learning SQL and viewing databases graphically",
        "ja": "SQL を学び、データベースを画面で見たい人"
    },
    install: {
        "zh-hant": "需安裝",
        "zh-hans": "需安装",
        "en": "Install",
        "ja": "インストール必要"
    },
    price: {
        "zh-hant": "免費",
        "zh-hans": "免费",
        "en": "Free",
        "ja": "無料"
    },
    terminal: {
        "zh-hant": "不需要",
        "zh-hans": "不需要",
        "en": "Not needed",
        "ja": "不要"
    },
    summary: {
        "zh-hant": "免費圖形介面工具，可建立、瀏覽與查詢 SQLite 資料庫。",
        "zh-hans": "免费图形界面工具，可建立、浏览与查询 SQLite 数据库。",
        "en": "A free graphical tool to create, browse and query SQLite databases.",
        "ja": "SQLite データベースを作成・閲覧・検索できる無料の画面ツールです。"
    },
    steps: {
        "zh-hant": [
            "從 https://sqlitebrowser.org/ 下載並安裝",
            "按 New Database 建立資料庫檔案",
            "在 Execute SQL 分頁輸入查詢",
            "按執行按鈕查看結果"
        ],
        "zh-hans": [
            "从 https://sqlitebrowser.org/ 下载并安装",
            "按 New Database 新建数据库文件",
            "在 Execute SQL 标签输入查询",
            "按运行按钮查看结果"
        ],
        "en": [
            "Download and install from https://sqlitebrowser.org/",
            "Click New Database to create a file",
            "Type a query in the Execute SQL tab",
            "Click Run to see the results"
        ],
        "ja": [
            "https://sqlitebrowser.org/ からダウンロードしてインストール",
            "New Database でファイルを作成",
            "Execute SQL タブにクエリを入力",
            "実行ボタンで結果を確認"
        ]
    },
  },
{
    id: "libreoffice",
    icon: "📊",
    name: {
        "zh-hant": "LibreOffice Calc",
        "zh-hans": "LibreOffice Calc",
        "en": "LibreOffice Calc",
        "ja": "LibreOffice Calc"
    },
    url: "https://www.libreoffice.org/download/download-libreoffice/",
    level: "L1",
    track: 'data',
    audience: {
        "zh-hant": "學試算表、做資料整理與圖表的人",
        "zh-hans": "学电子表格、做数据整理与图表的人",
        "en": "Learning spreadsheets, data tidying and charts",
        "ja": "表計算を学び、データ整理やグラフを作りたい人"
    },
    install: {
        "zh-hant": "需安裝",
        "zh-hans": "需安装",
        "en": "Install",
        "ja": "インストール必要"
    },
    price: {
        "zh-hant": "免費",
        "zh-hans": "免费",
        "en": "Free",
        "ja": "無料"
    },
    terminal: {
        "zh-hant": "不需要",
        "zh-hans": "不需要",
        "en": "Not needed",
        "ja": "不要"
    },
    summary: {
        "zh-hant": "免費辦公套件中的試算表，支援公式、樞紐分析與圖表，可開 Excel 檔。",
        "zh-hans": "免费办公套件中的电子表格，支持公式、数据透视表与图表，可打开 Excel 文件。",
        "en": "The spreadsheet in the free LibreOffice suite, with formulas, pivot tables and charts; opens Excel files.",
        "ja": "無料オフィススイートの表計算。数式、ピボット、グラフ対応で Excel ファイルも開けます。"
    },
    steps: {
        "zh-hant": [
            "從官方網站下載 LibreOffice 並安裝",
            "開啟 Calc，建立新試算表",
            "輸入資料與公式，例如 =SUM(A1:A3)",
            "用插入圖表或樞紐分析整理結果"
        ],
        "zh-hans": [
            "从官方网站下载 LibreOffice 并安装",
            "打开 Calc，新建电子表格",
            "输入数据与公式，例如 =SUM(A1:A3)",
            "用插入图表或数据透视表整理结果"
        ],
        "en": [
            "Download LibreOffice from the official site and install it",
            "Open Calc and create a spreadsheet",
            "Enter data and formulas such as =SUM(A1:A3)",
            "Insert charts or a pivot table to summarise results"
        ],
        "ja": [
            "公式サイトから LibreOffice をダウンロードしてインストール",
            "Calc を開き表を作成",
            "データと =SUM(A1:A3) のような数式を入力",
            "グラフやピボットで結果を整理"
        ]
    },
  },
{
    id: "sqliteonline",
    icon: "🗃️",
    name: {
        "zh-hant": "SQLiteOnline",
        "zh-hans": "SQLiteOnline",
        "en": "SQLiteOnline",
        "ja": "SQLiteOnline"
    },
    url: "https://sqliteonline.com/",
    level: "L2",
    track: "data",
    audience: {
        "zh-hant": "學 SQL、想免安裝在瀏覽器練習資料庫的人",
        "zh-hans": "学 SQL、想免安装在浏览器练习数据库的人",
        "en": "Learning SQL and practising databases in the browser without installing anything",
        "ja": "SQL を学び、インストールなしでブラウザでデータベースを練習したい人"
    },
    install: {
        "zh-hant": "免安裝",
        "zh-hans": "免安装",
        "en": "No install",
        "ja": "インストール不要"
    },
    price: {
        "zh-hant": "基本使用免費",
        "zh-hans": "基本使用免费",
        "en": "Free for basic use",
        "ja": "基本利用は無料"
    },
    terminal: {
        "zh-hant": "不需要",
        "zh-hans": "不需要",
        "en": "Not needed",
        "ja": "不要"
    },
    summary: {
        "zh-hant": "瀏覽器中的 SQLite 工具，可建立資料表、執行 SQL 查詢，並匯入或匯出資料庫檔案。",
        "zh-hans": "浏览器中的 SQLite 工具，可新建数据表、运行 SQL 查询，并导入或导出数据库文件。",
        "en": "An SQLite tool in the browser for creating tables, running SQL queries, and importing or exporting database files.",
        "ja": "ブラウザで使える SQLite ツール。テーブル作成、SQL 実行、データベースファイルの読み込みと書き出しができます。"
    },
    steps: {
        "zh-hant": [
            "開啟 https://sqliteonline.com/",
            "建立新資料庫，或匯入現有的 SQLite 檔案",
            "在編輯區輸入 SQL，例如 SELECT * FROM 資料表名稱;",
            "執行查詢查看結果，需要時匯出資料庫檔案保存"
        ],
        "zh-hans": [
            "打开 https://sqliteonline.com/",
            "新建数据库，或导入现有的 SQLite 文件",
            "在编辑区输入 SQL，例如 SELECT * FROM 数据表名称;",
            "运行查询查看结果，需要时导出数据库文件保存"
        ],
        "en": [
            "Open https://sqliteonline.com/",
            "Create a new database or import an existing SQLite file",
            "Type SQL in the editor, for example SELECT * FROM table_name;",
            "Run the query to see results, and export the database file to keep it"
        ],
        "ja": [
            "https://sqliteonline.com/ を開く",
            "新しいデータベースを作成するか、既存の SQLite ファイルを読み込む",
            "エディターに SELECT * FROM テーブル名; のような SQL を入力",
            "クエリを実行して結果を確認し、必要ならファイルを書き出して保存"
        ]
    },
  },
{
    id: "google-sheets",
    icon: "📗",
    name: {
        "zh-hant": "Google 試算表",
        "zh-hans": "Google 表格",
        "en": "Google Sheets",
        "ja": "Google スプレッドシート"
    },
    url: "https://workspace.google.com/products/sheets/",
    level: "L1",
    track: "data",
    audience: {
        "zh-hant": "學試算表、想在線上整理資料與多人協作的人",
        "zh-hans": "学电子表格、想在线整理数据与多人协作的人",
        "en": "Learning spreadsheets and tidying data online with others",
        "ja": "表計算を学び、オンラインでデータ整理や共同編集をしたい人"
    },
    install: {
        "zh-hant": "免安裝（需 Google 帳號）",
        "zh-hans": "免安装（需 Google 账号）",
        "en": "No install (Google account required)",
        "ja": "インストール不要（Google アカウントが必要）"
    },
    price: {
        "zh-hant": "免費（佔用 Google 帳號儲存空間，付費方案可選）",
        "zh-hans": "免费（占用 Google 账号存储空间，付费方案可选）",
        "en": "Free (uses Google account storage; paid plans optional)",
        "ja": "無料（Google アカウントの容量を使用、有料プランは任意）"
    },
    terminal: {
        "zh-hant": "不需要",
        "zh-hans": "不需要",
        "en": "Not needed",
        "ja": "不要"
    },
    summary: {
        "zh-hant": "Google 的線上試算表，支援公式、圖表與即時多人協作，檔案保存在雲端硬碟。",
        "zh-hans": "Google 的在线电子表格，支持公式、图表与实时多人协作，文件保存在云端硬盘。",
        "en": "Google's online spreadsheet with formulas, charts and real-time collaboration; files are saved in Drive.",
        "ja": "Google のオンライン表計算。数式、グラフ、リアルタイム共同編集に対応し、ファイルはドライブに保存されます。"
    },
    steps: {
        "zh-hant": [
            "開啟官方頁面，登入 Google 帳號後進入試算表",
            "建立空白試算表，輸入資料",
            "使用公式整理資料，例如 =SUM(A1:A3)",
            "需要協作時按共用，設定對方可查看或編輯"
        ],
        "zh-hans": [
            "打开官方页面，登录 Google 账号后进入表格",
            "新建空白电子表格，输入数据",
            "使用公式整理数据，例如 =SUM(A1:A3)",
            "需要协作时按共享，设置对方可查看或编辑"
        ],
        "en": [
            "Open the official page and sign in with a Google account",
            "Create a blank spreadsheet and enter data",
            "Tidy data with formulas such as =SUM(A1:A3)",
            "Use Share to let others view or edit when collaborating"
        ],
        "ja": [
            "公式ページを開き、Google アカウントでログイン",
            "空白のスプレッドシートを作成してデータを入力",
            "=SUM(A1:A3) のような数式でデータを整理",
            "共同作業では共有から閲覧・編集権限を設定"
        ]
    },
  },
{
    id: "have-i-been-pwned",
    icon: "🛡️",
    name: {
        "zh-hant": "Have I Been Pwned",
        "zh-hans": "Have I Been Pwned",
        "en": "Have I Been Pwned",
        "ja": "Have I Been Pwned"
    },
    url: "https://haveibeenpwned.com/",
    level: "L1",
    track: 'security',
    audience: {
        "zh-hant": "想檢查電郵是否出現在資料外洩事件的人",
        "zh-hans": "想检查邮箱是否出现在数据泄露事件的人",
        "en": "Checking whether an email appeared in data breaches",
        "ja": "メールアドレスが情報漏えいに含まれたか確認したい人"
    },
    install: {
        "zh-hant": "免安裝",
        "zh-hans": "免安装",
        "en": "No install",
        "ja": "インストール不要"
    },
    price: {
        "zh-hant": "基本查詢免費",
        "zh-hans": "基本查询免费",
        "en": "Basic search free",
        "ja": "基本検索は無料"
    },
    terminal: {
        "zh-hant": "不需要",
        "zh-hans": "不需要",
        "en": "Not needed",
        "ja": "不要"
    },
    summary: {
        "zh-hant": "查詢電郵地址是否曾出現在已知資料外洩事件中，提醒及時改密碼。",
        "zh-hans": "查询邮箱地址是否曾出现在已知数据泄露事件中，提醒及时改密码。",
        "en": "Checks whether an email address appeared in known data breaches, so you can change passwords in time.",
        "ja": "メールアドレスが既知の情報漏えいに含まれたか調べ、パスワード変更のきっかけになります。"
    },
    steps: {
        "zh-hant": [
            "開啟 https://haveibeenpwned.com/",
            "輸入自己的電郵地址查詢",
            "如有外洩，立即更改相關密碼",
            "啟用兩步驟驗證並使用密碼管理器"
        ],
        "zh-hans": [
            "打开 https://haveibeenpwned.com/",
            "输入自己的邮箱地址查询",
            "如有泄露，立即更改相关密码",
            "启用两步验证并使用密码管理器"
        ],
        "en": [
            "Open https://haveibeenpwned.com/",
            "Enter your own email address to search",
            "If breached, change the related passwords immediately",
            "Enable two-factor authentication and use a password manager"
        ],
        "ja": [
            "https://haveibeenpwned.com/ を開く",
            "自分のメールアドレスで検索",
            "漏えいがあれば関係するパスワードをすぐ変更",
            "二要素認証を有効にしパスワード管理を使う"
        ]
    },
  },
{
    id: "bitwarden",
    icon: "🔐",
    name: {
        "zh-hant": "Bitwarden",
        "zh-hans": "Bitwarden",
        "en": "Bitwarden",
        "ja": "Bitwarden"
    },
    url: "https://bitwarden.com/",
    level: "L1",
    track: "security",
    audience: {
        "zh-hant": "想為每個帳號使用不同強密碼、妥善保存密碼的人",
        "zh-hans": "想为每个账号使用不同强密码、妥善保存密码的人",
        "en": "Using a different strong password for every account",
        "ja": "アカウントごとに異なる強いパスワードを使いたい人"
    },
    install: {
        "zh-hant": "免安裝（需帳號；建議安裝瀏覽器擴充功能或應用程式）",
        "zh-hans": "免安装（需账号；建议安装浏览器扩展或应用程序）",
        "en": "No install (account required; browser extension or app recommended)",
        "ja": "インストール不要（アカウントが必要。ブラウザ拡張機能やアプリ推奨）"
    },
    price: {
        "zh-hant": "免費版可用（付費方案可選）",
        "zh-hans": "免费版可用（付费方案可选）",
        "en": "Free plan available (paid plans optional)",
        "ja": "無料プランあり（有料プランは任意）"
    },
    terminal: {
        "zh-hant": "不需要",
        "zh-hans": "不需要",
        "en": "Not needed",
        "ja": "不要"
    },
    summary: {
        "zh-hant": "開源密碼管理器，可產生並加密保存不同網站的密碼，只需記住一組主密碼。",
        "zh-hans": "开源密码管理器，可生成并加密保存不同网站的密码，只需记住一组主密码。",
        "en": "An open-source password manager that generates and encrypts passwords for different sites, unlocked with one master password.",
        "ja": "オープンソースのパスワード管理ツール。サイトごとに生成・暗号化保存し、マスターパスワード1つで開けます。"
    },
    steps: {
        "zh-hant": [
            "開啟 https://bitwarden.com/ 並建立免費帳號",
            "設定一組夠長、自己記得住的主密碼，切勿忘記",
            "安裝瀏覽器擴充功能或手機應用程式並登入",
            "登入網站時保存密碼，或用產生器建立新的強密碼"
        ],
        "zh-hans": [
            "打开 https://bitwarden.com/ 并创建免费账号",
            "设置一组足够长、自己记得住的主密码，切勿忘记",
            "安装浏览器扩展或手机应用程序并登录",
            "登录网站时保存密码，或用生成器创建新的强密码"
        ],
        "en": [
            "Open https://bitwarden.com/ and create a free account",
            "Set a long master password you can remember, and do not forget it",
            "Install the browser extension or mobile app and sign in",
            "Save passwords when signing in, or generate new strong ones"
        ],
        "ja": [
            "https://bitwarden.com/ を開き無料アカウントを作成",
            "長くて覚えられるマスターパスワードを設定し、忘れない",
            "ブラウザ拡張機能やスマホアプリを入れてログイン",
            "ログイン時に保存するか、生成機能で強いパスワードを作成"
        ]
    },
  },
{
    id: "virustotal",
    icon: "🔍",
    name: {
        "zh-hant": "VirusTotal",
        "zh-hans": "VirusTotal",
        "en": "VirusTotal",
        "ja": "VirusTotal"
    },
    url: "https://www.virustotal.com/",
    level: "L1",
    track: "security",
    audience: {
        "zh-hant": "想檢查可疑檔案或連結是否含有惡意內容的人",
        "zh-hans": "想检查可疑文件或链接是否含有恶意内容的人",
        "en": "Checking suspicious files or links for malicious content",
        "ja": "不審なファイルやリンクに悪意ある内容がないか調べたい人"
    },
    install: {
        "zh-hant": "免安裝",
        "zh-hans": "免安装",
        "en": "No install",
        "ja": "インストール不要"
    },
    price: {
        "zh-hant": "基本查詢免費（付費方案可選）",
        "zh-hans": "基本查询免费（付费方案可选）",
        "en": "Basic checks free (paid plans optional)",
        "ja": "基本チェックは無料（有料プランは任意）"
    },
    terminal: {
        "zh-hant": "不需要",
        "zh-hans": "不需要",
        "en": "Not needed",
        "ja": "不要"
    },
    summary: {
        "zh-hant": "用多個防毒引擎與網站分析服務檢查檔案和網址；上載內容可能與安全研究社群分享，切勿上載私人檔案。",
        "zh-hans": "用多个杀毒引擎与网站分析服务检查文件和网址；上传内容可能与安全研究社区分享，切勿上传私人文件。",
        "en": "Checks files and URLs with many antivirus engines and site-analysis services; uploads may be shared with the security community, so never upload private files.",
        "ja": "多数のウイルス対策エンジンやサイト分析でファイルと URL を検査します。アップロードはセキュリティ関係者と共有される場合があるため、私的なファイルは送らないでください。"
    },
    steps: {
        "zh-hant": [
            "開啟 https://www.virustotal.com/",
            "選擇上載檔案，或貼上要檢查的網址",
            "等待多個引擎完成分析並查看偵測結果",
            "如多個引擎警告，不要開啟該檔案或連結"
        ],
        "zh-hans": [
            "打开 https://www.virustotal.com/",
            "选择上传文件，或粘贴要检查的网址",
            "等待多个引擎完成分析并查看检测结果",
            "如多个引擎警告，不要打开该文件或链接"
        ],
        "en": [
            "Open https://www.virustotal.com/",
            "Upload a file or paste a URL to check",
            "Wait for the engines to finish and review the detections",
            "If several engines warn, do not open the file or link"
        ],
        "ja": [
            "https://www.virustotal.com/ を開く",
            "ファイルをアップロードするか、調べる URL を貼る",
            "各エンジンの分析結果を確認",
            "複数の警告があれば、そのファイルやリンクを開かない"
        ]
    },
  },
{
    id: "hugging-face",
    icon: "🤗",
    name: {
        "zh-hant": "Hugging Face",
        "zh-hans": "Hugging Face",
        "en": "Hugging Face",
        "ja": "Hugging Face"
    },
    url: "https://huggingface.co/",
    level: "L2–L3",
    track: 'ai',
    audience: {
        "zh-hant": "想試用 AI 模型、看示範與資料集的人",
        "zh-hans": "想试用 AI 模型、看演示与数据集的人",
        "en": "Trying AI models, demos and datasets",
        "ja": "AI モデル、デモ、データセットを試したい人"
    },
    install: {
        "zh-hant": "免安裝（部分功能需帳號）",
        "zh-hans": "免安装（部分功能需账号）",
        "en": "No install (account for some features)",
        "ja": "インストール不要（一部機能はアカウントが必要）"
    },
    price: {
        "zh-hant": "免費（付費方案可選）",
        "zh-hans": "免费（付费方案可选）",
        "en": "Free (paid plans optional)",
        "ja": "無料（有料プランは任意）"
    },
    terminal: {
        "zh-hant": "可選",
        "zh-hans": "可选",
        "en": "Optional",
        "ja": "任意"
    },
    summary: {
        "zh-hant": "AI 模型、資料集與示範平台，可在瀏覽器直接試用許多模型。",
        "zh-hans": "AI 模型、数据集与演示平台，可在浏览器直接试用许多模型。",
        "en": "A platform for AI models, datasets and demos; many models can be tried in the browser.",
        "ja": "AI モデル、データセット、デモのプラットフォーム。多くのモデルをブラウザで試せます。"
    },
    steps: {
        "zh-hant": [
            "開啟 https://huggingface.co/",
            "進入 Models 或 Spaces 找感興趣的示範",
            "在瀏覽器輸入文字或圖片試用",
            "閱讀模型卡，了解用途與限制"
        ],
        "zh-hans": [
            "打开 https://huggingface.co/",
            "进入 Models 或 Spaces 找感兴趣的演示",
            "在浏览器输入文字或图片试用",
            "阅读模型卡，了解用途与限制"
        ],
        "en": [
            "Open https://huggingface.co/",
            "Browse Models or Spaces for a demo",
            "Try it in the browser with text or images",
            "Read the model card for uses and limits"
        ],
        "ja": [
            "https://huggingface.co/ を開く",
            "Models や Spaces でデモを探す",
            "ブラウザで文字や画像を入れて試す",
            "モデルカードで用途と制限を確認"
        ]
    },
  },
{
    id: "chatgpt",
    icon: "💬",
    name: {
        "zh-hant": "ChatGPT",
        "zh-hans": "ChatGPT",
        "en": "ChatGPT",
        "ja": "ChatGPT"
    },
    url: "https://chatgpt.com/",
    level: "L1",
    track: "ai",
    audience: {
        "zh-hant": "想用 AI 對話協助學習、寫作與程式入門的人",
        "zh-hans": "想用 AI 对话协助学习、写作与编程入门的人",
        "en": "Using AI chat to help with learning, writing and starting to code",
        "ja": "AI チャットで学習、文章作成、プログラミング入門を助けてほしい人"
    },
    install: {
        "zh-hant": "免安裝（需帳號）",
        "zh-hans": "免安装（需账号）",
        "en": "No install (account required)",
        "ja": "インストール不要（アカウントが必要）"
    },
    price: {
        "zh-hant": "有免費版（功能與用量有限，付費方案可選）",
        "zh-hans": "有免费版（功能与用量有限，付费方案可选）",
        "en": "Free version available (limited features and usage; paid plans optional)",
        "ja": "無料版あり（機能と利用量に制限、有料プランは任意）"
    },
    terminal: {
        "zh-hant": "不需要",
        "zh-hans": "不需要",
        "en": "Not needed",
        "ja": "不要"
    },
    summary: {
        "zh-hant": "OpenAI 的 AI 對話工具，可協助解釋概念、整理想法與檢查程式；回答可能出錯，重要內容要自行核實。請勿輸入密碼、個人資料或未公開文件。",
        "zh-hans": "OpenAI 的 AI 对话工具，可协助解释概念、整理想法与检查程序；回答可能出错，重要内容要自行核实。请勿输入密码、个人资料或未公开文件。",
        "en": "OpenAI's AI chat tool for explaining concepts, organising ideas and reviewing code; answers can be wrong, so verify important content yourself. Do not enter passwords, personal data or unpublished documents.",
        "ja": "OpenAI の AI チャット。概念の説明、アイデア整理、コード確認に使えます。回答は誤ることがあるため、重要な内容は自分で確認してください。パスワード、個人情報、未公開文書は入力しないでください。"
    },
    steps: {
        "zh-hant": [
            "開啟 https://chatgpt.com/ 並登入帳號",
            "用清楚的問題描述想學或想做的事",
            "追問不懂的地方，並核實重要回答",
            "切勿輸入密碼、個人資料或未公開文件"
        ],
        "zh-hans": [
            "打开 https://chatgpt.com/ 并登录账号",
            "用清楚的问题描述想学或想做的事",
            "追问不懂的地方，并核实重要回答",
            "切勿输入密码、个人资料或未公开文件"
        ],
        "en": [
            "Open https://chatgpt.com/ and sign in",
            "Describe what you want to learn or do in a clear question",
            "Ask follow-ups about anything unclear and verify important answers",
            "Never enter passwords, personal data or unpublished documents"
        ],
        "ja": [
            "https://chatgpt.com/ を開きログイン",
            "学びたいこと、やりたいことを明確な質問で伝える",
            "分からない点を質問し、重要な回答を確認",
            "パスワード、個人情報、未公開文書は絶対に入力しない"
        ]
    },
  },
{
    id: "claude",
    icon: "🟠",
    name: {
        "zh-hant": "Claude",
        "zh-hans": "Claude",
        "en": "Claude",
        "ja": "Claude"
    },
    url: "https://claude.ai/",
    level: "L1",
    track: "ai",
    audience: {
        "zh-hant": "想用 AI 對話協助閱讀、寫作與程式的人",
        "zh-hans": "想用 AI 对话协助阅读、写作与编程的人",
        "en": "Using AI chat to help with reading, writing and coding",
        "ja": "AI チャットで読解、文章作成、プログラミングを助けてほしい人"
    },
    install: {
        "zh-hant": "免安裝（需帳號）",
        "zh-hans": "免安装（需账号）",
        "en": "No install (account required)",
        "ja": "インストール不要（アカウントが必要）"
    },
    price: {
        "zh-hant": "有免費版（用量有限，付費方案可選）",
        "zh-hans": "有免费版（用量有限，付费方案可选）",
        "en": "Free version available (limited usage; paid plans optional)",
        "ja": "無料版あり（利用量に制限、有料プランは任意）"
    },
    terminal: {
        "zh-hant": "不需要",
        "zh-hans": "不需要",
        "en": "Not needed",
        "ja": "不要"
    },
    summary: {
        "zh-hant": "Anthropic 的 AI 對話工具，可協助摘要、寫作與程式；回答可能出錯，重要內容要自行核實。請勿輸入密碼、個人資料或未公開文件。",
        "zh-hans": "Anthropic 的 AI 对话工具，可协助摘要、写作与编程；回答可能出错，重要内容要自行核实。请勿输入密码、个人资料或未公开文件。",
        "en": "Anthropic's AI chat tool for summaries, writing and coding; answers can be wrong, so verify important content yourself. Do not enter passwords, personal data or unpublished documents.",
        "ja": "Anthropic の AI チャット。要約、文章作成、プログラミングに使えます。回答は誤ることがあるため、重要な内容は自分で確認してください。パスワード、個人情報、未公開文書は入力しないでください。"
    },
    steps: {
        "zh-hant": [
            "開啟 https://claude.ai/ 並登入帳號",
            "輸入問題，或貼上可公開的文字請它整理",
            "追問不懂的地方，並核實重要回答",
            "切勿輸入密碼、個人資料或未公開文件"
        ],
        "zh-hans": [
            "打开 https://claude.ai/ 并登录账号",
            "输入问题，或粘贴可公开的文字请它整理",
            "追问不懂的地方，并核实重要回答",
            "切勿输入密码、个人资料或未公开文件"
        ],
        "en": [
            "Open https://claude.ai/ and sign in",
            "Ask a question, or paste public text for it to organise",
            "Ask follow-ups about anything unclear and verify important answers",
            "Never enter passwords, personal data or unpublished documents"
        ],
        "ja": [
            "https://claude.ai/ を開きログイン",
            "質問するか、公開できる文章を貼って整理してもらう",
            "分からない点を質問し、重要な回答を確認",
            "パスワード、個人情報、未公開文書は絶対に入力しない"
        ]
    },
  },
{
    id: "gemini",
    icon: "✨",
    name: {
        "zh-hant": "Gemini",
        "zh-hans": "Gemini",
        "en": "Gemini",
        "ja": "Gemini"
    },
    url: "https://gemini.google.com/",
    level: "L1",
    track: "ai",
    audience: {
        "zh-hant": "想用 AI 對話協助學習、搜尋整理與寫作的人",
        "zh-hans": "想用 AI 对话协助学习、搜索整理与写作的人",
        "en": "Using AI chat to help with learning, organising research and writing",
        "ja": "AI チャットで学習、調べもの整理、文章作成を助けてほしい人"
    },
    install: {
        "zh-hant": "免安裝（需 Google 帳號）",
        "zh-hans": "免安装（需 Google 账号）",
        "en": "No install (Google account required)",
        "ja": "インストール不要（Google アカウントが必要）"
    },
    price: {
        "zh-hant": "有免費版（功能與用量有限，付費方案可選）",
        "zh-hans": "有免费版（功能与用量有限，付费方案可选）",
        "en": "Free version available (limited features and usage; paid plans optional)",
        "ja": "無料版あり（機能と利用量に制限、有料プランは任意）"
    },
    terminal: {
        "zh-hant": "不需要",
        "zh-hans": "不需要",
        "en": "Not needed",
        "ja": "不要"
    },
    summary: {
        "zh-hant": "Google 的 AI 對話工具，可協助解釋、整理資料與寫作；回答可能出錯，重要內容要自行核實。請勿輸入密碼、個人資料或未公開文件。",
        "zh-hans": "Google 的 AI 对话工具，可协助解释、整理资料与写作；回答可能出错，重要内容要自行核实。请勿输入密码、个人资料或未公开文件。",
        "en": "Google's AI chat tool for explanations, organising information and writing; answers can be wrong, so verify important content yourself. Do not enter passwords, personal data or unpublished documents.",
        "ja": "Google の AI チャット。説明、情報整理、文章作成に使えます。回答は誤ることがあるため、重要な内容は自分で確認してください。パスワード、個人情報、未公開文書は入力しないでください。"
    },
    steps: {
        "zh-hant": [
            "開啟 https://gemini.google.com/ 並登入 Google 帳號",
            "用清楚的問題描述想學或想做的事",
            "追問不懂的地方，並核實重要回答",
            "切勿輸入密碼、個人資料或未公開文件"
        ],
        "zh-hans": [
            "打开 https://gemini.google.com/ 并登录 Google 账号",
            "用清楚的问题描述想学或想做的事",
            "追问不懂的地方，并核实重要回答",
            "切勿输入密码、个人资料或未公开文件"
        ],
        "en": [
            "Open https://gemini.google.com/ and sign in with a Google account",
            "Describe what you want to learn or do in a clear question",
            "Ask follow-ups about anything unclear and verify important answers",
            "Never enter passwords, personal data or unpublished documents"
        ],
        "ja": [
            "https://gemini.google.com/ を開き Google アカウントでログイン",
            "学びたいこと、やりたいことを明確な質問で伝える",
            "分からない点を質問し、重要な回答を確認",
            "パスワード、個人情報、未公開文書は絶対に入力しない"
        ]
    },
  },
];
