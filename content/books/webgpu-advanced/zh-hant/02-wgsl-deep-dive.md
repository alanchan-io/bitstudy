---
title: 'WGSL 語言深潛'
order: 2
level: 3
minutes: 20
summary: '深入 WGSL 的型別系統、函式與控制流程、uniform／storage／workgroup 地址空間，以及常見語法陷阱與除錯方法，建立撰寫正確著色器的語言基礎。'
---

:::note[📌 本章重點]
本章從語言層面拆解 WGSL：先建立純量、向量、矩陣與陣列的型別地圖，再掌握函式、控制流程與內建函式的寫法，接著釐清 uniform、storage、workgroup 三種地址空間的讀寫權限與對齊規則，最後整理最常踩的語法陷阱與編譯器除錯流程。讀完本章，你應該能獨立寫出通過驗證的 WGSL 著色器，並讀懂編譯器給出的錯誤訊息。
:::

## 2-1 型別系統：純量、向量、矩陣與陣列

WGSL（WebGPU Shading Language）是一門**靜態強型別**語言。它不像 GLSL 那樣提供 `int`、`float`、`vec3`、`mat4` 這類省略元素型別的簡寫，也不允許在不同數值型別之間自動轉換。這種「囉嗦」是刻意的：GPU 的暫存器寬度、記憶體對齊與指令選擇都直接取決於型別，Compile 時期就把型別定死，才能讓驅動與瀏覽器產生可預測且有效率的機器碼。

先看純量。核心純量型別只有 `bool`、`i32`、`u32`、`f32` 四種；若要使用半精度浮點 `f16`，必須在建立裝置時啟用 `shader-f16` 功能。`bool` 只能用於著色器內部的邏輯判斷，不能出現在 uniform 或 storage 緩衝區的結構中（這類可供 CPU 與 GPU 共享的型別稱作 *host-shareable*）。字面值方面，`42` 是抽象整數、`42u` 明確是 `u32`、`1.0` 是抽象浮點；若未指定型別，`let x = 42;` 會具體化為 `i32`，需要無號索引時請主動寫 `42u`。

向量寫作 `vec2<T>`、`vec3<T>`、`vec4<T>`，其中 `T` 必須是純量。存取元件有兩套等價命名：位置用 `.x/.y/.z/.w`，顏色用 `.r/.g/.b/.a`，但同一個 swizzle 不能混用兩套命名（例如 `v.xg` 不合法）。Swizzle 不仅可讀，還能重排與擴張，例如 `v.zx` 得到 `vec2<f32>`，`vec4<f32>(v.xyz, 1.0)` 補上 alpha。

矩陣寫作 `matCxR<T>`，**C 是欄數、R 是列數**，且以**欄為主（column-major）**存放。因此 `m[col][row]` 的第一個索引是欄，建構 `mat4x4<f32>(c0, c1, c2, c3)` 時傳入的四個向量也是四個欄向量，而非數學直覺上的四個列。這點與 JavaScript 端 `Float32Array` 的線性記憶體配置一致，卻最常讓從 GLSL 或數學矩陣轉過來的開發者踩坑。

陣列分成固定長度 `array<T, N>` 與執行期長度 `array<T>` 兩種。前者可用於區域變數、函式參數或結構成員；後者只能出現在 `storage` 地址空間，且必須是結構的最後一個成員（或最外層綁定型別），長度由 `arrayLength(&buf.data)` 在執行期取得。凡是放進 uniform 或 storage 的結構，每個成員都会依其對齊值（alignment）對齊，陣列元素的步距（stride）則是 `roundUp(alignOf(T), sizeOf(T))`；其中 `vec3<f32>` 的「大小 12、對齊 16」最容易造成 CPU 與 GPU 資料錯位。

| 類別 | 型別寫法 | 大小／對齊（bytes） | 關鍵限制 | 常見用途 |
| --- | --- | --- | --- | --- |
| 純量 | `bool`、`i32`、`u32`、`f32` | `i32`/`u32`/`f32` 皆 4／4 | `bool` 不可放入 host-shareable 結構 | 旗標、索引、顏色與物理量 |
| 向量 | `vec2<T>`、`vec3<T>`、`vec4<T>` | `vec2<f32>` 8／8；`vec3<f32>` 12／16；`vec4<f32>` 16／16 | `T` 須為純量；swizzle 不可混用兩套命名 | 位置、法線、RGBA |
| 矩陣 | `matCxR<T>`（C 欄 × R 列） | `mat3x3<f32>` 48／16；`mat4x4<f32>` 64／16 | 欄優先；`T` 通常為 `f32` | 模型、視圖、投影變換 |
| 固定陣列 | `array<T, N>` | stride × N | 元素步距須符合對齊規則 | 常數表、濾波權重 |
| 執行期陣列 | `array<T>` | stride × 實際元素數 | 僅限 storage，且須為結構最後成員 | 粒子、頂點與像素資料佇列 |

底下是一個把上述型別串起來的 WGSL 片段，注意所有數值轉換都寫得明明白白：

```wgsl
struct Uniforms {
  mvp : mat4x4<f32>,
  tint : vec4<f32>,
  count : u32,
};

@group(0) @binding(0) var<uniform> u : Uniforms;

fn type_demo() -> f32 {
  let a : i32 = -3;
  let b : u32 = 5u;
  let c : f32 = f32(a) + f32(b);
  var v : vec3<f32> = vec3<f32>(0.0, 1.0, 2.0);
  let swizzled : vec2<f32> = v.zx;
  let m : mat3x3<f32> = mat3x3<f32>(v, v, v);
  let fixed : array<f32, 4> = array<f32, 4>(1.0, 2.0, 3.0, 4.0);
  return c + dot(swizzled, vec2<f32>(fixed[0], fixed[1])) + m[0][1];
}
```

:::tip[💡 小技巧]
把固定不變的數值宣告成 `const`、把執行期才決定但不會再改的值宣告成 `let`、只有需要重新賦值的變數才用 `var`。此外，向量建構式支援擴張（`vec4<f32>(v.xyz, 1.0)`），能省下大量逐元件指派。
:::

:::warning[⚠️ 常見錯誤]
別把 GLSL 的 `int`、`float`、`vec3`、`mat4` 直接搬進 WGSL；向量與矩陣一定要寫出元素型別，且 `i32`、`u32`、`f32` 之间不會自動相加或互換。另一個高頻錯誤是在 uniform／storage 結構裡放入 `bool`，這會直接被驗證器拒絕。
:::

:::example[📝 例題 1：計算結構成员的偏移與大小]
**題目**：給定 `struct S { a : f32, b : vec3<f32>, c : u32 }`，假設它用於 host-shareable 緩衝區。請算出 `a`、`b`、`c` 各自的位元組偏移，以及整個結構的大小。

**步驟**：

1. 查對齊：`a` 為 4／4，`b` 為 12／16，`c` 為 4／4；結構對齊取最大值 16。
2. `a` 从偏移 0 開始，佔用 0–3，下一個可用位置是 4。
3. `b` 需要 16 的倍數，因此跳过 4–15 的填充，从偏移 16 開始，佔用 16–27。
4. `c` 需要 4 的倍數，紧接在偏移 28，佔用 28–31。
5. 結構大小向上取整至最大對齊 16：roundUp(16, 32) = 32。

**解答**：`a` 在 0、`b` 在 16、`c` 在 28，結構共 **32 bytes**，其中 4–15 是 12 bytes 的隐式填充。這也說明為什麼 CPU 端不能只把三個欄位緊密排成 20 bytes 上傳。
:::

:::example[📝 例題 2：修正三段型別錯誤的程式碼]
**題目**：以下 WGSL 函式無法通過編譯，請找出三處錯誤並寫出修正版：`let i = 2; let x : f32 = i + 1.0; let v = vec3(1.0, 2.0, 3.0); return v.x + x;`

**步驟**：

1. `let i = 2;` 未標註型別，抽象整數會具體化為 `i32`，若要當作索引應寫 `let i : u32 = 2u;`。
2. `i + 1.0` 把整數與浮點相加，WGSL 不允許，須先以 `f32(i)` 明確轉換。
3. `vec3(...)` 少了元素型別，應寫成 `vec3<f32>(...)`。

**解答**：修正為 `let i : u32 = 2u; let x : f32 = f32(i) + 1.0; let v = vec3<f32>(1.0, 2.0, 3.0); return v.x + x;`。回傳值為 `1.0 + 3.0 = 4.0`，型別 `f32`。
:::

:::quiz[🧠 小測 2-1]
**1. `vec3<f32>` 在 host-shareable 結構中的大小與對齊各是多少？**
- [x] 大小 12 bytes、對齊 16 bytes
- [ ] 大小 12 bytes、對齊 12 bytes
- [ ] 大小 16 bytes、對齊 16 bytes

> 解析：`vec3<f32>` 有三個 4 bytes 元件所以大小 12，但为了满足向量對齊規則其對齊值為 16，這正是最常製造填充位元組的地方。

**2. 對 `mat4x4<f32> m` 而言，`m[2][1]` 指的是什麼？**
- [x] 第 2 欄、第 1 列的元素
- [ ] 第 2 列、第 1 欄的元素
- [ ] 第 2 個列向量的第 1 個元件

> 解析：WGSL 矩陣以欄為主，`m[c][r]` 的第一個索引是欄、第二個是列；從 `mat4x4<f32>` 的建構參數順序也能印證這一點。

**3. 下列哪個向量宣告是合法的 WGSL？**
- [x] `vec4<f32>(1.0, 2.0, 3.0, 4.0)`
- [ ] `vec4(1.0, 2.0, 3.0, 4.0)`
- [ ] `float4(1.0, 2.0, 3.0, 4.0)`

> 解析：WGSL 的向量型別必須明確帶有尖括號內的元素型別，`vec4` 與 GLSL 的 `float4` 都不是合法寫法。
:::

## 2-2 函式、控制流程與內建函式

WGSL 的函式以 `fn 名稱(參數: 型別) -> 回傳型別 { ... }` 宣告，無回傳值時可省略箭頭與型別，但實務上仍建議讓進入點（`@vertex`、`@fragment`、`@compute`）標明回傳型別。有兩條語言限制必須牢記：**不支援函式重載**，也**不支援遞迴**。禁止遞迴是為了保證每個著色器呼叫都在有限的指令數內結束，避免單一 invocation 無限期佔用 GPU 執行單元。

變數有三種宣告方式：`const` 是編譯期常數，必须初始化且型別可推導；`let` 是執行期不可變值，一旦賦值就不能再改；`var` 才是可讀寫的變數，可指定地址空間，預設為函式區域的 `function`。初學者常把 `let` 當成「可以重設的區域變數」，在迴圈裡寫 `let sum = 0.0;` 再 `sum = sum + x;`，會立刻得到賦值錯誤——累加器一定要用 `var`。

控制流程包含 `if / else if / else`、`for`、`while`、`loop`、`switch`，以及 `break`、`continue`、`return` 與片元著色器專用的 `discard`。其中 `switch` 有兩個與 C 系列語言不同的細節：選擇器必須是 `i32` 或 `u32`，且**一定要有 `default` 分支**；不同 case 之間不會自動 fallthrough，想讓多個值共用一段程式碼，要寫成 `case 1u, 2u: { ... }`。`loop` 則提供 `continuing { ... }` 區塊，適合需要「先執行、末尾統一更新」的迴圈，並可用 `break if (cond);` 提前離開。

內建函式是 WGSL 生產力的核心，涵蓋向量幾何、插值、取整、三角、紋理採樣與同步。使用時要留意定義域：例如 `normalize(vec3<f32>(0.0))` 與 `pow` 的底數為負都會產生未定義結果，無法靠編譯器攔截。更重要的是**均勻性（uniformity）規則**：`textureSample`、`dpdx`、`dpdy`、`fwidth` 等需要隱式導數的函式，必須在「均勻控制流程」中呼叫，也就是分支條件不能因每個片元或 invocation 不同而異；否則請改用需要明確 LOD 的 `textureSampleLevel`，或把採樣移到分支之外。

| 類別 | 代表內建函式 | 適用型別 | 注意事項 |
| --- | --- | --- | --- |
| 向量幾何 | `dot`、`cross`、`normalize`、`length`、`distance`、`reflect` | `vecN<f32>` | 零向量正規化結果未定義 |
| 算術與插值 | `clamp`、`mix`、`smoothstep`、`step`、`pow`、`exp`、`log` | 純量或向量 | `pow` 負底數未定義 |
| 取整與分解 | `floor`、`ceil`、`fract`、`trunc`、`round`、`abs`、`sign` | 純量或向量 | `fract(x) = x - floor(x)` |
| 三角函式 | `sin`、`cos`、`tan`、`atan2`、`radians` | `f32` 或向量 | 角度以弧度為單位 |
| 紋理與查詢 | `textureSample`、`textureLoad`、`textureSampleLevel`、`arrayLength` | 紋理或 storage 緩衝 | `textureSample` 須在均勻控制流程中 |
| 同步與原子 | `workgroupBarrier`、`atomicAdd`、`storageBarrier` | workgroup／storage | 僅適用於特定地址空間與著色器階段 |

下面的 `shade` 函式結合了迴圈、向量內建函式與 `switch`，計算一個簡化的多階段的漫反射能量：

```wgsl
fn shade(n : vec3<f32>, l : vec3<f32>, kind : u32) -> vec3<f32> {
  let ndl = max(dot(normalize(n), normalize(l)), 0.0);
  var energy : f32 = 0.0;
  for (var i : u32 = 0u; i < 4u; i = i + 1u) {
    energy = energy + pow(ndl, f32(i + 1u)) * 0.25;
  }
  var rgb : vec3<f32>;
  switch (kind) {
    case 0u: { rgb = vec3<f32>(energy); }
    case 1u, 2u: { rgb = vec3<f32>(ndl, energy, 0.0); }
    default: { rgb = vec3<f32>(0.0); }
  }
  return clamp(rgb, vec3<f32>(0.0), vec3<f32>(1.0));
}
```

:::tip[💡 小技巧]
`switch` 一定要補上 `default`，即使你認為所有情況都列舉完畢；把共用邏輯的多個 case 寫在同一行 `case 1u, 2u: { ... }`，可同時滿足可讀性與不 fallthrough 的規則。需要提前結束則用 `break` 或 `return`，不必像 C 寫 `break;` 防止落入下一個 case。
:::

:::warning[⚠️ 常見錯誤]
除了不能遞迴、不能重載之外，最隱蔽的錯誤是把 `textureSample` 放進依片元資料決定的 `if` 裡。即便 `uv` 看起來很單純，只要分支結果因片元而異，均勻性分析就會判失敗；請改用 `textureSampleLevel` 並給定明確的 mip 層級，或先取樣再分支。
:::

:::example[📝 例題 1：逐步求出 shade 的回傳值]
**題目**：承上方程式碼，令 `n = vec3<f32>(0.0, 0.6, 0.8)`、`l = vec3<f32>(0.0, 1.0, 0.0)`、`kind = 1u`，求 `shade` 的回傳向量。

**步驟**：

1. `n` 的長度為 sqrt(0.36 + 0.64) = 1.0，`l` 已是單位向量，故 `dot(n, l) = 0.6`，`ndl = max(0.6, 0.0) = 0.6`。
2. 迴圈累加四項 `pow(0.6, i + 1) × 0.25`：`0.6 + 0.36 + 0.216 + 0.1296 = 1.3056`，乘以 0.25 得 `energy = 0.3264`。
3. `kind = 1u` 落入 `case 1u, 2u`，因此 `rgb = vec3<f32>(0.6, 0.3264, 0.0)`。
4. 三個分量都在 `[0, 1]` 內，`clamp` 不改變結果。

**解答**：回傳 `vec3<f32>(0.6, 0.3264, 0.0)`。這題也示範了 `for` 迴圈中以 `u32` 計數、並用 `f32(i + 1u)` 明確轉型的慣用寫法。
:::

:::example[📝 例題 2：修好非均勻控制流程中的取樣]
**題目**：某片元著色器寫成 `if (uv.x > 0.5) { c = textureSample(tex, samp, uv); }`，編譯器回報必須位於 uniform control flow。請解釋原因並給出兩種修正。

**步驟**：

1. `uv` 由 `@location(0)` 傳入，每個片元的值不同，因此 `uv.x > 0.5` 是非均勻條件。
2. `textureSample` 需要由相鄰片元推導 LOD（隱式導數）；分支不一致時，GPU 無法保證相鄰 invocation 都參與導數計算。
3. 修正一：把 `textureSample` 移到 `if` 之前，先取樣再決定要不要使用。
4. 修正二：改用 `textureSampleLevel(tex, samp, uv, 0.0)`，由程式碼明確指定 mip 層級，就不再需要隱式導數。

**解答**：`let sampled = textureSample(tex, samp, uv); if (uv.x > 0.5) { c = sampled; }`，或 `c = textureSampleLevel(tex, samp, uv, 0.0);`。兩者皆可通過均勻性檢查，差別在於前者仍享有自動 mip 選擇，後者需自行決定 LOD。
:::

:::quiz[🧠 小測 2-2]
**1. WGSL 對函式遞迴的規定為何？**
- [x] 完全禁止遞迴，以保證著色器執行有界
- [ ] 允許遞迴，但最大深度為 16
- [ ] 只允許尾遞迴

> 解析：WGSL 明確禁止任何形式的遞迴（含相互遞迴），這也是它與一般 CPU 語言最明顯的差異之一。

**2. 關於 WGSL 的 `switch` 敘述，下列何者正確？**
- [x] 必須有 `default` 分支，且不同 case 之間不會自動 fallthrough
- [ ] `default` 分支可以省略
- [ ] case 結束後會自動落入下一個 case

> 解析：`default` 是強制要求，以確保所有輸入都有明確去向；WGSL 也移除了 C 風格的 fallthrough，_shared_ 邏輯須 written 於同一個 case 標籤列。

**3. 在 `if (frag_value > 0.5)` 內呼叫 `textureSample` 為何會編譯失敗？**
- [x] 該呼叫不在均勻控制流程中，無法計算隱式導數
- [ ] `textureSample` 只能在頂點著色器中使用
- [ ] 必須先把 `uv` 轉成 `i32`

> 解析：分支條件隨片元而異時，隱式 LOD 導數無法定義；解法是把取樣移出分支，或改用 `textureSampleLevel`。
:::

## 2-3 儲存類別與地址空間：uniform、storage、workgroup

GLSL 用 `uniform`、`in`、`out` 等儲存修飾詞描述變數來源，WGSL 則改用更精確的**地址空間（address space）**與**存取模式（access mode）**兩個維度，語法為 `var<地址空間, 存取模式> 名稱 : 型別;`。存取模式有 `read`、`write`、`read_write` 三種；`uniform` 地址空間隱含唯讀，因此可不寫第二個參數。理解這個分層，是寫對 bind group 與緩衝區Flags的前提。

| 地址空間 | 宣告方式 | 可見範圍 | 存取模式 | 典型用途與限制 |
| --- | --- | --- | --- | --- |
| `function` | `var x : f32` | 單一 invocation | `read_write` | 區域暫存，最常見 |
| `private` | `var<private> x : f32` | 單一 invocation，模組層級 | `read_write` | 跨函式保留的私有狀態 |
| `uniform` | `var<uniform> u : Params` | 所有 invocation | 唯讀 | CPU 寫、GPU 讀；陣列元素 stride 須為 16 的倍數；常見上限 64 KiB |
| `storage` | `var<storage, read_write> buf : array<f32>` | 所有 invocation | `read` 或 `read_write` | 大量資料；支援執行期長度陣列，容量遠大於 uniform |
| `workgroup` | `var<workgroup> tile : array<f32, 64>` | 同一 workgroup 內的 invocation | `read_write` | 僅計算著色器；須以 `workgroupBarrier()` 同步；常見上限 16 KiB |

`uniform` 適合放「所有 invocation 共享、體積小、由 CPU 更新」的參數，例如 MVP 矩陣、燈光係數與時間。由於硬體常以 16 bytes 為一步讀取，WGSL 對 uniform 地址空間加了額外限制：陣列元素的步距必須是 16 的倍數。因此 `array<f32, 4>` 在 uniform 中不合法，要改寫成 `array<vec4<f32>, 4>`，或把資料移到 `storage`。

`storage` 則是為大量資料而生：粒子陣列、影像像素、計算結果都放這裡，可宣告 `read` 或 `read_write`，而且允許以執行期長度陣列 `array<T>` 作為結構最後一個成員，再用 `arrayLength(&buf.data)` 取得 element 數。它的對齊限制比 uniform 寬鬆，但從 JavaScript 端仍要保持與 WGSL 一致的位元組配置。

`workgroup` 是計算著色器特有的共享記憶體，生命週期與單一 workgroup 綁定，速度遠快於全域 storage。典型用法是把一塊輸入資料先載入 `var<workgroup>` 的 tile，呼叫 `workgroupBarrier()` 讓同組所有 invocation 都寫完，再從 tile 讀取做卷積或歸約。**屏障必須位於所有 invocation 都會執行的均勻控制流程中**，否則有人未抵達屏障就會造成死鎖或未定義行為。

紋理與採樣器透過 `var t : texture_2d<f32>` 宣告，歸屬於隱式的 `handle` 地址空間，不需（也不能）手動標註。所有需要從外部綁定的變數都搭配 `@group(g) @binding(b)`，並與 JavaScript 的 bind group layout 一一對應。

```wgsl
struct Params {
  n : u32,
  scale : f32,
  pad : vec2<u32>,
};

@group(0) @binding(0) var<uniform> params : Params;
@group(0) @binding(1) var<storage, read> src : array<f32>;
@group(0) @binding(2) var<storage, read_write> dst : array<f32>;
var<workgroup> tile : array<f32, 64>;

@compute @workgroup_size(64)
fn main(@builtin(local_invocation_id) lid : vec3<u32>) {
  let i = lid.x;
  tile[i] = src[i] * params.scale;
  workgroupBarrier();
  dst[i] = tile[63u - i];
}
```

:::tip[💡 小技巧]
選地址空間可以問三個問題：資料要不要被 CPU 更新（uniform）？資料量大不大、需不需要寫回（storage）？是不是在同一個 workgroup 內被反覆讀取（workgroup）？把熱資料放進 workgroup tile，往往能显著降低全域頻寬壓力。
:::

:::warning[⚠️ 常見錯誤]
第一個高頻錯誤是在 `if (lid.x == 0u)` 之類的非均勻分支裡呼叫 `workgroupBarrier()`：並非所有 invocation 都會抵達屏障，結果未定義。第二個是把 `array<f32, 4>` 放進 `var<uniform>`，會因 stride 非 16 的倍數而被驗證器拒絕；請改用 `array<vec4<f32>, 4>` 或搬到 `storage`。
:::

:::example[📝 例題 1：為三種資料選擇地址空間]
**題目**：一個計算管線需要存放 (A) 相機與縮放參數、(B) 一萬個粒子的位置、(C) 卷積時同組共享的 8×8 圖塊。請分別選出合適的地址空間並說明理由。

**步驟**：

1. (A) 體積小、由 CPU 更新、所有 invocation 唯讀 → `uniform`。
2. (B) 資料量大且計算後必須寫回 → `var<storage, read_write>`。
3. (C) 只在單一 workgroup 內共享，且需要同步 → `var<workgroup>`，並在載入後呼叫 `workgroupBarrier()`。

**解答**：A 用 `var<uniform>`、B 用 `var<storage, read_write>`、C 用 `var<workgroup>`。三者對 binding 與大小的限制也不同：A 受 64 KiB 與 16-byte stride 約束，B 可達數十 MB 並支援執行期陣列，C 受 workgroup 儲存上限（常見 16 KiB）與屏障均勻性約束。
:::

:::example[📝 例題 2：修正 uniform 中的非法陣列]
**題目**：`struct U { weights : array<f32, 4>, count : u32 };` 被用作 `var<uniform> u : U;`，驗證時報錯。請說明原因並給出兩種修正。

**步驟**：

1. uniform 地址空間要求陣列元素步距為 16 的倍數；`f32` 大小 4、對齊 4，stride = 4，不符規定。
2. 修正一：把四個浮點打包進 `vec4<f32>`，改為 `weights : array<vec4<f32>, 4>`， stride = 16。
3. 修正二：把這份資料移到 `var<storage, read>`，storage 允許 stride 為 4 的 `array<f32, 4>`。

**解答**：首選 `struct U { weights : array<vec4<f32>, 4>, count : u32 };`（別忘了 `vec4<f32>` 對齊 16，`count` 會落在偏移 64，結構大小 80 bytes）；JavaScript 端也必須以 16-byte 對齊填寫 `Float32Array`。若不想改動 CPU 端封裝，就改用 storage 綁定。
:::

:::quiz[🧠 小測 2-3]
**1. 哪個地址空間可供計算著色器中同一個 workgroup 的所有 invocation 共享？**
- [x] `workgroup`
- [ ] `private`
- [ ] `uniform`

> 解析：`workgroup` 的變數在單一 workgroup 內共享，需搭配 `workgroupBarrier()` 同步；`private` 為每個 invocation 私有，`uniform` 則是所有 invocation 唯讀的共享參數。

**2. `var<uniform>` 變數的存取模式為何？**
- [x] 唯讀，由 CPU 端寫入、GPU 端讀取
- [ ] `read_write`，GPU 可自由改寫
- [ ] `write`，僅供寫出結果

> 解析：uniform 緩衝區由 host 更新、著色器唯讀，因此 WGSL 隱含 `read` 存取模式，不能對它賦值。

**3. 下列哪個陣列可合法出現在 `var<uniform>` 的結構中？**
- [x] `array<vec4<f32>, 4>`
- [ ] `array<f32, 4>`
- [ ] `array<u32>`（執行期長度）

> 解析：uniform 要求陣列元素 stride 為 16 的倍數，`vec4<f32>` 的 stride 為 16 符合規定；`array<f32, 4>`  stride 僅 4，而執行期長度陣列只能存在於 storage。
:::

## 2-4 常見語法陷阱與除錯

從 GLSL 或 HLSL 轉到 WGSL 時，大多數編譯錯誤都來自幾個固定套路。第一类是**型別簡寫**：`vec3`、`mat4`、`float`、`int` 都不存在。第二类是**隱式轉換**：`i32` 與 `f32` 不會自動加減，`let i = 3;` 預設是 `i32`，拿去索引 `array` 時需要 `u32`。第三类是**可變性**：`let` 不可重新賦值，累加器與狀態變數必須宣告為 `var`。第四类是**整數插值**：`@location` 整數 varying 若不用 `@interpolate(flat)`，會因無法平滑插值而報錯。第五类是**地址空間與均勻性**，也就是前面兩節反覆提到的對齊、stride 與屏障規則。

除錯時請建立固定流程，不要靠猜。首先呼叫 `shaderModule.getCompilationInfo()`，它回傳一個 `GPUCompilationInfo`，其中的 `messages` 每項都含 `type`（`error`、`warning`、`info`）、`message`、`lineNum`（從 1 起算）、`linePos`、`offset` 與 `length`；先依行號與欄位定位，往往一眼就能看到型別或括號問題。接著用 `device.pushErrorScope('validation')` 包住管線與 bind group 的建立，再以 `popErrorScope()` 取得具體的驗證錯誤，例如 binding 索引不符或 `minBindingSize` 小於著色器需求。若編譯與驗證都通過但畫面不對，再懷疑資料配置：把 `vec3<f32>`改成 `vec4<f32>`、逐欄核對 CPU 端位元組偏移，或暫時輸出 `@builtin(position)`／純色來確認資料有沒有進到著色器。

| 錯誤徵象 | 常見原因 | 修正方向 |
| --- | --- | --- |
| 出現 `no matching overload` 類錯誤 | `i32`、`u32`、`f32` 混用 | 以 `f32(i)`、`u32(x)` 明確轉型 |
| 出現 `unknown type` 與 `vec3`／`mat4` | 沿用 GLSL 省略元素型別的寫法 | 改寫 `vec3<f32>`、`mat4x4<f32>` |
| 出現 `uniform control flow` 提示 | 在分支內呼叫 `textureSample` 或 `workgroupBarrier` | 移出分支，或改用 `textureSampleLevel` |
| 出現 host-shareable／stride 相關錯誤 | uniform 中陣列元素 stride 非 16 的倍數、或放入 `bool` | 改用 `array<vec4<f32>, N>`、移除 `bool` 或搬到 storage |
| 編譯成功但畫面全黑、數值錯亂 | WGSL 結構對齊與 JavaScript 端位元組配置不一致 | 逐欄核對偏移，必要時補齊至 16 bytes |
| 管線建立時驗證失敗 | `@group`／`@binding` 與 bind group layout 或緩衝區大小不符 | 對齊兩端索引並檢查 `minBindingSize` |

以下示範如何把編譯訊息與驗證錯誤兩個入口串起來，讓錯誤不再只是一句「Shader compilation failed」：

```js
const module = device.createShaderModule({ code: wgslSource });
const info = await module.getCompilationInfo();
for (const msg of info.messages) {
  console.error(`${msg.type} ${msg.lineNum}:${msg.linePos} - ${msg.message}`);
}

device.pushErrorScope('validation');
const pipeline = device.createComputePipeline({
  layout: 'auto',
  compute: { module, entryPoint: 'main' },
});
const err = await device.popErrorScope();
if (err) console.error('Validation failed:', err.message);
```

:::tip[💡 小技巧]
除錯大型著色器時，先只留下必要的 `@compute` 或 `@vertex` 入口與最小 Statement，確認能編譯後再逐段加回，並每次都印出 `getCompilationInfo()` 的 `lineNum` 與 `linePos`；搭配編輯器的行號顯示，定位速度會快很多。
:::

:::warning[⚠️ 常見錯誤]
不要只看瀏覽器控制台的「Shader compilation failed」就開始猜哪一行出錯，也不要忽略 `warning` 訊息——有些警告預示著對齊或未來規範不相容問題。請務必展開 `getCompilationInfo()` 的完整內容，並用 error scope 包住管線建立，才能拿到精確原因。
:::

:::example[📝 例題 1：依行號讀懂型別錯誤]
**題目**：`getCompilationInfo()` 回傳 `error 7:12 - no matching overload for '+'`，第 7 行是 `return i + 1.0;`，其中 `i : u32`、函式回傳型別為 `f32`。請說明原因與修正。

**步驟**：

1. 由 `7:12` 定位到第 7 行的 `+` 運算子。
2. 左 operand `i` 是 `u32`，右 operand `1.0` 是抽象浮點，WGSL 沒有整數加浮點的 overload。
3. 即使忽略加法，回傳型別是 `f32`，也必須是浮點結果。
4. 以 `f32(i)` 明確轉換後再相加。

**解答**：改寫為 `return f32(i) + 1.0;`。行號與欄位是最有價值的線索，先定位再檢查運算元型別，的比重複猜測有效得多。
:::

:::example[📝 例題 2：從結構對齊追出全黑畫面]
**題目**：著色器編譯與驗證都通過，畫面卻全黑。JavaScript 端以 `[1.0, 2.0, 0.0, 0.0]`（4 個 `f32`，共 16 bytes）上傳給 `struct U { a : f32, b : vec3<f32> }`，並預期 `b = (2.0, 0.0, 0.0)`。請指出問題並給出正確的位元組配置。

**步驟**：

1. `a` 在偏移 0，佔 0–3；`b` 是 `vec3<f32>`，對齊 16，因此偏移必為 16 而非 4。
2. 4–15 是 12 bytes 填充，故 `b` 的三個分量落在 16–27。
3. 結構對齊 16，大小向上取整至 32 bytes，所以 16 bytes 的緩衝區根本不足，驗證或讀取會出錯。
4. 正確的 `Float32Array` 應在索引 0 放 `a`，索引 1–3 補 0，索引 4–6 放 `b`，索引 7 補 0。

**解答**：上傳 32 bytes 的 `[1.0, 0.0, 0.0, 0.0, 2.0, 0.0, 0.0, 0.0]`。這也呼應 2-1 的對齊計算：CPU 端緩衝區大小必須至少等於 WGSL 結構的大小，且每個欄位都落在正確偏移。
:::

:::quiz[🧠 小測 2-4]
**1. `shaderModule.getCompilationInfo()` 的訊息中不包含下列哪一項？**
- [x] 即時幀率（FPS）
- [ ] 行號 `lineNum`
- [ ] 訊息類型 `type`
- [ ] 錯誤說明 `message`

> 解析：`GPUCompilationMessage` 提供 `type`、`message`、`lineNum`、`linePos`、`offset`、`length` 等欄位，用於定位原始碼問題，並不提供執行期的效能數據。

**2. `let x : u32 = 3; return x + 1.0;`（回傳型別 `f32`）報錯，最直接的修正是？**
- [x] `return f32(x) + 1.0;`
- [ ] `let x : u32 = 3.0;`
- [ ] 把 `+` 改成 `+=`

> 解析：WGSL 要求明確轉型，`f32(x)` 把 `u32` 轉成 `f32` 後才能與浮點相加；`3.0` 無法直接指派給 `u32`，`+=` 更不能用於 `let`。

**3. 想查出 `@binding` 索引與 CPU 端緩衝區大小不符，最有效的做法是？**
- [x] 用 `device.pushErrorScope('validation')` 包住管線與 bind group 建立，再讀取 `popErrorScope()` 的錯誤
- [ ] 反复重新整理頁面直到畫面出現
- [ ] 把所有變數型別都改成 `f32`

> 解析：驗證 error scope 會精確回報 binding 或 `minBindingSize` 不符的訊息；盲目重試或改型別都無法定位資源綁定問題。
:::

:::try[🧪 試試看]
在瀏覽器建立一個最簡單的 compute shader module，先把 `vec3<f32>` 故意寫成 `vec3`，呼叫 `getCompilationInfo()` 並印出每則訊息的 `lineNum`、`linePos` 與 `message`，觀察編譯器如何指出錯誤；接著修回 `vec3<f32>`，再把 `var<uniform>` 中的 `array<f32, 4>` 改成 `array<vec4<f32>, 4>` 對照前後的驗證結果。
:::

:::challenge[🔥 挑戰題]
實作一個 64 執行緒的計算著色器，把 `src` 陣列中每 64 個元素為一塊反轉寫入 `dst`：先用 `var<workgroup>` 的 `tile` 載入資料，呼叫 `workgroupBarrier()` 確保整塊寫入完成，再以 `63u - lid.x` 讀回。請一併寫出對應的 uniform 縮放參數、storage 綁定與 JavaScript 的 bind group 設定，並比對 GPU 輸出與 CPU 端計算結果是否一致。
:::

:::key[🔑 名詞卡]
**WGSL**：WebGPU Shading Language，WebGPU 專用的著色器語言。**純量／向量／矩陣／陣列**：WGSL 的基本複合型別，向量與矩陣皆須標明元素型別。**swizzle**：以 `.xy`、`.zxy` 等語法重排或擴張向量元件。**欄優先（column-major）**：`matCxR` 以欄為單位儲存，`m[col][row]`。**地址空間（address space）**：`function`、`private`、`uniform`、`storage`、`workgroup`，決定可見範圍與限制。**host-shareable**：可放在 CPU／GPU 共享緩衝區的型別，不含 `bool`。**對齊（alignment）與 stride**：決定結構成员偏移與陣列元素間距的規則。**均勻性（uniformity）**：要求特定內建函式與屏障位於所有 invocation 一致的控制流程。**getCompilationInfo**：取得著色器編譯錯誤行號與訊息的非同步 API。
:::

:::exam[🏆 大測：第 2 章]
**1. 下列何者是合法的 WGSL 向量型別宣告？**
- [x] `vec3<f32>(1.0, 2.0, 3.0)`
- [ ] `vec3(1.0, 2.0, 3.0)`
- [ ] `float3(1.0, 2.0, 3.0)`

> 解析：WGSL 向量必須寫出元素型別 `vecN<T>`，不接受 GLSL 風格的 `vec3` 或 HLSL 的 `float3`。

**2. `vec3<f32>` 在 host-shareable 結構中的對齊值是多少？**
- [x] 16 bytes
- [ ] 4 bytes
- [ ] 12 bytes

> 解析：`vec3<f32>` 大小 12 bytes，但對齊為 16 bytes，因此常在其前後產生填充位元組。

**3. `mat4x4<f32>(c0, c1, c2, c3)` 的四個參數代表什麼？**
- [x] 四個欄向量
- [ ] 四個列向量
- [ ] 一個四維陣列與三個純量

> 解析：WGSL 矩陣以欄為主，`matCxR` 的建構參數依欄順序排列，對應 `m[col][row]` 的索引方式。

**4. WGSL 對遞迴函式的規定為何？**
- [x] 完全禁止遞迴
- [ ] 允許尾遞迴
- [ ] 最多遞迴 32 層

> 解析：WGSL 禁止所有遞迴以確保執行有界，也沒有函式重載。

**5. 關於 `switch` 的 `default` 分支，下列何者正確？**
- [x] 必須存在，涵蓋未列出的情況
- [ ] 可以省略
- [ ] 只能放在所有 case 之前

> 解析：`default` 是 WGSL `switch` 的強制要求，且 case 之間不會 fallthrough。

**6. 呼叫 `textureSample` 時，控制流程必須滿足什麼條件？**
- [x] 必須是均勻控制流程，以供計算隱式導數
- [ ] 必須包在至少三層迴圈內
- [ ] 只能出現在 `@vertex` 入口函式中

> 解析：`textureSample` 依賴隱式 LOD 導數，分支不得因片元而異；否則改用 `textureSampleLevel`。

**7. 小而共享、由 CPU 更新、所有 invocation 唯讀的參數應放在哪個地址空間？**
- [x] `uniform`
- [ ] `workgroup`
- [ ] `private`

> 解析：`uniform` 正是為 host 更新、GPU 唯讀的共享參數設計，並受 16-byte stride 與容量上限約束。

**8. 計算著色器中需要在同一 workgroup 內共享並以屏障同步的變數，應如何宣告？**
- [x] `var<workgroup>`
- [ ] `var<private>`
- [ ] `var<uniform>`

> 解析：`var<workgroup>` 在單一 workgroup 內共享，需搭配 `workgroupBarrier()`，且屏障須位於均勻控制流程。

**9. 下列哪個陣列可合法出現在 `var<uniform>` 的結構中？**
- [x] `array<vec4<f32>, 4>`
- [ ] `array<f32, 4>`
- [ ] `array<u32>`（執行期長度）

> 解析：uniform 陣列元素 stride 須為 16 的倍數；`vec4<f32>` stride 為 16，其餘兩者不符規定。

**10. 要取得著色器編譯錯誤的行號與說明，應呼叫哪個 API？**
- [x] `shaderModule.getCompilationInfo()`
- [ ] `device.createBuffer()`
- [ ] `queue.submit()`

> 解析：`getCompilationInfo()` 回傳含 `lineNum`、`linePos`、`type`、`message` 的編譯訊息，是定位 WGSL 錯誤的首選入口。
:::
