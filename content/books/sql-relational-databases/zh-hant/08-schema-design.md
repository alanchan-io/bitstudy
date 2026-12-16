---
title: 資料表設計與正規化
order: 8
level: 2
minutes: 22
summary: '學會從需求畫出 ER 圖並轉成資料表：一對一、一對多、多對多與中間表，理解正規化第一到第三正規化及何時該反正規化，以及命名、型別、金額與日期的設計慣例。'
---

:::note[📌 本章重點]
前面的章節都在「使用」已經建好的資料表。本章換到設計者的位置：怎麼從需求想出資料表、怎麼分表才不會重複、什麼是「正規化」，以及實際動手時的命名與型別慣例。
:::

## 8-1 從需求到資料表：ER 圖與 Entities

資料庫設計的第一步，不是打開電腦，而是**讀懂需求**。假設老闆說：「我要一個線上書店，可以記錄有哪些書、有哪些分類、有哪些會員，還有誰在什麼時候買了什麼書。」

### 找出名詞、動詞與關係

| 句子 | 名詞（實體） | 動詞（關係） |
| --- | --- | --- |
| 有哪些書 | 書（book） | — |
| 有哪些分類 | 分類（category） | — |
| 有哪些會員 | 會員（customer） | — |
| 誰在什麼時候買了什麼書 | 訂單（order）、訂單明細（order_item） | 會員「下」訂單；訂單「包含」書籍 |

**實體（entity）**是我們要記錄的「東西」，通常就是資料表的主角。**屬性（attribute）**是東西的特徵（書名、價格），也就是欄位。**關係（relationship）**則用主鍵與外鍵表達。

### ER 圖（實體關係圖）

ER 圖是用來討論設計的圖，用方框表示實體、連線表示關係：

```text
+------------+       +--------+       +-------------+       +------------+
| categories | 1   N | books  | 1   N | order_items | N   1 |  orders    |
| id (PK)    |------>| id (PK)|------>| id (PK)     |<------| id (PK)    |
| name       |       | title  |       | order_id(FK)|       | customer_id|
+------------+       | ...    |       | book_id(FK) |       | ordered_at |
                     +--------+       +-------------+       +------------+
                                                                   | N
                                                                   |
                                                                 1 |
                                                           +--------------+
                                                           |  customers   |
                                                           |  id (PK)     |
                                                           |  name        |
                                                           +--------------+
```

讀法是：「一個分類有**多本**書；一張訂單有**多筆**明細；一筆明細屬於**一本**書；一位客人有**多張**訂單。」

### 設計的四個步驟

1. **找實體**：每個「需要記錄的東西」給一張表。
2. **列屬性**：這張表要記哪些欄位？資料型別是什麼？
3. **定主鍵**：每張表要有唯一識別（通常叫 `id`）。
4. **拉關係**：一對多就把外鍵放在「多」的那一邊；多對多就開一張中間表（下一節）。

:::tip[💡 小技巧]
設計時可以先把資料表寫在紙上，用箭頭畫出「誰指向誰」。如果發現兩張表「你指我、我指你」，通常代表其中一個方向使用中間表會更好（例如「訂單與書」是透過 `order_items` 連接的）。
:::

:::warning[⚠️ 常見錯誤]
**把所有東西塞進一張表**是最常見的設計錯誤。例如把訂單與書本明細都放在 `orders`：「訂單 1 買了《A》《B》」寫成一格字串。這樣既難查詢、也無法計算，之後要加第三本書時就要改動所有查詢語法。正確做法是拆成 `orders` 與 `order_items`。
:::

:::example[📝 例題 1：圖書館借還書系統的實體]
**題目**：請列出「圖書館借還書系統」可能需要的實體與屬性（至少三張表）。

**步驟**：

1. 找名詞：書（book）、會員（member）、借閱紀錄（loan）。
2. 屬性：書有書名、作者；會員有姓名、電話；借閱紀錄有借書日、還書日。
3. 關係：一位會員可借多本書；一本書可被借多次，每次是一筆借閱紀錄。

**解答**：`books`、`members`、`loans` 三張表；`loans` 用 `book_id` 與 `member_id` 兩個外鍵指向書與會員。
:::

:::example[📝 例題 2：把一段話翻成資料表]
**題目**：「每位員工屬於一個部門，每個部門有一位主管。」需要哪幾張表？外鍵放在哪裡？

**步驟**：

1. 實體：員工（employee）、部門（department）。
2. 「員工屬於一個部門」→ 一對多 → `employees` 放 `department_id` 外鍵。
3. 「部門有主管」→ 主管本身也是員工 → `departments` 可放 `manager_id`（指向 `employees.id`）。

**解答**：兩張表 `employees` 與 `departments`；`employees.department_id` 指向 `departments.id`，`departments.manager_id` 指向 `employees.id`。
:::

:::try[🧪 試試看]
逛一下常去的餐廳或咖啡店：請替它設計「點餐系統」的 ER 圖，至少寫出 3 個實體、每個實體 3 個屬性和彼此關係。
:::

:::key[🔑 名詞卡]
**實體（entity）**：需要記錄的「東西」，通常對應一張表。**屬性（attribute）**：實體的特徵，即欄位。**關係（relationship）**：實體之間的關聯。**ER 圖**：用圖表示實體與關係的設計文件。
:::

:::quiz[🧠 小測 8-1]
**1. 在 ER 圖中，「實體」通常對應到資料庫的什麼？**
- [x] 一張資料表
- [ ] 一個欄位
- [ ] 一列資料

> 解析：實體是「要記錄的東西」，對應一張資料表；屬性才是欄位。

**2. 「一位客人有多筆訂單」是哪一種關係？**
- [x] 一對多
- [ ] 一對一
- [ ] 多對多

> 解析：一位客人對應多筆訂單，每筆訂單只屬於一位客人，是一對多。

**3. 「學生選課」中，一位學生可以選多門課、一門課有多位學生，這是哪一種關係？**
- [x] 多對多
- [ ] 一對一
- [ ] 一對多

> 解析：兩邊都是「多」，需要中間表（選課表）來表達。
:::

## 8-2 正規化：消除重複與異常

假設不分表，所有資料都放在一張大表 `orders_flat`：

| order_id | customer_name | customer_phone | book_title | book_price | author_name | quantity |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 王小明 | 0912-000-001 | 程式設計的第一步 | 420 | 陳育德 | 1 |
| 1 | 王小明 | 0912-000-001 | 深夜書店 | 360 | 吳佩珊 | 2 |
| 2 | 林雅婷 | 0923-000-002 | 小資理財術 | 380 | 王俊傑 | 1 |

這張表會發生三種問題：

- **更新異常**：王小明搬家要改電話，得改兩列；漏改一列就不一致。
- **新增異常**：想先登錄一本新書，但還沒有訂單，就沒有地方放（沒有 `order_id`）。
- **刪除異常**：刪掉最後一筆訂單，連「這本書有陳育德寫」的資料也一起消失。

**正規化（normalization）** 就是一步步把資料表拆開，消除這些問題。最常見的是前三級：

### 第一正規化（1NF）

**每個欄位都只能放一個「不可再分割」的值**，不能把多個值塞在同一個格子裡。

- ❌ `tags` = `'程式, 入門'`（兩個標籤擠在一起）
- ✅ 拆成獨立的中間表 `book_tags`（下一節示範）

### 第二正規化（2NF）

**已符合 1NF，且每個非主鍵欄位都必須「完全」依賴整個主鍵**，不能只依賴主鍵的一部分。

例如 `order_items` 的主鍵是 `(order_id, book_id)`，若把 `book_title` 放進來，它只依賴 `book_id`（主鍵的一半）→ 違反 2NF。做法是把書名留在 `books` 表。

### 第三正規化（3NF）

**已符合 2NF，且非主鍵欄位之間不能有依賴關係**（不能有「甲決定乙」）。

例如員工表有 `employee_id`、`department_id` 與 `department_name`：`department_name` 依賴的是 `department_id`，而不是 `employee_id` → 應該獨立成 `departments` 表。

```text
違反 3NF：
employees(employee_id, name, department_id, department_name)

符合 3NF：
employees(employee_id, name, department_id)
departments(department_id, name)
```

### 正規化的口訣

> 「**每一欄都只放一個值**（1NF）、**每一欄都屬於整個主鍵**（2NF）、**每一欄都只說自己的事**（3NF）。」

### 何時「反正規化」

正規化不是絕對的真理。**反正規化（denormalization）** 是刻意保留一些重複，換取查詢速度或歷史準確性。例子：我們的 `order_items` 存了 `unit_price`（訂購當下的價格）。它和 `books.price`（現在價格）是兩件事：書價調漲後，舊訂單仍要顯示當時的價格。這是**刻意保留**的欄位，不是設計錯誤。

| 情況 | 建議 |
| --- | --- |
| 小型資料庫、資料變動頻繁 | 先正規化 |
| 報表查詢很多、每次 JOIN 很慢 | 考慮反正規化（或加索引、建好 VIEW） |
| 需要保存「當時」的價格或狀態 | 保留快照欄位（如 `unit_price`） |

:::tip[💡 小技巧]
判斷是不是 3NF，可以對每個非主鍵欄位問：「這個欄位是在描述誰？」如果答案是「另一個欄位」，就該拆表。例如 `department_name` 描述的是「部門」，不是「員工」。
:::

:::warning[⚠️ 常見錯誤]
把「因為效能不好所以把兩張表合併」當成第一選擇。效能通常是靠**索引**解決（第 9 章），而不是靠犧牲資料正確性。先正規化、量測效能、再考慮反正規化，是比較穩健的順序。
:::

:::example[📝 例題 1：找出重複的資料]
**題目**：一張 `students` 表同時存了 `student_id`、`name`、`class_id`、`class_name`、`teacher_name`。這張表有什麼問題？

**步驟**：

1. `class_name` 與 `teacher_name` 只依賴 `class_id`，不依賴 `student_id` → 違反 3NF。
2. 若某班的導師換人，所有該班學生的資料都要改，容易漏改。
3. 應該拆出 `classes` 表（`class_id`、`class_name`、`teacher_name`），`students` 只留 `class_id`。

**解答**：違反第三正規化（有遞移依賴）；應拆成 `students` 與 `classes` 兩張表。
:::

:::example[📝 例題 2：哪些欄位是「故意」不拆的？]
**題目**：`order_items` 同時存了 `book_id` 與 `unit_price`，這算不算重複資料？

**步驟**：

1. `unit_price` 是「下單當下的價格」，和 `books.price`（現在的定價）可能不同。
2. 如果只靠 `books.price`，漲價後舊訂單金額會跟著變動，帳目就錯了。
3. 所以 `unit_price` 是必要的歷史快照，屬於慎重的反正規化。

**解答**：不算設計錯誤，而是為了保存歷史價格的必要欄位。
:::

:::try[🧪 試試看]
找出一個你手上的試算表，裡面有沒有一列重複的資料（例如每列都寫著同一個部門名稱）？試著用 3NF 的概念判斷它應該拆到哪張表。
:::

:::key[🔑 名詞卡]
**正規化**：用拆表消除重複與異常。**1NF**：每格只放一個值。**2NF**：非主鍵欄位完全依賴整個主鍵。**3NF**：非主鍵欄位不依賴其他非主鍵欄位。**反正規化**：刻意保留重複以換取速度或歷史紀錄。
:::

:::quiz[🧠 小測 8-2]
**1. 把「多個標籤」寫成一個欄位 `'程式, 入門'`，違反哪一個正規化？**
- [x] 第一正規化（1NF）
- [ ] 第三正規化（3NF）
- [ ] 違反 ACID

> 解析：同一格放多個值違反 1NF，應該拆成獨立的中間表。

**2. `employees(employee_id, name, department_id, department_name)` 中，`department_name` 造成什麼問題？**
- [x] 違反 3NF：`department_name` 依賴的是 `department_id`
- [ ] 違反 1NF：欄位裡有多個值
- [ ] 沒有問題

> 解析：非主鍵欄位依賴另一個非主鍵欄位（遞移依賴），屬於 3NF 問題。

**3. `order_items` 保留 `unit_price` 的主要原因是什麼？**
- [x] 保存訂購當下的價格，避免未來價格變動影響歷史帳目
- [ ] 為了讓查詢更快
- [ ] 因為資料庫不能 JOIN

> 解析：這是刻意的反正規化，用於保存歷史快照。
:::

## 8-3 一對多與多對多：中間表與複合主鍵

### 一對多：外鍵放在「多」的那一邊

在前面幾章已經看過：`orders.customer_id` 指向 `customers.id`。**外鍵永遠放在「多」的那一邊**。這樣一位客人的資料只存一份。

### 多對多：需要一張「中間表」

如果一本書可以有多個標籤、一個標籤也可以貼在多本書上，兩邊都是「多」。這時要把外鍵拆到一張新的中間表：

```sql
CREATE TABLE tags (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
);

CREATE TABLE book_tags (
  book_id INTEGER NOT NULL REFERENCES books(id),
  tag_id INTEGER NOT NULL REFERENCES tags(id),
  PRIMARY KEY (book_id, tag_id)
);
```

`book_tags` 的中間表只放兩個外鍵，沒有自己的 `id`；而是把 `(book_id, tag_id)` 兩個欄位一起當主鍵，這叫做**複合主鍵（composite primary key）**，也同時確保「同一本書不會被重複貼同一個標籤」。

新增一些標籤試試看：

```sql
INSERT INTO tags (name) VALUES ('程式'), ('入門'), ('資料');

INSERT INTO book_tags (book_id, tag_id) VALUES
  (1, 1), (1, 2), (2, 1), (2, 3), (11, 1), (11, 2), (11, 3);
```

查詢一本書有哪些標籤，需要連接三張表：

```sql
SELECT b.title, t.name AS tag
FROM books b
JOIN book_tags bt ON bt.book_id = b.id
JOIN tags t ON t.id = bt.tag_id
WHERE b.id = 11
ORDER BY t.name;
```

```text
title                | tag
Python 資料分析入門 | 入門
Python 資料分析入門 | 程式
Python 資料分析入門 | 資料
```

反過來，查詢每個標籤貼在幾本書上：

```sql
SELECT t.name, COUNT(*) AS books
FROM tags t
JOIN book_tags bt ON bt.tag_id = t.id
GROUP BY t.id
ORDER BY books DESC, t.name;
```

```text
name | books
程式 | 3
入門 | 2
資料 | 2
```

### 一對一：少見但有用的情況

例如會員的「個人資料」有很敏感的欄位（身分證字號），可以另外放一張表，用相同的 `id` 對應。一對一通常是把「很少查詢、較敏感、或很大」的資料分開存放。

### 直接把中間表當成主表

我們的 `order_items` 其實也是一張中間表：它連接了 `orders` 與 `books`，但是「一筆明細」還需要記錄 `quantity`、`unit_price`，所以它有自己獨立的 `id` 主鍵。**中間表若有自己的屬性，就應該有自己的主鍵**；若只是單純的配對關係，通常用複合主鍵。

:::tip[💡 小技巧]
中間表命名慣例是用「表A_表B」（`book_tags`、`student_courses`）。如果欄位順序常用到「從另一邊查」，可以在中間表再加一個索引（例如 `CREATE INDEX idx_book_tags_tag ON book_tags(tag_id);`），第 9 章會聊索引。
:::

:::warning[⚠️ 常見錯誤]
把多對多硬塞進欄位：`books.tags = '程式,入門,資料'`。這樣查詢「所有被標了『資料』標籤的書」時，只能用 `LIKE '%資料%'`，效能差又會誤判（例如「資料庫」也被算進去）。多對多一律用中間表。
:::

:::example[📝 例題 1：設計學生選課的中間表]
**題目**：有 `students(id, name)` 與 `courses(id, title)`。請寫出「學生選課」中間表的建表 SQL。

**步驟**：

1. 中間表名稱：`enrollments`。
2. 欄位：`student_id` 指向 `students(id)`、`course_id` 指向 `courses(id)`。
3. 複合主鍵 `(student_id, course_id)` 防止重複選同一門課。

**解答**：

```sql
CREATE TABLE enrollments (
  student_id INTEGER NOT NULL REFERENCES students(id),
  course_id INTEGER NOT NULL REFERENCES courses(id),
  PRIMARY KEY (student_id, course_id)
);
```
:::

:::example[📝 例題 2：查詢某位學生的所有課程]
**題目**：用 `enrollments` 連接 `courses`，列出學號 `student_id = 1` 的所有課程名稱。

**步驟**：

1. `enrollments e JOIN courses c ON c.id = e.course_id`。
2. 篩選 `WHERE e.student_id = 1`。
3. 顯示 `c.title`。

**解答**：

```text
SELECT c.title
FROM enrollments e
JOIN courses c ON c.id = e.course_id
WHERE e.student_id = 1;
```

（這段查詢對應的是例題 1 設計的 `students`／`courses`／`enrollments` 三張表，不是書香書店資料庫；想實際執行，請先自行建立這三張表。）
:::

:::try[🧪 試試看]
在本章的 `book_tags` 表裡，加一筆重複的 `(book_id, tag_id)` 資料，觀察會得到什麼錯誤訊息（提示：`PRIMARY KEY` 或 `UNIQUE` 約束）。之後記得把測試用的 `book_tags`、`tags` 表刪掉，免得影響後面章節。
:::

:::key[🔑 名詞卡]
**中間表（junction table）**：多對多關係的橋樑，只放兩個外鍵（可加屬性）。**複合主鍵**：兩個以上欄位共同組成的主鍵。**一對一**：兩張表用相同主鍵一一對應。**`order_items`**：帶有屬性的中間表。
:::

:::quiz[🧠 小測 8-3]
**1. 學生與課程是多對多關係，應該怎麼設計？**
- [x] 加一張中間表（例如 `enrollments`），放 `student_id` 與 `course_id`
- [ ] 在 `students` 加一個 `courses` 欄位存課程清單
- [ ] 在 `courses` 加一個 `students` 欄位

> 解析：多對多需要中間表；把清單塞進欄位違反 1NF。

**2. `book_tags` 表使用 `(book_id, tag_id)` 作為主鍵，這叫做？**
- [x] 複合主鍵
- [ ] 外鍵
- [ ] 代理主鍵

> 解析：兩個以上欄位一起組成的主鍵稱複合主鍵。

**3. 關於「一對多」關係，外鍵應該放在？**
- [x] 「多」的那一邊
- [ ] 「一」的那一邊
- [ ] 另外開一張中間表

> 解析：例如一位客人有多張訂單，`customer_id` 放在 `orders` 表。
:::

## 8-4 設計實務：命名、型別與時間

好的資料表設計不只是正規化，還包括很多「讓自己和別人看得懂、改得動」的細節。

### 命名慣例

| 項目 | 慣例 | 例子 |
| --- | --- | --- |
| 資料表 | 小寫、複數、snake_case | `books`、`order_items` |
| 欄位 | 小寫、snake_case | `published_year` |
| 主鍵 | `id`（或 `表名_id`） | `id` |
| 外鍵 | 單數表名 `_id` | `customer_id`、`book_id` |
| 布林 | `is_` 或 `has_` 開頭 | `is_active` |
| 時間 | `_at`（時間點）或 `_date`（日期） | `ordered_at`、`birth_date` |
| 索引 | `idx_表_欄位` | `idx_orders_customer` |

### 資料型別選擇

| 資料 | 建議型別 | 理由 |
| --- | --- | --- |
| 金額 | 整數（以最小單位計）或 `NUMERIC(10,2)` | 避免 `REAL` 的浮點誤差（例如 `0.1 + 0.2` ≠ `0.3`） |
| 日期 | 文字 `YYYY-MM-DD`（SQLite）或 `DATE`／`TIMESTAMP` | 統一格式可排序與比較 |
| 時間點 | 建議儲存 UTC（例如 `2024-01-03T08:30:00Z`） | 多時區時才不會亂 |
| 布林值 | `INTEGER` 0／1（SQLite 沒有 BOOLEAN 型別） | 儲存與比較都方便 |
| 枚舉（狀態） | 文字＋`CHECK`，或另一張參考表 | 避免拼錯，也保留可讀性 |
| 長文字 | `TEXT` | 不限長度 |

### 主鍵的選擇：整數 vs UUID

- **自動編號整數（`INTEGER PRIMARY KEY`）**：簡單、短、快，是本書的選擇。
- **UUID**：全球唯一、不會洩漏資料量、適合分散式系統（多台資料庫合併資料）。缺點是比較長、索引較大。SQLite 可用 `TEXT` 存放 UUID。

### 狀態欄位的處理

`orders.status` 用了 `TEXT`。正常的價值觀有 `pending`、`completed`、`cancelled` 等，最好加 `CHECK` 限制：

```text
status TEXT NOT NULL DEFAULT 'pending'
  CHECK (status IN ('pending', 'completed', 'cancelled'))
```

這樣寫錯字（`completd`）時資料庫會直接拒絕。

### 設計檢查清單

1. 每張表都有明確的主鍵？
2. 每個外鍵都指向正確的表？
3. 有沒有欄位存了一串逗號分隔的值（違反 1NF）？
4. 有沒有重複的資料可以拆出去（2NF、3NF）？
5. 金額、日期、狀態有沒有一致的格式與約束？
6. 資料表與欄位的名字，別人看得懂嗎？

:::tip[💡 小技巧]
剛開始設計時，可以用 `CREATE TABLE` 把想法寫下來，再塞幾筆真實的資料試試看。紙上設計很漂亮、實際填資料才發現「買一本書有兩個作者要怎麼放？」這種問題，早點發現比上線後才修改好得多。
:::

:::warning[⚠️ 常見錯誤]
用 `REAL` 存金額：`0.1 + 0.2` 在浮點運算中會是 `0.30000000000000004`，長期累積會造成金額對不上。金額請用整數（新臺幣的最小單位「元」或更細的「分」）或精確的 `NUMERIC`。另外，不要用「中文字」當欄位名（例如 `價格`），工具與其他程式語言處理起來很麻煩。
:::

:::example[📝 例題 1：替欄位選型別]
**題目**：以下欄位該選什麼型別？① 商品價格（新臺幣整數）② 下單時間 ③ 是否已付款 ④ 訂單狀態（pending／paid／cancelled）。

**步驟**：

1. 整數金額 → `INTEGER`（若需要分毫，用 `NUMERIC`）。
2. 時間點 → 文字 ISO 8601（SQLite）或 `TIMESTAMP`。
3. 是否已付款 → `INTEGER`，0 或 1，欄位名 `is_paid`。
4. 狀態 → `TEXT` 加上 `CHECK (status IN (...))`。

**解答**：① `INTEGER` ② `TEXT`（ISO 8601）或 `TIMESTAMP` ③ `INTEGER` 0／1 ④ `TEXT` 加 `CHECK`。
:::

:::example[📝 例題 2：修正命名]
**題目**：有人設計了欄位 `BookName`、`customerID`、`publish_year`。請依照本章慣例改成一致的名稱。

**步驟**：

1. 一律小寫 snake_case：`BookName` → `book_name`。
2. `customerID` → `customer_id`。
3. `publish_year` → `published_year`（時態一致，語意更清楚）。

**解答**：`book_name`、`customer_id`、`published_year`。
:::

:::try[🧪 試試看]
請替「個人記帳 App」設計 3 張表（帳戶、分類、交易紀錄），寫出每張表的欄位、型別、主鍵與外鍵，並檢查是否符合前三級正規化。
:::

:::key[🔑 名詞卡]
**命名慣例**：小寫 snake_case、表名用複數、外鍵用單數表名 `_id`。**金額型別**：整數或 `NUMERIC`，不要用 `REAL`。**ISO 8601**：`YYYY-MM-DDTHH:MM:SSZ` 的時間格式。**UTC**：世界標準時間，儲存時間點的推薦方式。
:::

:::quiz[🧠 小測 8-4]
**1. 為什麼金額欄位不建議使用 `REAL`？**
- [x] 浮點數會產生誤差
- [ ] `REAL` 不能存大數字
- [ ] `REAL` 只能存整數

> 解析：浮點數無法精確表示很多小數（例如 0.1），金額應使用整數或 `NUMERIC`。

**2. 布林欄位（是／否）的命名常見慣例是？**
- [x] `is_active`、`has_paid` 之類的 `is_`／`has_` 開頭
- [ ] `active_bool`
- [ ] 用中文命名

> 解析：布林欄位通常以 `is_` 或 `has_` 開頭，一看就懂是布林值。

**3. 想把 `orders.status` 限制只能填 `pending`、`completed`、`cancelled`，應使用？**
- [x] `CHECK (status IN ('pending', 'completed', 'cancelled'))`
- [ ] 只能用程式檢查
- [ ] `NOT NULL`

> 解析：`CHECK` 約束可以限制欄位的合法值。

**4. 時間點欄位建議存成什麼時區？**
- [x] UTC
- [ ] 每個使用者自己的時區
- [ ] 不用管

> 解析：儲存 UTC，顯示時再依使用者時區轉換，最不容易出錯。
:::

:::challenge[🔥 挑戰題]
學校想做一個「社團活動」系統：學生可以加入多個社團，每個社團有多次活動，每次活動需要一位指導老師。請畫出（用文字表示）資料表與關係，指出哪些是一對多、哪些是多對多，並寫出三張關鍵資料表的 `CREATE TABLE` 指令（含主鍵、外鍵與約束）。
:::

:::exam[🏆 大測：第 8 章]
**1. 在 ER 圖中，實體通常對應到？**
- [x] 資料表
- [ ] 欄位
- [ ] 索引

> 解析：實體就是資料表；屬性對應欄位。

**2. 「一位客人有多筆訂單」是什麼關係？**
- [x] 一對多
- [ ] 一對一
- [ ] 多對多

> 解析：一邊一個、一邊多個，是一對多。

**3. 多對多關係應該怎麼放在資料庫裡？**
- [x] 建一張中間表，放兩個外鍵
- [ ] 在任一張表加一個欄位存清單
- [ ] 不處理，直接用 `LIKE` 查詢

> 解析：中間表把多對多轉成兩個一對多，避免重複與字串查詢。

**4. 同一個格子放了兩個以上的值，違反哪一正規化？**
- [x] 1NF
- [ ] 2NF
- [ ] 3NF

> 解析：1NF 要求每個欄位只放一個不可分割的值。

**5. `employees(employee_id, name, department_id, department_name)` 有哪一個問題？**
- [x] `department_name` 依賴 `department_id`，違反 3NF
- [ ] 沒有主鍵
- [ ] 違反 1NF

> 解析：非主鍵欄位依賴另一個非主鍵欄位，是 3NF 要處理的遞移依賴。

**6. 中間表什麼時候需要自己的 `id` 主鍵？**
- [x] 當它有自己要記錄的屬性時（例如 `quantity`、`unit_price`）
- [ ] 永遠不需要
- [ ] 只有一對一才需要

> 解析：像 `order_items` 有數量與單價等屬性，就需要自己的主鍵。

**7. 下列哪一種金額型別最不建議？**
- [x] `REAL`
- [ ] `INTEGER`（以元為單位）
- [ ] `NUMERIC`

> 解析：`REAL` 是浮點數，計算金額會出現誤差。

**8. 下列哪一個欄位命名最符合本書的慣例？**
- [ ] `CustomerID`
- [x] `customer_id`
- [ ] `cust_id`

> 解析：本書慣例是小寫 snake_case，外鍵用單數表名加上 `_id`。

**9. 下列何者屬於「刻意的反正規化」？**
- [x] `order_items` 存下訂購當時的 `unit_price`
- [ ] 忘記設定外鍵
- [ ] 把客戶姓名存進 `orders`

> 解析：保存當時價格是為了歷史正確性，屬於刻意設計；把姓名存進訂單通常是設計失誤。

**10. 關於資料表設計的檢查清單，下列哪一項應該優先處理？**
- [x] 每張表都有明確的主鍵
- [ ] 欄位名稱要用大寫
- [ ] 所有欄位都要允許 NULL

> 解析：主鍵是關聯式資料表的基礎，其他設計都要先建立在這之上。
:::
