---
title: 挑战：用 Python 写一个小解释器
order: 9
level: 4
minutes: 40
summary: 把先前学过的内容全部用上：从零写一个迷你语言「Mini」的词法分析器、语法分析器与求值器。
---

:::note[📌 本节重点]
这是一场总验收：我们要用 Python 写一个**小解释器**，能读懂自己设计的迷你语言「Mini」，并且真的把程序跑起来。你会亲手做出：① 词法分析器（Lexer）② 语法分析器（Parser）③ 求值器（Evaluator）④ 简单的 REPL。
:::

## 9-1 目标：Mini 语言与词法分析

### Mini 语言长什么样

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
    print("正确！");
} else {
    print("错了");
}
```

Mini 支持：数字、字符串、`true`／`false`、变量、`+ - * / %`、比较 `== != < > <= >=`、`let`、`print`、`if / else`、`while`、`{ }` 区块，以及 `#` 注释。

### 解释器的四个阶段

```text
源代码 ──Lexer──▶ token 流 ──Parser──▶ 语法树（AST）──Evaluator──▶ 结果
"1 + 2"          [NUMBER, OP, NUMBER]       BinOp(+, 1, 2)              3
```

这跟第 5 章讲的 CPython 流程（源代码 → AST → 字节码 → 执行）是同一个思路，只是我们直接遍历语法树。

### Token：把源代码切成小块

先把代码切成一个个有意义的最小单位，叫做 **token**。例如 `let x = 1 + 2;` 会切成：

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
    pos: int       # 在源代码中的位置（错误信息用）

def tokenize(source):
    tokens = []
    i = 0
    n = len(source)
    while i < n:
        ch = source[i]
        if ch.isspace():                       # 空白：跳过
            i += 1
            continue
        if ch == "#":                          # 注释：到行尾
            while i < n and source[i] != "\n":
                i += 1
            continue
        if ch.isdigit():                       # 数字
            start = i
            while i < n and source[i].isdigit():
                i += 1
            tokens.append(Token("NUMBER", int(source[start:i]), start))
            continue
        if ch.isalpha() or ch == "_":          # 变量或关键字
            start = i
            while i < n and (source[i].isalnum() or source[i] == "_"):
                i += 1
            word = source[start:i]
            kind = "KEYWORD" if word in KEYWORDS else "IDENT"
            tokens.append(Token(kind, word, start))
            continue
        if ch == '"':                          # 字符串
            j = source.find('"', i + 1)
            if j == -1:
                raise SyntaxError(f"字符串没有结尾（位置 {i}）")
            tokens.append(Token("STRING", source[i + 1:j], i))
            i = j + 1
            continue
        if source[i:i + 2] in ("==", "!=", "<=", ">="):   # 两个字符的运算符
            tokens.append(Token("OP", source[i:i + 2], i))
            i += 2
            continue
        if ch in "+-*/%()=<>{};!":             # 单个字符的运算符／符号
            tokens.append(Token("OP", ch, i))
            i += 1
            continue
        raise SyntaxError(f"不认识的字符 {ch!r}（位置 {i}）")
    tokens.append(Token("EOF", None, n))       # 结尾标记
    return tokens
```

重点技巧：

- 先检查**两个字符**的运算符（`==`、`<=`），再检查单个字符的，否则 `==` 会被切成两个 `=`。
- `if ch.isdigit()` 之后用循环把连续的数字吃光，所以 `123` 会是一个 token，不是三个。
- 最后补一个 `EOF`，parser 才知道程序结束了。

:::tip[💡 小技巧]
带着「位置 `pos`」的 token，错误信息就能指出第几个字符出问题——这是写解释器很好的习惯。
:::

:::warning[⚠️ 常见错误]
`"=="` 一定要在 `"="` 之前判断。如果先比对单个字符，`==` 会被切成两个 `=`，parser 就永远猜不到你想比较。
:::

:::example[📝 例题 1：预测 token 流]
**题目**：`tokenize("let x = 1 + 2 * 3;")` 会产生哪些 token？

**步骤**：

1. `let` 是关键字。
2. `x` 是标识符（IDENT）。
3. 依次是 `=`、`1`、`+`、`2`、`*`、`3`、`;`。
4. 最后补上 `EOF`。

**解答**：

```text
[KEYWORD('let'), IDENT('x'), OP('='), NUMBER(1), OP('+'),
 NUMBER(2), OP('*'), NUMBER(3), OP(';'), EOF(None)]
```
:::

:::example[📝 例题 2：关键字与变量]
**题目**：`tokenize("let print2 = 5;")` 中，`print2` 的 kind 是什么？为什么？

**步骤**：

1. `print2` 以字母开头，所以会被当成一个完整的单词。
2. `print2` 不在 `KEYWORDS` 里。
3. 所以它是 `IDENT`，不是 `KEYWORD`。

**解答**：`IDENT`。关键字必须整个单词完全相同才算（`print` 才是关键字）。
:::

:::try[🧪 试一试]
把 `tokenize` 复制到你的电脑上，打印 `tokenize('while (i < 10) { i = i + 1; }')` 的结果。
:::

:::quiz[🧠 小测 9-1]
**1. 词法分析器（Lexer）的工作是？**
- [x] 把源代码切成 token
- [ ] 算出程序的结果
- [ ] 检查缩进

**2. `tokenize("12 + 3")` 会产生几个 NUMBER token？**
- [x] 2
- [ ] 4
- [ ] 1

**3. 为什么 `==` 要在 `=` 之前判断？**
- [x] 否则 `==` 会被切成两个 `=`
- [ ] 因为比较快
- [ ] 因为 `=` 不是运算符
:::

## 9-2 语法分析：从 token 到语法树

有了 token 流，下一步是检查它们的排列是否符合语法，并转成一棵**语法树（AST）**。

### Mini 的文法

用简单的 EBNF 表示：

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

越上面的规则优先级越低：所以 `1 + 2 * 3` 会先算乘法，再算加法。

### 语法树的节点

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

### Parser：递归下降法

每个文法规则对应一个方法，这种写法叫**递归下降（recursive descent）**。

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
            raise SyntaxError(f"预期 {want!r}，但看到 {t.value!r}（位置 {t.pos}）")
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
        raise SyntaxError(f"不认识的语句：{tok.value!r}（位置 {tok.pos}）")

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

### 表达式的 Parser

注意这几个方法的名称和调用方向，就是优先级的来源：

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
        raise SyntaxError(f"预期的表达式，但看到 {tok.value!r}（位置 {tok.pos}）")
```

:::tip[💡 小技巧]
看不懂递归下降时，拿笔在纸上跟着 `parse_additive` 走一次 `1 + 2 * 3`：它会先调用 `parse_term` 拿到 `2 * 3`，再组成 `BinOp('+', 1, BinOp('*', 2, 3))`。
:::

:::warning[⚠️ 常见错误]
`parse_additive` 的 `while` 循环让它可以处理 `1 - 2 - 3` 这种连续运算（左结合，组合成 `(1 - 2) - 3`）。如果写成 `if`，就只会读到 `1 - 2` 就停下来。`parse_term` 的 `while` 同理，处理的是 `8 / 4 / 2` 这种连续的乘除。
:::

:::example[📝 例题 1：画出语法树]
**题目**：`1 + 2 * 3` 的语法树长什么样？

**步骤**：

1. `parse_additive` 先调用 `parse_term`，它读到 `1`。
2. 看到 `+`，再调用 `parse_term`。
3. `parse_term` 先读 `2`，看到 `*`，再读 `3` → `BinOp('*', 2, 3)`。
4. 组合起来：`BinOp('+', 1, BinOp('*', 2, 3))`。

**解答**：

```text
BinOp('+')
├─ Num(1)
└─ BinOp('*')
   ├─ Num(2)
   └─ Num(3)
```
:::

:::example[📝 例题 2：加上一元负号]
**题目**：`-5 + 10` 的语法树是什么？为什么 `parse_unary` 要放在 `parse_term` 底下？

**步骤**：

1. `parse_term` 先调用 `parse_unary`。
2. `parse_unary` 看到 `-`，递归调用自己读到 `5` → `UnaryOp('-', Num(5))`。
3. 回到 `parse_additive` 看到 `+`，读到 `10`。
4. 组成 `BinOp('+', UnaryOp('-', Num(5)), Num(10))`。

**解答**：`-` 的优先级比 `+`、`*` 都高，所以放在最底层（最先被解析）才正确。
:::

:::try[🧪 试一试]
用 `Parser(tokenize("let x = 1 + 2;"))` 调用 `parse_program()`，把返回的语法树打印出来查看。
:::

:::quiz[🧠 小测 9-2]
**1. 语法分析器（Parser）的输出是什么？**
- [x] 语法树（AST）
- [ ] token 流
- [ ] 最终答案

**2. `1 + 2 * 3` 的语法树，哪个运算在树的下层（先被计算）？**
- [x] `*` 在 `+` 的下面（先算）
- [ ] `+` 先算
- [ ] 两个同时算

**3. 「递归下降法」是什么？**
- [x] 每个文法规则写成一个函数，互相调用
- [ ] 用循环一直往下找
- [ ] 把程序倒着读

**4. `parse_term` 里为什么用 `while` 而不是 `if`？**
- [x] 才能处理 `8 / 4 / 2` 这种连续运算（左结合）
- [ ] 因为比较快
- [ ] 事实上没差
:::

## 9-3 求值器：遍历语法树

语法树好了，最后一步是**求值（evaluate）**：遍历每个节点，算出结果。

```python
def evaluate(node, env):
    if isinstance(node, (Num, Str, Bool)):
        return node.value
    if isinstance(node, Var):
        if node.name not in env:
            raise NameError(f"变量 {node.name!r} 还没定义")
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
        raise RuntimeError(f"不认识的运算符 {node.op!r}")
    raise RuntimeError(f"不认识的节点 {node!r}")
```

### 执行语句：run

`evaluate` 只处理表达式；语句（`let`、`print`、`if`、`while`）由 `run` 负责：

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
            raise RuntimeError(f"不认识的语句 {stmt!r}")
```

### 环境（env）

`env` 就是一个字典，把变量名称对应到值：

```python
>>> env = {}
>>> run_source("let x = 10; let y = x * 2 + 1; print(y);", env)
21
>>> env
{'x': 10, 'y': 21}
```

### 组合起来

```python
def run_source(source, env=None):
    if env is None:
        env = {}
    ast = Parser(tokenize(source)).parse_program()
    run(ast, env)
    return env
```

三个阶段各司其职：`tokenize` → `Parser` → `run`（内部调用 `evaluate`）。

:::tip[💡 小技巧]
`isinstance(node, BinOp)` 这种写法是由 `evaluate` 集中判断节点类型、决定怎么算（集中式写法）。想加新语法，只要加一个节点类、在 `evaluate` 或 `run` 加一个分支就好。另一种做法是让每个节点类自己实现 `eval` 方法（多态），把计算逻辑分散到各个节点。
:::

:::warning[⚠️ 常见错误]
`env` 如果每次调用 `run_source` 都重新建立，变量就不会留到下一次——所以 REPL 一定要**重复使用同一个 `env`**。
:::

:::example[📝 例题 1：手算求值过程]
**题目**：程序 `let x = 10; let y = x * 2 + 1; print(y);` 会打印什么？追踪一次。

**步骤**：

1. `Let("x", Num(10))` → `env["x"] = 10`。
2. `Let("y", BinOp('+', BinOp('*', Var("x"), Num(2)), Num(1)))`。
3. `evaluate`：`x * 2` = 20，`20 + 1` = 21 → `env["y"] = 21`。
4. `Print(Var("y"))` → 打印 21。

**解答**：`21`。
:::

:::example[📝 例题 2：用 while 算阶乘]
**题目**：用 Mini 写一个程序，算出 5! = 120。

**步骤**：

1. 设定 `n = 5`、`fact = 1`。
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

:::try[🧪 试一试]
用 Mini 写一个程序，打印 1 到 10 的平方。提示：`let i = 1; while (i <= 10) { print(i * i); i = i + 1; }`
:::

:::quiz[🧠 小测 9-3]
**1. `evaluate` 函数的工作是？**
- [x] 遍历语法树并算出值
- [ ] 建立 token
- [ ] 检查括号

**2. 在 Mini 中，变量的值存在哪里？**
- [x] 一个字典 `env`
- [ ] 硬盘里
- [ ] token 里

**3. `run_source` 的执行顺序是？**
- [x] tokenize → Parser → run
- [ ] run → tokenize → Parser
- [ ] Parser → run → tokenize
:::

## 9-4 完成：REPL 与扩展

### 最后一块：REPL

**REPL**（Read–Eval–Print Loop）就是「读一行、算一行、打印一行」的交互界面，像 Python 自己的交互模式。

```python
def repl():
    env = {}
    print("Mini 0.1 — 输入一行程序执行；输入 quit 离开")
    while True:
        line = input("mini> ")
        if line.strip() == "quit":
            break
        try:
            run_source(line, env)
        except Exception as e:
            print(f"错误：{type(e).__name__}: {e}")
```

把前面的代码依次放进 `mini.py`：`from dataclasses import dataclass` 放最前面，依次是 token、AST、Parser、evaluate、run、`run_source`、`repl`，最后加上：

```python
if __name__ == "__main__":
    repl()
```

运行 `python mini.py`，就可以开始玩你自己的语言了！

### 完整流程再走一次

```text
mini> let x = 1 + 2 * 3;
（tokenize）[let, x, =, 1, +, 2, *, 3, ;]
（Parser）  [Let("x", BinOp('+', Num(1), BinOp('*', Num(2), Num(3))))]
（run）      env["x"] = 7
mini> print(x);
7
```

### 扩展练习

想让 Mini 更强？可以试试：

1. **加入 `**`（乘方）**：在 `tokenize` 的双字符运算符清单加 `"**"`，并在 `parse_term` 与 `parse_unary` 之间新增一层 `parse_power`（乘方优先于乘法，且为右结合：`2 ** 3 ** 2` 是 `2 ** (3 ** 2)`）。`parse_term` 改为调用 `parse_power`，`parse_power` 左边调用 `parse_unary`、右边递归调用自己。
2. **加入 `and`、`or`**：在 `KEYWORDS` 加上，并在 `parse_expr` 与 `parse_comparison` 之间新增两层：`parse_or`（最低，先调用 `parse_and`）与 `parse_and`（其下，调用 `parse_comparison`），`parse_expr` 改为调用 `parse_or`。
3. **加入 `for` 循环**或 **`fun` 函数**：需要新的语法节点与求值分支。
4. **更好的错误信息**：用 token 的 `pos` 打印出错的那一行与箭头。

:::tip[💡 小技巧]
写解释器最有效的调试法：先写测试，例如 `run_source("print(1 + 2);")` 应该打印 3。每加一个功能，就跑一次测试。
:::

:::warning[⚠️ 常见错误]
`repl` 里的 `try/except` 只包住 `run_source`。如果把 `input()` 也放进 `try`，当输入流结束时 `input()` 会抛出 `EOFError`，被 `except Exception` 接住后会一直打印错误、停不下来；理想做法是另外拦截 `EOFError` 并 `break`。另外，记得写 `except Exception` 而不要用裸的 `except:`；`Ctrl+C` 产生的 `KeyboardInterrupt` 继承自 `BaseException`，并不会被 `except Exception` 吃掉。
:::

:::example[📝 例题 1：在 Mini 里算斐波那契数列]
**题目**：写一个 Mini 程序，打印前 10 个斐波那契数列（0、1、1、2、3、5、8、13、21、34）。

**步骤**：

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

:::example[📝 例题 2：加一个 `**` 运算符]
**题目**：要让 Mini 支持 `2 ** 10`，而且要符合正确的优先级与结合性（`2 * 3 ** 2` 是 `2 * (3 ** 2)`、`2 ** 3 ** 2` 是 `2 ** (3 ** 2)`），最少要改哪几个地方？

**步骤**：

1. `tokenize`：把 `"**"` 加进双字符运算符的清单——**但要放在 `"*"` 之前**判断，否则会先被切成两个 `"*"`。
2. Parser：在 `parse_term` 与 `parse_unary` 之间新增 `parse_power`，`parse_term` 改为调用 `parse_power`。乘方是右结合，所以右边要递归调用 `parse_power` 自己。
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
            return BinOp("**", node, self.parse_power())   # 右结合
        return node
```

为什么不能直接塞进 `parse_term` 的 `while`？一来 `parse_term` 的 `while` 是左结合，`2 ** 3 ** 2` 会变成 `(2 ** 3) ** 2 = 64`；二来 `parse_term` 的两边都调用 `parse_unary`，`**` 与 `*` 同层，`2 * 3 ** 2` 会被算成 `(2 * 3) ** 2 = 36`。独立成 `parse_power` 这一层，才能让乘方优先于乘法又能右结合。

三个地方：Lexer、Parser（新增 `parse_power` 一层）、Evaluator 各改一点。
:::

:::try[🧪 试一试]
在 `repl()` 输入 `let price = 120; let count = 3; print(price * count);`，再输入 `print(price);` 查看变量有没有记住。
:::

:::challenge[🔥 挑战题]
把 Mini 扩展成有 `and`、`or`、`not` 三个逻辑运算符：写出它们的文法规则、Parser 方法与 evaluate 的实现，并测试 `print(true and false);`。
:::

:::key[🔑 名词卡]
**词法分析（Lexer / Tokenizer）**：把源代码切成 token。**Token**：最小的有意义单位。**语法分析（Parser）**：把 token 转成语法树。**AST（语法树）**：用树状结构表示程序的结构。**递归下降**：每个文法规则对应一个函数的解析方法。**求值器（Evaluator）**：遍历 AST 算出结果。**环境（env）**：变量名称到值的对照表。**REPL**：读取—求值—打印的交互循环。
:::

:::quiz[🧠 小测 9-4]
**1. REPL 三个字母代表什么？**
- [x] Read–Eval–Print Loop
- [ ] Run–Edit–Play Loop
- [ ] Read–Execute–Pause Loop

**2. 为什么 REPL 要用同一个 `env`？**
- [x] 变量才能留到下一次输入
- [ ] 这样比较快
- [ ] 不然会语法错误

**3. 想加一个新的运算符，通常要改哪三个地方？**
- [x] Lexer、Parser、Evaluator
- [ ] 只要改 Evaluator
- [ ] 只要改 Lexer
:::

:::tip[💡 小技巧]
Python 3.10+ 的 `match / case` 可以直接比对节点类与字段：`match node: case BinOp(left, op, right): ...`，比一长串 `isinstance` 更清楚。
:::

:::exam[🏆 大测：第 9 章]
**1. 解释器的执行顺序是？**
- [x] tokenize → parse → evaluate
- [ ] parse → tokenize → evaluate
- [ ] evaluate → parse → tokenize

**2. Token 的 kind 不包含下面哪一种？**
- [x] `FLOAT`
- [ ] `NUMBER`
- [ ] `IDENT`

**3. `tokenize("1 + 2")` 中，第一个 token 是？**
- [x] `NUMBER(1)`
- [ ] `OP('+')`
- [ ] `NUMBER(2)`

**4. 文法规则 `term := unary (("*" | "/") unary)*` 中的 `*` 代表？**
- [x] 重复 0 次或多次
- [ ] 乘法
- [ ] 一次

**5. `1 + 2 * 3` 的语法树根节点是？**
- [x] `BinOp('+', ...)`
- [ ] `BinOp('*', ...)`
- [ ] `Num(1)`

**6. `parse_primary` 不会处理下列哪一种 token？**
- [x] `;`
- [ ] `NUMBER`
- [ ] `IDENT`

**7. `evaluate(Var("x"), {"x": 5})` 的结果是？**
- [x] 5
- [ ] `Var("x")`
- [ ] NameError

**8. `evaluate(Var("y"), {})` 会发生什么？**
- [x] NameError
- [ ] 返回 None
- [ ] 返回 0

**9. `run_source("let a = 2; a = a + 3; print(a);")` 会打印出？**
- [x] 5
- [ ] 2
- [ ] 语法错误

**10. Mini 程序 `print(7 % 3);` 会打印出？**
- [x] 1
- [ ] 2
- [ ] 2.33

**11. 在 `run` 里，`While` 语句是用哪个 Python 关键字实现的？**
- [x] `while`
- [ ] `for`
- [ ] `loop`

**12. 假设 tokenizer 还没处理注释：想让 Mini 支持 `#` 注释（从 `#` 到行尾都忽略），主要要在哪个阶段处理？**
- [x] Lexer（tokenize）
- [ ] Parser
- [ ] Evaluator
:::
