---
title: 把成果做成小工具
order: 8
level: 3
minutes: 24
summary: '用 argparse 加上命令列參數、用 TOML 或 JSON 讀設定，寫出清楚的錯誤訊息與記錄檔。'
---

:::note[📌 本章重點]
前面幾章的程式都是把設定寫死在程式碼裡。這一章讓你的工具更像真正的軟體：用 `argparse` 從命令列接收參數、把設定放在 JSON 或 TOML 檔、出錯時給出看得懂的訊息與適當的結束碼，最後加上 `logging` 記錄檔，方便日後追查。
:::

## 8-1 命令列參數 argparse

目前為止，要改程式的設定（例如資料夾路徑、要不要預演）就得打開編輯器改程式碼。更好的方式是從**命令列**傳參數：

```text
python organize.py downloads --dry-run --only pdf
```

`argparse` 是內建的參數解析模組，可以自動產生 `--help` 說明：

```python
import argparse


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="整理下載資料夾")
    parser.add_argument("folder", help="要整理的資料夾路徑")
    parser.add_argument("--dry-run", action="store_true", help="只預演，不實際移動")
    parser.add_argument("--only", choices=["txt", "pdf", "image"], help="只處理某一種檔案")
    return parser


def main() -> None:
    args = build_parser().parse_args()
    print("資料夾：", args.folder)
    print("預演：", args.dry_run)
    print("只處理：", args.only)


if __name__ == "__main__":
    main()
```

幾個重點：

| 寫法 | 意思 |
| --- | --- |
| `add_argument("folder")` | **位置參數**：一定要提供的值 |
| `add_argument("--dry-run", action="store_true")` | 有寫 `--dry-run` 就是 `True`，沒寫就是 `False` |
| `add_argument("--only", choices=[...])` | 只接受清單中的值，否則顯示錯誤 |
| `add_argument("--count", type=int, default=3)` | 自動用 `int()` 轉型，預設值 3 |
| `parser.parse_args()` | 解析命令列，回傳 `args` 物件 |
| `args.dry_run` | 取出對應的值 |

`python organize.py --help` 會自動顯示所有參數的說明。`argparse` 在參數錯誤時會自己印出訊息並結束程式。

:::tip[💡 小技巧]
選項的名稱用連字號，例如 `--dry-run`；程式裡用底線，`args.dry_run`。`argparse` 會自動轉換，不用寫 `getattr(args, "dry-run")`。
:::

:::warning[⚠️ 常見錯誤]
`action="store_true"` 的選項不用加值（不是 `--dry-run True`）；加了反而會被當成位置參數而出錯。
:::

:::example[📝 例題 1：加上整數參數]
**題目**：為 `organize.py` 加上 `--limit` 參數，代表「最多處理幾個檔案」，預設 10，必須是整數。

**步驟**：

1. 在 `build_parser()` 用 `add_argument("--limit", type=int, default=10)`。
2. `parse_args()` 後用 `args.limit` 取出。

**解答**：

```python
import argparse

parser = argparse.ArgumentParser()
parser.add_argument("--limit", type=int, default=10)
args = parser.parse_args()
print("最多處理", args.limit, "個檔案")
```
:::

:::example[📝 例題 2：接上函式]
**題目**：把 `args.folder` 與 `args.dry_run` 傳給 `organize(folder, dry_run)` 函式。

**步驟**：

1. 在 `main()` 用 `Path(args.folder)` 轉成路徑。
2. 呼叫 `organize(Path(args.folder), dry_run=args.dry_run)`。

**解答**：

```python
import argparse
from pathlib import Path


def organize(folder: Path, dry_run: bool) -> None:
    print("整理", folder, "預演" if dry_run else "實際執行")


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

:::quiz[🧠 小測 8-1]
**1. `parser.add_argument("--dry-run", action="store_true")` 有什麼效果？**
- [x] 有寫 `--dry-run` 時 `args.dry_run` 為 `True`，否則為 `False`
- [ ] 一定要輸入 `--dry-run True`
- [ ] 讓程式暫停

**2. 要限制 `--only` 只能填 `pdf` 或 `txt`，應該用哪個參數？**
- [x] `choices=["pdf", "txt"]`
- [ ] `type=str`
- [ ] `default="pdf"`

**3. `parse_args()` 回傳什麼？**
- [x] 一個帶有各參數值的物件（`args`）
- [ ] 一個字串
- [ ] 一個檔案

:::

## 8-2 設定檔：JSON 與 TOML

命令列參數適合「這次執行才要改」的東西；長期固定的設定（例如分類規則、寄信信箱）則適合放在**設定檔**。

**JSON**：最常見的格式，與第 5 章的 API 資料相同：

```json
{
  "folder": "/Users/me/Downloads",
  "dry_run": true,
  "categories": {
    "圖片": [".jpg", ".png"],
    "文件": [".pdf"]
  }
}
```

```python
import json
from pathlib import Path

config_path = Path(__file__).parent / "config.json"
config = json.loads(config_path.read_text(encoding="utf-8"))

print("資料夾：", config["folder"])
print("圖片副檔名：", config["categories"]["圖片"])
```

**TOML**：Python 3.11 起內建 `tomllib` 可以讀取。格式更接近設定檔的習慣（可加註解、區段）：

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

print("資料夾：", config["folder"])
print("圖片副檔名：", config["categories"]["images"])
```

注意 `tomllib.load()` 要的是**二進位模式**的檔案（`"rb"`）。

讀設定檔時，建議準備一份**預設值**，再用讀到的值覆蓋：

```python
DEFAULTS = {"dry_run": True, "categories": {"其他": []}}

config = {**DEFAULTS, **loaded}
```

:::tip[💡 小技巧]
設定檔裡的路徑如果寫相對路徑，會隨執行位置變動。改用相對於設定檔所在資料夾的路徑：`(config_path.parent / config["folder"]).resolve()`。
:::

:::warning[⚠️ 常見錯誤]
JSON 不能寫註解、不能用單引號、最後一個項目後面不能有逗號。手寫 JSON 出錯時，可以貼到線上 JSON 驗證工具檢查。
:::

:::example[📝 例題 1：讀取 JSON 設定檔]
**題目**：讀取 `config.json`，把 `dry_run` 與 `folder` 印出來；檔案不存在時印出提示。

**步驟**：

1. 用 `Path(__file__).parent / "config.json"`。
2. 檢查 `config_path.exists()`。
3. 讀取並 `json.loads`。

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

:::example[📝 例題 2：用預設值補齊設定]
**題目**：`loaded = {"dry_run": False}`，預設 `DEFAULTS = {"dry_run": True, "limit": 10}`，合併後的設定是什麼？

**步驟**：

1. 用 `{**DEFAULTS, **loaded}` 合併。
2. `loaded` 的 `dry_run: False` 會覆蓋預設值；`limit` 保留預設 10。

**解答**：

```python
DEFAULTS = {"dry_run": True, "limit": 10}
loaded = {"dry_run": False}

config = {**DEFAULTS, **loaded}
print(config)   # {'dry_run': False, 'limit': 10}
```
:::

:::quiz[🧠 小測 8-2]
**1. 讀取 JSON 檔案的內容，應該用哪一個函式？**
- [x] `json.loads`（配合 `read_text`）
- [ ] `json.dump`
- [ ] `json.open`

**2. 用 `tomllib.load()` 開檔時要用哪一種模式？**
- [x] `"rb"`（二進位）
- [ ] `"w"`（寫入）
- [ ] `"a"`（附加）

**3. 合併預設值與讀到的設定，最簡潔的寫法是？**
- [x] `{**DEFAULTS, **loaded}`
- [ ] `DEFAULTS + loaded`
- [ ] `DEFAULTS.extend(loaded)`
:::

## 8-3 清楚的錯誤訊息

工具交給別人使用時，**出錯的訊息就是你的門面**。好的錯誤訊息要告訴使用者：發生了什麼、哪里出錯、該怎麼做。

```python
import sys
from pathlib import Path


def require_folder(path: Path) -> None:
    if not path.exists():
        raise SystemExit(f"找不到資料夾：{path}")
    if not path.is_dir():
        raise SystemExit(f"這不是資料夾：{path}")


def main(folder: Path) -> None:
    require_folder(folder)
    if not any(folder.iterdir()):
        print(f"提示：{folder} 是空的，沒有檔案要整理。")
        return
    print("開始整理：", folder)


if __name__ == "__main__":
    try:
        main(Path("downloads"))
    except PermissionError as e:
        print("錯誤：沒有權限讀取 →", e, file=sys.stderr)
        sys.exit(1)
```

幾個要點：

- **`raise SystemExit("訊息")`**：印出訊息並結束程式，結束碼預設是 1（表示失敗）。
- **`sys.exit(1)`**：明確指定結束碼；0 代表成功、非 0 代表失敗。排程與其他程式會看這個數字。
- **`file=sys.stderr`**：錯誤訊息送到「標準錯誤」，方便被另外記錄。
- **先檢查再動作**：資料夾不存在、不是資料夾、沒有權限，都在做事情之前檢查。

常見的例外：

| 例外 | 什麼時候出現 |
| --- | --- |
| `FileNotFoundError` | 檔案或資料夾不存在 |
| `PermissionError` | 沒有權限讀寫 |
| `IsADirectoryError` | 把資料夾當成檔案開啟 |
| `json.JSONDecodeError` | JSON 格式錯誤 |

:::tip[💡 小技巧]
錯誤訊息裡帶上「哪里出錯」的值，例如 `f"找不到資料夾：{path}"`。使用者馬上知道要改哪裡，不用猜。
:::

:::warning[⚠️ 常見錯誤]
不要用 `except Exception: pass` 把錯誤全部吞掉。程式看起來沒事了，但問題還在，而且你什麼都不知道。
:::

:::example[📝 例題 1：友善的資料夾檢查]
**題目**：寫一個 `check_folder(path)` 函式：不存在就回傳「找不到資料夾」的訊息；不是資料夾就回傳「不是資料夾」；都正常時回傳 `None`。

**步驟**：

1. 用 `if not path.exists(): return ...`。
2. 再用 `if not path.is_dir(): return ...`。
3. 都通過就 `return None`。

**解答**：

```python
from pathlib import Path


def check_folder(path: Path) -> str | None:
    if not path.exists():
        return f"找不到資料夾：{path}"
    if not path.is_dir():
        return f"這不是資料夾：{path}"
    return None


print(check_folder(Path("downloads")))
```
:::

:::example[📝 例題 2：正確的結束碼]
**題目**：如果程式失敗，應該用哪一個結束碼？成功呢？

**步驟**：

1. 慣例：0 代表成功。
2. 非 0（通常是 1）代表失敗。
3. 在 Python 用 `sys.exit(1)` 或 `raise SystemExit(1)`。

**解答**：失敗用 1、成功用 0。
:::

:::quiz[🧠 小測 8-3]
**1. `raise SystemExit("找不到檔案")` 會做什麼？**
- [x] 印出訊息並結束程式（結束碼 1）
- [ ] 只是印出訊息，程式繼續
- [ ] 無限等待

**2. 程式成功結束時，結束碼通常是多少？**
- [x] 0
- [ ] 1
- [ ] 255

**3. 錯誤訊息寫成 `file=sys.stderr` 的好處是什麼？**
- [x] 錯誤訊息可以被另外導向或記錄
- [ ] 訊息會變大聲
- [ ] 沒有差別
:::

## 8-4 記錄檔 logging

工具每次執行都印一堆字在畫面上，關掉視窗就沒了。想留下「什麼時候做了什麼、成功了沒有」的紀錄，就用 `logging` 模組寫到檔案：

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
logger.info("開始整理：%s", "downloads")
logger.warning("找不到：%s", "missing.txt")
logger.error("搬移失敗：%s", "Permission denied")
```

`logging` 的**等級**（由低到高）：

| 等級 | 用途 |
| --- | --- |
| `DEBUG` | 開發時的細節 |
| `INFO` | 正常的操作紀錄（「開始整理」「已搬移 12 個」） |
| `WARNING` | 有問題但不影響繼續（「找不到某個檔案，跳過」） |
| `ERROR` | 出錯了，該做的事沒做成 |
| `CRITICAL` | 嚴重錯誤，程式要停了 |

`level=logging.INFO` 表示 INFO 以上的訊息才會輸出。`%(asctime)s`、`%(levelname)s`、`%(message)s` 是格式佔位符。

`handlers` 決定訊息去哪：`FileHandler` 寫到檔案、`StreamHandler` 印到螢幕。兩個都給，就能同時留檔又看到。

:::tip[💡 小技巧]
在檔案比對或除錯時，把等級暫時改成 `logging.DEBUG`，可以看到更詳細的過程，不用改動其他程式碼。
:::

:::warning[⚠️ 常見錯誤]
`logging.basicConfig()` 只在第一次呼叫時有效。如果程式用了第三方的套件（它們可能已經設過 logging），`basicConfig` 可能不會生效——這時可以用 `force=True`。
:::

:::example[📝 例題 1：寫一個 log 設定函式]
**題目**：寫 `setup_logging(log_path)` 函式，把 INFO 以上的訊息同時寫到 `log_path` 和螢幕。

**步驟**：

1. 呼叫 `logging.basicConfig`，帶 `level=logging.INFO`、`format`、`handlers`。
2. `handlers` 放入 `FileHandler(log_path, encoding="utf-8")` 與 `StreamHandler()`。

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

:::example[📝 例題 2：依情況選擇等級]
**題目**：程式搬到 12 個檔案、跳過 1 個已存在的檔案。應該各用哪一個等級記錄？

**步驟**：

1. 成功搬完是正常的操作紀錄 → `logger.info`。
2. 跳過一個是「有問題但不影響」→ `logger.warning`。

**解答**：

```python
import logging

logger = logging.getLogger("organize")
logger.info("已搬移 %d 個檔案", 12)
logger.warning("跳過已存在的檔案：%s", "a.txt")
```
:::

:::quiz[🧠 小測 8-4]
**1. 想同時把訊息寫到檔案並印在螢幕上，`handlers` 要放什麼？**
- [x] `FileHandler` 與 `StreamHandler`
- [ ] 只要 `FileHandler`
- [ ] `print` 與 `input`

**2. 哪一個等級代表「出錯了」？**
- [x] `ERROR`
- [ ] `DEBUG`
- [ ] `INFO`

**3. `level=logging.INFO` 的意義是什麼？**
- [x] INFO 及以上等級的訊息才會輸出
- [ ] 只輸出 INFO
- [ ] 關閉所有訊息
:::

:::try[🧪 試試看]
把第 2 章的 `organize_downloads.py` 改寫：用 `argparse` 接受資料夾路徑與 `--dry-run`，用 `logging` 把每個動作寫到 `organize.log`。執行 `python organize_downloads.py . --dry-run`，看看 log 檔的內容。
:::

:::challenge[🔥 挑戰題]
為你的工具加上 `--config` 參數：指定一個 JSON 設定檔（包含 `dry_run`、`categories`），再用 `argparse` 的 `--dry-run` 選項是否可以覆蓋設定檔的值。沒有指定設定檔時使用預設值。
:::

:::key[🔑 名詞卡]
**`argparse`**：解析命令列參數的標準模組。**位置參數**：一定要提供的參數。**`action="store_true"`**：開關型選項。**`choices`**：限制可填的值。**JSON**：常見的設定檔與資料交換格式。**`tomllib`**：Python 3.11+ 內建的 TOML 讀取模組。**結束碼（exit code）**：0 成功、非 0 失敗。**`sys.exit()`**：指定結束碼離開程式。**`logging`**：寫記錄檔的標準模組。**等級**：DEBUG／INFO／WARNING／ERROR／CRITICAL。**`FileHandler`／`StreamHandler`**：輸出到檔案／螢幕。
:::

:::exam[🏆 大測：第 8 章]
**1. 要讓程式從命令列接收參數，最常用哪個函式庫？**
- [x] `argparse`
- [ ] `os`
- [ ] `input()`

**2. `add_argument("--verbose", action="store_true")` 產生的 `args.verbose` 型別是？**
- [x] 布林值
- [ ] 字串
- [ ] 整數

**3. `add_argument("--count", type=int, default=3)` 中 `type=int` 的作用是？**
- [x] 自動把參數值轉成整數
- [ ] 限制只能輸入 3
- [ ] 把整數轉成字串

**4. 讀取 JSON 設定檔，用哪一組？**
- [x] `read_text` ＋ `json.loads`
- [ ] `read_bytes` ＋ `pickle.load`
- [ ] `json.open`

**5. Python 3.11 起內建讀 TOML 的模組是？**
- [x] `tomllib`
- [ ] `toml`
- [ ] `configparser`

**6. 哪一句可以合併預設值與讀到的設定？**
- [x] `{**DEFAULTS, **loaded}`
- [ ] `DEFAULTS + loaded`
- [ ] `DEFAULTS.append(loaded)`

**7. 程式成功結束時，結束碼是？**
- [x] 0
- [ ] 1
- [ ] 2

**8. 要印出清楚的錯誤訊息並結束程式，哪一句最簡單？**
- [x] `raise SystemExit("找不到資料夾：downloads")`
- [ ] `print("錯")`
- [ ] `return`

**9. 想把 log 同時寫到檔案和螢幕，應該設定？**
- [x] `handlers=[FileHandler(...), StreamHandler()]`
- [ ] `print(...)`
- [ ] `logger.level = "file"`

**10. 下列哪一個等級的訊息最嚴重？**
- [x] `ERROR`
- [ ] `INFO`
- [ ] `DEBUG`
:::
