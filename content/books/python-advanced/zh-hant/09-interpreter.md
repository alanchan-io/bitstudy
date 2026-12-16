---
title: 挑戰：用 Python 寫一個小直譯器
order: 9
level: 4
minutes: 40
summary: 把先前學過的內容全部用上：從零寫一個迷你語言「Mini」的詞法分析器、語法分析器與求值器。
---

:::note[📌 本章重點]
這是一場總驗收：我們要用 Python 寫一個**小直譯器**，能讀懂自己設計的迷你語言「Mini」，並且真的把程式跑起來。你會親手做出：① 詞法分析器（Lexer）② 語法分析器（Parser）③ 求值器（Evaluator）④ 簡單的 REPL。
:::

## 9-1 目標：Mini 語言與詞法分析

### Mini 語言的樣貌

```text
let x = 1 + 2 * 3;
print(x);                        # 印出 7

let i = 1;
let total = 0;
while (i <= 100) {
    total = total + i;
    i = i + 1;
}
print(total);                    # 印出 5050

if (total == 5050) {
    print("正確！");
} else {
    print("錯了");
}
```

Mini 支援：數字、字串、`true`／`false`、變數、`+ - * / %`、比較 `== != < > <= >=`、`let`、`print`、`if / else`、`while`、`{ }` 區塊，以及 `#` 註解。

### 直譯器的四個階段

```text
原始碼 ──Lexer──▶ token 串流 ──Parser──▶ 語法樹（AST）──Evaluator──▶ 結果
"1 + 2"          [NUMBER, OP, NUMBER]       BinOp(+, 1, 2)              3
```

這與第 5 章講的 CPython 流程（原始碼 → AST → 位元組碼 → 執行）是同一個思路，只是我們直接走訪語法樹。

### Token：把原始碼切成小塊

先把程式碼切成一個個有意義的最小單位，叫做 **token**。例如 `let x = 1 + 2;` 會切成：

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
    pos: int       # 在原始碼中的位置（錯誤訊息用）

def tokenize(source):
    tokens = []
    i = 0
    n = len(source)
    while i < n:
        ch = source[i]
        if ch.isspace():                       # 空白：跳過
            i += 1
            continue
        if ch == "#":                          # 註解：到行尾
            while i < n and source[i] != "\n":
                i += 1
            continue
        if ch.isdigit():                       # 數字
            start = i
            while i < n and source[i].isdigit():
                i += 1
            tokens.append(Token("NUMBER", int(source[start:i]), start))
            continue
        if ch.isalpha() or ch == "_":          # 變數或關鍵字
            start = i
            while i < n and (source[i].isalnum() or source[i] == "_"):
                i += 1
            word = source[start:i]
            kind = "KEYWORD" if word in KEYWORDS else "IDENT"
            tokens.append(Token(kind, word, start))
            continue
        if ch == '"':                          # 字串
            j = source.find('"', i + 1)
            if j == -1:
                raise SyntaxError(f"字串沒有結尾（位置 {i}）")
            tokens.append(Token("STRING", source[i + 1:j], i))
            i = j + 1
            continue
        if source[i:i + 2] in ("==", "!=", "<=", ">="):   # 兩個字元的運算子
            tokens.append(Token("OP", source[i:i + 2], i))
            i += 2
            continue
        if ch in "+-*/%()=<>{};!":             # 單一字元的運算子／符號
            tokens.append(Token("OP", ch, i))
            i += 1
            continue
        raise SyntaxError(f"不認識的字元 {ch!r}（位置 {i}）")
    tokens.append(Token("EOF", None, n))       # 結尾標記
    return tokens
```

重點技巧：

- 先檢查**兩個字元**的運算子（`==`、`<=`），再檢查單一字元的，否則 `==` 會被切成兩個 `=`。
- `if ch.isdigit()` 之後用迴圈把連續的數字吃光，所以 `123` 會是一個 token，不是三個。
- 最後補一個 `EOF`，parser 才知道程式結束了。

:::tip[💡 小技巧]
帶著「位置 `pos`」的 token，錯誤訊息就能指出第幾個字元出問題——這是寫直譯器很好的習慣。
:::

:::warning[⚠️ 常見錯誤]
`"=="` 一定要在 `"="` 之前判斷。如果先比對單字元，`==` 會被切成兩個 `=`，parser 就永遠猜不到你想比較。
:::

:::example[📝 例題 1：預測 token 串流]
**題目**：`tokenize("let x = 1 + 2 * 3;")` 會產生哪些 token？

**步驟**：

1. `let` 是關鍵字。
2. `x` 是識別字（IDENT）。
3. 依序是 `=`、`1`、`+`、`2`、`*`、`3`、`;`。
4. 最後補上 `EOF`。

**解答**：

```text
[KEYWORD('let'), IDENT('x'), OP('='), NUMBER(1), OP('+'),
 NUMBER(2), OP('*'), NUMBER(3), OP(';'), EOF(None)]
```
:::

:::example[📝 例題 2：關鍵字與變數]
**題目**：`tokenize("let print2 = 5;")` 中，`print2` 的 kind 是什麼？為什麼？

**步驟**：

1. `print2` 以字母開頭，所以會被當成一個完整的單字。
2. `print2` 不在 `KEYWORDS` 裡。
3. 所以它是 `IDENT`，不是 `KEYWORD`。

**解答**：`IDENT`。關鍵字必須整個字完全相同才算（`print` 才是關鍵字）。
:::

:::try[🧪 試試看]
把 `tokenize` 複製到你的電腦上，印出 `tokenize('while (i < 10) { i = i + 1; }')` 的結果。
:::

:::quiz[🧠 小測 9-1]
**1. 詞法分析器（Lexer）的工作是？**
- [x] 把原始碼切成 token
- [ ] 算出程式的結果
- [ ] 檢查縮排

**2. `tokenize("12 + 3")` 會產生幾個 NUMBER token？**
- [x] 2
- [ ] 4
- [ ] 1

**3. 為什麼 `==` 要在 `=` 之前判斷？**
- [x] 否則 `==` 會被切成兩個 `=`
- [ ] 因為比較快
- [ ] 因為 `=` 不是運算子
:::

## 9-2 語法分析：從 token 到語法樹

有了 token 串流，下一步是檢查它們的排列是否符合語法，並轉成一棵**語法樹（AST）**。

### Mini 的文法

用簡單的 EBNF 表示：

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

越上面的規則優先順序越低：所以 `1 + 2 * 3` 會先算乘法，再算加法。

### 語法樹的節點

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

### Parser：遞迴下降法

每個文法規則對應一個方法，這種寫法叫**遞迴下降（recursive descent）**。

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
            raise SyntaxError(f"預期 {want!r}，但看到 {t.value!r}（位置 {t.pos}）")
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
        raise SyntaxError(f"不認識的語句：{tok.value!r}（位置 {tok.pos}）")

    def parse_block(self):
        self.expect("{")
        stmts = []
        while self.peek().value != "}":
            if self.peek().kind == "EOF":
                raise SyntaxError("少了 }")
            stmts.append(self.parse_statement())
        self.expect("}")
        return stmts
```

### 運算式的 Parser

注意這幾個方法的名稱和呼叫方向，就是優先順序的來源：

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
        raise SyntaxError(f"預期的運算式，但看到 {tok.value!r}（位置 {tok.pos}）")
```

:::tip[💡 小技巧]
看不懂遞迴下降時，拿筆在紙上跟著 `parse_additive` 走一次 `1 + 2 * 3`：它會先呼叫 `parse_term` 拿到 `2 * 3`，再組成 `BinOp('+', 1, BinOp('*', 2, 3))`。
:::

:::warning[⚠️ 常見錯誤]
`parse_additive` 的 `while` 迴圈讓它可以處理 `1 - 2 - 3` 這種連續運算（左結合，組合成 `(1 - 2) - 3`）。如果寫成 `if`，就只會讀到 `1 - 2` 就停下來。`parse_term` 的 `while` 同理，處理的是 `8 / 4 / 2` 這種連續的乘除。
:::

:::example[📝 例題 1：畫出語法樹]
**題目**：`1 + 2 * 3` 的語法樹的樣貌？

**步驟**：

1. `parse_additive` 先呼叫 `parse_term`，它讀到 `1`。
2. 看到 `+`，再呼叫 `parse_term`。
3. `parse_term` 先讀 `2`，看到 `*`，再讀 `3` → `BinOp('*', 2, 3)`。
4. 組合起來：`BinOp('+', 1, BinOp('*', 2, 3))`。

**解答**：

```text
BinOp('+')
├─ Num(1)
└─ BinOp('*')
   ├─ Num(2)
   └─ Num(3)
```
:::

:::example[📝 例題 2：加上一元負號]
**題目**：`-5 + 10` 的語法樹是什麼？為什麼 `parse_unary` 要放在 `parse_term` 底下？

**步驟**：

1. `parse_term` 先呼叫 `parse_unary`。
2. `parse_unary` 看到 `-`，遞迴呼叫自己讀到 `5` → `UnaryOp('-', Num(5))`。
3. 回到 `parse_additive` 看到 `+`，讀到 `10`。
4. 組成 `BinOp('+', UnaryOp('-', Num(5)), Num(10))`。

**解答**：`-` 的優先順序比 `+`、`*` 都高，所以放在最底層（最先被解析）才正確。
:::

:::try[🧪 試試看]
用 `Parser(tokenize("let x = 1 + 2;"))` 呼叫 `parse_program()`，把回傳的語法樹印出來查看。
:::

:::quiz[🧠 小測 9-2]
**1. 語法分析器（Parser）的輸出是什麼？**
- [x] 語法樹（AST）
- [ ] token 串流
- [ ] 最終答案

**2. `1 + 2 * 3` 的語法樹，哪個運算在樹的下層（先被計算）？**
- [x] `*` 在 `+` 的下面（先算）
- [ ] `+` 先算
- [ ] 兩個同時算

**3. 「遞迴下降法」是什麼？**
- [x] 每個文法規則寫成一個函式，互相呼叫
- [ ] 用迴圈一直往下找
- [ ] 把程式倒著讀

**4. `parse_term` 裡為什麼用 `while` 而不是 `if`？**
- [x] 才能處理 `8 / 4 / 2` 這種連續運算（左結合）
- [ ] 因為比較快
- [ ] 事實上沒差
:::

## 9-3 求值器：走訪語法樹

語法樹好了，最後一步是**求值（evaluate）**：走訪每個節點，算出結果。

```python
def evaluate(node, env):
    if isinstance(node, (Num, Str, Bool)):
        return node.value
    if isinstance(node, Var):
        if node.name not in env:
            raise NameError(f"變數 {node.name!r} 還沒定義")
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
                raise ZeroDivisionError("除以 0")
            return a / b
        if node.op == "%":  return a % b
        if node.op == "==": return a == b
        if node.op == "!=": return a != b
        if node.op == "<":  return a < b
        if node.op == ">":  return a > b
        if node.op == "<=": return a <= b
        if node.op == ">=": return a >= b
        raise RuntimeError(f"不認識的運算子 {node.op!r}")
    raise RuntimeError(f"不認識的節點 {node!r}")
```

### 執行語句：run

`evaluate` 只處理運算式；語句（`let`、`print`、`if`、`while`）由 `run` 負責：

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
            raise RuntimeError(f"不認識的語句 {stmt!r}")
```

### 環境（env）

`env` 就是一個字典，把變數名稱對應到值：

```python
>>> env = {}
>>> run_source("let x = 10; let y = x * 2 + 1; print(y);", env)
21
>>> env
{'x': 10, 'y': 21}
```

### 組合起來

```python
def run_source(source, env=None):
    if env is None:
        env = {}
    ast = Parser(tokenize(source)).parse_program()
    run(ast, env)
    return env
```

三個階段各司其職：`tokenize` → `Parser` → `run`（內部呼叫 `evaluate`）。

:::tip[💡 小技巧]
`isinstance(node, BinOp)` 這種寫法是由 `evaluate` 集中判斷節點型別、決定怎麼算（集中式寫法）。想加新語法，只要加一個節點類別、在 `evaluate` 或 `run` 加一個分支就好。另一種做法是讓每個節點類別自己實作 `eval` 方法（多型），把計算邏輯分散到各個節點。
:::

:::warning[⚠️ 常見錯誤]
`env` 如果每次呼叫 `run_source` 都重新建立，變數就不會留到下一次——所以 REPL 一定要**重複使用同一個 `env`**。
:::

:::example[📝 例題 1：手算求值過程]
**題目**：程式 `let x = 10; let y = x * 2 + 1; print(y);` 會印出什麼？追蹤一次。

**步驟**：

1. `Let("x", Num(10))` → `env["x"] = 10`。
2. `Let("y", BinOp('+', BinOp('*', Var("x"), Num(2)), Num(1)))`。
3. `evaluate`：`x * 2` = 20，`20 + 1` = 21 → `env["y"] = 21`。
4. `Print(Var("y"))` → 印出 21。

**解答**：`21`。
:::

:::example[📝 例題 2：用 while 算階乘]
**題目**：用 Mini 寫一個程式，算出 5! = 120。

**步驟**：

1. 設定 `n = 5`、`fact = 1`。
2. `while (n > 1) { fact = fact * n; n = n - 1; }`。
3. `print(fact);`。

**解答**：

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

:::try[🧪 試試看]
用 Mini 寫一個程式，印出 1 到 10 的平方。提示：`let i = 1; while (i <= 10) { print(i * i); i = i + 1; }`
:::

:::quiz[🧠 小測 9-3]
**1. `evaluate` 函式的工作是？**
- [x] 走訪語法樹並算出值
- [ ] 建立 token
- [ ] 檢查括號

**2. 在 Mini 中，變數的值存在哪裡？**
- [x] 一個字典 `env`
- [ ] 硬碟裡
- [ ] token 裡

**3. `run_source` 的執行順序是？**
- [x] tokenize → Parser → run
- [ ] run → tokenize → Parser
- [ ] Parser → run → tokenize
:::

## 9-4 完成：REPL 與擴充

### 最後一塊：REPL

**REPL**（Read–Eval–Print Loop）就是「讀一行、算一行、印一行」的互動介面，像 Python 自己的互動模式。

```python
def repl():
    env = {}
    print("Mini 0.1 — 輸入一行程式執行；輸入 quit 離開")
    while True:
        line = input("mini> ")
        if line.strip() == "quit":
            break
        try:
            run_source(line, env)
        except Exception as e:
            print(f"錯誤：{type(e).__name__}: {e}")
```

把前面的程式碼依序放進 `mini.py`：`from dataclasses import dataclass` 放最前面，依序是 token、AST、Parser、evaluate、run、`run_source`、`repl`，最後加上：

```python
if __name__ == "__main__":
    repl()
```

執行 `python mini.py`，就可以開始玩你自己的語言了！

### 完整流程再走一次

```text
mini> let x = 1 + 2 * 3;
（tokenize）[let, x, =, 1, +, 2, *, 3, ;]
（Parser）  [Let("x", BinOp('+', Num(1), BinOp('*', Num(2), Num(3))))]
（run）      env["x"] = 7
mini> print(x);
7
```

### 擴充練習

想讓 Mini 更強？可以試試：

1. **加入 `**`（次方）**：在 `tokenize` 的雙字元運算子清單加 `"**"`，並在 `parse_term` 與 `parse_unary` 之間新增一層 `parse_power`（次方優先於乘法，且為右結合：`2 ** 3 ** 2` 是 `2 ** (3 ** 2)`）。`parse_term` 改為呼叫 `parse_power`，`parse_power` 左邊呼叫 `parse_unary`、右邊遞迴呼叫自己。
2. **加入 `and`、`or`**：在 `KEYWORDS` 加上，並在 `parse_expr` 與 `parse_comparison` 之間新增兩層：`parse_or`（最低，先呼叫 `parse_and`）與 `parse_and`（其下，呼叫 `parse_comparison`），`parse_expr` 改為呼叫 `parse_or`。
3. **加入 `for` 迴圈**或 **`fun` 函式**：需要新的語法節點與求值分支。
4. **更好的錯誤訊息**：用 token 的 `pos` 印出出錯的那一行與箭頭。

:::tip[💡 小技巧]
寫直譯器最有效的除錯法：先寫測試，例如 `run_source("print(1 + 2);")` 應該印出 3。每加一個功能，就跑一次測試。
:::

:::warning[⚠️ 常見錯誤]
`repl` 裡的 `try/except` 只包住 `run_source`。如果把 `input()` 也放進 `try`，當輸入串流結束時 `input()` 會拋出 `EOFError`，被 `except Exception` 接住後會一直印錯誤、停不下來；理想做法是另外攔截 `EOFError` 並 `break`。另外，記得寫 `except Exception` 而不要用裸的 `except:`；`Ctrl+C` 產生的 `KeyboardInterrupt` 繼承自 `BaseException`，並不會被 `except Exception` 吃掉。
:::

:::example[📝 例題 1：在 Mini 裡算費氏數列]
**題目**：寫一個 Mini 程式，印出前 10 個費氏數列（0、1、1、2、3、5、8、13、21、34）。

**步驟**：

1. `let a = 0; let b = 1; let i = 0;`
2. `while (i < 10) { print(a); let t = a + b; a = b; b = t; i = i + 1; }`

**解答**：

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

:::example[📝 例題 2：加一個 `**` 運算子]
**題目**：要讓 Mini 支援 `2 ** 10`，而且要符合正確的優先順序與結合性（`2 * 3 ** 2` 是 `2 * (3 ** 2)`、`2 ** 3 ** 2` 是 `2 ** (3 ** 2)`），最少要改哪幾個地方？

**步驟**：

1. `tokenize`：把 `"**"` 加進雙字元運算子的清單——**但要放在 `"*"` 之前**判斷，否則會先被切成兩個 `"*"`。
2. Parser：在 `parse_term` 與 `parse_unary` 之間新增 `parse_power`，`parse_term` 改為呼叫 `parse_power`。次方是右結合，所以右邊要遞迴呼叫 `parse_power` 自己。
3. `evaluate`：加一行 `if node.op == "**": return a ** b`。

**解答**：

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

為什麼不能直接塞進 `parse_term` 的 `while`？一來 `parse_term` 的 `while` 是左結合，`2 ** 3 ** 2` 會變成 `(2 ** 3) ** 2 = 64`；二來 `parse_term` 的兩邊都呼叫 `parse_unary`，`**` 與 `*` 同層，`2 * 3 ** 2` 會被算成 `(2 * 3) ** 2 = 36`。獨立成 `parse_power` 這一層，才能讓次方優先於乘法又能右結合。

三個地方：Lexer、Parser（新增 `parse_power` 一層）、Evaluator 各改一點。
:::

:::try[🧪 試試看]
在 `repl()` 輸入 `let price = 120; let count = 3; print(price * count);`，再輸入 `print(price);` 查看變數有沒有記住。
:::

:::challenge[🔥 挑戰題]
把 Mini 擴充成有 `and`、`or`、`not` 三個邏輯運算子：寫出它們的文法規則、Parser 方法與 evaluate 的實作，並測試 `print(true and false);`。
:::

:::key[🔑 名詞卡]
**詞法分析（Lexer / Tokenizer）**：把原始碼切成 token。**Token**：最小的有意義單位。**語法分析（Parser）**：把 token 轉成語法樹。**AST（語法樹）**：用樹狀結構表示程式的結構。**遞迴下降**：每個文法規則對應一個函式的解析方法。**求值器（Evaluator）**：走訪 AST 算出結果。**環境（env）**：變數名稱到值的對照表。**REPL**：讀取—求值—印出的互動迴圈。
:::

:::quiz[🧠 小測 9-4]
**1. REPL 三個字母代表什麼？**
- [x] Read–Eval–Print Loop
- [ ] Run–Edit–Play Loop
- [ ] Read–Execute–Pause Loop

**2. 為什麼 REPL 要用同一個 `env`？**
- [x] 變數才能留到下一次輸入
- [ ] 這樣比較快
- [ ] 不然會語法錯誤

**3. 想加一個新的運算子，通常要改哪三個地方？**
- [x] Lexer、Parser、Evaluator
- [ ] 只要改 Evaluator
- [ ] 只要改 Lexer
:::

:::tip[💡 小技巧]
Python 3.10+ 的 `match / case` 可以直接比對節點類別與欄位：`match node: case BinOp(left, op, right): ...`，比一長串 `isinstance` 更清楚。
:::

:::exam[🏆 大測：第 9 章]
**1. 直譯器的執行順序是？**
- [x] tokenize → parse → evaluate
- [ ] parse → tokenize → evaluate
- [ ] evaluate → parse → tokenize

**2. Token 的 kind 不包含下面哪一種？**
- [x] `FLOAT`
- [ ] `NUMBER`
- [ ] `IDENT`

**3. `tokenize("1 + 2")` 中，第一個 token 是？**
- [x] `NUMBER(1)`
- [ ] `OP('+')`
- [ ] `NUMBER(2)`

**4. 文法規則 `term := unary (("*" | "/") unary)*` 中的 `*` 代表？**
- [x] 重複 0 次或多次
- [ ] 乘法
- [ ] 一次

**5. `1 + 2 * 3` 的語法樹根節點是？**
- [x] `BinOp('+', ...)`
- [ ] `BinOp('*', ...)`
- [ ] `Num(1)`

**6. `parse_primary` 不會處理下列哪一種 token？**
- [x] `;`
- [ ] `NUMBER`
- [ ] `IDENT`

**7. `evaluate(Var("x"), {"x": 5})` 的結果是？**
- [x] 5
- [ ] `Var("x")`
- [ ] NameError

**8. `evaluate(Var("y"), {})` 會發生什麼？**
- [x] NameError
- [ ] 回傳 None
- [ ] 回傳 0

**9. `run_source("let a = 2; a = a + 3; print(a);")` 會印出？**
- [x] 5
- [ ] 2
- [ ] 語法錯誤

**10. Mini 程式 `print(7 % 3);` 會印出？**
- [x] 1
- [ ] 2
- [ ] 2.33

**11. 在 `run` 裡，`While` 語句是用哪個 Python 關鍵字實作的？**
- [x] `while`
- [ ] `for`
- [ ] `loop`

**12. 假設 tokenizer 還沒處理註解：想讓 Mini 支援 `#` 註解（從 `#` 到行尾都忽略），主要要在哪個階段處理？**
- [x] Lexer（tokenize）
- [ ] Parser
- [ ] Evaluator
:::
