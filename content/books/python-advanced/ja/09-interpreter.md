---
title: 挑戦：Python で小さなインタプリタを書く
order: 9
level: 4
minutes: 40
summary: これまでに学んだことをすべて使う：ゼロからミニ言語「Mini」の字句解析器、構文解析器、評価器を作る。
---

:::note[📌 この節のポイント]
これは総仕上げです：Python で**小さなインタプリタ**を書き、自分で設計したミニ言語「Mini」を理解して、実際にプログラムを動かせるようにします。あなたは手を動かして作ります：① 字句解析器（Lexer）② 構文解析器（Parser）③ 評価器（Evaluator）④ 簡単な REPL。
:::

## 9-1 目標：Mini 言語と字句解析

### Mini 言語はどんな姿をしているか

```text
let x = 1 + 2 * 3;
print(x);                        # 7 を出力

let i = 1;
let total = 0;
while (i <= 100) {
    total = total + i;
    i = i + 1;
}
print(total);                    # 5050 を出力

if (total == 5050) {
    print("正解！");
} else {
    print("間違い");
}
```

Mini がサポートするもの：数値、文字列、`true`／`false`、変数、`+ - * / %`、比較 `== != < > <= >=`、`let`、`print`、`if / else`、`while`、`{ }` ブロック、そして `#` コメント。

### インタプリタの 4 つの段階

```text
ソースコード ──Lexer──▶ token ストリーム ──Parser──▶ 構文木（AST）──Evaluator──▶ 結果
"1 + 2"          [NUMBER, OP, NUMBER]       BinOp(+, 1, 2)              3
```

これは第 5 章で学んだ CPython の流れ（ソースコード → AST → バイトコード → 実行）と同じ考え方で、ただ私たちは構文木を直接たどるだけです。

### Token：ソースコードを小さな塊に切る

まずコードを、意味のある最小単位に 1 つずつ切り分けます。これを **token** といいます。たとえば `let x = 1 + 2;` はこう切られます：

```text
KEYWORD("let")  IDENT("x")  OP("=")  NUMBER(1)  OP("+")  NUMBER(2)  OP(";")
```

```python
from dataclasses import dataclass

KEYWORDS = {"let", "print", "if", "else", "while", "true", "false"}

@dataclass
class Token:
    kind: str      # NUMBER / STRING / IDENT / KEYWORD / OP / EOF
    value: object
    pos: int       # ソースコード内の位置（エラーメッセージ用）

def tokenize(source):
    tokens = []
    i = 0
    n = len(source)
    while i < n:
        ch = source[i]
        if ch.isspace():                       # 空白：スキップ
            i += 1
            continue
        if ch == "#":                          # コメント：行末まで
            while i < n and source[i] != "\n":
                i += 1
            continue
        if ch.isdigit():                       # 数字
            start = i
            while i < n and source[i].isdigit():
                i += 1
            tokens.append(Token("NUMBER", int(source[start:i]), start))
            continue
        if ch.isalpha() or ch == "_":          # 変数またはキーワード
            start = i
            while i < n and (source[i].isalnum() or source[i] == "_"):
                i += 1
            word = source[start:i]
            kind = "KEYWORD" if word in KEYWORDS else "IDENT"
            tokens.append(Token(kind, word, start))
            continue
        if ch == '"':                          # 文字列
            j = source.find('"', i + 1)
            if j == -1:
                raise SyntaxError(f"文字列が終わっていません（位置 {i}）")
            tokens.append(Token("STRING", source[i + 1:j], i))
            i = j + 1
            continue
        if source[i:i + 2] in ("==", "!=", "<=", ">="):   # 2 文字の演算子
            tokens.append(Token("OP", source[i:i + 2], i))
            i += 2
            continue
        if ch in "+-*/%()=<>{};!":             # 1 文字の演算子／記号
            tokens.append(Token("OP", ch, i))
            i += 1
            continue
        raise SyntaxError(f"不明な文字 {ch!r}（位置 {i}）")
    tokens.append(Token("EOF", None, n))       # 終端マーカー
    return tokens
```

押さえておきたいテクニック：

- まず**2 文字**の演算子（`==`、`<=`）を確認し、それから 1 文字の演算子を確認します。そうしないと `==` が 2 つの `=` に切られてしまいます。
- `if ch.isdigit()` の後でループを使って連続する数字を食べ尽くすので、`123` は 3 つの token ではなく 1 つの token になります。
- 最後に `EOF` を 1 つ補っておくと、parser がプログラムの終わりを知ることができます。

:::tip[💡 小ワザ]
位置 `pos` を持つ token があれば、エラーメッセージで何文字目に問題があるかを指し示せます——これはインタプリタを書くときのよい習慣です。
:::

:::warning[⚠️ よくある間違い]
`"=="` は必ず `"="` より先に判定します。先に 1 文字のほうを比べると、`==` は 2 つの `=` に切られ、parser はあなたが比較したいことを永遠に推測できません。
:::

:::example[📝 例題 1：token ストリームを予想する]
**問題**：`tokenize("let x = 1 + 2 * 3;")` はどんな token を生成するでしょう？

**手順**：

1. `let` はキーワード。
2. `x` は識別子（IDENT）。
3. 続いて `=`、`1`、`+`、`2`、`*`、`3`、`;`。
4. 最後に `EOF` を補う。

**答え**：

```text
[KEYWORD('let'), IDENT('x'), OP('='), NUMBER(1), OP('+'),
 NUMBER(2), OP('*'), NUMBER(3), OP(';'), EOF(None)]
```
:::

:::example[📝 例題 2：キーワードと変数]
**問題**：`tokenize("let print2 = 5;")` の中で、`print2` の kind は何でしょう？ なぜ？

**手順**：

1. `print2` は文字で始まるので、1 つの単語として扱われる。
2. `print2` は `KEYWORDS` に入っていない。
3. だから `IDENT` であり、`KEYWORD` ではない。

**答え**：`IDENT`。キーワードは単語全体が完全に一致したときだけキーワードになります（`print` だけがキーワード）。
:::

:::try[🧪 やってみよう]
`tokenize` をあなたのパソコンにコピーして、`tokenize('while (i < 10) { i = i + 1; }')` の結果を出力してみましょう。
:::

:::quiz[🧠 小テスト 9-1]
**1. 字句解析器（Lexer）の仕事は？**
- [x] ソースコードを token に切り分ける
- [ ] プログラムの結果を計算する
- [ ] インデントをチェックする

**2. `tokenize("12 + 3")` は NUMBER token をいくつ生成する？**
- [x] 2
- [ ] 4
- [ ] 1

**3. なぜ `==` を `=` より先に判定する？**
- [x] そうしないと `==` が 2 つの `=` に切られてしまうから
- [ ] 比較のほうが速いから
- [ ] `=` は演算子ではないから
:::

## 9-2 構文解析：token から構文木へ

token ストリームができたら、次のステップはその並びが文法に合っているかを確認し、**構文木（AST）**に変換することです。

### Mini の文法

簡単な EBNF で表すと：

```text
program   := statement*
statement := "let" IDENT "=" expr ";"
           | "print" expr ";"
           | "if" "(" expr ")" block ("else" block)?
           | "while" "(" expr ")" block
           | IDENT "=" expr ";"
           | block
block     := "{" statement* "}"

expr      := comparison
comparison:= additive (("==" | "!=" | "<" | ">" | "<=" | ">=") additive)?
additive  := term (("+" | "-") term)*
term      := unary (("*" | "/" | "%") unary)*
unary     := ("-" | "!") unary | primary
primary   := NUMBER | STRING | "true" | "false" | IDENT | "(" expr ")"
```

上のほうの規則ほど優先順位が低くなります。だから `1 + 2 * 3` は先に掛け算を計算し、それから足し算をします。

### 構文木のノード

```python
@dataclass
class Num:     value: int
@dataclass
class Str:     value: str
@dataclass
class Bool:    value: bool
@dataclass
class Var:     name: str
@dataclass
class BinOp:
    op: str
    left: object
    right: object
@dataclass
class UnaryOp:
    op: str
    operand: object
@dataclass
class Let:
    name: str
    value: object
@dataclass
class Set:
    name: str
    value: object
@dataclass
class Print:
    value: object
@dataclass
class If:
    cond: object
    then: list
    other: list
@dataclass
class While:
    cond: object
    body: list
@dataclass
class Block:
    body: list
```

### Parser：再帰下降法

各文法規則に 1 つのメソッドを対応させる書き方を**再帰下降（recursive descent）**といいます。

```python
class Parser:
    def __init__(self, tokens):
        self.tokens = tokens
        self.pos = 0

    def peek(self):
        return self.tokens[self.pos]

    def match(self, value=None, kind=None):
        tok = self.peek()
        if value is not None and tok.value != value:
            return None
        if kind is not None and tok.kind != kind:
            return None
        self.pos += 1
        return tok

    def expect(self, value=None, kind=None):
        tok = self.match(value=value, kind=kind)
        if tok is None:
            t = self.peek()
            want = value if value is not None else kind
            raise SyntaxError(f"{want!r} を期待しましたが、{t.value!r} が見つかりました（位置 {t.pos}）")
        return tok

    def parse_program(self):
        stmts = []
        while self.peek().kind != "EOF":
            stmts.append(self.parse_statement())
        return stmts

    def parse_statement(self):
        tok = self.peek()
        if tok.kind == "KEYWORD" and tok.value == "let":
            self.pos += 1
            name = self.expect(kind="IDENT").value
            self.expect("=")
            value = self.parse_expr()
            self.expect(";")
            return Let(name, value)
        if tok.kind == "KEYWORD" and tok.value == "print":
            self.pos += 1
            value = self.parse_expr()
            self.expect(";")
            return Print(value)
        if tok.kind == "KEYWORD" and tok.value == "if":
            self.pos += 1
            self.expect("(")
            cond = self.parse_expr()
            self.expect(")")
            then = self.parse_block()
            other = []
            if self.peek().kind == "KEYWORD" and self.peek().value == "else":
                self.pos += 1
                other = self.parse_block()
            return If(cond, then, other)
        if tok.kind == "KEYWORD" and tok.value == "while":
            self.pos += 1
            self.expect("(")
            cond = self.parse_expr()
            self.expect(")")
            body = self.parse_block()
            return While(cond, body)
        if tok.value == "{":
            return Block(self.parse_block())
        if tok.kind == "IDENT" and self.tokens[self.pos + 1].value == "=":
            name = tok.value
            self.pos += 2
            value = self.parse_expr()
            self.expect(";")
            return Set(name, value)
        raise SyntaxError(f"不明な文：{tok.value!r}（位置 {tok.pos}）")

    def parse_block(self):
        self.expect("{")
        stmts = []
        while self.peek().value != "}":
            if self.peek().kind == "EOF":
                raise SyntaxError("} がありません")
            stmts.append(self.parse_statement())
        self.expect("}")
        return stmts
```

### 式の Parser

このいくつかのメソッドの名前と呼び出しの向きに注目してください。それが優先順位の源です：

```python
    def parse_expr(self):
        return self.parse_comparison()

    def parse_comparison(self):
        left = self.parse_additive()
        if self.peek().kind == "OP" and self.peek().value in ("==", "!=", "<", ">", "<=", ">="):
            op = self.tokens[self.pos].value
            self.pos += 1
            right = self.parse_additive()
            return BinOp(op, left, right)
        return left

    def parse_additive(self):
        node = self.parse_term()
        while self.peek().kind == "OP" and self.peek().value in ("+", "-"):
            op = self.tokens[self.pos].value
            self.pos += 1
            node = BinOp(op, node, self.parse_term())
        return node

    def parse_term(self):
        node = self.parse_unary()
        while self.peek().kind == "OP" and self.peek().value in ("*", "/", "%"):
            op = self.tokens[self.pos].value
            self.pos += 1
            node = BinOp(op, node, self.parse_unary())
        return node

    def parse_unary(self):
        if self.peek().kind == "OP" and self.peek().value in ("-", "!"):
            op = self.tokens[self.pos].value
            self.pos += 1
            return UnaryOp(op, self.parse_unary())
        return self.parse_primary()

    def parse_primary(self):
        tok = self.peek()
        if tok.kind == "NUMBER":
            self.pos += 1
            return Num(tok.value)
        if tok.kind == "STRING":
            self.pos += 1
            return Str(tok.value)
        if tok.kind == "KEYWORD" and tok.value in ("true", "false"):
            self.pos += 1
            return Bool(tok.value == "true")
        if tok.kind == "IDENT":
            self.pos += 1
            return Var(tok.value)
        if tok.value == "(":
            self.pos += 1
            node = self.parse_expr()
            self.expect(")")
            return node
        raise SyntaxError(f"式を期待しましたが、{tok.value!r} が見つかりました（位置 {tok.pos}）")
```

:::tip[💡 小ワザ]
再帰下降がわからなくなったら、紙にペンで `parse_additive` を `1 + 2 * 3` に対して 1 回なぞってみましょう：まず `parse_term` を呼んで `2 * 3` を取得し、次に `BinOp('+', 1, BinOp('*', 2, 3))` を組み立てます。
:::

:::warning[⚠️ よくある間違い]
`parse_additive` の `while` ループのおかげで、`1 - 2 - 3` のような連続する演算（左結合、`(1 - 2) - 3` と組み合わされる）を扱えます。`if` で書くと、`1 - 2` まで読んで止まってしまいます。`parse_term` の `while` も同様で、`8 / 4 / 2` のような連続する掛け算・割り算を扱います。
:::

:::example[📝 例題 1：構文木を描く]
**問題**：`1 + 2 * 3` の構文木はどんな形でしょう？

**手順**：

1. `parse_additive` がまず `parse_term` を呼び、それが `1` を読む。
2. `+` を見つけたら、もう一度 `parse_term` を呼ぶ。
3. `parse_term` がまず `2` を読み、`*` を見つけてから `3` を読む → `BinOp('*', 2, 3)`。
4. 組み合わせると：`BinOp('+', 1, BinOp('*', 2, 3))`。

**答え**：

```text
BinOp('+')
├─ Num(1)
└─ BinOp('*')
   ├─ Num(2)
   └─ Num(3)
```
:::

:::example[📝 例題 2：単項マイナスを加える]
**問題**：`-5 + 10` の構文木は何でしょう？ なぜ `parse_unary` は `parse_term` の下にあるのでしょう？

**手順**：

1. `parse_term` がまず `parse_unary` を呼ぶ。
2. `parse_unary` が `-` を見つけ、自分自身を再帰的に呼んで `5` を読む → `UnaryOp('-', Num(5))`。
3. `parse_additive` に戻って `+` を見つけ、`10` を読む。
4. 組み合わせると `BinOp('+', UnaryOp('-', Num(5)), Num(10))`。

**答え**：`-` の優先順位は `+` や `*` より高いので、いちばん下の層に置く（いちばん先に解析される）のが正しいのです。
:::

:::try[🧪 やってみよう]
`Parser(tokenize("let x = 1 + 2;"))` で `parse_program()` を呼び出し、返ってきた構文木を出力して見ましょう。
:::

:::quiz[🧠 小テスト 9-2]
**1. 構文解析器（Parser）の出力は？**
- [x] 構文木（AST）
- [ ] token ストリーム
- [ ] 最終的な答え

**2. `1 + 2 * 3` の構文木で、木の下のほうにある（先に計算される）演算は？**
- [x] `*` が `+` の下にある（先に計算する）
- [ ] `+` が先に計算される
- [ ] 2 つが同時に計算される

**3. 「再帰下降法」とは？**
- [x] 各文法規則を 1 つの関数に書き、互いに呼び合う
- [ ] ループでずっと下を探し続ける
- [ ] プログラムを後ろから読む

**4. `parse_term` の中でなぜ `if` ではなく `while` を使う？**
- [x] `8 / 4 / 2` のような連続する演算（左結合）を扱えるようにするため
- [ ] そのほうが速いから
- [ ] 実はどちらでも同じ
:::

## 9-3 評価器：構文木をたどる

構文木ができたら、最後のステップは**評価（evaluate）**です：各ノードをたどって、結果を計算します。

```python
def evaluate(node, env):
    if isinstance(node, (Num, Str, Bool)):
        return node.value
    if isinstance(node, Var):
        if node.name not in env:
            raise NameError(f"変数 {node.name!r} はまだ定義されていません")
        return env[node.name]
    if isinstance(node, UnaryOp):
        v = evaluate(node.operand, env)
        if node.op == "-":
            return -v
        if node.op == "!":
            return not v
    if isinstance(node, BinOp):
        a = evaluate(node.left, env)
        b = evaluate(node.right, env)
        if node.op == "+":  return a + b
        if node.op == "-":  return a - b
        if node.op == "*":  return a * b
        if node.op == "/":
            if b == 0:
                raise ZeroDivisionError("0 で割りました")
            return a / b
        if node.op == "%":  return a % b
        if node.op == "==": return a == b
        if node.op == "!=": return a != b
        if node.op == "<":  return a < b
        if node.op == ">":  return a > b
        if node.op == "<=": return a <= b
        if node.op == ">=": return a >= b
        raise RuntimeError(f"不明な演算子 {node.op!r}")
    raise RuntimeError(f"不明なノード {node!r}")
```

### 文を実行する：run

`evaluate` は式だけを扱います。文（`let`、`print`、`if`、`while`）は `run` が担当します：

```python
def run(stmts, env):
    for stmt in stmts:
        if isinstance(stmt, Let):
            env[stmt.name] = evaluate(stmt.value, env)
        elif isinstance(stmt, Set):
            env[stmt.name] = evaluate(stmt.value, env)
        elif isinstance(stmt, Print):
            print(evaluate(stmt.value, env))
        elif isinstance(stmt, If):
            branch = stmt.then if evaluate(stmt.cond, env) else stmt.other
            run(branch, env)
        elif isinstance(stmt, While):
            while evaluate(stmt.cond, env):
                run(stmt.body, env)
        elif isinstance(stmt, Block):
            run(stmt.body, env)
        else:
            raise RuntimeError(f"不明な文 {stmt!r}")
```

### 環境（env）

`env` は変数名を値に対応づける辞書です：

```python
>>> env = {}
>>> run_source("let x = 10; let y = x * 2 + 1; print(y);", env)
21
>>> env
{'x': 10, 'y': 21}
```

### 組み合わせる

```python
def run_source(source, env=None):
    if env is None:
        env = {}
    ast = Parser(tokenize(source)).parse_program()
    run(ast, env)
    return env
```

3 つの段階はそれぞれ役割があります：`tokenize` → `Parser` → `run`（内部で `evaluate` を呼ぶ）。

:::tip[💡 小ワザ]
`isinstance(node, BinOp)` のような書き方は、`evaluate` が 1 か所でノードの型を判断して計算方法を決める集中型の書き方です。新しい構文を足したいときは、ノードクラスを 1 つ足して、`evaluate` か `run` に分岐を 1 つ足すだけです。別のやり方として、各ノードクラスに `eval` メソッドを持たせて（多態性）、計算のロジックを各ノードに分散させる方法もあります。
:::

:::warning[⚠️ よくある間違い]
`env` を `run_source` を呼び出すたびに作り直すと、変数が次の呼び出しに残りません——だから REPL では必ず**同じ `env` を使い回す**必要があります。
:::

:::example[📝 例題 1：手計算で評価過程を追う]
**問題**：プログラム `let x = 10; let y = x * 2 + 1; print(y);` は何を出力するでしょう？ 1 回追ってみましょう。

**手順**：

1. `Let("x", Num(10))` → `env["x"] = 10`。
2. `Let("y", BinOp('+', BinOp('*', Var("x"), Num(2)), Num(1)))`。
3. `evaluate`：`x * 2` = 20、`20 + 1` = 21 → `env["y"] = 21`。
4. `Print(Var("y"))` → 21 を出力。

**答え**：`21`。
:::

:::example[📝 例題 2：while で階乗を計算する]
**問題**：Mini で 5! = 120 を計算するプログラムを書きましょう。

**手順**：

1. `n = 5`、`fact = 1` と設定する。
2. `while (n > 1) { fact = fact * n; n = n - 1; }`。
3. `print(fact);`。

**答え**：

```text
let n = 5;
let fact = 1;
while (n > 1) {
    fact = fact * n;
    n = n - 1;
}
print(fact);        # 120
```
:::

:::try[🧪 やってみよう]
Mini で 1 から 10 までの平方を出力するプログラムを書きましょう。ヒント：`let i = 1; while (i <= 10) { print(i * i); i = i + 1; }`
:::

:::quiz[🧠 小テスト 9-3]
**1. `evaluate` 関数の仕事は？**
- [x] 構文木をたどって値を計算する
- [ ] 構文木の token を作る
- [ ] 括弧をチェックする

**2. Mini の中で、変数の値はどこに保存される？**
- [x] 1 つの辞書 `env`
- [ ] ハードディスクの中
- [ ] token の中

**3. `run_source` の実行順序は？**
- [x] tokenize → Parser → run
- [ ] run → tokenize → Parser
- [ ] Parser → run → tokenize
:::

## 9-4 完成：REPL と拡張

### 最後のピース：REPL

**REPL**（Read–Eval–Print Loop）は「1 行読んで、1 行計算して、1 行出力する」対話インターフェースで、Python 自身の対話モードのようなものです。

```python
def repl():
    env = {}
    print("Mini 0.1 — 1 行のコードを入力して実行；quit と入力して終了")
    while True:
        line = input("mini> ")
        if line.strip() == "quit":
            break
        try:
            run_source(line, env)
        except Exception as e:
            print(f"エラー：{type(e).__name__}: {e}")
```

これまでのコードを順番に `mini.py` に入れます：`from dataclasses import dataclass` を一番上に置き、続けて token、AST、Parser、evaluate、run、`run_source`、`repl` の順に並べ、最後に次を加えます：

```python
if __name__ == "__main__":
    repl()
```

`python mini.py` を実行すれば、あなた自身の言語で遊べます！

### 全体の流れをもう一度

```text
mini> let x = 1 + 2 * 3;
（tokenize）[let, x, =, 1, +, 2, *, 3, ;]
（Parser）  [Let("x", BinOp('+', Num(1), BinOp('*', Num(2), Num(3))))]
（run）      env["x"] = 7
mini> print(x);
7
```

### 拡張演習

Mini をもっと強くしたい？ こんなことを試せます：

1. **`**`（累乗）を加える**：`tokenize` の 2 文字演算子のリストに `"**"` を加え、`parse_term` と `parse_unary` の間に `parse_power` を 1 層足します（累乗は掛け算より優先され、右結合です：`2 ** 3 ** 2` は `2 ** (3 ** 2)`）。`parse_term` は `parse_power` を呼び、`parse_power` は左辺で `parse_unary`、右辺で自分自身を再帰的に呼びます。
2. **`and`、`or` を加える**：`KEYWORDS` に加え、`parse_expr` と `parse_comparison` の間に 2 層足します：`parse_or`（最下位、まず `parse_and` を呼ぶ）と `parse_and`（その下、`parse_comparison` を呼ぶ）。`parse_expr` は `parse_or` を呼ぶようにします。
3. **`for` ループや `fun` 関数を加える**：新しい構文ノードと評価の分岐が必要です。
4. **よりよいエラーメッセージ**：token の `pos` を使って、エラーのある行と矢印を出力します。

:::tip[💡 小ワザ]
インタプリタを書くときの最も効果的なデバッグ法：まずテストを書く。たとえば `run_source("print(1 + 2);")` は 3 を出力するはずです。機能を 1 つ足すたびに、テストを 1 回走らせます。
:::

:::warning[⚠️ よくある間違い]
`repl` の中の `try/except` は `run_source` だけを包んでいます。もし `input()` も `try` の中に入れると、入力ストリームが終わったときに `input()` が `EOFError` を投げ、それが `except Exception` に捕まってエラーを出し続け、止まらなくなります。望ましいのは `EOFError` を別に捕まえて `break` することです。また、裸の `except:` ではなく `except Exception` と書きましょう。`Ctrl+C` による `KeyboardInterrupt` は `BaseException` を継承しているので、`except Exception` に飲み込まれることはありません。
:::

:::example[📝 例題 1：Mini でフィボナッチ数を計算する]
**問題**：最初の 10 個のフィボナッチ数（0、1、1、2、3、5、8、13、21、34）を出力する Mini のプログラムを書きましょう。

**手順**：

1. `let a = 0; let b = 1; let i = 0;`
2. `while (i < 10) { print(a); let t = a + b; a = b; b = t; i = i + 1; }`

**答え**：

```text
let a = 0;
let b = 1;
let i = 0;
while (i < 10) {
    print(a);
    let t = a + b;
    a = b;
    b = t;
    i = i + 1;
}
```
:::

:::example[📝 例題 2：`**` 演算子を加える]
**問題**：Mini に `2 ** 10` を、正しい優先順位と結合性（`2 * 3 ** 2` は `2 * (3 ** 2)`、`2 ** 3 ** 2` は `2 ** (3 ** 2)`）でサポートさせるには、最小限どこを変えればいいでしょう？

**手順**：

1. `tokenize`：`"**"` を 2 文字演算子のリストに加える——**ただし `"*"` より先に判定する**。そうしないと先に 2 つの `"*"` に分割されてしまいます。
2. Parser：`parse_term` と `parse_unary` の間に `parse_power` を足し、`parse_term` が `parse_power` を呼ぶようにする。累乗は右結合なので、右辺では `parse_power` 自身を再帰的に呼ぶ。
3. `evaluate`：一行 `if node.op == "**": return a ** b` を加える。

**答え**：

```python
    def parse_term(self):
        node = self.parse_power()
        while self.peek().kind == "OP" and self.peek().value in ("*", "/", "%"):
            op = self.tokens[self.pos].value
            self.pos += 1
            node = BinOp(op, node, self.parse_power())
        return node

    def parse_power(self):
        node = self.parse_unary()
        if self.peek().kind == "OP" and self.peek().value == "**":
            self.pos += 1
            return BinOp("**", node, self.parse_power())   # 右結合
        return node
```

なぜ `parse_term` の `while` にそのまま入れてはいけないのでしょう？ 1 つに、`parse_term` の `while` は左結合なので、`2 ** 3 ** 2` が `(2 ** 3) ** 2 = 64` になってしまいます。もう 1 つに、`parse_term` は両辺で `parse_unary` を呼ぶので `**` が `*` と同じ階層になり、`2 * 3 ** 2` が `(2 * 3) ** 2 = 36` と計算されてしまいます。`parse_power` を独立した層にすることで、累乗が掛け算より優先され、かつ右結合になります。

3 か所：Lexer、Parser（`parse_power` を 1 層追加）、Evaluator をそれぞれ少しずつ直します。
:::

:::try[🧪 やってみよう]
`repl()` で `let price = 120; let count = 3; print(price * count);` を入力し、次に `print(price);` を入力して、変数が覚えられているか見てみましょう。
:::

:::challenge[🔥 チャレンジ]
Mini を `and`、`or`、`not` の 3 つの論理演算子付きに拡張しましょう：それらの文法規則、Parser のメソッド、evaluate の実装を書き、`print(true and false);` をテストします。
:::

:::key[🔑 用語カード]
**字句解析（Lexer / Tokenizer）**：ソースコードを token に切り分ける。**Token**：意味のある最小単位。**構文解析（Parser）**：token を構文木に変える。**AST（構文木）**：プログラムの構造を木構造で表したもの。**再帰下降**：各文法規則に 1 つの関数を対応させる解析法。**評価器（Evaluator）**：AST をたどって結果を計算する。**環境（env）**：変数名から値への対応表。**REPL**：読み取り—評価—出力の対話ループ。
:::

:::quiz[🧠 小テスト 9-4]
**1. REPL の 3 文字は何を表す？**
- [x] Read–Eval–Print Loop
- [ ] Run–Edit–Play Loop
- [ ] Read–Execute–Pause Loop

**2. なぜ REPL では同じ `env` を使う？**
- [x] 変数が次の入力まで残るようにするため
- [ ] そのほうが速いから
- [ ] そうしないと構文エラーになるから

**3. 新しい演算子を加えたいとき、ふつうはどの 3 か所を変える？**
- [x] Lexer、Parser、Evaluator
- [ ] Evaluator だけ変えればいい
- [ ] Lexer だけ変えればいい
:::

:::tip[💡 ヒント]
Python 3.10+ の `match / case` は、ノードのクラスとフィールドを直接照合できます：`match node: case BinOp(left, op, right): ...`。長い `isinstance` の連続よりずっとわかりやすいです。
:::

:::exam[🏆 章末テスト：第 9 章]
**1. インタプリタの実行順序は？**
- [x] tokenize → parse → evaluate
- [ ] parse → tokenize → evaluate
- [ ] evaluate → parse → tokenize

**2. Token の kind に含まれないのは次のどれ？**
- [x] `FLOAT`
- [ ] `NUMBER`
- [ ] `IDENT`

**3. `tokenize("1 + 2")` の中で、最初の token は？**
- [x] `NUMBER(1)`
- [ ] `OP('+')`
- [ ] `NUMBER(2)`

**4. 文法規則 `term := unary (("*" | "/") unary)*` の中の `*` は何を表す？**
- [x] 0 回以上の繰り返し
- [ ] 掛け算
- [ ] 1 回

**5. `1 + 2 * 3` の構文木のルートノードは？**
- [x] `BinOp('+', ...)`
- [ ] `BinOp('*', ...)`
- [ ] `Num(1)`

**6. `parse_primary` が扱わない token は次のどれ？**
- [x] `;`
- [ ] `NUMBER`
- [ ] `IDENT`

**7. `evaluate(Var("x"), {"x": 5})` の結果は？**
- [x] 5
- [ ] `Var("x")`
- [ ] NameError

**8. `evaluate(Var("y"), {})` で何が起こる？**
- [x] NameError
- [ ] None を返す
- [ ] 0 を返す

**9. `run_source("let a = 2; a = a + 3; print(a);")` が出力するのは？**
- [x] 5
- [ ] 2
- [ ] 構文エラー

**10. Mini プログラム `print(7 % 3);` が出力するのは？**
- [x] 1
- [ ] 2
- [ ] 2.33

**11. `run` の中で、`While` 文はどの Python キーワードで実装されている？**
- [x] `while`
- [ ] `for`
- [ ] `loop`

**12. tokenizer がまだコメントを処理していないとします。Mini に `#` コメント（`#` から行末までを無視する）を対応させるには、主にどの段階で処理する？**
- [x] Lexer（tokenize）
- [ ] Parser
- [ ] Evaluator
:::
