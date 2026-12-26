---
title: '緩衝區、統一緩衝與資料佈局'
order: 6
level: 3
minutes: 20
summary: '深入 WebGPU 的 GPUBuffer 用途旗標、uniform 與 storage 綁定類型、WGSL 對齊與 stride 規則，以及避免填充浪費與幀間資料競爭的上傳策略。'
---

:::note[📌 本章重點]
著色器寫得再漂亮，只要 CPU 送進 GPU 的位元組排錯了位置，畫面就會扭曲、數值就會讀歪。本章從 GPUBuffer 的用途旗標與綁定類型出發，逐一拆解 WGSL 的對齊規則、結構陣列的填充陷阱，最後給你一套安全的多幀上傳策略，讓資料在 CPU 與 GPU 之間既正確又順暢地流動。
:::

## 6-1 緩衝區類型與用途

WebGPU 把 CPU 與 GPU 之間的資料通道抽象成 `GPUBuffer`。它看起來有點像 JavaScript 的 `TypedArray`，但關鍵差異在於：`GPUBuffer` 一旦建立，**大小與用途就固定不可變更**，想要換大小只能銷毀後重建。建立時呼叫 `device.createBuffer({ size, usage, mappedAtCreation })`，其中 `size` 以位元組為單位，`usage` 是一組位元旗標，可用 `|` 組合，明確宣告這份緩衝區日後會被怎麼使用。

| usage 旗標 | 用途 | 常見搭配與限制 |
| --- | --- | --- |
| `VERTEX` | 作為頂點屬性緩衝，供輸入組裝讀取 | 常配 `COPY_DST` |
| `INDEX` | 作為索引緩衝，供 `drawIndexed` 讀取 | 常配 `COPY_DST` |
| `UNIFORM` | 綁定為 WGSL 的 `var<uniform>` | 常配 `COPY_DST` |
| `STORAGE` | 綁定為 WGSL 的 `var<storage, ...>` | 常配 `COPY_DST`、`COPY_SRC` |
| `COPY_SRC` | 作為緩衝區複製的來源 | 與 `MAP_WRITE` 搭檔上傳 |
| `COPY_DST` | 作為緩衝區複製的目的地 | 與 `MAP_READ` 搭檔回讀 |
| `MAP_READ` | 映射後由 CPU 讀取內容 | **只能**與 `COPY_DST` 同時使用 |
| `MAP_WRITE` | 映射後由 CPU 寫入內容 | **只能**與 `COPY_SRC` 同時使用 |
| `INDIRECT` | 存放間接繪製／派發的參數 | 常配 `COPY_DST` |
| `QUERY_RESOLVE` | 接收 timestamp query 的解析結果 | 常配 `COPY_SRC` |

映射（mapping）是 CPU 直接讀寫 GPU 可見記憶體的機制，但規範限制相當嚴格：`MAP_READ` 只能與 `COPY_DST` 並用，`MAP_WRITE` 只能與 `COPY_SRC` 並用，而且兩者不能出現在同一個緩衝區上，也不能與 `VERTEX`、`UNIFORM` 等用途混用。呼叫 `mapAsync()` 完成後，以 `getMappedRange()` 取得 `ArrayBuffer` 讀寫，結束時務必 `unmap()`；一旦 unmap，先前的 `ArrayBuffer` 立即失效，GPU 也才能開始在命令中使用這份緩衝區。

實務上傳資料有三條路：建立時用 `mappedAtCreation: true` 一次填入初始化資料；每幀小量更新用 `device.queue.writeBuffer()`，由佇列自動排序，最省事；大量上傳或需要從 GPU 回讀時，則建立 `MAP_WRITE | COPY_SRC` 或 `MAP_READ | COPY_DST` 的暫存緩衝區（staging buffer），搭配 `copyBufferToBuffer()` 與 `mapAsync()`。

在 `GPUBindGroupLayout` 中，緩衝區綁定分為三種類型，必須與 WGSL 的宣告一致：

| 綁定類型 | WGSL 宣告 | 存取權限 | 典型用途 |
| --- | --- | --- | --- |
| `'uniform'` | `var<uniform>` | 唯讀 | 每幀變換矩陣、相機與材質參數 |
| `'storage'` | `var<storage, read_write>` | 可讀寫 | 計算著色器更新的粒子與緩衝資料 |
| `'read-only-storage'` | `var<storage, read>` | 唯讀 | 大量光源、實例資料、查表 |

此外，`minBindingSize` 可讓驅動在綁定前先驗證大小是否足夠，`hasDynamicOffset` 則允許在 `setBindGroup` 時傳入動態偏移。要注意硬體限制：`maxUniformBufferBindingSize` 預設只有 65536 bytes（64 KiB），超過就必須改用 storage；`maxStorageBufferBindingSize` 預設則約為 128 MiB，容量差距非常明顯。

```js
// Vertex, index, uniform and storage buffers
const vertexBuffer = device.createBuffer({
  size: vertices.byteLength,
  usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST,
  mappedAtCreation: true,
});
new Float32Array(vertexBuffer.getMappedRange()).set(vertices);
vertexBuffer.unmap();

const indexBuffer = device.createBuffer({
  size: indices.byteLength,
  usage: GPUBufferUsage.INDEX | GPUBufferUsage.COPY_DST,
});
device.queue.writeBuffer(indexBuffer, 0, indices);

const uniformBuffer = device.createBuffer({
  size: 256,
  usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
});

const particleBuffer = device.createBuffer({
  size: particleCount * 32,
  usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
});
```

:::tip[💡 小技巧]
建立需要更新的緩衝區時，記得把 `COPY_DST` 一起加上，日後才能用 `writeBuffer` 或 `copyBufferToBuffer` 填入資料；忘了加是「建立成功卻無法寫入」最常見的原因。若只需要初始化一次，`mappedAtCreation: true` 比另外建立暫存緩衝區更簡潔。
:::

:::warning[⚠️ 常見錯誤]
不要把 `MAP_READ`、`MAP_WRITE` 與 `VERTEX`／`UNIFORM`／`STORAGE` 混在同一個 `usage` 裡；規範只允許 `MAP_READ | COPY_DST` 與 `MAP_WRITE | COPY_SRC`，違反會立刻觸發驗證錯誤。另外，緩衝區仍被 GPU 引用時呼叫 `destroy()` 或重新映射，會造成未定義行為或驗證失敗。
:::

:::example[📝 例題 1：建立並計算頂點緩衝區]
**題目**：有 1024 個頂點，每個頂點包含 `position`（vec3）與 `color`（vec3），皆以 `f32` 儲存，且需要每幀由 CPU 更新。請問緩衝區大小與 `usage` 該如何設定？

**步驟**：

1. 每個頂點有 6 個 `f32`，共 6 × 4 = 24 bytes。
2. 1024 × 24 = 24576 bytes，為 4 的倍數，符合大小要求。
3. 需要 `VERTEX` 讓輸入組裝讀取，並加上 `COPY_DST` 才能每幀 `writeBuffer`。

**解答**：`size: 24576`、`usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST`。若要在建立時順便填入初始資料，可加 `mappedAtCreation: true`，填入後 `unmap()`，之後每幀再以 `writeBuffer` 更新。對應的頂點屬性配置中，stride 為 24，`position` 的 offset 為 0、`color` 的 offset 為 12，格式皆為 `float32x3`。
:::

:::example[📝 例題 2：uniform 還是 storage？]
**題目**：一個場景有 4096 盞光源，每盞佔 48 bytes，著色器只需唯讀遍歷全部光源。應選擇 uniform 還是 storage 綁定？

**步驟**：

1. 總大小為 4096 × 48 = 196608 bytes，約 192 KiB。
2. `maxUniformBufferBindingSize` 預設為 65536 bytes，192 KiB 明顯超標。
3. 著色器只需讀取，符合 `'read-only-storage'` 的使用情境。

**解答**：選 storage，建立時用 `GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST`，bind group layout 設 `buffer: { type: 'read-only-storage' }`，WGSL 端宣告 `@group(0) @binding(0) var<storage, read> lights: array<Light>;`。若誤用 uniform，會因超過 64 KiB 上限而直接驗證失敗。
:::

:::quiz[🧠 小測 6-1]
**1. 想讓 CPU 在建立時填入頂點資料，且之後每幀更新，最小且正確的 `usage` 組合是什麼？**
- [x] `VERTEX | COPY_DST`（搭配 `mappedAtCreation` 或 `writeBuffer`）
- [ ] `VERTEX | MAP_WRITE`
- [ ] `UNIFORM | COPY_DST`

> 解析：`VERTEX` 供管線讀取，`COPY_DST` 供 CPU 寫入；`MAP_WRITE` 不能與 `VERTEX` 並用，`UNIFORM` 也不是頂點緩衝的用途。

**2. `MAP_READ` 只能與下列哪個旗標搭配？**
- [x] `COPY_DST`
- [ ] `VERTEX`
- [ ] `STORAGE`

> 解析：回讀流程是先把 GPU 資料 `copyBufferToBuffer` 到 `MAP_READ | COPY_DST` 的暫存緩衝區，再映射讀取，因此規範限制它只能配 `COPY_DST`。

**3. 要綁定 200 KB 的唯讀光源陣列，bind group layout 的 `buffer.type` 應設為何？**
- [x] `'read-only-storage'`
- [ ] `'uniform'`
- [ ] `'storage'`

> 解析：200 KB 超過 uniform 預設 64 KiB 上限，且著色器只需讀取，故選 `'read-only-storage'`；`'storage'` 代表 `read_write`，會給予不必要的寫入權限。
:::

## 6-2 對齊規則：std140／std430 與 WGSL 佈局

GPU 讀取記憶體時並不是一個位元組一個位元組任意抓，而是要求每個資料型別落在特定的**對齊**（alignment）邊界上。這個觀念源自 OpenGL 的 `std140`、`std430` 等打包規則：前者為了相容性把所有陣列 stride 與結構大小補齊到 16 bytes，後者放寬純量與向量陣列，讓排列更緊密。WebGPU 的 WGSL **並不直接採用**這兩套規則，而是自訂「位址空間佈局約束」（address space layout constraints）；整體而言，WGSL 的 uniform 近似 `std140`、storage 近似 `std430`，但細節仍有差異，務必以 WGSL 規格為準。

WGSL 的基礎型別對齊與大小如下表，`AlignOf(T)` 表示對齊、`SizeOf(T)` 表示佔用位元組數：

| 型別 | AlignOf | SizeOf | 說明 |
| --- | --- | --- | --- |
| `f32` / `i32` / `u32` | 4 | 4 | 純量 |
| `vec2<f32>` | 8 | 8 | 兩個分量 |
| `vec3<f32>` | 16 | 12 | 大小 12，但對齊 16，尾端留 4 bytes |
| `vec4<f32>` | 16 | 16 | 四個分量 |
| `mat2x2<f32>` | 8 | 16 | 2 個 `vec2` 欄向量 |
| `mat3x3<f32>` | 16 | 48 | 3 個 `vec3` 欄向量，每欄 stride 16 |
| `mat4x4<f32>` | 16 | 64 | 4 個 `vec4` 欄向量 |
| `array<T, N>` | `AlignOf(T)` | `N × roundUp(AlignOf(T), SizeOf(T))` | 元素 stride 為 `roundUp(AlignOf(T), SizeOf(T))` |
| `struct S` | 各成員 `AlignOf` 最大值 | `roundUp(AlignOf(S), 最後成員偏移 + SizeOf(最後成員))` | 尾端補齊到對齊倍數 |

由此可以推出兩條核心計算式：結構成員的偏移是「目前偏移向上對齊到該成員的 `AlignOf`」，陣列元素的 stride 則是「`SizeOf(T)` 向上對齊到 `AlignOf(T)`」。以 `vec3<f32>` 為例，它只佔 12 bytes 卻要求 16-byte 對齊，所以緊接在後面的 `f32` 會被往後推 4 bytes，形成看不見的填充。

uniform 與 storage 兩個位址空間的差別尤其關鍵。在 **uniform** 中，WGSL 進一步要求結構對齊補到 16 的倍數、陣列元素 stride 也必須是 16 的倍數；因此 `array<f32, 8>` 在 uniform 中 stride 為 16、總共 128 bytes，但在 **storage** 中遵循自然對齊、stride 為 4、總共僅 32 bytes。此外，動態偏移必須是 `device.limits.minUniformBufferOffsetAlignment`（預設 256）與 `minStorageBufferOffsetAlignment`（預設 256）的倍數；而大小可變的 runtime-sized array 只能出現在 storage，不能放進 uniform。

```wgsl
struct Globals {
  view_proj: mat4x4<f32>, // offset 0, size 64
  camera_pos: vec4<f32>,  // offset 64, size 16
  time_params: vec4<f32>, // offset 80, size 16
};

@group(0) @binding(0) var<uniform> globals: Globals;

struct Particle {
  position_life: vec4<f32>,
  color_speed: vec4<f32>,
};

@group(0) @binding(1) var<storage, read> particles: array<Particle>;
```

:::tip[💡 小技巧]
把純量打包進 `vec4` 的四個分量（例如 `position.xyz` 加 `life`、`color.rgb` 加 `speed`），既能滿足 uniform 的 16-byte stride 要求，又能消除尾端填充，讓同一份結構在 uniform 與 storage 中完全一致，是兼顧效能與可維護性的慣用手法。
:::

:::warning[⚠️ 常見錯誤]
不要以為 `vec3<f32>` 只佔 12 bytes 就能緊密排列；它的對齊是 16，會在後面擠出填充。也不要把 OpenGL `std140` 的 `mat3` 或 `array<vec3>` 規則直接套到 WGSL storage：例如 `mat3x3<f32>` 在 WGSL 是三個對齊 16 的 `vec3` 欄、共 48 bytes，推導方式與 GLSL 不同，照抄容易多算或少算 16 bytes。
:::

:::example[📝 例題 1：計算結構的成员偏移與大小]
**題目**：在 storage 位址空間中，`struct Params { scale: f32, offset: vec3<f32>, tint: vec4<f32> }` 的各成員偏移與總大小為何？

**步驟**：

1. `scale` 從 offset 0 開始，大小 4，結尾在 4。
2. `offset` 是 `vec3<f32>`，對齊 16 → 下一個 16 的倍數是 16，故 offset 16、大小 12，結尾在 28。
3. `tint` 是 `vec4<f32>`，對齊 16 → offset 32、大小 16，結尾在 48。
4. 結構對齊為 `max(4, 16, 16) = 16`，大小 `roundUp(16, 48) = 48`。

**解答**：`scale@0`、`offset@16`、`tint@32`，總大小 48 bytes，其中 `scale` 與 `offset` 之間有 12 bytes 填充。若把欄位依對齊由大到小改成 `tint`、`offset`、`scale`，則 `tint@0`、`offset@16`、`scale@28`，總大小降為 32 bytes，省下 16 bytes。
:::

:::example[📝 例題 2：uniform 中純量陣列的真實成本]
**題目**：WGSL uniform 宣告 `weights: array<f32, 8>`，CPU 端應該配置多少 bytes？若同一個陣列改放 storage 呢？

**步驟**：

1. uniform 要求陣列元素對齊補到 16 → stride = `roundUp(16, 4) = 16`。
2. 8 × 16 = 128 bytes。
3. storage 使用自然對齊 → stride = `roundUp(4, 4) = 4`，8 × 4 = 32 bytes。

**解答**：uniform 需 128 bytes，storage 只需 32 bytes，相差四倍。若直接把 32 bytes 的八個 `f32` 綁給 uniform，會因 `minBindingSize` 不足而驗證失敗。實務上把四個純量打包成一個 `vec4`，改宣告 `array<vec4<f32>, 2>`，則 uniform 與 storage 都正好是 32 bytes。
:::

:::quiz[🧠 小測 6-2]
**1. `vec3<f32>` 的 AlignOf 與 SizeOf 分別是多少？**
- [x] 對齊 16、大小 12
- [ ] 對齊 12、大小 12
- [ ] 對齊 16、大小 16

> 解析：WGSL 中 `vec3<f32>` 的大小是 12 bytes，但對齊是 16 bytes，因此常有 4 bytes 的尾端填充。

**2. 在 WGSL uniform 位址空間中，`array<f32, 4>` 的元素 stride 是多少？**
- [x] 16 bytes
- [ ] 4 bytes
- [ ] 12 bytes

> 解析：uniform 要求陣列元素 stride 為 16 的倍數，故 `roundUp(16, 4) = 16`；若是 storage 則為 4。

**3. 關於 WGSL 與 `std140`／`std430` 的關係，下列何者正確？**
- [x] WGSL 有自己的位址空間佈局約束，uniform 近似 `std140`、storage 近似 `std430`，但不可直接套用
- [ ] WGSL 完全等同於 `std140`
- [ ] WGSL 完全等同於 `std430`

> 解析：WGSL 的規則與兩者相近但有細節差異，例如矩陣與向量的推導方式不同，應以 WGSL 規格表為準。
:::

## 6-3 結構陣列與填充陷阱

當結構放進陣列時，填充的影響會被元素數量放大。WGSL 中 `array<T, N>` 的 stride 是 `roundUp(AlignOf(T), SizeOf(T))`，代表每個元素都會被補齊到自己的對齊倍數；若一個結構因為欄位排序不當而多了 16 bytes 尾端填充，一百萬個元素就白白浪費 16 MB 顯卡記憶體與頻寬。

最典型的陷阱有兩類。第一類是**純量在前、向量在後**，例如 `struct { life: f32, position: vec3<f32> }`：`life` 只佔 offset 0 到 4，而 `position` 要求 16-byte 對齊，中間被塞入 12 bytes 填充；把 `position` 移到前面、`life` 放最後，總大小立刻從 32 降到 16。第二類是**多個 `vec3` 造成尾端填充**，例如 `position`、`color` 兩個 `vec3` 各自對齊 16，若再零散放了純量，最後往往補到 16 的倍數而留下 12 bytes 空隙。

| 常見陷阱 | 問題寫法 | 影響 | 修正方式 |
| --- | --- | --- | --- |
| 純量在向量之前 | `f32 a; vec3<f32> b;` | 插入 12 bytes 填充 | 依對齊由大到小排序 |
| `vec3` 尾端未補齊 | 最後欄位為 `vec3<f32>` | 結構尾端留 4–12 bytes | 補一個純量或改 `vec4` |
| uniform 中用純量陣列 | `array<f32, N>` | stride 16，四倍浪費 | 打包為 `array<vec4<f32>, N/4>` |
| 結構大小非 16 倍數 | 陣列元素 stride 被墊高 | 每個元素多佔空間 | 補齊或改 `vec4` 打包 |
| 誤用 runtime-sized array | 放進 uniform 或 struct 中間 | 驗證失敗 | 移到 storage 且置於 struct 最後 |

WGSL 提供 `sizeOf<T>()`、`alignOf<T>()` 與 `offsetOf<S, "m">()` 三個編譯期內建函式，可以直接在著色器裡驗證佈局，不必靠心算。另一個常見需求是**長度不固定的陣列**：WGSL 允許 runtime-sized array 作為 storage 結構的最後一個成員，並用 `arrayLength(&s.items)` 取得元素個數，但 uniform 不支援此寫法。

```wgsl
struct BadParticle {
  life: f32,           // offset 0, 12 bytes of padding follow
  position: vec3<f32>, // offset 16
  speed: f32,          // offset 28
  color: vec3<f32>,    // offset 32, 12 bytes of tail padding
};

struct PackedParticle {
  position_life: vec4<f32>,
  color_speed: vec4<f32>,
};

const BAD_SIZE = sizeOf<BadParticle>();                    // 48
const PACKED_SIZE = sizeOf<PackedParticle>();              // 32
const BAD_POS_OFFSET = offsetOf<BadParticle, "position">(); // 16
```

:::tip[💡 小技巧]
寫完結構後，用 `sizeOf<T>()`、`alignOf<T>()` 與 `offsetOf<S, "m">()` 在編譯期核對偏移，再與 JS 端 `Float32Array` 的索引逐一對照；兩邊不一致時，八成是漏算了 `vec3<f32>` 的 16-byte 對齊。把純量塞進 `vec4` 的第四個分量，通常能一次消除多數填充。
:::

:::warning[⚠️ 常見錯誤]
不要照著「欄位宣告順序」在 JS 端緊密依序塞值。結構成員會被編譯器自動對齊，若 JS 以緊密排列寫入，著色器讀到的會是錯位的資料；其中 `array<vec3<f32>>` 在 WGSL 裡 stride 為 16 而非 12，是最容易踩的坑。此外，runtime-sized array 不能出現在 uniform，也不能放在結構中間。
:::

:::example[📝 例題 1：結構陣列的總記憶體]
**題目**：storage 中宣告 `array<BadParticle, 1000>`，其中 `BadParticle` 如上方程式碼所示，需要配置多少 bytes？改為 `PackedParticle` 後又需多少？

**步驟**：

1. `BadParticle`：`life@0`、`position@16`、`speed@28`、`color@32`，對齊 16，大小 `roundUp(16, 44) = 48`，stride 亦為 48。
2. 1000 × 48 = 48000 bytes。
3. `PackedParticle`：兩個 `vec4<f32>`，對齊 16、大小 32、stride 32，1000 × 32 = 32000 bytes。

**解答**：48000 bytes 對 32000 bytes，節省 16000 bytes（約 33%）。若規模擴大到百萬粒子，節省量可達 16 MB，同時也降低了一半不到的記憶體頻寬壓力。
:::

:::example[📝 例題 2：正確宣告 runtime-sized array]
**題目**：希望從 storage buffer 讀取數量不固定的 `Particle` 清單，WGSL 該如何宣告，JS 端又該如何配置開頭欄位？

**步驟**：

1. runtime-sized array 必須包在 struct 中並作為最後一個欄位。
2. 定義 `struct SceneData { count: u32, _pad: vec3<u32>, items: array<Particle> };`，讓 `items` 從 offset 16 開始，符合 `Particle` 的 16-byte 對齊。
3. 宣告 `@group(0) @binding(0) var<storage, read> scene: SceneData;`，著色器以 `arrayLength(&scene.items)` 取得實際個數。

**解答**：`count` 放在 offset 0，接著補 12 bytes（可用 `vec3<u32>` 或三個 `u32` 佔位），`items` 從 offset 16 起排。JS 配置時先寫入 4 bytes 的 `count` 與 12 bytes 填充，再緊接著寫入 `count` 個 32 bytes 的粒子資料；緩衝區總大小至少為 `16 + count * 32`。
:::

:::quiz[🧠 小測 6-3]
**1. WGSL 中 `array<T, N>` 的元素 stride 公式為何？**
- [x] `roundUp(AlignOf(T), SizeOf(T))`
- [ ] `SizeOf(T)`
- [ ] `roundUp(16, SizeOf(T))`

> 解析：陣列元素 stride 是將 `SizeOf(T)` 向上對齊到 `AlignOf(T)`；16-byte 的額外補齊只發生在 uniform 位址空間的要求，並非所有陣列皆然。

**2. 下列哪一種寫法在 uniform buffer 中最浪費空間？**
- [x] `array<f32, 100>`
- [ ] `array<vec4<f32>, 25>`
- [ ] `mat4x4<f32>`

> 解析：`array<f32, 100>` 在 uniform 中 stride 為 16，共 1600 bytes；改打包成 `array<vec4<f32>, 25>` 只需 400 bytes。

**3. runtime-sized array 在 WGSL 中必須滿足什麼條件？**
- [x] 只能位於 storage 位址空間，且是 struct 的最後一個成員
- [ ] 可以放在 uniform 中任意位置
- [ ] 可以直接作為函式參數傳遞

> 解析：因為長度由緩衝區大小決定，WGSL 只允許它作為 storage 結構的最後欄位，並以 `arrayLength()` 查詢長度。
:::

## 6-4 資料上傳策略與 double buffering

CPU 與 GPU 是非同步運作的：CPU 送出命令後不必等待 GPU 畫完，便繼續準備下一幀。這正是吞吐量高的原因，卻也帶來一個經典問題——**當 CPU 忙著更新 uniform 資料時，GPU 可能還在讀上一幀的同一塊緩衝區**。若只有一份緩衝區，覆寫就會造成畫面抖動或前後幀資料混雜。

| 上傳策略 | 適用情境 | 成本與特性 | 對齊／限制 |
| --- | --- | --- | --- |
| `mappedAtCreation` | 建立時一次初始化 | 無額外複製，最簡潔 | 使用後須 `unmap()` |
| `queue.writeBuffer` | 每幀小量 uniform／頂點更新 | 由佇列排序，無須映射 | `offset` 與 `size` 須為 4 的倍數 |
| staging buffer + `copyBufferToBuffer` | 大量上傳或 GPU→CPU 回讀 | 需 `mapAsync` 與額外複製 | `MAP_WRITE` 配 `COPY_SRC`；`MAP_READ` 配 `COPY_DST` |
| 多緩衝（double／triple） | 每幀更新且多幀在飛行 | 2–3 倍記憶體換取安全 | 各槽位獨立 bind group 或 256 對齊動態偏移 |

**Double buffering（雙緩衝）** 的概念是準備兩份（或三份）size 相同的 uniform 緩衝區與對應的 bind group，用 `frame % FRAME_SLOTS` 輪替。CPU 永遠寫入目前這一幀的槽位，而 GPU 讀的是已提交給它的另一個槽位，兩者互不干擾。若瀏覽器允許 2–3 幀同時在飛行（對應 `maxFramesInFlight` 的常見做法），**triple buffering（三緩衝）** 會比雙緩衝更穩，代價通常只是多幾百位元組。

若不想維護多個 bind group，也可改用**單一緩衝區＋動態偏移**：配置 `FRAME_SLOTS × 256` bytes 的空間，在 `GPUBindGroupLayout` 設定 `hasDynamicOffset: true`，提交時以 `pass.setBindGroup(0, bindGroup, [slot * 256])` 指定槽位。偏移必須是 `minUniformBufferOffsetAlignment`（預設 256）的倍數，且同時活躍的動態 uniform 綁定數受 `maxDynamicUniformBuffersPerPipelineLayout`（預設 8）限制。

需要從 GPU 回讀結果時（例如計算著色器的輸出），流程是：建立 `MAP_READ | COPY_DST` 的暫存緩衝區，提交 `copyBufferToBuffer` 把結果複製過去，`await buffer.mapAsync(GPUMapMode.READ)` 後以 `getMappedRange()` 讀取，最後 `unmap()` 並視情況 `destroy()`。切記映射是非同步的，未完成前不可取得範圍。

```js
const FRAME_SLOTS = 3;
const SLOT_SIZE = 256;
const frameUniforms = [];
const frameBindGroups = [];

for (let i = 0; i < FRAME_SLOTS; i++) {
  const buffer = device.createBuffer({
    size: SLOT_SIZE,
    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
  });
  frameUniforms.push(buffer);
  frameBindGroups.push(device.createBindGroup({
    layout: bindGroupLayout,
    entries: [{ binding: 0, resource: { buffer } }],
  }));
}

let frame = 0;
function renderFrame(viewProj, cameraPos) {
  const slot = frame % FRAME_SLOTS;
  const data = new Float32Array(SLOT_SIZE / 4);
  data.set(viewProj, 0);
  data.set(cameraPos, 16);
  device.queue.writeBuffer(frameUniforms[slot], 0, data);

  const encoder = device.createCommandEncoder();
  const pass = encoder.beginRenderPass(renderPassDescriptor);
  pass.setPipeline(pipeline);
  pass.setBindGroup(0, frameBindGroups[slot]);
  pass.draw(vertexCount);
  pass.end();
  device.queue.submit([encoder.finish()]);
  frame++;
}
```

:::tip[💡 小技巧]
三緩衝通常比雙緩衝更值得：瀏覽器可能同時讓 2–3 幀在飛行，三份槽位能避免 CPU 追上 GPU 而覆寫到仍在讀取的資料，代價不過是多 256 bytes。把每個槽位的 bind group 預先建立好，渲染迴圈裡就只剩陣列索引，幾乎沒有額外開銷。
:::

:::warning[⚠️ 常見錯誤]
不要在緩衝區仍被映射時提交使用它的命令，也不要對已映射的緩衝區呼叫 `writeBuffer`；`mapAsync` 未完成就呼叫 `getMappedRange()` 會拋出例外。另外，動態偏移若不是 256 的倍數，會在 `setBindGroup()` 時直接驗證失敗；`writeBuffer` 的 `offset` 與 `size` 則必須是 4 的倍數。
:::

:::example[📝 例題 1：多幀 uniform 的空間規劃]
**題目**：一個 `Uniforms` 結構大小為 80 bytes（已對齊到 16），希望支援最多 3 幀在飛行。請分別計算「多緩衝」與「單一緩衝＋動態偏移」所需的總空間。

**步驟**：

1. 多緩衝：每個 buffer 至少 80 bytes，實務上補到 256 bytes 方便對齊；3 × 256 = 768 bytes。
2. 動態偏移：槽距必須為 `minUniformBufferOffsetAlignment = 256`；3 × 256 = 768 bytes。
3. 兩者總量相同，但動態偏移只需一個 bind group，多緩衝需三個 bind group。

**解答**：皆為 768 bytes。若結構改為 300 bytes，多緩衝每槽補到 304（或 512），共 912（或 1536）bytes；動態偏移則須把槽距補到下一個 256 倍數 512，共 1536 bytes。可見結構大小接近 256 倍數時，多緩衝反而更省空間。
:::

:::example[📝 例題 2：排查單一緩衝區的畫面抖動]
**題目**：開發者只用一個 uniform buffer，每幀先 `writeBuffer` 再 `submit`，畫面卻偶爾抖動。可能原因為何？該如何修正？

**步驟**：

1. 檢查是否有非同步更新或提交順序與寫入交錯，使 GPU 仍在讀上一幀時被覆寫。
2. 檢查是否曾映射該緩衝區卻忘了 `unmap()`，或對已映射的緩衝區呼叫 `writeBuffer`。
3. 根本解法是讓每幀使用的緩衝區彼此獨立：多緩衝輪替，或單一緩衝區搭配 256 對齊的動態偏移。

**解答**：雖然 `queue.writeBuffer` 與佇列提交有順序保證，但多幀在飛行時單一槽位仍容易與其他非同步寫入或調度衝突。改為三緩衝並讓 bind group 與槽位一一對應後，CPU 與 GPU 不再爭用同一塊記憶體，抖動便會消失。
:::

:::quiz[🧠 小測 6-4]
**1. `device.queue.writeBuffer()` 的 `offset` 與 `size` 必須滿足什麼對齊？**
- [x] 4 的倍數
- [ ] 16 的倍數
- [ ] 256 的倍數

> 解析：`writeBuffer` 要求 `offset` 與 `size` 皆為 4 的倍數；256 是動態偏移或 bind group 對齊的要求，兩者不同。

**2. 從 GPU 回讀資料到 CPU 的正確流程是什麼？**
- [x] 建立 `MAP_READ | COPY_DST` 緩衝區 → `copyBufferToBuffer` → `await mapAsync(GPUMapMode.READ)` → `getMappedRange()` → `unmap()`
- [ ] 建立後直接 `getMappedRange()` 讀取
- [ ] 先 `writeBuffer` 再 `mapAsync()`

> 解析：`MAP_READ` 緩衝區只能作為複製目的地，須先把 GPU 資料複製進去並等待映射完成，才能讀取。

**3. 使用 `hasDynamicOffset: true` 的 uniform bind group，`setBindGroup` 傳入的動態偏移必須是？**
- [x] `minUniformBufferOffsetAlignment`（預設 256）的倍數
- [ ] 任意位元組皆可
- [ ] `sizeOf<Uniforms>()` 的倍數

> 解析：動態偏移受硬體對齊限制，必須是 `minUniformBufferOffsetAlignment` 的倍數（預設 256），與結構本身大小無關。
:::

:::try[🧪 試試看]
動手做一個小型對齊實驗：在 WGSL 中宣告兩個結構，一個把 `f32` 放在 `vec3<f32>` 前面、另一個依對齊由大到小排序，並用 `sizeOf<T>()` 與 `offsetOf<S, "m">()` 比較兩者大小。接著在 JS 端用 `Float32Array` 各配置一組 1000 筆資料，透過 `queue.writeBuffer` 上傳到 storage buffer，觀察若照宣告順序緊密寫入會讀到什麼樣的錯位數值。
:::

:::challenge[🔥 挑戰題]
設計一個支援 10000 個粒子的即時系統：粒子的 `position`、`velocity` 與 `color` 以 vec4 打包，每幀由計算著色器更新，渲染著色器再唯讀取用；同時每幀更新一份約 96 bytes 的相機 uniform。請規劃所有緩衝區的 `usage`、bind group layout 的綁定類型、uniform 的多幀輪替策略，並寫出 WGSL 結構與 JS 端對應的位元組配置，確保沒有任何填充浪費或幀間資料競爭。
:::

:::key[🔑 名詞卡]
**GPUBuffer**：GPU 可見的線性記憶體，建立後大小與 `usage` 不可變更。**映射（mapping）**：透過 `mapAsync`／`getMappedRange`／`unmap` 讓 CPU 直接讀寫緩衝區。**staging buffer**：專門用來上傳或回讀的暫存緩衝區，配 `MAP_WRITE | COPY_SRC` 或 `MAP_READ | COPY_DST`。**對齊（alignment）**：資料起始位置必須落在特定位元組倍數上的限制。**stride**：陣列中相鄰元素的位元組間距。**填充（padding）**：為滿足對齊而插入的未使用位元組。**std140／std430**：OpenGL 的兩種打包規則，可作為理解 WGSL 佈局的參考，但 WGSL 有獨立規範。**runtime-sized array**：長度由緩衝區大小決定、只能作為 storage 結構最後成員的陣列。**double／triple buffering**：以多份輪替緩衝區避免 CPU 覆寫 GPU 正在讀取的資料。**動態偏移**：在 `setBindGroup` 時以 256-byte 對齊指定 uniform 槽位。
:::

:::exam[🏆 大測：第 6 章]
**1. 下列哪一個 `usage` 組合是 WebGPU 允許的？**
- [x] `MAP_READ | COPY_DST`
- [ ] `MAP_READ | VERTEX`
- [ ] `MAP_WRITE | UNIFORM`

> 解析：`MAP_READ` 只能配 `COPY_DST`，`MAP_WRITE` 只能配 `COPY_SRC`，且都不能與 `VERTEX`、`UNIFORM` 等並用。

**2. `GPUBuffer` 建立之後，可以修改它的大小嗎？**
- [x] 不可以，必須銷毀後重新建立
- [ ] 可以，呼叫 `resize()`
- [ ] 可以，用 `writeBuffer` 擴充

> 解析：`size` 與 `usage` 在建立時即固定；需要不同大小時須 `destroy()` 舊緩衝區並建立新的。

**3. WGSL 中 `vec3<f32>` 的 `SizeOf` 是多少？**
- [x] 12
- [ ] 16
- [ ] 8

> 解析：`vec3<f32>` 佔 12 bytes，但 `AlignOf` 為 16，因此常伴隨填充。

**4. `mat4x4<f32>` 的大小與對齊分別是？**
- [x] 大小 64、對齊 16
- [ ] 大小 48、對齊 16
- [ ] 大小 64、對齊 4

> 解析：`mat4x4<f32>` 由 4 個 `vec4<f32>` 欄組成，對齊 16、總大小 64 bytes。

**5. WGSL uniform 中 `array<f32, 4>` 佔用多少 bytes？**
- [x] 64
- [ ] 16
- [ ] 48

> 解析：uniform 要求 stride 為 16，`4 × 16 = 64` bytes；若在 storage 則僅 16 bytes。

**6. `struct { a: f32, b: vec3<f32> }` 在 storage 中的對齊與大小為何？**
- [x] 對齊 16、大小 32
- [ ] 對齊 16、大小 16
- [ ] 對齊 4、大小 16

> 解析：`a@0`，`b` 對齊 16 故在 offset 16、到 28，結構對齊 16、大小補到 32；交換欄位順序可降為 16。

**7. 下列哪一項最能有效減少結構陣列的填充浪費？**
- [x] 依對齊由大到小排序欄位，並把純量打包進 `vec4`
- [ ] 把所有 `f32` 改成 `i32`
- [ ] 增加陣列元素數量

> 解析：排序與 `vec4` 打包能消除中間與尾端填充；改型別或增加數量都不改變對齊規則。

**8. runtime-sized array 只能出現在哪裡？**
- [x] storage 位址空間，且作為 struct 的最後一個成員
- [ ] uniform 位址空間的任意位置
- [ ] 作為函式參數直接傳遞

> 解析：長度由緩衝區大小決定，故僅限 storage 結構的最後欄位，並以 `arrayLength()` 取得個數。

**9. 使用 double／triple buffering 的主要目的是什麼？**
- [x] 避免 CPU 覆寫 GPU 仍在讀取的 uniform 資料
- [ ] 減少程式碼行數
- [ ] 提高單一緩衝區的對齊倍數

> 解析：多份槽位輪替讓 CPU 與 GPU 各用不同記憶體，消除非同步執行造成的資料競爭。

**10. `setBindGroup` 使用動態偏移時，偏移值必須滿足何種對齊？**
- [x] `minUniformBufferOffsetAlignment`（預設 256）的倍數
- [ ] 4 的倍數
- [ ] 沒有任何限制

> 解析：動態偏移受硬體對齊約束，必須是 `minUniformBufferOffsetAlignment` 的倍數（預設 256），與 `writeBuffer` 的 4-byte 要求不同。
:::
