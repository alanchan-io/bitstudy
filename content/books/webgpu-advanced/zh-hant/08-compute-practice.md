---
title: '計算著色器實戰'
order: 8
level: 3
minutes: 20
summary: '把計算著色器用到真實任務：以共享記憶體實作卷積與模糊、以平行前綴和與歸約匯整資料、用 ping-pong 緩衝區更新粒子狀態，並辨識競態條件與記憶體屏障的正確使用時機。'
---

:::note[📌 本章重點]
第 7 章讓第一個 GPU 向量加法跑了起來，本章則把計算思維推到四個常見場景：影像卷積如何利用 `workgroup` 共享記憶體重複使用鄰居資料，平行前綴和與歸約如何在數個 step 內完成總和與前綴，粒子模擬為何需要 ping-pong 緩衝區，以及競態條件與 `workgroupBarrier`／儲存屏障該怎麼正確擺放。讀完你會具備把序列演算法改寫成 GPU 平行演算法的基本功。
:::

## 8-1 影像後製：卷積與模糊

**卷積（convolution）** 是影像後製的核心操作：對每個輸出像素，取周圍一小塊鄰居（kernel）、分別乘上權重再相加。高斯模糊、銳化、邊緣偵測本質上都是不同的卷積核。若每個執行緒都直接從全域記憶體讀取整塊 3×3 或 5×5 鄰域，相鄰執行緒讀到的資料大量重疊，會把昂貴的全域頻寬浪費在重複讀取上。

解法是利用 **`var<workgroup>` 共享記憶體**：一個 64×1 或 8×8 的 workgroup 先合作把「含邊界光環（halo）」的輸入區塊載入共享記憶體，呼叫 `workgroupBarrier()` 等所有人都寫完，再各自從共享記憶體讀取卷積所需的鄰域。共享記憶體的延遲遠低於全域記憶體，且同一區塊只從全域讀一次，對 5×5 以上的 kernel 尤為划算。

| 實作方式 | 全域讀取次數（3×3，每像素） | 優點 | 缺點 |
| --- | --- | --- | --- |
| 直接全域取樣 | 9 | 程式最簡單，無需同步 | 頻寬浪費大，大 kernel 時很慢 |
| 共享記憶體 + halo | 約 1（含邊界分攤） | 重複資料留在 workgroup 內 | 需處理屏障與邊界索引 |
| 可分離兩次一維卷積 | 3 + 3 = 6（或共享記憶體後更低） | 高斯模糊可從 O(k²) 降為 O(2k) | 需兩次 pass 與中繼紋理 |

下面的 WGSL 示範以 64 個 invocation 合作載入 66 個 float（左右各一格 halo），再計算一維 3-tap 模糊；請特別注意 `global_id` 與 `local_id` 的對應，以及 barrier 前後不可混用讀寫：

```wgsl
@group(0) @binding(0) var<storage, read> src: array<f32>;
@group(0) @binding(1) var<storage, read_write> dst: array<f32>;
const WG: u32 = 64u;
var<workgroup> tile: array<f32, 66>;

@compute @workgroup_size(64)
fn blur1d(@builtin(global_invocation_id) gid: vec3u,
          @builtin(local_invocation_id) lid: vec3u,
          @builtin(workgroup_id) wid: vec3u) {
  let base = wid.x * WG;
  let i = lid.x;
  // Load center and one halo element on each side
  tile[i + 1u] = src[min(base + i, arrayLength(&src) - 1u)];
  if (i == 0u) {
    tile[0] = src[base > 0u ? base - 1u : 0u];
  }
  if (i == WG - 1u) {
    tile[WG + 1u] = src[min(base + WG, arrayLength(&src) - 1u)];
  }
  workgroupBarrier();

  let g = base + i;
  if (g < arrayLength(&dst)) {
    dst[g] = 0.25 * tile[i] + 0.5 * tile[i + 1u] + 0.25 * tile[i + 2u];
  }
}
```

二維模糊可先做水平 pass、再做垂直 pass（**可分離卷積**），把 `O(k²)` 降為 `O(2k)`；若資料是 `GPUTexture`，也可直接用 `textureLoad` 搭配 `var<workgroup>` 的 `array<vec4f, ...>`，並在載入時做好座標邊界裁剪（clamp-to-edge 或 wrap）。

:::tip[💡 小技巧]
設計 halo 寬度時，直接等於卷積半徑 `r`（3×3 用 1、5×5 用 2）。先算出共享陣列大小 `WG + 2r`，再檢查第一個與最後幾個 invocation 是否把左右光環補齊，就不容易漏掉邊界像素。
:::

:::warning[⚠️ 常見錯誤]
忘了在共享記憶體寫入後呼叫 `workgroupBarrier()` 就開始讀取，會讀到未定義的舊資料；反過來，在 barrier 之後又修改共享記憶體、卻沒有第二道 barrier 就讓別人讀取，同樣會產生競態。另一個常見錯誤是直接用 `global_id.x` 索引共享陣列，忘記換成 `local_id.x`。
:::

:::example[📝 例題 1：為 5×5 卷積算出共享記憶體大小]
**題目**：一個 8×8 的 workgroup 要計算 5×5 高斯模糊，使用二維共享視窗並在 x、y 兩方向各留半徑 2 的 halo。請算出共享陣列的維度與總元素數（以 vec4f 計），並說明由哪些 invocation 負責載入邊界。

**步驟**：

1. 每個 workgroup 負責 8×8 輸出，halo 半徑 r = 2。
2. 共享視窗維度為 `(8 + 2×2) × (8 + 2×2) = 12 × 12 = 144` 個元素。
3. 64 個 invocation 需分多次迴圈載入：例如每個 invocation 以 `for (var y = lid.y; y < 12; y += 8)` 與 `for (var x = lid.x; x < 12; x += 8)` 分攤 144 筆。
4. 全域座標以 `base + (x - 2)` 計算，並以 `clamp` 限制在影像範圍內，避免越界讀取。

**解答**：共享陣列需 `array<vec4f, 144>`（或 `array<vec4f, 12 * 12>`），由 64 個 invocation 透過步長 8 的二維迴圈合作填滿；所有邊界都記得 `clamp` 到 `[0, width-1]` 與 `[0, height-1]`，載入完成後呼叫一次 `workgroupBarrier()` 才開始卷積。
:::

:::example[📝 例題 2：為何模糊結果右邊一列總是錯的]
**題目**：開發者實作前述 1D 模糊時，中間像素都正確，但每個 workgroup 的最後一個輸出偏暗，且下一個 workgroup 的第一個輸出也異常。檢查發現只載入了 `tile[i + 1]`，沒有補左右 halo。請解釋原因並給出修正。

**步驟**：

1. 第 63 個 invocation 計算 `tile[63]` 時需要 `tile[64]`（右鄰居），但沒有人寫入該位置。
2. 第 0 個 invocation 的左鄰居 `tile[0]` 同樣未初始化。
3. 修正：由 `i == 0` 載入 `tile[0]`，由 `i == WG - 1` 載入 `tile[WG + 1]`，並在三者都寫完後才 `workgroupBarrier()`。
4. 別忘了全域索引要 `clamp`，避免最後一個 workgroup 讀過陣列尾端。

**解答**：缺少 halo 讓 workgroup 邊界讀到未初始化共享記憶體，所以「每 64 個像素的接縫處」出錯。補上左右各一格的 halo 載入，並確保 barrier 在全部寫入之後，接縫便會消失。
:::

:::quiz[🧠 小測 8-1]
**1. 在卷積中使用 `var<workgroup>` 共享記憶體的主要目的是什麼？**
- [x] 讓相鄰執行緒重複使用的鄰域資料只從全域記憶體讀一次
- [ ] 取代暫存器，讓每個執行緒少用變數
- [ ] 自動完成影像邊界裁剪

> 解析：共享記憶體把重疊的鄰域留在 workgroup 內，大幅降低全域頻寬消耗。

**2. `workgroupBarrier()` 應該放在哪裡？**
- [x] 所有 invocation 寫完共享記憶體之後、任何 invocation 讀取之前
- [ ] 每個執行緒各自讀寫共享記憶體之前
- [ ] kernel 結束之後，可加可不加

> 解析：屏障保證同組所有 invocation 都完成寫入，後續讀取才不會拿到未定義資料。

**3. 5×5 卷積、8×8 workgroup 的二維 halo 共享視窗大小為何？**
- [x] 12 × 12
- [ ] 8 × 8
- [ ] 10 × 10

> 解析：半徑 r = 2，兩側各加 2，故 `(8 + 4) × (8 + 4) = 12 × 12`。
:::

## 8-2 平行前綴和與歸約

**歸約（reduction）** 是把一整排資料合成一個結果，例如求總和、最大值或最小值；**前綴和（prefix sum／scan）** 則是為每個位置 i 算出 `out[i] = src[0] + ... + src[i]`。兩者都是平行演算法的重要積木，適用於總計、直方圖、壓縮（stream compaction）與排序前置處理。

最直接但沒有效率的做法是讓一個執行緒跑 for 迴圈把 N 筆加完，GPU 只用到一個核心。平行歸約則採「成對合併」：第一輪相鄰兩兩相加，得到 N/2 筆；第二輪再兩兩相加，得到 N/4 筆……只需 `log₂N` 輪。每個 workgroup 通常在共享記憶體內完成局部歸約，再把每個 workgroup 的結果寫到全域，由第二個 pass 或單一 workgroup 合併成最終答案。

| 規模 | 序列做法 | 平行歸約／掃描 | 適用時機 |
| --- | --- | --- | --- |
| 總和／最大值 | O(N)，1 個執行緒 | O(N/P + log P)，P 個執行緒 | 任何長度的統計 |
| 包含式前綴和 | O(N) | Blelloch／Hillis–Steele，約 2N 工作量、O(log N) 深度 | 壓縮、配置偏移 |
| 排除式前綴和 | O(N) | 同上，輸出右移一格 | 決定每個元素的寫入位置 |
| 直方圖 | O(N) | 每 workgroup 私有桶 + 原子加 | 影像統計、排序 |

**Hillis–Steele 包含式掃描** 的觀念很單純：第 `offset = 1, 2, 4, ...` 輪，每個位置 i 把 `src[i - offset]` 加進來，但必須先將該輪的輸入讀完再寫出，因此需要**雙緩衝**（兩個共享陣列交替），或 synchronized 的讀寫分離，否則會用到本輪已更新的值而算錯。Blelloch 掃描則先做「上掃（reduce）」再做「下掃（down-sweep）」，工作量約為 Hillis–Steele 的一半，適合大陣列。

下面的 WGSL 示範在單一 workgroup 內以 Hillis–Steele 計算 64 筆的包含式前綴和，使用兩個共享陣列避免讀寫衝突：

```wgsl
@group(0) @binding(0) var<storage, read> src: array<u32>;
@group(0) @binding(1) var<storage, read_write> dst: array<u32>;
var<workgroup> a: array<u32, 64>;
var<workgroup> b: array<u32, 64>;

@compute @workgroup_size(64)
fn scan64(@builtin(local_invocation_id) lid: vec3u,
          @builtin(workgroup_id) wid: vec3u) {
  let i = lid.x;
  let g = wid.x * 64u + i;
  a[i] = src[g];
  workgroupBarrier();

  var offset = 1u;
  loop {
    if (offset >= 64u) { break; }
    if (i >= offset) {
      b[i] = a[i] + a[i - offset];
    } else {
      b[i] = a[i];
    }
    workgroupBarrier();
    a[i] = b[i];
    workgroupBarrier();
    offset = offset * 2u;
  }
  dst[g] = a[i];
}
```

若資料超過一個 workgroup 能處理的範圍，可採「兩層掃描」：第一個 pass 讓每個 workgroup 各自算出局部總和與局部前綴和；第二個 pass 對局部總和做掃描，得到每個區塊的基底偏移；第三個 pass 把基底偏移加到各區塊的局部前綴和上。這正是 stream compaction（把符合條件的元素緊密排到陣列前段）的標準做法。

:::tip[💡 小技巧]
除錯前綴和時，先餵入全部為 1 的陣列：包含式掃描的輸出應該是 `1, 2, 3, ..., N`。只要某一輪的 barrier 放錯位置，這組測試會立刻在 `offset = 2` 之後爆出錯誤數字。
:::

:::warning[⚠️ 常見錯誤]
在 Hillis–Steele 掃描中直接「讀 `a[i - offset]`、寫回 `a[i]`」而不使用雙緩衝或同步，會讓同一輪較早完成的執行緒讀到已被更新的值，得到完全錯誤的前綴。另一個錯誤是忘記在最後一輪之後把結果寫回全域緩衝區。
:::

:::example[📝 例題 1：手算 8 筆資料的包含式前綴和]
**題目**：輸入 `src = [1, 2, 3, 4, 5, 6, 7, 8]`，請寫出 Hillis–Steele 掃描在 `offset = 1, 2, 4` 三輪後的陣列內容，並確認最終結果。

**步驟**：

1. 初始：`[1, 2, 3, 4, 5, 6, 7, 8]`。
2. `offset = 1`：每項加上前一項 → `[1, 3, 5, 7, 9, 11, 13, 15]`。
3. `offset = 2`：每項加上前兩項 → `[1, 3, 6, 10, 14, 18, 22, 26]`。
4. `offset = 4`：每項加上前四項 → `[1, 3, 6, 10, 15, 21, 28, 36]`。

**解答**：最終包含式前綴和為 `[1, 3, 6, 10, 15, 21, 28, 36]`，與序列累加一致。若需要排除式前綴和（每個元素前面所有元素的總和），則將結果右移一格並補 0，得 `[0, 1, 3, 6, 10, 15, 21, 28]`。
:::

:::example[📝 例題 2：用前綴和做 stream compaction]
**題目**：有一個長度 8 的陣列 `[3, 0, 5, 0, 0, 7, 2, 0]`，想把所有非零元素緊密移到前段並保持原有順序。請說明排除式前綴和如何幫你決定每個非零元素的寫入位置。

**步驟**：

1. 先把非零轉為 1、零轉為 0，得到 mask `[1, 0, 1, 0, 0, 1, 1, 0]`。
2. 對 mask 做排除式前綴和，得到位置 `[0, 1, 1, 2, 2, 2, 3, 4]`（零項的位置無意義）。
3. 對每個 `mask[i] == 1` 的元素，將 `src[i]` 寫到 `dst[positions[i]]`。
4. 寫出結果：`dst[0]=3, dst[1]=5, dst[2]=7, dst[3]=2`，有效長度為 mask 的總和 4。

**解答**：排除式前綴和直接給出「前面有幾個非零元素」，也就是該元素在緊密陣列中的索引。這個技巧廣泛用於粒子過濾、剔除不可見物件與稀疏資料壓縮，而且完全不需要原子操作。
:::

:::quiz[🧠 小測 8-2]
**1. 平行歸約需要的輪數約為何？**
- [x] O(log N)
- [ ] O(N)
- [ ] O(N²)

> 解析：每輪把資料量減半，因此只需約 log₂N 輪即可完成總和或最大值。

**2. Hillis–Steele 掃描為何需要雙緩衝或讀寫同步？**
- [x] 避免同一輪已更新的值被其他執行緒當成舊值讀取
- [ ] 因為 WGSL 不允許使用共享記憶體
- [ ] 為了把資料型別從 u32 轉成 f32

> 解析：掃描的每一輪必須使用上一輪的完整快照；若就地讀寫，會產生順序相依的錯誤結果。

**3. 排除式前綴和在 stream compaction 中用來做什麼？**
- [x] 計算每個保留元素在緊密輸出陣列中的寫入位置
- [ ] 隨機打亂元素順序
- [ ] 取代深度測試

> 解析：排除式前綴和等於「前面保留了多少元素」，正好是目標索引，且不需原子加。
:::

## 8-3 粒子模擬與狀態更新

粒子系統是典型的**狀態相依**計算：第 t 幀的位置必須由第 t−1 幀的位置與速度推導而來。若直接讓計算著色器「讀寫同一個緩衝區」，不同 invocation 可能讀到別人已改寫的新值，造成更新順序不一致，結果每次執行都不同。標準解法是 **ping-pong 緩衝區**：準備兩個格式相同的 storage buffer，目前 pass 從 A 讀、寫到 B；下一個 pass 反過來從 B 讀、寫到 A，交換角色即可。

每個粒子通常包含 `pos: vec2f`、`vel: vec2f`、`life: f32` 等欄位；為了對齊與存取效率，WGSL 的 `struct` 大小會遵守對齊規則（例如 `vec2f` 需 8 位元組對齊、`vec4f` 需 16 位元組），在 JS 端配置 `Float32Array` 時要以相同的步幅填入，並在兩邊共用同一份欄位定義。更新步驟包含：依速度積分位置、套用重力或渦流等外力、衰減壽命、碰到邊界時反彈或重生，最後把新狀態寫入輸出緩衝區。

若粒子之間需要彼此影響（例如碰撞或羣聚），就不能只靠單純 ping-pong：最接近的 neighbors 查詢需要空間雜湊或格子分桶（spatial hashing），通常搭配 `atomicAdd` 統計每格粒子數，再分 pass 處理；代價高得多，因此多數即時粒子效果只與力場互動，不做全對全計算。

| 項目 | 做法 | 考量 |
| --- | --- | --- |
| 狀態儲存 | 兩個 storage buffer（ping-pong） | 避免同幀讀寫同一緩衝區 |
| 積分方法 | 歐拉法 `p += v * dt` | 簡單快速；dt 過大會不穩定 |
| 外力 | 重力、風、渦流、阻尼 | 儘量以封閉公式表示，避免分支 |
| 壽命與重生 | `life -= dt`；歸零時重置 | 可用 `select` 減少分支發散 |
| 粒子間互動 | 空間分桶 + 多 pass | 成本高，僅在必要時使用 |
| 渲染 | 頂點著色器以 `@builtin(vertex_index)` 讀粒子緩衝區 | 資料留在 GPU，不必回傳 CPU |

下面的 WGSL 示範以 ping-pong 更新 2D 粒子，並在生命歸零時重生到隨機位置；`storage` 的 `read` 與 `read_write` 分別綁定到不同緩衝區，由 JS 端每幀交換 bind group：

```wgsl
struct Particle {
  pos: vec2f,
  vel: vec2f,
  life: f32,
  seed: f32,
};
@group(0) @binding(0) var<storage, read> src: array<Particle>;
@group(0) @binding(1) var<storage, read_write> dst: array<Particle>;
@group(0) @binding(2) var<uniform> sim: vec4f; // dt, gravity, drag, time

fn hash(x: f32) -> f32 {
  return fract(sin(x * 12.9898 + sim.w) * 43758.5453);
}

@compute @workgroup_size(64)
fn update(@builtin(global_invocation_id) gid: vec3u) {
  let i = gid.x;
  if (i >= arrayLength(&src)) { return; }
  var p = src[i];
  let dt = sim.x;
  p.vel.y = p.vel.y + sim.y * dt;             // gravity
  p.vel = p.vel * (1.0 - sim.z * dt);          // drag
  p.pos = p.pos + p.vel * dt;                  // integrate
  p.life = p.life - dt;

  // Wrap around the screen; respawn when life expires
  p.pos = select(p.pos, vec2f(-1.0, hash(p.seed)), p.pos.x > 1.0);
  let respawn = p.life <= 0.0;
  if (respawn) {
    p.pos = vec2f(-1.0, hash(p.seed + sim.w) * 2.0 - 1.0);
    p.vel = vec2f(0.4 + hash(p.seed + 1.0) * 0.8, 0.0);
    p.life = 1.0 + hash(p.seed + 2.0) * 2.0;
  }
  dst[i] = p;
}
```

在 JS 端，每幀建立兩個 bind group（A→B 與 B→A）並交替使用；若計算 pass 與渲染 pass 放在同一個 command encoder 中，渲染可以直接讀取剛寫好的目的緩衝區，完全不需要 `mapAsync` 把粒子資料拉回 CPU。

:::tip[💡 小技巧]
讓粒子 struct 的欄位自然對齊到 16 位元組倍數（例如 `vec2f pos, vec2f vel, vec2f extra`），可避免 WGSL 隱藏 padding 與 JS `Float32Array` 步幅不一致的除錯噩夢；定義一份共用常數 `FLOATS_PER_PARTICLE` 供兩端使用。
:::

:::warning[⚠️ 常見錯誤]
把同一個緩衝區同時綁定為 `var<storage, read>` 與 `var<storage, read_write>`，以為「讀完再寫」就安全。WebGPU 不允許同一 pass 中對同一緩衝區既有讀又有寫的別名；必須使用兩個不同緩衝區並以 ping-pong 交替。另外，忘了在 JS 端交換 bind group，會讓粒子永遠從同一份初始狀態重算。
:::

:::example[📝 例題 1：設計 ping-pong 的幀流程]
**題目**：有 A、B 兩個粒子緩衝區，初始資料在 A。請寫出前三幀的讀寫方向與 bind group 選擇，並說明何時可以讓渲染 pass 讀取最新粒子。

**步驟**：

1. 幀 1：計算 pass 綁定 `src = A`、`dst = B`，寫出 B；同一 encoder 接續的渲染 pass 讀 B。
2. 幀 2：交換角色，計算 pass 綁定 `src = B`、`dst = A`，寫出 A；渲染 pass 讀 A。
3. 幀 3：再交換，計算 pass 綁定 `src = A`、`dst = B`；渲染 pass 讀 B。
4. 只要計算與渲染在同一個 `GPUCommandBuffer` 中依序提交，GPU 會保證前者完成後才執行後者。

**解答**：讀寫方向依序為 A→B、B→A、A→B，每幀交換 bind group；渲染 pass 一律讀取「本幀計算的 dst」，無須等待 CPU，也無須 `mapAsync`。
:::

:::example[📝 例題 2：粒子穿出畫面沒有重生]
**題目**：開發者發現粒子飛出右側後消失不見，卻永遠不重生。檢查程式碼發現 `p.life` 只在 `p.pos.x > 1.0` 時被設為 0，但下一行又立刻用 `p.life` 判斷重生，且忘記把 `p.life` 扣掉 `dt`。請指出問題並修正。

**步驟**：

1. 缺少 `p.life = p.life - dt`，壽命永遠不會自然到期。
2. 邊界條件只把 `life` 設為 0，但若重生判斷寫在更新前，會慢一幀；應先更新生命再統一判斷。
3. 統一在最後以 `if (p.life <= 0.0 || p.pos.x > 1.0)` 重生並重設 `pos`、`vel`、`life`。
4. 用 `hash(p.seed + sim.w)` 讓不同粒子、不同幀的重生位置有變化。

**解答**：補上壽命衰減並把「越界」與「壽命耗盡」合併到同一個重生分支，重設位置、速度與壽命；如此粒子便會在畫面內持續循環，不會消失。
:::

:::quiz[🧠 小測 8-3]
**1. 為什麼粒子更新需要 ping-pong 緩衝區？**
- [x] 避免同一 pass 中對同一緩衝區同時讀寫造成未定義結果
- [ ] 為了讓粒子數加倍
- [ ] 因為 WGSL 不支援 `vec2f`

> 解析：狀態相依的更新必須讀取上一幀快照，寫入另一個緩衝區，下一幀再交換角色。

**2. 在計算與渲染都於 GPU 上進行時，是否需要每幀 `mapAsync` 把粒子讀回 CPU？**
- [x] 不需要，同一 command buffer 內渲染可直接讀取計算輸出
- [ ] 需要，否則渲染看不到新位置
- [ ] 只有在粒子數小於 64 時才需要

> 解析：資料全程留在 GPU，避免昂貴的 CPU↔GPU 往返。

**3. 若粒子之間需要碰撞或羣聚互動，通常還需要什麼？**
- [x] 空間分桶／雜湊與多 pass 查詢鄰居
- [ ] 把 `workgroup_size` 調成 1
- [ ] 關閉 ping-pong，直接原地修改

> 解析：全對全互動成本為 O(N²)，實務上以空間分桶縮小鄰居範圍，並配合額外 pass 統計。
:::

## 8-4 競態條件與記憶體屏障

平行計算最難察覺的錯誤往往不是語法，而是**競態條件（race condition）**：兩個以上 invocation 同時存取同一記憶體位置，且至少一個在寫入，結果便取決於排程順序。最典型的例子是多個執行緒同時對同一全域計數器做 `counter += 1`；這不是原子操作，實際上會被拆成「讀、加、寫」，若同時執行，多筆遞增可能遺失。

WebGPU/WGSL 提供三種層級的同步工具：

1. **`workgroupBarrier()`**：同步同一 workgroup 內的所有 invocation，並保證屏障前的共享記憶體讀寫對屏障後可見；不同 workgroup 之間彼此不等待。
2. **`storageBarrier()`**：保證同一 workgroup 內對 `var<storage>` 的讀寫順序與可見性，常與 `workgroupBarrier()` 搭配（WGSL 亦有 `workgroupUniformLoad` 等工具）。
3. **`atomic<T>`**：`atomicAdd`、`atomicMin`、`atomicMax`、`atomicCompareExchangeWeak` 等對單一 32 位元整數提供硬體原子性，可跨 workgroup 運作，適合全域直方圖、配置計數與任務佇列。

| 情境 | 正確工具 | 說明 |
| --- | --- | --- |
| 同 workgroup 共享記憶體寫完後再讀 | `workgroupBarrier()` | 最常見，用於卷積、歸約、掃描 |
| 同 workgroup storage buffer 讀寫排序 | `storageBarrier()` | 確保 storage 讀寫可見性 |
| 跨 workgroup 遞增全域計數器 | `atomicAdd(&counter, 1u)` | 唯一能安全跨組修改共享位置的方式 |
| 阻止其他 invocation 讀取尚未寫完的暫存 | 屏障 + 分 pass | 單一 barrier 無法跨 workgroup |
| 兩個 pass 之間的資料相依 | 不同 compute pass／command encoder | GPU 保證 pass 依序執行 |

下面的 WGSL 示範以 `atomicAdd` 統計符合條件的粒子數，並取得每個粒子的緊密寫入位置：

```wgsl
@group(0) @binding(0) var<storage, read> src: array<f32>;
@group(0) @binding(1) var<storage, read_write> dst: array<f32>;
@group(0) @binding(2) var<storage, read_write> count: atomic<u32>;

@compute @workgroup_size(64)
fn compact(@builtin(global_invocation_id) gid: vec3u) {
  let i = gid.x;
  if (i >= arrayLength(&src)) { return; }
  let value = src[i];
  if (value > 0.0) {
    let slot = atomicAdd(&count, 1u);
    dst[slot] = value;
  }
}
```

請留意：`atomicAdd` 回傳的是**加法前**的舊值，正好可當作唯一且不重複的寫入索引；但因為排程順序不固定，輸出陣列中符合要求元素的**相對順序並不保證與輸入一致**。若必須保持順序，就該改用 8-2 的排除式前綴和。另一個關鍵限制是 **barrier 不可放在非均勻控制流中**：若 `if` 只有部分 invocation 進入並呼叫 `workgroupBarrier()`，其他 invocation 永久等待，程式會掛起或觸發驗證錯誤；屏障必須讓 workgroup 內所有 invocation 都抵達。

:::tip[💡 小技巧]
遇到「結果偶爾不對、重跑又正常」的計算 bug，先假設是競態：檢查是否有未加屏障的共享記憶體讀寫、是否有非原子的 `+=` 指向同一位置，以及 barrier 是否落在只有部分執行緒會走的分支裡。
:::

:::warning[⚠️ 常見錯誤]
以為 `workgroupBarrier()` 能同步「不同 workgroup」對全域緩衝區的寫入。它只作用於同一 workgroup；跨 workgroup 的資料相依必須拆成不同 compute pass，或改用 atomic 操作。另一個錯誤是對 `atomic<u32>` 直接做 `count = count + 1u`，繞過原子指令，讓保護完全失效。
:::

:::example[📝 例題 1：找出遺失的遞增]
**題目**：一個長度 10000 的陣列全部初始化為 1，開 10000 個 invocation 各自執行 `total = total + 1u;`（`total` 是 `var<storage, read_write> total: u32`），但讀回的結果時常是 9xxx 而非 10000。請解釋原因並修正。

**步驟**：

1. `total = total + 1u` 會被編譯成讀取、加法、寫回三步，不是原子操作。
2. 多個 invocation 同時讀到同一舊值，各自加 1 後又寫回相同新值，造成遺失更新（lost update）。
3. 把 `total` 宣告為 `var<storage, read_write> total: atomic<u32>`，並改用 `atomicAdd(&total, 1u)`。
4. 若需讀取最終值，在另一個 pass 或 `atomicLoad(&total)` 取得。

**解答**：這是典型競態。改用 `atomic<u32>` 與 `atomicAdd` 後，硬體保證每次遞增不可分割，10000 個 invocation 必定得到 10000。若遞增頻率極高造成原子熱點，可先在各 workgroup 內用共享字元 atomic 或局部歸約，再將每組結果合併一次。
:::

:::example[📝 例題 2：屏障放在 if 裡面導致當機]
**題目**：某段計算著色器寫成 `if (i < 32u) { tile[i] = src[i]; workgroupBarrier(); }`（workgroup_size 為 64），執行時整個 GPU 掛住。請指出問題並改寫。

**步驟**：

1. `workgroupBarrier()` 要求同一 workgroup 全部 64 個 invocation 都抵達；此處只有前 32 個會進去，後 32 個永遠不呼叫屏障。
2. 將寫入與屏障分離：讓所有 invocation 都執行到屏障，但只有符合條件者寫入共享記憶體。
3. 改寫為：`if (i < 32u) { tile[i] = src[i]; } workgroupBarrier();`。
4. 若後續讀取也需條件，同樣把所有屏障放在均勻控制流（uniform control flow）中。

**解答**：把 `workgroupBarrier()` 移出 `if` 區塊，讓 64 個 invocation 全數通過屏障；條件只保護資料寫入，不保護同步點。記住一條鐵律：**屏障必須對 workgroup 內所有執行緒可達**。
:::

:::quiz[🧠 小測 8-4]
**1. 多個 workgroup 要共同遞增一個全域計數器，應使用什麼？**
- [x] `atomicAdd` 搭配 `atomic<u32>`
- [ ] `workgroupBarrier()`
- [ ] 普通的 `counter = counter + 1u`

> 解析：`workgroupBarrier()` 不跨 workgroup，普通加法非原子；只有 atomic 指令能在跨組並行下保證不遺失更新。

**2. 關於 `workgroupBarrier()` 的放置，下列何者正確？**
- [x] 必須讓 workgroup 內所有 invocation 都能抵達，不可只放在部分執行緒會執行的分支中
- [ ] 放在任意 `if` 內都沒關係
- [ ] 每個 workgroup 只需一個 invocation 呼叫即可

> 解析：屏障是集體同步點，若部分執行緒永遠不抵達，其他執行緒會無限期等待。

**3. `atomicAdd(&count, 1u)` 的回傳值是？**
- [x] 加法執行前的舊值，可作為唯一寫入索引
- [ ] 加法後的新值
- [ ] 布林值，表示是否成功

> 解析：WGSL 的 `atomicAdd` 回傳舊值，因此每個 invocation 會拿到互不重複的槽位，但順序不保證與輸入一致。
:::

:::try[🧪 試試看]
把第 7 章的向量加法改成 Gaussian 1D 模糊：先以直接全域取樣寫出 3-tap 版本並記錄耗時，再改用 `var<workgroup>` 共享記憶體與 halo 重寫，比較兩者在同一份 1MB 資料上的執行時間。接著把 `workgroupBarrier()` 刻意移到 `if (lid.x == 0u)` 內，觀察 裝置回報的錯誤，再移回均勻控制流。
:::

:::challenge[🔥 挑戰題]
實作一段「符合條件元素壓縮」的計算著色器兩次：第一次用 `atomicAdd` 取得寫入位置，第二次用 8-2 的排除式前綴和。對同一份 4096 筆資料驗證兩者輸出集合相同，並比較順序是否一致；再刻意把 `atomic<u32>` 改回普通 `u32` 遞增，重跑多次，記錄結果如何隨排程波動，寫下你對競態與屏障的觀察。
:::

:::key[🔑 名詞卡]
**卷積（convolution）**：以鄰居加權平均計算輸出像素的操作。**光環（halo）**：workgroup 為了卷積而在共享視窗外多載入的邊界資料。**可分離卷積**：將二維卷積拆成水平與垂直兩次一維卷積。**歸約（reduction）**：將陣列合成單一結果（總和、最大值）。**前綴和（prefix sum／scan）**：計算每個位置之前所有元素總和的操作。**包含式／排除式掃描**：包含或不包含目前位置的前綴和。**stream compaction**：將符合條件的元素緊密排到前段。**ping-pong 緩衝區**：兩個交替作為讀／寫的緩衝區，用於狀態相依模擬。**競態條件（race condition）**：多個執行緒未同步地存取同一位置且至少一筆為寫入。**`workgroupBarrier()`**：workgroup 內的集體同步點。**`storageBarrier()`**：確保 storage buffer 讀寫可見性的屏障。**`atomicAdd`**：不可分割的原子遞增，回傳舊值。
:::

:::exam[🏆 大測：第 8 章]
**1. 卷積使用共享記憶體的主要好處是？**
- [x] 讓重疊的鄰域資料只從全域記憶體讀取一次
- [ ] 讓片元著色器自動變快
- [ ] 省去所有邊界處理

> 解析：共享記憶體把 workgroup 內重複使用的鄰域留在片上，降低全域頻寬消耗。

**2. 3×3 卷積所需的一維 halo 寬度（單側）為何？**
- [x] 1
- [ ] 2
- [ ] 3

> 解析：半徑為 `(3-1)/2 = 1`，左右各多載入一格。

**3. 平行歸約的輪數複雜度為？**
- [x] O(log N)
- [ ] O(N)
- [ ] O(N log N)

> 解析：每輪資料量減半，故約 log₂N 輪。

**4. Hillis–Steele 包含式掃描中，為什麼需要雙緩衝？**
- [x] 避免同輪已更新的值被其他 invocation 當成舊值讀取
- [ ] 因為共享記憶體容量不足
- [ ] 為了支援 atomic 操作

> 解析：每輪必須讀取上一輪的完整快照，就地讀寫會破壞同步性。

**5. 粒子模擬使用 ping-pong 緩衝區的原因為何？**
- [x] 避免同一 pass 中讀寫同一緩衝區造成未定義結果
- [ ] 為了讓粒子可以跨 workgroup 通訊
- [ ] 為了壓縮粒子資料

> 解析：狀態更新需要讀上一幀、寫下一幀，兩個緩衝區交替即可保證安全。

**6. 計算與渲染都在 GPU 上時，是否需要每幀 `mapAsync` 讀回粒子？**
- [x] 不需要，同一 command buffer 內可直接銜接
- [ ] 需要，否則計算結果不會生效
- [ ] 只有粒子數超過 1024 才需要

> 解析：資料留在 GPU，避免昂貴的主機往返。

**7. 跨 workgroup 遞增全域計數器，正確做法是？**
- [x] 使用 `atomic<u32>` 與 `atomicAdd`
- [ ] 呼叫 `workgroupBarrier()`
- [ ] 提高 `workgroup_size`

> 解析：屏障僅作用於同 workgroup；跨組共享寫入必須靠原子操作。

**8. `workgroupBarrier()` 可以放在哪裡？**
- [x]workgroup 內所有 invocation 都會抵達的均勻控制流中
- [ ] 只有部分執行緒進入的 `if` 中
- [ ] 迴圈中次數因執行緒而異的位置

> 解析：屏障是集體同步點，路徑不一致會造成等待或驗證錯誤。

**9. `atomicAdd(&count, 1u)` 回傳什麼？**
- [x] 加法前的舊值
- [ ] 加法後的新值
- [ ] 操作是否成功的旗標

> 解析：回傳舊值可作為唯一寫入槽位，但順序不保證與輸入一致。

**10. 需要保持輸入順序的 stream compaction，應改用哪種技術？**
- [x] 排除式前綴和決定寫入位置
- [ ] 更多 `atomicAdd`
- [ ] 關閉所有屏障

> 解析：排除式前綴和等於「前方保留元素數」，能給出保持順序的目標索引。
:::
