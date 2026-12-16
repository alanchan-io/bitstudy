/**
 * 搜尋同義詞（跨語系）。
 * 同一組內的詞視為同義詞：使用者輸入其中一個，會同時搜尋同組其他詞。
 * 全部以小寫儲存（搜尋前會將輸入轉為小寫）。
 *
 * 注意：搜尋採「子字串包含」比對，避免加入會大量命中其他字的短詞（例如 `int` 會命中 `print`）。
 */
export const SYNONYM_GROUPS: readonly (readonly string[])[] = [
  ['函式', '函數', '函数', 'function', 'functions', '関数'],
  ['函式庫', '函數庫', '函数库', 'library', 'libraries', 'ライブラリ'],
  ['變數', '变量', 'variable', 'variables', '変数'],
  ['常數', '常数', 'constant', 'constants', '定数'],
  ['迴圈', '回圈', '循環', '循环', 'loop', 'loops', 'ループ'],
  ['串列', '列表', 'list', 'lists', 'リスト'],
  ['字典', 'dictionary', 'dict', '辞書', 'ディクショナリ'],
  ['元組', '元组', 'tuple', 'tuples', 'タプル'],
  ['集合', 'set', 'sets', 'セット'],
  ['字串', '字符串', 'string', 'strings', '文字列'],
  ['整數', '整数', 'integer', 'integers'],
  ['浮點數', '浮点数', 'float', 'floats', '浮動小数点'],
  ['布林', '布林值', '布尔', '布尔值', 'boolean', 'bool', '真偽値'],
  ['類別', '类别', 'class', 'classes', 'クラス'],
  ['物件導向', '面向对象', 'oop', 'object-oriented', 'オブジェクト指向'],
  ['繼承', '继承', 'inheritance', '継承'],
  ['模組', '模块', 'module', 'modules', 'モジュール'],
  ['套件', 'package', 'packages', 'パッケージ'],
  ['檔案', '文件', 'file', 'files', 'ファイル'],
  ['例外', '异常', 'exception', 'exceptions', '例外処理'],
  ['除錯', '调试', 'debug', 'debugging', 'デバッグ'],
  ['非同步', '异步', 'async', 'asynchronous', '非同期'],
  ['並行', '并发', 'concurrency', 'concurrent', '並列'],
  ['執行緒', '线程', 'thread', 'threads', 'スレッド'],
  ['迭代器', '反覆運算器', 'iterator', 'iterators', 'イテレータ'],
  ['生成器', 'generator', 'generators', 'ジェネレーター'],
  ['測試', '测试', 'test', 'testing', 'tests', 'テスト'],
  ['型別', '类型', 'typing', 'type hint', 'type hints', '型ヒント'],
  ['裝飾器', '装饰器', 'decorator', 'decorators', 'デコレータ'],
  ['遞迴', '递归', 'recursion', 'recursive', '再帰'],
  ['推導式', '推导式', 'comprehension', 'comprehensions', '内包表記'],
  ['直譯器', '解释器', 'interpreter', 'インタプリタ'],
  ['效能', '性能', 'performance', 'パフォーマンス'],
  ['記憶體', '内存', 'memory', 'メモリ'],
  ['命令列', '命令行', 'command line', 'cli', 'コマンドライン'],
  ['資料類別', '数据类', 'dataclass', 'dataclasses', 'データクラス'],
  ['引數', '引数', '参数', '參數', 'argument', 'arguments', 'parameter', 'parameters', 'パラメータ'],
  ['終端機', '终端', 'terminal', 'ターミナル'],
  ['編輯器', '编辑器', 'editor', 'editors', 'エディタ'],
  ['切片', 'slice', 'slicing', 'スライス'],
  ['匿名函式', '匿名函數', '匿名函数', 'lambda', '無名関数'],
  ['上下文管理器', 'context manager', 'コンテキストマネージャ'],
];

const SYNONYM_INDEX: Map<string, Set<string>> = new Map();
for (const group of SYNONYM_GROUPS) {
  for (const term of group) {
    let set = SYNONYM_INDEX.get(term);
    if (!set) {
      set = new Set<string>();
      SYNONYM_INDEX.set(term, set);
    }
    for (const other of group) {
      if (other !== term) set.add(other);
    }
  }
}

/** 回傳某個詞的同義詞（不含自己）；沒有登記時回傳空陣列。 */
export function synonymsFor(term: string): string[] {
  const set = SYNONYM_INDEX.get(term.toLowerCase());
  return set ? Array.from(set) : [];
}

/** 回傳搜尋用的詞組：原詞在前，其後是同義詞（已去重、小寫）。 */
export function expandTerm(term: string): string[] {
  const lower = term.toLowerCase();
  const extra = synonymsFor(lower);
  return extra.length ? [lower, ...extra] : [lower];
}
