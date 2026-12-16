---
title: 测试与质量：unittest、pytest 与 mock
order: 4
level: 3
minutes: 22
summary: 写测试不是多余的工作，而是让你能安心修改程序的安全网。学会 unittest、pytest、fixture、参数化测试与 mock。
---

:::note[📌 本节重点]
「改一个地方，坏三个地方」是没有测试的项目日常。这一章教你用测试把行为固定下来：① `unittest` 的基本结构 ② `pytest` 的简洁写法、fixture 与参数化 ③ 用 `mock` 隔离外部服务 ④ 覆盖率与测试习惯。
:::

## 4-1 为什么要写测试？unittest 入门

**测试（test）** 是一段自动执行的代码，用来确认「这个函数在什么输入下，应该得到什么输出」。

好处：

- 改程序之后，跑一次就知道有没有破坏其他功能（**回归测试**）。
- 测试就是可以执行的文档，看测试就知道程序怎么用。
- 逼你把程序拆成好测试的小函数。

### unittest：Python 内置的测试框架

```python
# test_calc.py
import unittest

def add(a, b):
    return a + b

class TestAdd(unittest.TestCase):
    def test_add_positive(self):
        self.assertEqual(add(2, 3), 5)

    def test_add_negative(self):
        self.assertEqual(add(-1, -1), -2)

if __name__ == "__main__":
    unittest.main()
```

执行：

```text
python -m unittest
python -m unittest test_calc.py -v
```

常用断言方法：

| 方法 | 检查 |
| --- | --- |
| `assertEqual(a, b)` | `a == b` |
| `assertNotEqual(a, b)` | `a != b` |
| `assertTrue(x)` / `assertFalse(x)` | 真假 |
| `assertIn(a, b)` | `a in b` |
| `assertRaises(错误)` | 会抛出指定异常 |

```python
class TestDivide(unittest.TestCase):
    def test_zero(self):
        with self.assertRaises(ZeroDivisionError):
            1 / 0
```

:::tip[💡 小技巧]
测试文件名用 `test*.py`（惯例写成 `test_` 开头）、测试方法用 `test` 开头，测试工具才会自动找到它们。
:::

:::warning[⚠️ 常见错误]
测试里不要用 `print` 判断对错——要用 `assert*`。测试要能自己说「通过」或「失败」。
:::

:::example[📝 例题 1：为函数写两个测试]
**题目**：替 `def square(n): return n * n` 写一个 `unittest` 测试类，至少测两个例子。

**步骤**：

1. `class TestSquare(unittest.TestCase):`。
2. 写 `test_positive`：`self.assertEqual(square(3), 9)`。
3. 写 `test_zero`：`self.assertEqual(square(0), 0)`。

**解答**：

```python
import unittest

def square(n):
    return n * n

class TestSquare(unittest.TestCase):
    def test_positive(self):
        self.assertEqual(square(3), 9)

    def test_zero(self):
        self.assertEqual(square(0), 0)

if __name__ == "__main__":
    unittest.main()
```
:::

:::example[📝 例题 2：测试异常]
**题目**：`def safe_div(a, b): ...` 在 `b == 0` 时抛出 `ZeroDivisionError`。用 `assertRaises` 写测试。

**步骤**：

1. 用 `with self.assertRaises(ZeroDivisionError):`。
2. 在区块里调用会出错的代码。

**解答**：

```python
class TestSafeDiv(unittest.TestCase):
    def test_zero_raises(self):
        with self.assertRaises(ZeroDivisionError):
            safe_div(10, 0)
```
:::

:::try[🧪 试一试]
把上面的测试存成 `test_calc.py`，在终端执行 `python -m unittest test_calc.py -v`，查看输出的样貌。
:::

:::quiz[🧠 小测 4-1]
**1. `unittest.TestCase` 里，检查两个值相等的方法是？**
- [x] `assertEqual`
- [ ] `assertTrue`
- [ ] `checkEqual`

**2. 测试文件的名称通常要怎么开头？**
- [x] `test_`
- [ ] `main_`
- [ ] `my_`

**3. `with self.assertRaises(ValueError):` 的用途是？**
- [x] 确认区块里的代码会抛出 ValueError
- [ ] 接住错误然后忽略
- [ ] 打印错误信息

**4. 为什么要写测试？**
- [x] 改程序时能快速知道是否破坏既有功能
- [ ] 让程序变快
- [ ] 让程序文件变小
:::

## 4-2 pytest：更简洁的测试

`pytest` 是社区最常用的第三方测试框架：不用写类、不用记 `assertEqual`，直接用 Python 的 `assert`。

```text
python -m pip install pytest
pytest
```

```python
# test_calc.py
def add(a, b):
    return a + b

def test_add_positive():
    assert add(2, 3) == 5

def test_add_negative():
    assert add(-1, -1) == -2
```

pytest 会自动找 `test_*.py` 文件里 `test_` 开头的函数来执行。失败时还会告诉你实际值和预期值。

### fixture：准备测试用的数据

```python
import pytest

@pytest.fixture
def scores():
    return [80, 90, 100]

def test_average(scores):
    assert sum(scores) / len(scores) == 90
```

fixture 的函数名称就是参数名称——pytest 会自动把它的返回值传进来。需要列表、数据库连接、临时文件时很好用。

### parametrize：一个测试跑多组数据

```python
import pytest

@pytest.mark.parametrize("a, b, expected", [
    (2, 3, 5),
    (0, 0, 0),
    (-1, 1, 0),
    (10, -3, 7),
])
def test_add(a, b, expected):
    assert add(a, b) == expected
```

### pytest.raises 与 tmp_path

```python
import pytest

def test_raises():
    with pytest.raises(ValueError):
        int("abc")

def test_write_file(tmp_path):
    p = tmp_path / "hello.txt"
    p.write_text("hi", encoding="utf-8")
    assert p.read_text(encoding="utf-8") == "hi"
```

`tmp_path` 是 pytest 内置的 fixture，会给每个测试一个独立的临时文件夹。

:::tip[💡 小技巧]
测试要想个好名字，例如 `test_add_negative_numbers_returns_sum`。当它失败时，名字本身就会告诉你坏在哪里。
:::

:::warning[⚠️ 常见错误]
pytest 的测试文件名一定要符合 `test_*.py` 或 `*_test.py`，函数名要 `test_` 开头，否则不会被执行到。
:::

:::example[📝 例题 1：用 pytest 测试平均函数]
**题目**：`def average(scores): return sum(scores) / len(scores)`。写一个 fixture 提供 `[80, 90, 100]`，测试平均是 90。

**步骤**：

1. `@pytest.fixture def scores()`。
2. `def test_average(scores): assert average(scores) == 90`。

**解答**：

```python
import pytest

def average(scores):
    return sum(scores) / len(scores)

@pytest.fixture
def scores():
    return [80, 90, 100]

def test_average(scores):
    assert average(scores) == 90
```
:::

:::example[📝 例题 2：参数化测试]
**题目**：用 `@pytest.mark.parametrize` 测试 `is_even(n)`：0、2、4 应为 True；1、3 应为 False。

**步骤**：

1. 写 `is_even(n)` 返回 `n % 2 == 0`。
2. 用 parametrize 列出 `(n, expected)`。

**解答**：

```python
import pytest

def is_even(n):
    return n % 2 == 0

@pytest.mark.parametrize("n, expected", [(0, True), (2, True), (4, True), (1, False), (3, False)])
def test_is_even(n, expected):
    assert is_even(n) == expected
```
:::

:::try[🧪 试一试]
安装 pytest 后，把范例存成 `test_calc.py`，执行 `pytest -v` 查看每一条测试的结果。
:::

:::quiz[🧠 小测 4-2]
**1. pytest 的测试函数名称要怎么开头？**
- [x] `test_`
- [ ] `check_`
- [ ] `assert_`

**2. `@pytest.fixture` 装饰的函数会？**
- [x] 把返回值传给同名的测试参数
- [ ] 自动执行两次
- [ ] 变成长度单位

**3. `@pytest.mark.parametrize` 的用途是？**
- [x] 让同一个测试跑多组参数
- [ ] 标记测试为失败
- [ ] 跳过测试

**4. `tmp_path` 是什么？**
- [x] pytest 内置的临时文件夹 fixture
- [ ] 操作系统的根目录
- [ ] 一个函数
:::

## 4-3 mock 与 monkeypatch

有些函数会调用「外面的内容」：网络、时间、随机数、数据库。测试时我们不想真的连网，也不想等 3 秒——这时用 **mock** 把那些调用换掉。

### unittest.mock.patch

```python
# app.py
import random

def roll():
    return random.randint(1, 6)
```

```python
# test_app.py
from unittest.mock import patch
import app

def test_roll():
    with patch("app.random.randint", return_value=4):
        assert app.roll() == 4
```

`patch` 会在 `with` 区块里把 `app.random.randint` 换成一个「永远返回 4」的假函数，离开区块后自动恢复。

也可以当装饰器：

```python
@patch("app.random.randint", return_value=4)
def test_roll(mock_randint):
    assert app.roll() == 4
    mock_randint.assert_called_once_with(1, 6)
```

### MagicMock

不指定返回值时，`patch` 会用 `MagicMock`：它会接受任何调用、返回另一个 Mock。你可以之后检查它被怎么调用：

```python
from unittest.mock import MagicMock

m = MagicMock(return_value=10)
print(m(2, 3))          # 10
m.assert_called_once_with(2, 3)
```

### monkeypatch：pytest 的版本

```python
def test_roll(monkeypatch):
    monkeypatch.setattr("app.random.randint", lambda a, b: 4)
    assert app.roll() == 4
```

`monkeypatch` 会在测试结束后自动还原，很适合替换模块里的函数或环境变量。

:::tip[💡 小技巧]
mock 的目标是「**你使用它的地方**」：`app.py` 里写 `import random` 时，`app.random` 和 `random` 是同一个模块对象，所以 patch `"app.random.randint"` 或 `"random.randint"` 都有效；但如果写的是 `from random import randint`，`randint` 已经被绑进 `app` 的名字空间，就必须 patch `"app.randint"`，patch `"random.randint"` 对 `app.roll()` 没有影响。
:::

:::warning[⚠️ 常见错误]
不要在测试里调用真的网络 API、真的寄信、真的写入正式数据库。用 mock 或测试专用的假数据，测试才会又快又稳定。
:::

:::example[📝 例题 1：mock 掉时间]
**题目**：`app.py` 里有 `from datetime import date`，以及 `def is_weekend(): return date.today().weekday() >= 5`。写一个测试，把 `today` mock 成星期六（weekday() == 5），确认返回 `True`。

**步骤**：

1. 用 `patch` 替换 `app.date`。
2. 设置 `today.return_value.weekday.return_value = 5`。
3. `assert is_weekend() is True`。

**解答**：

```python
from unittest.mock import patch
import app

def test_is_weekend():
    with patch("app.date") as mock_date:
        mock_date.today.return_value.weekday.return_value = 5
        assert app.is_weekend() is True
```
:::

:::example[📝 例题 2：monkeypatch 取代函数]
**题目**：`greet_user()` 会调用 `get_name()`。用 `monkeypatch` 把 `get_name` 换成返回 `"测试员"` 的函数，并检查结果。

**步骤**：

1. `monkeypatch.setattr(app, "get_name", lambda: "测试员")`。
2. `assert app.greet_user() == "你好，测试员！"`。

**解答**：

```python
import app

def test_greet_user(monkeypatch):
    monkeypatch.setattr(app, "get_name", lambda: "测试员")
    assert app.greet_user() == "你好，测试员！"
```
:::

:::try[🧪 试一试]
用 `unittest.mock.patch` 把 `random.choice` 换成固定返回 `"小明"`，测试「抽签」程序永远会抽到小明。
:::

:::quiz[🧠 小测 4-3]
**1. mock 的主要用途是？**
- [x] 替换外部依赖，让测试稳定又快
- [ ] 让程序变快
- [ ] 加密数据

**2. `with patch("app.random.randint", return_value=4):` 离开区块后会？**
- [x] 自动恢复成原本的函数
- [ ] 永久改成返回 4
- [ ] 把 app 模块删掉

**3. `monkeypatch.setattr` 的效果在测试结束后会？**
- [x] 自动还原
- [ ] 一直保留
- [ ] 让程序变慢
:::

## 4-4 覆盖率与测试习惯

### 覆盖率（coverage）

**覆盖率**表示「测试执行的时候，实际跑过你程序的几 % 代码」。

```text
python -m pip install coverage
coverage run -m pytest
coverage report
```

或安装 `pytest-cov`：

```text
pytest --cov=app
```

覆盖率是「有没有漏测」的参考，不是目标——100% 覆盖率不代表没有 bug。

### 该测什么？

| 类型 | 例子 |
| --- | --- |
| 正常情况 | `add(2, 3) == 5` |
| 边界情况 | 空列表、0、负数、最大值 |
| 错误情况 | 除以 0、文件不存在、输入错类型 |

### AAA 模式

一个好的测试通常有三段：

```python
def test_discount():
    # Arrange：准备数据
    price = 100
    # Act：执行要测试的动作
    result = apply_discount(price, 20)
    # Assert：确认结果
    assert result == 80
```

### TDD：先写测试再写程序

**测试驱动开发（Test-Driven Development）** 的循环：

1. **Red**：先写一个会失败的测试。
2. **Green**：写最少的程序让测试通过。
3. **Refactor**：在测试保护下整理代码。

### 迷思

- 「程序很小不用测」→ 小函数最容易测，也最划算。
- 「没时间写测试」→ 没测试的项目会越改越慢。
- 「要测到 100%」→ 追求覆盖率数字反而会写出一堆没用的测试。

:::tip[💡 小技巧]
每次修 bug，就先写一个「会重现这个 bug 的测试」，再修程序。这样 bug 就永远不会回来了。
:::

:::warning[⚠️ 常见错误]
测试之间要**互相独立**：不要依赖上一个测试留下的文件或全局变量，否则执行顺序一变就整批坏掉。
:::

:::example[📝 例题 1：三个角度写测试]
**题目**：`def discount(price): if price < 0: raise ValueError; return price * 0.9`。针对正常、边界、错误各写一个测试。

**步骤**：

1. 正常：`discount(100) == 90.0`。
2. 边界：`discount(0) == 0`。
3. 错误：`discount(-5)` 会 `raise ValueError`。

**解答**：

```python
import pytest

def test_discount_normal():
    assert discount(100) == 90.0

def test_discount_zero():
    assert discount(0) == 0

def test_discount_negative():
    with pytest.raises(ValueError):
        discount(-5)
```
:::

:::example[📝 例题 2：修 bug 先写测试]
**题目**：`is_palindrome(s)` 判断字符串是不是回文。有人反馈「大小写不同就判断错」。先写一个会失败的测试，再修正。

**步骤**：

1. 写 `assert is_palindrome("Abba") is True`。
2. 原本的版本可能直接比较没转小写 → 测试失败。
3. 改写成 `s = s.lower()` 再比较。

**解答**：

```python
def is_palindrome(s: str) -> bool:
    s = s.lower()
    return s == s[::-1]

def test_palindrome_mixed_case():
    assert is_palindrome("Abba") is True
```
:::

:::try[🧪 试一试]
对自己写过的一个小函数，随手写 2–3 个测试，再用 `pytest -v` 跑跑看。
:::

:::challenge[🔥 挑战题]
写一个 `WordCounter` 类：`add(word)` 累加次数、`top(n)` 返回前 n 名。为它写至少 4 个 pytest 测试（包含边界：没有加过任何字）。
:::

:::key[🔑 名词卡]
**测试**：自动确认程序行为的代码。**`unittest`**：内置测试框架。**`pytest`**：第三方测试框架，用 `assert`。**fixture**：测试用的数据／环境。**`parametrize`**：参数化测试。**mock**：替换外部依赖。**`monkeypatch`**：pytest 的替换工具。**覆盖率**：测试跑过代码的比例。**TDD**：先写测试再写程序。
:::

:::quiz[🧠 小测 4-4]
**1. coverage 工具测量什么？**
- [x] 测试执行时跑过代码的比例
- [ ] 程序的执行速度
- [ ] 程序有几行

**2. 「边界情况」的例子是？**
- [x] 空列表、0、负数
- [ ] 最常见的输入
- [ ] 程序注释

**3. AAA 模式的三个字是？**
- [x] Arrange、Act、Assert
- [ ] Add、Apply、Answer
- [ ] Ask、Answer、Agree

**4. TDD 的第一步是？**
- [x] 先写一个会失败的测试
- [ ] 先写完整的程序
- [ ] 先写文档
:::

:::tip[💡 小技巧]
浮点数比较不要直接用 `==`，用 `pytest.approx`：`assert result == pytest.approx(0.3)`，可以容忍细微的浮点误差。
:::

:::exam[🏆 大测：第 4 章]
**1. unittest 中用来检查相等的方法是？**
- [x] `assertEqual`
- [ ] `assertIs`
- [ ] `same`

**2. 测试文件名通常以什么开头？**
- [x] `test_`
- [ ] `demo_`
- [ ] `unit_`

**3. pytest 的测试直接用哪个关键字检查？**
- [x] `assert`
- [ ] `check`
- [ ] `expect`

**4. `@pytest.fixture` 的函数要怎么被使用？**
- [x] 把 fixture 名称当成测试函数的参数
- [ ] 手动调用两次
- [ ] 放在 `__init__`

**5. `@pytest.mark.parametrize` 是做什么的？**
- [x] 一组参数一个测试案例
- [ ] 跳过测试
- [ ] 标记测试失败

**6. `pytest.raises(ValueError)` 的用途？**
- [x] 确认程序会抛出 ValueError
- [ ] 接住错误不处理
- [ ] 改变错误类型

**7. mock 最主要解决什么问题？**
- [x] 隔离外部依赖（网络、时间、随机）
- [ ] 让程序变快
- [ ] 生成文档

**8. 在 pytest 中，测试完自动还原替换的 fixture 是？**
- [x] `monkeypatch`
- [ ] `tmp_path`
- [ ] `capsys`

**9. 哪个不是好的测试应该具备的性质？**
- [x] 依赖前一个测试的结果
- [ ] 独立
- [ ] 可重复执行

**10. AAA 模式中，`Act` 是什么？**
- [x] 执行要测试的动作
- [ ] 准备数据
- [ ] 确认结果

**11. TDD 的循环是？**
- [x] Red → Green → Refactor
- [ ] Write → Run → Done
- [ ] Plan → Do → Check

**12. 为什么说「100% 覆盖率不代表没有 bug」？**
- [x] 代码被运行过，不代表输出都正确
- [ ] 因为覆盖率是假的
- [ ] 因为测试太慢
:::
