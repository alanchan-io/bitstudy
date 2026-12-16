---
title: 檔案與資料夾自動化
order: 2
level: 2
minutes: 24
summary: '用 pathlib 與 shutil 批次改名、依副檔名分類、找出重複檔案與備份，並養成「先預演再執行」的安全習慣。'
---

:::note[📌 本章重點]
電腦上最常重複的工作，就是整理檔案。這一章用內建的 `pathlib` 與 `shutil` 寫出可以重複執行的小工具：先看清資料夾裡有什麼，再批次改名、分類、找重複檔、做備份，最後組合成一個「整理下載資料夾」的工具。
:::

## 2-1 用 pathlib 認識檔案與資料夾

上一章用 `Path(__file__).parent` 找到程式所在的資料夾。這一節把 `Path` 常用的操作一次學會：

| 寫法 | 意思 |
| --- | --- |
| `folder.iterdir()` | 列出資料夾內的項目（檔案與子資料夾） |
| `folder.glob("*.pdf")` | 列出符合條件的項目 |
| `folder.rglob("*")` | 連子資料夾一起遞迴列出 |
| `path.is_file()` | 是否為檔案 |
| `path.is_dir()` | 是否為資料夾 |
| `path.stat().st_size` | 檔案大小（位元組） |
| `path.suffix.lower()` | 小寫的副檔名，例如 `.pdf` |
| `path.with_suffix(".bak")` | 換一個副檔名的新路徑 |

```python
from pathlib import Path

folder = Path(__file__).parent / "data"

for item in sorted(folder.iterdir()):
    if item.is_dir():
        print(f"[資料夾] {item.name}")
    else:
        size_kb = item.stat().st_size / 1024
        print(f"[檔案]   {item.name}（{size_kb:.1f} KB）")
```

`sorted(...)` 會把項目依名稱排序，每次執行的輸出順序都一樣，方便對照。

:::tip[💡 小技巧]
`iterdir()` 只列出「這一層」的項目。想連子資料夾裡面一起找，改用 `rglob("*")`。
:::

:::warning[⚠️ 常見錯誤]
比較副檔名之前，先呼叫 `.lower()`。`photo.JPG` 的 `suffix` 是 `.JPG`，直接和 `.jpg` 比較會對不上。
:::

:::example[📝 例題 1：統計檔案數與總大小]
**題目**：寫一個程式，統計 `data` 資料夾裡有幾個檔案，以及總共多少位元組。

**步驟**：

1. 用 `Path(__file__).parent / "data"` 取得資料夾。
2. 走過 `iterdir()` 的每個項目，只計 `is_file()` 的。
3. 把 `stat().st_size` 加起來。

**解答**：

```python
from pathlib import Path

folder = Path(__file__).parent / "data"
count = 0
total = 0
for item in folder.iterdir():
    if item.is_file():
        count += 1
        total += item.stat().st_size

print("檔案數：", count)
print("總大小：", total, "位元組")
```
:::

:::example[📝 例題 2：不分大小寫列出圖片]
**題目**：列出 `images` 資料夾裡所有 `.jpg` 與 `.png` 檔案，大小寫都要算（`.JPG` 也要找得到）。

**步驟**：

1. 走過 `images` 裡的每個檔案。
2. 用 `item.suffix.lower()` 取得小寫副檔名。
3. 判斷是否為 `.jpg` 或 `.png`，是的話印出名稱。

**解答**：

```python
from pathlib import Path

folder = Path(__file__).parent / "images"
for item in sorted(folder.iterdir()):
    if item.is_file() and item.suffix.lower() in {".jpg", ".png"}:
        print(item.name)
```
:::

:::quiz[🧠 小測 2-1]
**1. 想連子資料夾一起列出所有檔案，應該用哪一個？**
- [x] `folder.rglob("*")`
- [ ] `folder.iterdir()`
- [ ] `folder.ls()`

**2. `path.stat().st_size` 會得到什麼？**
- [x] 檔案大小（位元組）
- [ ] 檔案的修改時間
- [ ] 檔案的副檔名

**3. 為什麼要比賽副檔名之前先 `.lower()`？**
- [x] 讓 `.JPG` 和 `.jpg` 視為同一種
- [ ] 讓程式執行更快
- [ ] 把檔名變成小寫並重新命名
:::

## 2-2 批次改名與依副檔名分類

**批次改名**是自動化的經典任務。例如把 `photo 1.JPG` 變成 `photo-1.jpg`，或者幫所有檔案加上日期前綴。

```python
from pathlib import Path

folder = Path(__file__).parent / "photos"

for path in sorted(folder.iterdir()):
    if path.is_file() and path.suffix.lower() == ".jpeg":
        new_path = path.with_suffix(".jpg")
        if new_path.exists():
            print("跳過（目標已存在）：", new_path.name)
            continue
        path.rename(new_path)
        print(f"{path.name} → {new_path.name}")
```

**依副檔名分類**則是先準備一張對照表，再逐個檔案搬到對應的資料夾：

```python
from pathlib import Path
import shutil

EXTENSIONS = {
    ".jpg": "圖片", ".jpeg": "圖片", ".png": "圖片", ".gif": "圖片",
    ".pdf": "文件", ".docx": "文件", ".txt": "文件",
    ".csv": "試算表", ".xlsx": "試算表",
    ".zip": "壓縮檔", ".rar": "壓縮檔",
}

folder = Path(__file__).parent / "downloads"
for item in sorted(folder.iterdir()):
    if not item.is_file():
        continue
    category = EXTENSIONS.get(item.suffix.lower(), "其他")
    target_dir = folder / category
    target_dir.mkdir(exist_ok=True)
    target = target_dir / item.name
    if target.exists():
        print("跳過（已存在）：", item.name)
        continue
    shutil.move(str(item), str(target))
    print(f"{item.name} → {category}/")
```

`dict.get(鍵, 預設值)` 在找不到時回傳「其他」，所以未知的副檔名不會讓程式出錯。

:::tip[💡 小技巧]
改名或搬移之前，先檢查目標是否已經存在（`target.exists()`）。直接覆蓋別人的檔案，是自動化腳本最常見的意外。
:::

:::warning[⚠️ 常見錯誤]
跨磁碟機搬檔案時，`Path.rename()` 可能失敗（例如從 C: 搬到 D:）。搬移檔案請用 `shutil.move()`，它在不同磁碟機之間也能運作。
:::

:::example[📝 例題 1：把空格換成連字號]
**題目**：把 `docs` 資料夾裡檔名有空白鍵的檔案，全部換成連字號 `-`。

**步驟**：

1. 走過資料夾裡的檔案。
2. 用 `" " in path.name` 判斷，再用 `path.name.replace(" ", "-")` 產生新檔名。
3. 用 `path.with_name(新檔名)` 取得新路徑，檢查不存在後再 `rename`。

**解答**：

```python
from pathlib import Path

folder = Path(__file__).parent / "docs"
for path in sorted(folder.iterdir()):
    if path.is_file() and " " in path.name:
        new_path = path.with_name(path.name.replace(" ", "-"))
        if new_path.exists():
            print("跳過（已存在）：", new_path.name)
            continue
        path.rename(new_path)
        print(f"{path.name} → {new_path.name}")
```
:::

:::example[📝 例題 2：把 .txt 集中到「文字」資料夾]
**題目**：把 `downloads` 裡所有 `.txt` 檔搬進 `downloads/文字/`。

**步驟**：

1. 建立目的地資料夾 `downloads / "文字"`。
2. 走過 `downloads` 的檔案，找 `suffix.lower() == ".txt"`。
3. 用 `shutil.move` 搬過去，目的地已存在就先跳過。

**解答**：

```python
from pathlib import Path
import shutil

folder = Path(__file__).parent / "downloads"
target_dir = folder / "文字"
target_dir.mkdir(exist_ok=True)

for item in sorted(folder.iterdir()):
    if item.is_file() and item.suffix.lower() == ".txt":
        target = target_dir / item.name
        if target.exists():
            print("跳過（已存在）：", item.name)
            continue
        shutil.move(str(item), str(target))
        print("已搬移：", item.name)
```
:::

:::quiz[🧠 小測 2-2]
**1. 想把 `photo.jpeg` 的副檔名改成 `.jpg`，最方便的是哪一句？**
- [x] `path.with_suffix(".jpg")`
- [ ] `path.replace(".jpeg", ".jpg")`
- [ ] `path.name = ".jpg"`

**2. 搬移檔案時為什麼建議用 `shutil.move()` 而不是 `Path.rename()`？**
- [x] 跨磁碟機搬移時 `shutil.move()` 仍然可行
- [ ] `Path.rename()` 不能改檔名
- [ ] `shutil.move()` 會自動備份

**3. `EXTENSIONS.get(item.suffix.lower(), "其他")` 的作用是什麼？**
- [x] 查不到副檔名時回傳「其他」
- [ ] 刪除副檔名
- [ ] 把副檔名變成大寫
:::

## 2-3 找重複檔與備份

**找出重複檔案**是整理電腦的另一個常見需求。最省時間的方法是：先按「檔案大小」分組，只有大小相同的檔案才需要進一步比對內容；比對內容時用**雜湊（hash）**，兩份檔案的 SHA-256 相同，就幾乎肯定是同一個檔案。

```python
import hashlib
from pathlib import Path


def file_hash(path: Path, chunk_size: int = 1024 * 1024) -> str:
    """回傳檔案的 SHA-256 雜湊值。"""
    digest = hashlib.sha256()
    with path.open("rb") as f:
        while chunk := f.read(chunk_size):
            digest.update(chunk)
    return digest.hexdigest()


def find_duplicates(folder: Path) -> list[list[Path]]:
    by_size: dict[int, list[Path]] = {}
    for path in folder.rglob("*"):
        if path.is_file():
            by_size.setdefault(path.stat().st_size, []).append(path)

    groups: list[list[Path]] = []
    for files in by_size.values():
        if len(files) < 2:
            continue
        by_hash: dict[str, list[Path]] = {}
        for path in files:
            by_hash.setdefault(file_hash(path), []).append(path)
        for same in by_hash.values():
            if len(same) > 1:
                groups.append(same)
    return groups


if __name__ == "__main__":
    folder = Path(__file__).parent / "data"
    for group in find_duplicates(folder):
        print("重複：", [p.name for p in group])
```

為什麼不直接把所有檔案都算雜湊？因為讀整個檔案很花時間；先按大小分組，可以省掉大部分的計算。

**備份**最簡單的方式是用 `shutil.copytree` 複製整個資料夾，想壓成一個檔案就用 `shutil.make_archive`：

```python
from datetime import date
from pathlib import Path
import shutil

project = Path(__file__).parent
source = project / "data"
backups = project / "backups"
backups.mkdir(exist_ok=True)

stamp = date.today().strftime("%Y%m%d")
destination = backups / f"data-{stamp}"

if destination.exists():
    print("今天已經備份過了：", destination)
else:
    shutil.copytree(source, destination)
    print("備份完成：", destination)

zip_path = shutil.make_archive(str(destination), "zip", root_dir=destination)
print("壓縮檔：", zip_path)
```

:::tip[💡 小技巧]
備份資料夾的名稱加上日期（例如 `data-20261216`），就不會覆蓋到之前的備份，也能一眼看出是哪一天的版本。
:::

:::warning[⚠️ 常見錯誤]
`shutil.copytree` 的目標資料夾不存在時會直接建立；如果已經存在則會報錯（`FileExistsError`）。所以要先檢查 `destination.exists()`。
:::

:::example[📝 例題 1：兩個檔案內容是否相同？]
**題目**：用 SHA-256 雜湊寫一個 `same_content(a, b)` 函式，判斷兩個檔案內容是否完全相同。

**步驟**：

1. 用 `file_hash(a)` 與 `file_hash(b)` 分別算出雜湊。
2. 比較兩個字串是否相等，回傳 `True` 或 `False`。

**解答**：

```python
import hashlib
from pathlib import Path


def file_hash(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as f:
        digest.update(f.read())
    return digest.hexdigest()


def same_content(a: Path, b: Path) -> bool:
    return file_hash(a) == file_hash(b)
```
:::

:::example[📝 例題 2：把 data 備份成 zip]
**題目**：把 `data` 資料夾壓縮成 `backups/data-YYYYMMDD.zip`。

**步驟**：

1. 建立 `backups` 資料夾。
2. 用 `date.today().strftime("%Y%m%d")` 取得今天的日期字串。
3. 用 `shutil.make_archive(基本檔名, "zip", root_dir=...)` 產生 zip。

**解答**：

```python
from datetime import date
from pathlib import Path
import shutil

project = Path(__file__).parent
source = project / "data"
backups = project / "backups"
backups.mkdir(exist_ok=True)

stamp = date.today().strftime("%Y%m%d")
base_name = backups / f"data-{stamp}"
zip_path = shutil.make_archive(str(base_name), "zip", root_dir=source)
print("壓縮檔：", zip_path)
```
:::

:::quiz[🧠 小測 2-3]
**1. 找重複檔案時，為什麼先按檔案大小分組？**
- [x] 大小不同的檔案不可能是重複，可以先跳過
- [ ] 因為這樣比較好看
- [ ] 因為按大小分組才可以用 SHA-256

**2. 兩個檔案的 SHA-256 雜湊相同，代表什麼？**
- [x] 內容幾乎可以肯定是相同的
- [ ] 檔名一定相同
- [ ] 兩個檔案大小一定不同

**3. `shutil.copytree` 的目標資料夾已存在時會怎樣？**
- [x] 會報 `FileExistsError`
- [ ] 直接覆蓋
- [ ] 自動改名
:::

## 2-4 先預演再執行：整理「下載」資料夾

把前三節的東西組合起來，就是一個實際可用的小工具。但自動化工具一按錯，就可能把珍貴的檔案搬走或覆蓋，所以要有**預演模式（dry run）**：先把打算做的事列出來，不實際移動。

```python
"""organize_downloads.py：把下載資料夾裡的檔案依類型分類。"""

from pathlib import Path
import shutil

EXTENSIONS = {
    ".jpg": "圖片", ".jpeg": "圖片", ".png": "圖片", ".gif": "圖片",
    ".pdf": "文件", ".docx": "文件", ".txt": "文件",
    ".csv": "試算表", ".xlsx": "試算表",
    ".zip": "壓縮檔", ".rar": "壓縮檔",
}


def plan_moves(folder: Path) -> list[tuple[Path, Path]]:
    """回傳（來源, 目的地）清單，不會移動任何檔案。"""
    moves: list[tuple[Path, Path]] = []
    for item in sorted(folder.iterdir()):
        if not item.is_file():
            continue
        category = EXTENSIONS.get(item.suffix.lower(), "其他")
        target_dir = folder / category
        target = target_dir / item.name
        if target.exists():
            target = target_dir / f"{item.stem}-1{item.suffix}"
        moves.append((item, target))
    return moves


def organize(folder: Path, dry_run: bool = True) -> None:
    moves = plan_moves(folder)
    for src, dst in moves:
        if dry_run:
            print(f"[預演] {src.name} → {dst.parent.name}/{dst.name}")
        else:
            dst.parent.mkdir(exist_ok=True)
            shutil.move(str(src), str(dst))
            print(f"已移動 {src.name} → {dst.parent.name}/{dst.name}")
    note = "（預演，沒有實際移動）" if dry_run else ""
    print(f"共 {len(moves)} 個檔案{note}")


if __name__ == "__main__":
    downloads = Path.home() / "Downloads"
    organize(downloads, dry_run=True)   # 確認預演結果無誤後，再改成 False
```

`Path.home()` 會取得使用者的家目錄，所以 `Path.home() / "Downloads"` 就是 Windows 與 macOS 的下載資料夾。

這個工具的流程可以拆成兩步：**`plan_moves()` 負責計算「打算做什麼」**、**`organize()` 負責執行**。把規劃與執行分開，你就能先看報告、再決定要不要真的動手，也讓後面的測試變得容易。

:::tip[💡 小技巧]
自己寫的自動化工具，`dry_run` 預設值一律設成 `True`。要真正執行時，才明確傳入 `dry_run=False`。
:::

:::warning[⚠️ 常見錯誤]
在 `plan_moves()` 裡不要呼叫 `mkdir()` 或 `shutil.move()`——規劃階段只做計算，不能產生副作用。預演時如果真的建立了資料夾，就失去預演的意義了。
:::

:::example[📝 例題 1：讀懂預演模式]
**題目**：`organize(downloads, dry_run=True)` 執行後，`a.txt` 會被移到哪裡？電腦上的檔案會改變嗎？

**步驟**：

1. 看 `plan_moves()`：`.txt` 對應的分類是「文件」。
2. 目標路徑是 `downloads / "文件" / "a.txt"`。
3. `dry_run=True` 時只印出 `[預演] ...`，不呼叫 `shutil.move`。

**解答**：路徑是 `downloads/文件/a.txt`；電腦上的檔案不會改變。
:::

:::example[📝 例題 2：加上「只處理 txt」的選項]
**題目**：幫 `plan_moves()` 加一個參數 `only_suffix`，可以只規劃某一種副檔名。

**步驟**：

1. 在函式簽名加上 `only_suffix: str | None = None`。
2. 迴圈裡加判斷：若 `only_suffix` 有值，而副檔名不是它，就 `continue`。
3. 呼叫時傳入 `only_suffix=".txt"` 就會只處理 txt。

**解答**：

```python
def plan_moves(folder: Path, only_suffix: str | None = None) -> list[tuple[Path, Path]]:
    moves: list[tuple[Path, Path]] = []
    for item in sorted(folder.iterdir()):
        if not item.is_file():
            continue
        if only_suffix and item.suffix.lower() != only_suffix:
            continue
        category = EXTENSIONS.get(item.suffix.lower(), "其他")
        target_dir = folder / category
        target = target_dir / item.name
        if target.exists():
            target = target_dir / f"{item.stem}-1{item.suffix}"
        moves.append((item, target))
    return moves
```
:::

:::try[🧪 試試看]
在自己的電腦上建立一個 `test_downloads` 資料夾，放進幾個 `.txt`、`.jpg`、`.zip` 的空白檔案，把範例程式改成指向那個資料夾，先用 `dry_run=True` 看預演結果，再改成 `False` 真正執行。
:::

:::challenge[🔥 挑戰題]
修改 `plan_moves()`：如果 `-1`、`-2` 這些後備檔名也已經存在，就一路找到第一個不存在的名稱（提示：用 `while target.exists():` 迴圈加上計數器）。
:::

:::key[🔑 名詞卡]
**`pathlib`**：處理檔案與資料夾路徑的內建模組。**`iterdir()`**：列出資料夾內的項目。**`rglob()`**：遞迴列出所有子資料夾的項目。**`shutil.move()`**：搬移檔案或資料夾。**`shutil.copytree()`**：複製整個資料夾。**`shutil.make_archive()`**：把資料夾壓縮成 zip。**雜湊（hash）**：把檔案內容算成一段固定長度的指紋。**預演模式（dry run）**：只列出將要執行的動作，不實際改動檔案。
:::

:::quiz[🧠 小測 2-4]
**1. 為什麼自動化工具要把 `dry_run` 預設設成 `True`？**
- [x] 先讓使用者確認結果，避免誤搬或覆蓋檔案
- [ ] 因為這樣執行比較快
- [ ] 因為 `shutil.move` 不能直接執行

**2. `plan_moves()` 裡面為什麼不應該呼叫 `shutil.move()`？**
- [x] 規劃階段只做計算，不能產生副作用
- [ ] 因為 `shutil.move()` 太慢
- [ ] 因為 `plan_moves()` 不能回傳清單

**3. `Path.home() / "Downloads"` 代表什麼？**
- [x] 使用者家目錄下的 Downloads 資料夾
- [ ] 目前工作資料夾
- [ ] 網頁下載的檔案清單
:::

:::exam[🏆 大測：第 2 章]
**1. 下列哪個寫法可以列出資料夾裡（包含子資料夾）的所有檔案？**
- [x] `folder.rglob("*")`
- [ ] `folder.iterdir()`
- [ ] `folder.glob(".")`

**2. `item.suffix` 遇到 `report.PDF` 時會得到什麼？**
- [x] `.PDF`
- [ ] `.pdf`
- [ ] `report`

**3. 想換掉副檔名，應該用哪一句？**
- [x] `path.with_suffix(".jpg")`
- [ ] `path.suffix(".jpg")`
- [ ] `path.rename(".jpg")`

**4. 為什麼要用 `shutil.move()` 而不用 `Path.rename()` 搬移檔案？**
- [x] `shutil.move()` 可以跨磁碟機搬移
- [ ] `Path.rename()` 只能用於資料夾
- [ ] `shutil.move()` 會自動備份

**5. 找重複檔案時，先按什麼分組最省時間？**
- [x] 檔案大小
- [ ] 檔名長度
- [ ] 修改日期

**6. 兩個檔案 SHA-256 相同時，代表什麼？**
- [x] 內容幾乎可以肯定是相同的
- [ ] 檔名相同
- [ ] 大小不同

**7. 哪一個函式可以備份整個資料夾？**
- [x] `shutil.copytree()`
- [ ] `shutil.make_archive()`
- [ ] `pathlib.Path.copy()`

**8. 下列哪一句可以產生 `data-20261216.zip`？**
- [x] `shutil.make_archive(str(base), "zip", root_dir=source)`
- [ ] `shutil.zip(source)`
- [ ] `Path(source).zip("data")`

**9. 執行 `organize(downloads, dry_run=False)` 時，哪一句會真的搬動檔案？**
- [x] `shutil.move(str(src), str(dst))`
- [ ] `print(f"[預演] ...")`
- [ ] `target.exists()`

**10. 預演模式最重要的價值是什麼？**
- [x] 讓使用者先檢查將要執行的動作，再決定要不要真的執行
- [ ] 讓程式跑得比較快
- [ ] 讓程式碼比較短
:::
