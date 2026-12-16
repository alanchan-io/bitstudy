---
title: 'Challenge: Write a Tiny Interpreter in Python'
order: 9
level: 4
minutes: 40
summary: 'Put everything you have learned so far to work: build a lexer, parser and evaluator for a mini language called “Mini” from scratch.'
---

:::note[📌 Key points]
This is the final exam: we are going to write a **small interpreter** in Python that can understand a mini language of our own design called "Mini", and actually run programs in it. You will build by hand: ① a lexer ② a parser ③ an evaluator ④ a simple REPL.
:::

## 9-1 The goal: the Mini language and lexing

### What the Mini language looks like

```text
let x = 1 + 2 * 3;
print(x);                        # prints 7

let i = 1;
let total = 0;
while (i <= 100) {
    total = total + i;
    i = i + 1;
}
print(total);                    # prints 5050

if (total == 5050) {
    print("Correct!");
} else {
    print("Wrong");
}
```

Mini supports: numbers, strings, `true` / `false`, variables, `+ - * / %`, comparisons `== != < > <= >=`, `let`, `print`, `if / else`, `while`, `{ }` blocks, and `#` comments.

### The four stages of an interpreter

```text
source ──Lexer──▶ token stream ──Parser──▶ syntax tree (AST) ──Evaluator──▶ result
"1 + 2"          [NUMBER, OP, NUMBER]       BinOp(+, 1, 2)              3
```

This is the same idea as the CPython pipeline from Chapter 5 (source → AST → bytecode → execute), except that we walk the syntax tree directly.

### Tokens: chopping source code into pieces

First cut the code into the smallest meaningful units, called **tokens**. For example, `let x = 1 + 2;` is cut into:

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
    pos: int       # position in the source code (for error messages)

def tokenize(source):
    tokens = []
    i = 0
    n = len(source)
    while i < n:
        ch = source[i]
        if ch.isspace():                       # whitespace: skip
            i += 1
            continue
        if ch == "#":                          # comment: to end of line
            while i < n and source[i] != "\n":
                i += 1
            continue
        if ch.isdigit():                       # number
            start = i
            while i < n and source[i].isdigit():
                i += 1
            tokens.append(Token("NUMBER", int(source[start:i]), start))
            continue
        if ch.isalpha() or ch == "_":          # variable or keyword
            start = i
            while i < n and (source[i].isalnum() or source[i] == "_"):
                i += 1
            word = source[start:i]
            kind = "KEYWORD" if word in KEYWORDS else "IDENT"
            tokens.append(Token(kind, word, start))
            continue
        if ch == '"':                          # string
            j = source.find('"', i + 1)
            if j == -1:
                raise SyntaxError(f"unterminated string (at position {i})")
            tokens.append(Token("STRING", source[i + 1:j], i))
            i = j + 1
            continue
        if source[i:i + 2] in ("==", "!=", "<=", ">="):   # two-character operators
            tokens.append(Token("OP", source[i:i + 2], i))
            i += 2
            continue
        if ch in "+-*/%()=<>{};!":             # single-character operators / symbols
            tokens.append(Token("OP", ch, i))
            i += 1
            continue
        raise SyntaxError(f"unknown character {ch!r} (at position {i})")
    tokens.append(Token("EOF", None, n))       # end marker
    return tokens
```

Key techniques:

- Check **two-character** operators (`==`, `<=`) first, then single-character ones; otherwise `==` would be split into two `=`.
- After `if ch.isdigit()`, a loop consumes all consecutive digits, so `123` is one token, not three.
- Add an `EOF` at the end so the parser knows the program has ended.

:::tip[💡 Tip]
With `pos` on the token, error messages can point out which character went wrong — a very good habit when writing an interpreter.
:::

:::warning[⚠️ Common mistake]
`"=="` must be checked before `"="`. If you compare single characters first, `==` gets split into two `=`, and the parser can never guess that you meant a comparison.
:::

:::example[📝 Example 1: Predicting the token stream]
**Question**: What tokens does `tokenize("let x = 1 + 2 * 3;")` produce?

**Steps**:

1. `let` is a keyword.
2. `x` is an identifier (IDENT).
3. Then `=`, `1`, `+`, `2`, `*`, `3`, `;` in order.
4. Finally add `EOF`.

**Answer**:

```text
[KEYWORD('let'), IDENT('x'), OP('='), NUMBER(1), OP('+'),
 NUMBER(2), OP('*'), NUMBER(3), OP(';'), EOF(None)]
```
:::

:::example[📝 Example 2: Keywords and variables]
**Question**: In `tokenize("let print2 = 5;")`, what is the kind of `print2`? Why?

**Steps**:

1. `print2` starts with a letter, so it is taken as one whole word.
2. `print2` is not in `KEYWORDS`.
3. So it is `IDENT`, not `KEYWORD`.

**Answer**: `IDENT`. A keyword must match the whole word exactly (`print` is a keyword).
:::

:::try[🧪 Try it]
Copy `tokenize` to your computer and print the result of `tokenize('while (i < 10) { i = i + 1; }')`.
:::

:::quiz[🧠 Quiz 9-1]
**1. What is the job of the lexer?**
- [x] Cut the source code into tokens
- [ ] Compute the result of the program
- [ ] Check the indentation

**2. How many NUMBER tokens does `tokenize("12 + 3")` produce?**
- [x] 2
- [ ] 4
- [ ] 1

**3. Why should `==` be checked before `=`?**
- [x] Otherwise `==` would be split into two `=`
- [ ] Because it is faster
- [ ] Because `=` is not an operator
:::

## 9-2 Parsing: from tokens to a syntax tree

Now that you have a token stream, the next step is to check whether their arrangement matches the grammar, and to turn them into a **syntax tree (AST)**.

### Mini's grammar

Expressed in simple EBNF:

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

Rules higher up have lower precedence: so `1 + 2 * 3` computes multiplication first, then addition.

### Syntax tree nodes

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

### Parser: recursive descent

Each grammar rule corresponds to one method; this style is called **recursive descent**.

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
            raise SyntaxError(f"expected {want!r}, but saw {t.value!r} (at position {t.pos})")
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
        raise SyntaxError(f"unknown statement: {tok.value!r} (at position {tok.pos})")

    def parse_block(self):
        self.expect("{")
        stmts = []
        while self.peek().value != "}":
            if self.peek().kind == "EOF":
                raise SyntaxError("missing }")
            stmts.append(self.parse_statement())
        self.expect("}")
        return stmts
```

### The expression parser

Notice that the names of these methods and the direction in which they call each other are where precedence comes from:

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
        raise SyntaxError(f"expected an expression, but saw {tok.value!r} (at position {tok.pos})")
```

:::tip[💡 Tip]
When recursive descent feels confusing, take a pen and trace `parse_additive` on `1 + 2 * 3` on paper: it first calls `parse_term` to get `2 * 3`, then builds `BinOp('+', 1, BinOp('*', 2, 3))`.
:::

:::warning[⚠️ Common mistake]
The `while` loop in `parse_additive` lets it handle chained operations like `1 - 2 - 3` (left-associative, grouped as `(1 - 2) - 3`). If you wrote `if`, it would only read `1 - 2` and stop. The `while` loop in `parse_term` does the same job for chained multiplication/division such as `8 / 4 / 2`.
:::

:::example[📝 Example 1: Drawing the syntax tree]
**Question**: What does the syntax tree for `1 + 2 * 3` look like?

**Steps**:

1. `parse_additive` first calls `parse_term`, which reads `1`.
2. It sees `+`, so it calls `parse_term` again.
3. `parse_term` reads `2`, sees `*`, then reads `3` → `BinOp('*', 2, 3)`.
4. Put together: `BinOp('+', 1, BinOp('*', 2, 3))`.

**Answer**:

```text
BinOp('+')
├─ Num(1)
└─ BinOp('*')
   ├─ Num(2)
   └─ Num(3)
```
:::

:::example[📝 Example 2: Adding unary minus]
**Question**: What is the syntax tree for `-5 + 10`? Why is `parse_unary` placed below `parse_term`?

**Steps**:

1. `parse_term` first calls `parse_unary`.
2. `parse_unary` sees `-` and recursively calls itself to read `5` → `UnaryOp('-', Num(5))`.
3. Back in `parse_additive`, it sees `+` and reads `10`.
4. Build `BinOp('+', UnaryOp('-', Num(5)), Num(10))`.

**Answer**: `-` has higher precedence than `+` and `*`, so placing it at the bottom layer (parsed first) is correct.
:::

:::try[🧪 Try it]
Use `Parser(tokenize("let x = 1 + 2;"))` to call `parse_program()` and print the syntax tree it returns.
:::

:::quiz[🧠 Quiz 9-2]
**1. What is the output of the parser?**
- [x] A syntax tree (AST)
- [ ] A token stream
- [ ] The final answer

**2. In the syntax tree for `1 + 2 * 3`, which operation is lower in the tree (computed first)?**
- [x] `*` is below `+` (computed first)
- [ ] `+` is computed first
- [ ] Both are computed at the same time

**3. What is "recursive descent"?**
- [x] Each grammar rule is written as a function, and they call each other
- [ ] Using a loop to keep searching downward
- [ ] Reading the program backwards

**4. Why does `parse_term` use `while` instead of `if`?**
- [x] So it can handle chained operations like `8 / 4 / 2` (left-associative)
- [ ] Because it is faster
- [ ] It actually makes no difference
:::

## 9-3 The evaluator: walking the syntax tree

The syntax tree is ready; the last step is **evaluation**: walk each node and compute the result.

```python
def evaluate(node, env):
    if isinstance(node, (Num, Str, Bool)):
        return node.value
    if isinstance(node, Var):
        if node.name not in env:
            raise NameError(f"variable {node.name!r} is not defined")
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
                raise ZeroDivisionError("division by 0")
            return a / b
        if node.op == "%":  return a % b
        if node.op == "==": return a == b
        if node.op == "!=": return a != b
        if node.op == "<":  return a < b
        if node.op == ">":  return a > b
        if node.op == "<=": return a <= b
        if node.op == ">=": return a >= b
        raise RuntimeError(f"unknown operator {node.op!r}")
    raise RuntimeError(f"unknown node {node!r}")
```

### Running statements: run

`evaluate` only handles expressions; statements (`let`, `print`, `if`, `while`) are handled by `run`:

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
            raise RuntimeError(f"unknown statement {stmt!r}")
```

### The environment (env)

`env` is just a dictionary that maps variable names to values:

```python
>>> env = {}
>>> run_source("let x = 10; let y = x * 2 + 1; print(y);", env)
21
>>> env
{'x': 10, 'y': 21}
```

### Putting it together

```python
def run_source(source, env=None):
    if env is None:
        env = {}
    ast = Parser(tokenize(source)).parse_program()
    run(ast, env)
    return env
```

The three stages each do their own job: `tokenize` → `Parser` → `run` (which calls `evaluate` internally).

:::tip[💡 Tip]
Writing things like `isinstance(node, BinOp)` means `evaluate` checks the node type in one central place and decides how to compute it (a centralised style). To add new syntax, just add a node class and one branch to `evaluate` or `run`. Another approach is to give each node class its own `eval` method (polymorphism), spreading the computation logic across the nodes.
:::

:::warning[⚠️ Common mistake]
If `env` is created fresh on every call to `run_source`, variables will not survive to the next call — so a REPL must **reuse the same `env`**.
:::

:::example[📝 Example 1: Evaluating by hand]
**Question**: What does the program `let x = 10; let y = x * 2 + 1; print(y);` print? Trace it once.

**Steps**:

1. `Let("x", Num(10))` → `env["x"] = 10`.
2. `Let("y", BinOp('+', BinOp('*', Var("x"), Num(2)), Num(1)))`.
3. `evaluate`: `x * 2` = 20, `20 + 1` = 21 → `env["y"] = 21`.
4. `Print(Var("y"))` → prints 21.

**Answer**: `21`.
:::

:::example[📝 Example 2: Computing a factorial with while]
**Question**: Write a Mini program that computes 5! = 120.

**Steps**:

1. Set `n = 5` and `fact = 1`.
2. `while (n > 1) { fact = fact * n; n = n - 1; }`.
3. `print(fact);`.

**Answer**:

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

:::try[🧪 Try it]
Write a Mini program that prints the squares of 1 to 10. Hint: `let i = 1; while (i <= 10) { print(i * i); i = i + 1; }`
:::

:::quiz[🧠 Quiz 9-3]
**1. What is the job of the `evaluate` function?**
- [x] Walk the syntax tree and compute values
- [ ] Create tokens
- [ ] Check parentheses

**2. In Mini, where are variable values stored?**
- [x] In a dictionary `env`
- [ ] On the hard disk
- [ ] In the tokens

**3. What is the order in which `run_source` executes?**
- [x] tokenize → Parser → run
- [ ] run → tokenize → Parser
- [ ] Parser → run → tokenize
:::

## 9-4 Finishing: the REPL and extensions

### The last piece: the REPL

A **REPL** (Read–Eval–Print Loop) is the interactive interface that "reads a line, evaluates a line, prints a line", like Python's own interactive mode.

```python
def repl():
    env = {}
    print("Mini 0.1 — type a line of code to run it; type quit to exit")
    while True:
        line = input("mini> ")
        if line.strip() == "quit":
            break
        try:
            run_source(line, env)
        except Exception as e:
            print(f"error: {type(e).__name__}: {e}")
```

Put the earlier code into `mini.py` in order: `from dataclasses import dataclass` first, then token, AST, Parser, evaluate, run, `run_source` and `repl`, and finally add:

```python
if __name__ == "__main__":
    repl()
```

Run `python mini.py` and you can start playing with your own language!

### The complete flow, once more

```text
mini> let x = 1 + 2 * 3;
(tokenize) [let, x, =, 1, +, 2, *, 3, ;]
(Parser)   [Let("x", BinOp('+', Num(1), BinOp('*', Num(2), Num(3))))]
(run)       env["x"] = 7
mini> print(x);
7
```

### Extension exercises

Want to make Mini stronger? You can try:

1. **Add `**` (exponentiation)**: add `"**"` to the list of two-character operators in `tokenize`, and add a `parse_power` layer between `parse_term` and `parse_unary` (exponentiation binds tighter than multiplication and is right-associative: `2 ** 3 ** 2` is `2 ** (3 ** 2)`). `parse_term` calls `parse_power`, and `parse_power` calls `parse_unary` on the left and itself recursively on the right.
2. **Add `and`, `or`**: add them to `KEYWORDS`, and add two layers between `parse_expr` and `parse_comparison`: `parse_or` (lowest, calls `parse_and` first) and `parse_and` (below it, calls `parse_comparison`); `parse_expr` calls `parse_or`.
3. **Add a `for` loop** or **`fun` functions**: they need new syntax nodes and evaluation branches.
4. **Better error messages**: use the token's `pos` to print the offending line and an arrow.

:::tip[💡 Tip]
The most effective way to debug an interpreter: write tests first, for example `run_source("print(1 + 2);")` should print 3. Run the test each time you add a feature.
:::

:::warning[⚠️ Common mistake]
The `try/except` in `repl` only wraps `run_source`. If you also put `input()` inside the `try`, then when the input stream ends `input()` raises `EOFError`, which `except Exception` catches and the loop keeps printing errors forever; a better approach is to catch `EOFError` separately and `break`. Also write `except Exception` rather than a bare `except:`; `KeyboardInterrupt` from `Ctrl+C` inherits from `BaseException`, so `except Exception` will not swallow it.
:::

:::example[📝 Example 1: Fibonacci in Mini]
**Question**: Write a Mini program that prints the first 10 Fibonacci numbers (0, 1, 1, 2, 3, 5, 8, 13, 21, 34).

**Steps**:

1. `let a = 0; let b = 1; let i = 0;`
2. `while (i < 10) { print(a); let t = a + b; a = b; b = t; i = i + 1; }`

**Answer**:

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

:::example[📝 Example 2: Adding a `**` operator]
**Question**: To make Mini support `2 ** 10` with the correct precedence and associativity (`2 * 3 ** 2` is `2 * (3 ** 2)` and `2 ** 3 ** 2` is `2 ** (3 ** 2)`), what is the minimum you need to change?

**Steps**:

1. `tokenize`: add `"**"` to the list of two-character operators — **but check it before `"*"`**, otherwise it will be split into two `"*"` tokens first.
2. Parser: add `parse_power` between `parse_term` and `parse_unary`, and have `parse_term` call `parse_power`. Exponentiation is right-associative, so the right-hand side recursively calls `parse_power` itself.
3. `evaluate`: add the line `if node.op == "**": return a ** b`.

**Answer**:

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
            return BinOp("**", node, self.parse_power())   # right-associative
        return node
```

Why can't you just put it into the `while` loop of `parse_term`? First, that loop is left-associative, so `2 ** 3 ** 2` would become `(2 ** 3) ** 2 = 64`; second, both sides of `parse_term` call `parse_unary`, so `**` would sit on the same level as `*` and `2 * 3 ** 2` would be computed as `(2 * 3) ** 2 = 36`. A separate `parse_power` layer is what makes exponentiation bind tighter than multiplication and be right-associative.

Three places: a small change in the Lexer, the Parser (a new `parse_power` layer) and the Evaluator.
:::

:::try[🧪 Try it]
In `repl()`, enter `let price = 120; let count = 3; print(price * count);`, then enter `print(price);` to see whether the variable was remembered.
:::

:::challenge[🔥 Challenge]
Extend Mini with the three logical operators `and`, `or`, `not`: write their grammar rules, Parser methods and evaluate implementation, and test `print(true and false);`.
:::

:::key[🔑 Glossary]
**Lexing (Lexer / Tokenizer)**: cutting source code into tokens. **Token**: the smallest meaningful unit. **Parsing (Parser)**: turning tokens into a syntax tree. **AST (syntax tree)**: a tree structure that represents the structure of a program. **Recursive descent**: a parsing method where each grammar rule corresponds to a function. **Evaluator**: walks the AST and computes the result. **Environment (env)**: a table mapping variable names to values. **REPL**: the Read–Eval–Print interactive loop.
:::

:::quiz[🧠 Quiz 9-4]
**1. What do the three letters of REPL stand for?**
- [x] Read–Eval–Print Loop
- [ ] Run–Edit–Play Loop
- [ ] Read–Execute–Pause Loop

**2. Why does the REPL use the same `env`?**
- [x] So variables survive until the next input
- [ ] Because it is faster
- [ ] Otherwise there would be a syntax error

**3. To add a new operator, which three places do you usually need to change?**
- [x] Lexer, Parser, Evaluator
- [ ] Only the Evaluator
- [ ] Only the Lexer
:::

:::tip[💡 Tip]
Python 3.10+'s `match / case` can match node classes and their fields directly: `match node: case BinOp(left, op, right): ...` is clearer than a long chain of `isinstance` checks.
:::

:::exam[🏆 Chapter 9 test]
**1. What is the execution order of the interpreter?**
- [x] tokenize → parse → evaluate
- [ ] parse → tokenize → evaluate
- [ ] evaluate → parse → tokenize

**2. Which of the following is NOT a Token kind?**
- [x] `FLOAT`
- [ ] `NUMBER`
- [ ] `IDENT`

**3. In `tokenize("1 + 2")`, what is the first token?**
- [x] `NUMBER(1)`
- [ ] `OP('+')`
- [ ] `NUMBER(2)`

**4. In the grammar rule `term := unary (("*" | "/") unary)*`, what does the `*` mean?**
- [x] Repeat 0 or more times
- [ ] Multiplication
- [ ] Once

**5. What is the root node of the syntax tree for `1 + 2 * 3`?**
- [x] `BinOp('+', ...)`
- [ ] `BinOp('*', ...)`
- [ ] `Num(1)`

**6. Which of the following tokens does `parse_primary` NOT handle?**
- [x] `;`
- [ ] `NUMBER`
- [ ] `IDENT`

**7. What is the result of `evaluate(Var("x"), {"x": 5})`?**
- [x] 5
- [ ] `Var("x")`
- [ ] NameError

**8. What happens with `evaluate(Var("y"), {})`?**
- [x] NameError
- [ ] It returns None
- [ ] It returns 0

**9. What does `run_source("let a = 2; a = a + 3; print(a);")` print?**
- [x] 5
- [ ] 2
- [ ] A syntax error

**10. What does the Mini program `print(7 % 3);` print?**
- [x] 1
- [ ] 2
- [ ] 2.33

**11. In `run`, which Python keyword implements the `While` statement?**
- [x] `while`
- [ ] `for`
- [ ] `loop`

**12. Suppose the tokenizer does not handle comments yet: to make Mini support `#` comments (ignoring everything from `#` to the end of the line), which stage mainly needs to handle them?**
- [x] The Lexer (tokenize)
- [ ] The Parser
- [ ] The Evaluator
:::
