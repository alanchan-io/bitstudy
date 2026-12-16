---
title: 把成果做成小工具
order: 8
level: 3
minutes: 24
summary: '用 argparse 加上命令行参数、用 TOML 或 JSON 读配置，写出清楚的错误信息与日志。'
---

:::note[📌 本章重点]
前面几章的程序都是把设置写死在代码里。这一章让你的工具更像真正的软件：用 `argparse` 从命令行接收参数、把设置放在 JSON 或 TOML 文件、出错时给出看得懂的信息与适当的退出码，最后加上 `logging` 日志，方便日后追查。
:::

## 8-1 命令行参数 argparse

目前为止，要改程序的设置（例如文件夹路径、要不要预演）就得打开编辑器改代码。更好的方式是从**命令行**传参数：

```text
python organize.py downloads --dry-run --only pdf
```

`argparse` 是内置的参数解析模块，可以自动生成 `--help` 说明：

```python
import argparse


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="整理下载文件夹")
    parser.add_argument("folder", help="要整理的文件夹路径")
    parser.add_argument("--dry-run", action="store_true", help="只预演，不实际移动")
    parser.add_argument("--only", choices=["txt", "pdf", "image"], help="只处理某一种文件")
    return parser


def main() -> None:
    args = build_parser().parse_args()
    print("文件夹：", args.folder)
    print("预演：", args.dry_run)
    print("只处理：", args.only)


if __name__ == "__main__":
    main()
```

几个重点：

| 写法 | 意思 |
| --- | --- |
| `add_argument("folder")` | **位置参数**：一定要提供的值 |
| `add_argument("--dry-run", action="store_true")` | 有写 `--dry-run` 就是 `True`，没写就是 `False` |
| `add_argument("--only", choices=[...])` | 只接受清单中的值，否则显示错误 |
| `add_argument("--count", type=int, default=3)` | 自动用 `int()` 转型，默认值 3 |
| `parser.parse_args()` | 解析命令行，返回 `args` 对象 |
| `args.dry_run` | 取出对应的值 |

`python organize.py --help` 会自动显示所有参数的说明。`argparse` 在参数错误时会自己打印信息并结束程序。

:::tip[💡 小技巧]
选项的名称用连字符，例如 `--dry-run`；程序里用下划线，`args.dry_run`。`argparse` 会自动转换，不用写 `getattr(args, "dry-run")`。
:::

:::warning[⚠️ 常见错误]
`action="store_true"` 的选项不用加值（不是 `--dry-run True`）；加了反而会被当成位置参数而出错。
:::

:::example[📝 例题 1：加上整数参数]
**题目**：为 `organize.py` 加上 `--limit` 参数，代表“最多处理几个文件”，默认 10，必须是整数。

**步骤**：

1. 在 `build_parser()` 用 `add_argument("--limit", type=int, default=10)`。
2. `parse_args()` 后用 `args.limit` 取出。

**解答**：

```python
import argparse

parser = argparse.ArgumentParser()
parser.add_argument("--limit", type=int, default=10)
args = parser.parse_args()
print("最多处理", args.limit, "个文件")
```
:::

:::example[📝 例题 2：接上函数]
**题目**：把 `args.folder` 与 `args.dry_run` 传给 `organize(folder, dry_run)` 函数。

**步骤**：

1. 在 `main()` 用 `Path(args.folder)` 转成路径。
2. 调用 `organize(Path(args.folder), dry_run=args.dry_run)`。

**解答**：

```python
import argparse
from pathlib import Path


def organize(folder: Path, dry_run: bool) -> None:
    print("整理", folder, "预演" if dry_run else "实际执行")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("folder")
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()
    organize(Path(args.folder), dry_run=args.dry_run)


if __name__ == "__main__":
    main()
```
:::

:::quiz[🧠 小测 8-1]
**1. `parser.add_argument("--dry-run", action="store_true")` 有什么效果？**
- [x] 有写 `--dry-run` 时 `args.dry_run` 为 `True`，否则为 `False`
- [ ] 一定要输入 `--dry-run True`
- [ ] 让程序暂停

**2. 要限制 `--only` 只能填 `pdf` 或 `txt`，应该用哪个参数？**
- [x] `choices=["pdf", "txt"]`
- [ ] `type=str`
- [ ] `default="pdf"`

**3. `parse_args()` 返回什么？**
- [x] 一个带有各参数值的对象（`args`）
- [ ] 一个字符串
- [ ] 一个文件

:::

## 8-2 配置文件：JSON 与 TOML

命令行参数适合“这次运行才要改”的东西；长期固定的设置（例如分类规则、寄信邮箱）则适合放在**配置文件**。

**JSON**：最常见的格式，与第 5 章的 API 数据相同：

```json
{
  "folder": "/Users/me/Downloads",
  "dry_run": true,
  "categories": {
    "图片": [".jpg", ".png"],
    "文件": [".pdf"]
  }
}
```

```python
import json
from pathlib import Path

config_path = Path(__file__).parent / "config.json"
config = json.loads(config_path.read_text(encoding="utf-8"))

print("文件夹：", config["folder"])
print("图片扩展名：", config["categories"]["图片"])
```

**TOML**：Python 3.11 起内置 `tomllib` 可以读取。格式更接近配置文件的习惯（可加注释、分段）：

```toml
# config.toml
folder = "/Users/me/Downloads"
dry_run = true

[categories]
images = [".jpg", ".png"]
docs = [".pdf"]
```

```python
import tomllib
from pathlib import Path

config_path = Path(__file__).parent / "config.toml"
with config_path.open("rb") as f:
    config = tomllib.load(f)

print("文件夹：", config["folder"])
print("图片扩展名：", config["categories"]["images"])
```

注意 `tomllib.load()` 要的是**二进制模式**的文件（`"rb"`）。

读配置文件时，建议准备一份**默认值**，再用读到的值覆盖：

```python
DEFAULTS = {"dry_run": True, "categories": {"其他": []}}

config = {**DEFAULTS, **loaded}
```

:::tip[💡 小技巧]
配置文件里的路径如果写相对路径，会随运行位置变动。改用相对于配置文件所在文件夹的路径：`(config_path.parent / config["folder"]).resolve()`。
:::

:::warning[⚠️ 常见错误]
JSON 不能写注释、不能用单引号、最后一个项目后面不能有逗号。手写 JSON 出错时，可以贴到在线 JSON 验证工具检查。
:::

:::example[📝 例题 1：读取 JSON 配置文件]
**题目**：读取 `config.json`，把 `dry_run` 与 `folder` 打印出来；文件不存在时打印提示。

**步骤**：

1. 用 `Path(__file__).parent / "config.json"`。
2. 检查 `config_path.exists()`。
3. 读取并 `json.loads`。

**解答**：

```python
import json
from pathlib import Path

config_path = Path(__file__).parent / "config.json"
if not config_path.exists():
    raise SystemExit("找不到 config.json")

config = json.loads(config_path.read_text(encoding="utf-8"))
print(config["folder"], config["dry_run"])
```
:::

:::example[📝 例题 2：用默认值补齐配置]
**题目**：`loaded = {"dry_run": False}`，默认 `DEFAULTS = {"dry_run": True, "limit": 10}`，合并后的配置是什么？

**步骤**：

1. 用 `{**DEFAULTS, **loaded}` 合并。
2. `loaded` 的 `dry_run: False` 会覆盖默认值；`limit` 保留默认 10。

**解答**：

```python
DEFAULTS = {"dry_run": True, "limit": 10}
loaded = {"dry_run": False}

config = {**DEFAULTS, **loaded}
print(config)   # {'dry_run': False, 'limit': 10}
```
:::

:::quiz[🧠 小测 8-2]
**1. 读取 JSON 文件的内容，应该用哪一个函数？**
- [x] `json.loads`（配合 `read_text`）
- [ ] `json.dump`
- [ ] `json.open`

**2. 用 `tomllib.load()` 打开文件时要用哪一种模式？**
- [x] `"rb"`（二进制）
- [ ] `"w"`（写入）
- [ ] `"a"`（附加）

**3. 合并默认值与读到的配置，最简洁的写法是？**
- [x] `{**DEFAULTS, **loaded}`
- [ ] `DEFAULTS + loaded`
- [ ] `DEFAULTS.extend(loaded)`
:::

## 8-3 清楚的错误信息

工具交给别人使用时，**出错的信息就是你的门面**。好的错误信息要告诉使用者：发生了什么、哪里出错、该怎么做。

```python
import sys
from pathlib import Path


def require_folder(path: Path) -> None:
    if not path.exists():
        raise SystemExit(f"找不到文件夹：{path}")
    if not path.is_dir():
        raise SystemExit(f"这不是文件夹：{path}")


def main(folder: Path) -> None:
    require_folder(folder)
    if not any(folder.iterdir()):
        print(f"提示：{folder} 是空的，没有文件要整理。")
        return
    print("开始整理：", folder)


if __name__ == "__main__":
    try:
        main(Path("downloads"))
    except PermissionError as e:
        print("错误：没有权限读取 →", e, file=sys.stderr)
        sys.exit(1)
```

几个要点：

- **`raise SystemExit("信息")`**：打印信息并结束程序，退出码默认是 1（表示失败）。
- **`sys.exit(1)`**：明确指定退出码；0 代表成功、非 0 代表失败。计划任务与其他程序会看这个数字。
- **`file=sys.stderr`**：错误信息送到“标准错误”，方便被另外记录。
- **先检查再动作**：文件夹不存在、不是文件夹、没有权限，都在做事之前检查。

常见的异常：

| 异常 | 什么时候出现 |
| --- | --- |
| `FileNotFoundError` | 文件或文件夹不存在 |
| `PermissionError` | 没有权限读写 |
| `IsADirectoryError` | 把文件夹当成文件打开 |
| `json.JSONDecodeError` | JSON 格式错误 |

:::tip[💡 小技巧]
错误信息里带上“哪里出错”的值，例如 `f"找不到文件夹：{path}"`。使用者马上知道要改哪里，不用猜。
:::

:::warning[⚠️ 常见错误]
不要用 `except Exception: pass` 把错误全部吞掉。程序看起来没事了，但问题还在，而且你什么都不知道。
:::

:::example[📝 例题 1：友好的文件夹检查]
**题目**：写一个 `check_folder(path)` 函数：不存在就返回“找不到文件夹”的信息；不是文件夹就返回“不是文件夹”；都正常时返回 `None`。

**步骤**：

1. 用 `if not path.exists(): return ...`。
2. 再用 `if not path.is_dir(): return ...`。
3. 都通过就 `return None`。

**解答**：

```python
from pathlib import Path


def check_folder(path: Path) -> str | None:
    if not path.exists():
        return f"找不到文件夹：{path}"
    if not path.is_dir():
        return f"这不是文件夹：{path}"
    return None


print(check_folder(Path("downloads")))
```
:::

:::example[📝 例题 2：正确的退出码]
**题目**：如果程序失败，应该用哪一个退出码？成功呢？

**步骤**：

1. 惯例：0 代表成功。
2. 非 0（通常是 1）代表失败。
3. 在 Python 用 `sys.exit(1)` 或 `raise SystemExit(1)`。

**解答**：失败用 1、成功用 0。
:::

:::quiz[🧠 小测 8-3]
**1. `raise SystemExit("找不到文件")` 会做什么？**
- [x] 打印信息并结束程序（退出码 1）
- [ ] 只是打印信息，程序继续
- [ ] 无限等待

**2. 程序成功结束时，退出码通常是多少？**
- [x] 0
- [ ] 1
- [ ] 255

**3. 错误信息写成 `file=sys.stderr` 的好处是什么？**
- [x] 错误信息可以被另外重定向或记录
- [ ] 信息会变大声
- [ ] 没有差别
:::

## 8-4 日志 logging

工具每次运行都打印一堆字在屏幕上，关掉窗口就没了。想留下“什么时候做了什么、成功了没有”的记录，就用 `logging` 模块写到文件：

```python
import logging
from pathlib import Path

log_path = Path(__file__).parent / "organize.log"

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
    handlers=[logging.FileHandler(log_path, encoding="utf-8"), logging.StreamHandler()],
)

logger = logging.getLogger("organize")
logger.info("开始整理：%s", "downloads")
logger.warning("找不到：%s", "missing.txt")
logger.error("搬移失败：%s", "Permission denied")
```

`logging` 的**等级**（由低到高）：

| 等级 | 用途 |
| --- | --- |
| `DEBUG` | 开发时的细节 |
| `INFO` | 正常的操作记录（“开始整理”“已搬移 12 个”） |
| `WARNING` | 有问题但不影响继续（“找不到某个文件，跳过”） |
| `ERROR` | 出错了，该做的事没做成 |
| `CRITICAL` | 严重错误，程序要停了 |

`level=logging.INFO` 表示 INFO 以上的信息才会输出。`%(asctime)s`、`%(levelname)s`、`%(message)s` 是格式占位符。

`handlers` 决定信息去哪：`FileHandler` 写到文件、`StreamHandler` 打印到屏幕。两个都给，就能同时留档又看到。

:::tip[💡 小技巧]
在文件比对或调试时，把等级暂时改成 `logging.DEBUG`，可以看到更详细的过程，不用改动其他代码。
:::

:::warning[⚠️ 常见错误]
`logging.basicConfig()` 只在第一次调用时有效。如果程序用了第三方的套件（它们可能已经设过 logging），`basicConfig` 可能不会生效——这时可以用 `force=True`。
:::

:::example[📝 例题 1：写一个 log 设置函数]
**题目**：写 `setup_logging(log_path)` 函数，把 INFO 以上的信息同时写到 `log_path` 和屏幕。

**步骤**：

1. 调用 `logging.basicConfig`，带 `level=logging.INFO`、`format`、`handlers`。
2. `handlers` 放入 `FileHandler(log_path, encoding="utf-8")` 与 `StreamHandler()`。

**解答**：

```python
import logging
from pathlib import Path


def setup_logging(log_path: Path) -> None:
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s %(levelname)s %(message)s",
        handlers=[logging.FileHandler(log_path, encoding="utf-8"), logging.StreamHandler()],
    )


setup_logging(Path(__file__).parent / "app.log")
```
:::

:::example[📝 例题 2：依情况选择等级]
**题目**：程序搬到 12 个文件、跳过 1 个已存在的文件。应该各用哪一个等级记录？

**步骤**：

1. 成功搬完是正常的操作记录 → `logger.info`。
2. 跳过一个，是“有问题但不影响”→ `logger.warning`。

**解答**：

```python
import logging

logger = logging.getLogger("organize")
logger.info("已搬移 %d 个文件", 12)
logger.warning("跳过已存在的文件：%s", "a.txt")
```
:::

:::quiz[🧠 小测 8-4]
**1. 想同时把信息写到文件并打印在屏幕上，`handlers` 要放什么？**
- [x] `FileHandler` 与 `StreamHandler`
- [ ] 只要 `FileHandler`
- [ ] `print` 与 `input`

**2. 哪一个等级代表“出错了”？**
- [x] `ERROR`
- [ ] `DEBUG`
- [ ] `INFO`

**3. `level=logging.INFO` 的意义是什么？**
- [x] INFO 及以上等级的信息才会输出
- [ ] 只输出 INFO
- [ ] 关闭所有信息
:::

:::try[🧪 试试看]
把第 2 章的 `organize_downloads.py` 改写：用 `argparse` 接受文件夹路径与 `--dry-run`，用 `logging` 把每个动作写到 `organize.log`。运行 `python organize_downloads.py . --dry-run`，看看 log 文件的内容。
:::

:::challenge[🔥 挑战题]
为你的工具加上 `--config` 参数：指定一个 JSON 配置文件（包含 `dry_run`、`categories`），再用 `argparse` 的 `--dry-run` 选项是否可以覆盖配置文件的值。没有指定配置文件时使用默认值。
:::

:::key[🔑 名词卡]
**`argparse`**：解析命令行参数的标准模块。**位置参数**：一定要提供的参数。**`action="store_true"`**：开关型选项。**`choices`**：限制可填的值。**JSON**：常见的配置文件与数据交换格式。**`tomllib`**：Python 3.11+ 内置的 TOML 读取模块。**退出码（exit code）**：0 成功、非 0 失败。**`sys.exit()`**：指定退出码离开程序。**`logging`**：写日志的标准模块。**等级**：DEBUG／INFO／WARNING／ERROR／CRITICAL。**`FileHandler`／`StreamHandler`**：输出到文件／屏幕。
:::

:::exam[🏆 大测：第 8 章]
**1. 要让程序从命令行接收参数，最常用哪个库？**
- [x] `argparse`
- [ ] `os`
- [ ] `input()`

**2. `add_argument("--verbose", action="store_true")` 产生的 `args.verbose` 类型是？**
- [x] 布尔值
- [ ] 字符串
- [ ] 整数

**3. `add_argument("--count", type=int, default=3)` 中 `type=int` 的作用是？**
- [x] 自动把参数值转成整数
- [ ] 限制只能输入 3
- [ ] 把整数转成字符串

**4. 读取 JSON 配置文件，用哪一组？**
- [x] `read_text` ＋ `json.loads`
- [ ] `read_bytes` ＋ `pickle.load`
- [ ] `json.open`

**5. Python 3.11 起内置读 TOML 的模块是？**
- [x] `tomllib`
- [ ] `toml`
- [ ] `configparser`

**6. 哪一句可以合并默认值与读到的配置？**
- [x] `{**DEFAULTS, **loaded}`
- [ ] `DEFAULTS + loaded`
- [ ] `DEFAULTS.append(loaded)`

**7. 程序成功结束时，退出码是？**
- [x] 0
- [ ] 1
- [ ] 2

**8. 要打印清楚的错误信息并结束程序，哪一句最简单？**
- [x] `raise SystemExit("找不到文件夹：downloads")`
- [ ] `print("错")`
- [ ] `return`

**9. 想把 log 同时写到文件和屏幕，应该设置？**
- [x] `handlers=[FileHandler(...), StreamHandler()]`
- [ ] `print(...)`
- [ ] `logger.level = "file"`

**10. 下列哪一个等级的信息最严重？**
- [x] `ERROR`
- [ ] `INFO`
- [ ] `DEBUG`
:::
