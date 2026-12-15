import type { Locale } from '../i18n/ui';

export interface Tool {
  id: string;
  icon: string;
  name: Record<Locale, string>;
  url: string;
  level: string;
  audience: Record<Locale, string>;
  install: Record<Locale, string>;
  price: Record<Locale, string>;
  terminal: Record<Locale, string>;
  summary: Record<Locale, string>;
  steps: Record<Locale, string[]>;
}

export const tools: Tool[] = [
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
];
