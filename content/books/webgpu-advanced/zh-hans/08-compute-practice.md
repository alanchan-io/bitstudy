---
title: '计算着色器实战'
order: 8
level: 3
minutes: 20
summary: '把计算着色器用到真实任务：以共享记忆体实作卷积与模糊、以并行前缀和与归约汇整资料、用 ping-pong 缓冲区更新粒子状态，并辨识竞态条件与记忆体屏障的正确使用时机。'
---

:::note[📌 本章重点]
第 7 章让第一个 GPU 向量加法跑了起来，本章则把计算思维推到四个常见场景：影像卷积如何利用 `workgroup` 共享记忆体重复使用邻居资料，并行前缀和与归约如何在数个 step 内完成总和与前缀，粒子模拟为何需要 ping-pong 缓冲区，以及竞态条件与 `workgroupBarrier`／储存屏障该怎么正确摆放。读完你会具备把序列演算法改写成 GPU 并行演算法的基本功。
:::

## 8-1 影像后制：卷积与模糊

**卷积（convolution）** 是影像后制的核心操作：对每个输出像素，取周围一小块邻居（kernel）、分别乘上权重再相加。高斯模糊、锐化、边缘侦测本质上都是不同的卷积核。若每个执行绪都直接从全域记忆体读取整块 3×3 或 5×5 邻域，相邻执行绪读到的资料大量重叠，会把昂贵的全域频宽浪费在重复读取上。

解法是利用 **`var<workgroup>` 共享记忆体**：一个 64×1 或 8×8 的 workgroup 先合作把「含边界光环（halo）」的输入区块载入共享记忆体，呼叫 `workgroupBarrier()` 等所有人都写完，再各自从共享记忆体读取卷积所需的邻域。共享记忆体的延迟远低于全域记忆体，且同一区块只从全域读一次，对 5×5 以上的 kernel 尤为划算。

| 实作方式 | 全域读取次数（3×3，每像素） | 优点 | 缺点 |
| --- | --- | --- | --- |
| 直接全域取样 | 9 | 程式最简单，无需同步 | 频宽浪费大，大 kernel 时很慢 |
| 共享记忆体 + halo | 约 1（含边界分摊） | 重复资料留在 workgroup 内 | 需处理屏障与边界索引 |
| 可分离两次一维卷积 | 3 + 3 = 6（或共享记忆体后更低） | 高斯模糊可从 O(k²) 降为 O(2k) | 需两次 pass 与中继纹理 |

下面的 WGSL 示范以 64 个 invocation 合作载入 66 个 float（左右各一格 halo），再计算一维 3-tap 模糊；请特别注意 `global_id` 与 `local_id` 的对应，以及 barrier 前后不可混用读写：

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

二维模糊可先做水平 pass、再做垂直 pass（**可分离卷积**），把 `O(k²)` 降为 `O(2k)`；若资料是 `GPUTexture`，也可直接用 `textureLoad` 搭配 `var<workgroup>` 的 `array<vec4f, ...>`，并在载入时做好座标边界裁剪（clamp-to-edge 或 wrap）。

:::tip[💡 小技巧]
设计 halo 宽度时，直接等于卷积半径 `r`（3×3 用 1、5×5 用 2）。先算出共享阵列大小 `WG + 2r`，再检查第一个与最后几个 invocation 是否把左右光环补齐，就不容易漏掉边界像素。
:::

:::warning[⚠️ 常见错误]
忘了在共享记忆体写入后呼叫 `workgroupBarrier()` 就开始读取，会读到未定义的旧资料；反过来，在 barrier 之后又修改共享记忆体、却没有第二道 barrier 就让别人读取，同样会产生竞态。另一个常见错误是直接用 `global_id.x` 索引共享阵列，忘记换成 `local_id.x`。
:::

:::example[📝 例题 1：为 5×5 卷积算出共享记忆体大小]
**题目**：一个 8×8 的 workgroup 要计算 5×5 高斯模糊，使用二维共享视窗并在 x、y 两方向各留半径 2 的 halo。请算出共享阵列的维度与总元素数（以 vec4f 计），并说明由哪些 invocation 负责载入边界。

**步骤**：

1. 每个 workgroup 负责 8×8 输出，halo 半径 r = 2。
2. 共享视窗维度为 `(8 + 2×2) × (8 + 2×2) = 12 × 12 = 144` 个元素。
3. 64 个 invocation 需分多次回圈载入：例如每个 invocation 以 `for (var y = lid.y; y < 12; y += 8)` 与 `for (var x = lid.x; x < 12; x += 8)` 分摊 144 笔。
4. 全域座标以 `base + (x - 2)` 计算，并以 `clamp` 限制在影像范围内，避免越界读取。

**解答**：共享阵列需 `array<vec4f, 144>`（或 `array<vec4f, 12 * 12>`），由 64 个 invocation 透过步长 8 的二维回圈合作填满；所有边界都记得 `clamp` 到 `[0, width-1]` 与 `[0, height-1]`，载入完成后呼叫一次 `workgroupBarrier()` 才开始卷积。
:::

:::example[📝 例题 2：为何模糊结果右边一列总是错的]
**题目**：开发者实作前述 1D 模糊时，中间像素都正确，但每个 workgroup 的最后一个输出偏暗，且下一个 workgroup 的第一个输出也异常。检查发现只载入了 `tile[i + 1]`，没有补左右 halo。请解释原因并给出修正。

**步骤**：

1. 第 63 个 invocation 计算 `tile[63]` 时需要 `tile[64]`（右邻居），但没有人写入该位置。
2. 第 0 个 invocation 的左邻居 `tile[0]` 同样未初始化。
3. 修正：由 `i == 0` 载入 `tile[0]`，由 `i == WG - 1` 载入 `tile[WG + 1]`，并在三者都写完后才 `workgroupBarrier()`。
4. 别忘了全域索引要 `clamp`，避免最后一个 workgroup 读过阵列尾端。

**解答**：缺少 halo 让 workgroup 边界读到未初始化共享记忆体，所以「每 64 个像素的接缝处」出错。补上左右各一格的 halo 载入，并确保 barrier 在全部写入之后，接缝便会消失。
:::

:::quiz[🧠 小测 8-1]
**1. 在卷积中使用 `var<workgroup>` 共享记忆体的主要目的是什么？**
- [x] 让相邻执行绪重复使用的邻域资料只从全域记忆体读一次
- [ ] 取代暂存器，让每个执行绪少用变数
- [ ] 自动完成影像边界裁剪

> 解析：共享记忆体把重叠的邻域留在 workgroup 内，大幅降低全域频宽消耗。

**2. `workgroupBarrier()` 应该放在哪里？**
- [x] 所有 invocation 写完共享记忆体之后、任何 invocation 读取之前
- [ ] 每个执行绪各自读写共享记忆体之前
- [ ] kernel 结束之后，可加可不加

> 解析：屏障保证同组所有 invocation 都完成写入，后续读取才不会拿到未定义资料。

**3. 5×5 卷积、8×8 workgroup 的二维 halo 共享视窗大小为何？**
- [x] 12 × 12
- [ ] 8 × 8
- [ ] 10 × 10

> 解析：半径 r = 2，两侧各加 2，故 `(8 + 4) × (8 + 4) = 12 × 12`。
:::

## 8-2 并行前缀和与归约

**归约（reduction）** 是把一整排资料合成一个结果，例如求总和、最大值或最小值；**前缀和（prefix sum／scan）** 则是为每个位置 i 算出 `out[i] = src[0] + ... + src[i]`。两者都是并行演算法的重要积木，适用于总计、直方图、压缩（stream compaction）与排序前置处理。

最直接但没有效率的做法是让一个执行绪跑 for 回圈把 N 笔加完，GPU 只用到一个核心。并行归约则采「成对合并」：第一轮相邻两两相加，得到 N/2 笔；第二轮再两两相加，得到 N/4 笔……只需 `log₂N` 轮。每个 workgroup 通常在共享记忆体内完成局部归约，再把每个 workgroup 的结果写到全域，由第二个 pass 或单一 workgroup 合并成最终答案。

| 规模 | 序列做法 | 并行归约／扫描 | 适用时机 |
| --- | --- | --- | --- |
| 总和／最大值 | O(N)，1 个执行绪 | O(N/P + log P)，P 个执行绪 | 任何长度的统计 |
| 包含式前缀和 | O(N) | Blelloch／Hillis–Steele，约 2N 工作量、O(log N) 深度 | 压缩、配置偏移 |
| 排除式前缀和 | O(N) | 同上，输出右移一格 | 决定每个元素的写入位置 |
| 直方图 | O(N) | 每 workgroup 私有桶 + 原子加 | 影像统计、排序 |

**Hillis–Steele 包含式扫描** 的观念很单纯：第 `offset = 1, 2, 4, ...` 轮，每个位置 i 把 `src[i - offset]` 加进来，但必须先将该轮的输入读完再写出，因此需要**双缓冲**（两个共享阵列交替），或 synchronized 的读写分离，否则会用到本轮已更新的值而算错。Blelloch 扫描则先做「上扫（reduce）」再做「下扫（down-sweep）」，工作量约为 Hillis–Steele 的一半，适合大阵列。

下面的 WGSL 示范在单一 workgroup 内以 Hillis–Steele 计算 64 笔的包含式前缀和，使用两个共享阵列避免读写冲突：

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

若资料超过一个 workgroup 能处理的范围，可采「两层扫描」：第一个 pass 让每个 workgroup 各自算出局部总和与局部前缀和；第二个 pass 对局部总和做扫描，得到每个区块的基底偏移；第三个 pass 把基底偏移加到各区块的局部前缀和上。这正是 stream compaction（把符合条件的元素紧密排到阵列前段）的标准做法。

:::tip[💡 小技巧]
除错前缀和时，先喂入全部为 1 的阵列：包含式扫描的输出应该是 `1, 2, 3, ..., N`。只要某一轮的 barrier 放错位置，这组测试会立刻在 `offset = 2` 之后爆出错误数字。
:::

:::warning[⚠️ 常见错误]
在 Hillis–Steele 扫描中直接「读 `a[i - offset]`、写回 `a[i]`」而不使用双缓冲或同步，会让同一轮较早完成的执行绪读到已被更新的值，得到完全错误的前缀。另一个错误是忘记在最后一轮之后把结果写回全域缓冲区。
:::

:::example[📝 例题 1：手算 8 笔资料的包含式前缀和]
**题目**：输入 `src = [1, 2, 3, 4, 5, 6, 7, 8]`，请写出 Hillis–Steele 扫描在 `offset = 1, 2, 4` 三轮后的阵列内容，并确认最终结果。

**步骤**：

1. 初始：`[1, 2, 3, 4, 5, 6, 7, 8]`。
2. `offset = 1`：每项加上前一项 → `[1, 3, 5, 7, 9, 11, 13, 15]`。
3. `offset = 2`：每项加上前两项 → `[1, 3, 6, 10, 14, 18, 22, 26]`。
4. `offset = 4`：每项加上前四项 → `[1, 3, 6, 10, 15, 21, 28, 36]`。

**解答**：最终包含式前缀和为 `[1, 3, 6, 10, 15, 21, 28, 36]`，与序列累加一致。若需要排除式前缀和（每个元素前面所有元素的总和），则将结果右移一格并补 0，得 `[0, 1, 3, 6, 10, 15, 21, 28]`。
:::

:::example[📝 例题 2：用前缀和做 stream compaction]
**题目**：有一个长度 8 的阵列 `[3, 0, 5, 0, 0, 7, 2, 0]`，想把所有非零元素紧密移到前段并保持原有顺序。请说明排除式前缀和如何帮你决定每个非零元素的写入位置。

**步骤**：

1. 先把非零转为 1、零转为 0，得到 mask `[1, 0, 1, 0, 0, 1, 1, 0]`。
2. 对 mask 做排除式前缀和，得到位置 `[0, 1, 1, 2, 2, 2, 3, 4]`（零项的位置无意义）。
3. 对每个 `mask[i] == 1` 的元素，将 `src[i]` 写到 `dst[positions[i]]`。
4. 写出结果：`dst[0]=3, dst[1]=5, dst[2]=7, dst[3]=2`，有效长度为 mask 的总和 4。

**解答**：排除式前缀和直接给出「前面有几个非零元素」，也就是该元素在紧密阵列中的索引。这个技巧广泛用于粒子过滤、剔除不可见对象与稀疏资料压缩，而且完全不需要原子操作。
:::

:::quiz[🧠 小测 8-2]
**1. 并行归约需要的轮数约为何？**
- [x] O(log N)
- [ ] O(N)
- [ ] O(N²)

> 解析：每轮把资料量减半，因此只需约 log₂N 轮即可完成总和或最大值。

**2. Hillis–Steele 扫描为何需要双缓冲或读写同步？**
- [x] 避免同一轮已更新的值被其他执行绪当成旧值读取
- [ ] 因为 WGSL 不允许使用共享记忆体
- [ ] 为了把资料型别从 u32 转成 f32

> 解析：扫描的每一轮必须使用上一轮的完整快照；若就地读写，会产生顺序相依的错误结果。

**3. 排除式前缀和在 stream compaction 中用来做什么？**
- [x] 计算每个保留元素在紧密输出阵列中的写入位置
- [ ] 随机打乱元素顺序
- [ ] 取代深度测试

> 解析：排除式前缀和等于「前面保留了多少元素」，正好是目标索引，且不需原子加。
:::

## 8-3 粒子模拟与状态更新

粒子系统是典型的**状态相依**计算：第 t 帧的位置必须由第 t−1 帧的位置与速度推导而来。若直接让计算着色器「读写同一个缓冲区」，不同 invocation 可能读到别人已改写的新值，造成更新顺序不一致，结果每次执行都不同。标准解法是 **ping-pong 缓冲区**：准备两个格式相同的 storage buffer，目前 pass 从 A 读、写到 B；下一个 pass 反过来从 B 读、写到 A，交换角色即可。

每个粒子通常包含 `pos: vec2f`、`vel: vec2f`、`life: f32` 等栏位；为了对齐与存取效率，WGSL 的 `struct` 大小会遵守对齐规则（例如 `vec2f` 需 8 位元组对齐、`vec4f` 需 16 位元组），在 JS 端配置 `Float32Array` 时要以相同的步幅填入，并在两边共用同一份栏位定义。更新步骤包含：依速度积分位置、套用重力或涡流等外力、衰减寿命、碰到边界时反弹或重生，最后把新状态写入输出缓冲区。

若粒子之间需要彼此影响（例如碰撞或群聚），就不能只靠单纯 ping-pong：最接近的 neighbors 查询需要空间杂凑或格子分桶（spatial hashing），通常搭配 `atomicAdd` 统计每格粒子数，再分 pass 处理；代价高得多，因此多数即时粒子效果只与力场互动，不做全对全计算。

| 项目 | 做法 | 考量 |
| --- | --- | --- |
| 状态储存 | 两个 storage buffer（ping-pong） | 避免同帧读写同一缓冲区 |
| 积分方法 | 欧拉法 `p += v * dt` | 简单快速；dt 过大会不稳定 |
| 外力 | 重力、风、涡流、阻尼 | 尽量以封闭公式表示，避免分支 |
| 寿命与重生 | `life -= dt`；归零时重置 | 可用 `select` 减少分支发散 |
| 粒子间互动 | 空间分桶 + 多 pass | 成本高，仅在必要时使用 |
| 渲染 | 顶点着色器以 `@builtin(vertex_index)` 读粒子缓冲区 | 资料留在 GPU，不必回传 CPU |

下面的 WGSL 示范以 ping-pong 更新 2D 粒子，并在生命归零时重生到随机位置；`storage` 的 `read` 与 `read_write` 分别绑定到不同缓冲区，由 JS 端每帧交换 bind group：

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

在 JS 端，每帧建立两个 bind group（A→B 与 B→A）并交替使用；若计算 pass 与渲染 pass 放在同一个 command encoder 中，渲染可以直接读取刚写好的目的缓冲区，完全不需要 `mapAsync` 把粒子资料拉回 CPU。

:::tip[💡 小技巧]
让粒子 struct 的栏位自然对齐到 16 位元组倍数（例如 `vec2f pos, vec2f vel, vec2f extra`），可避免 WGSL 隐藏 padding 与 JS `Float32Array` 步幅不一致的除错噩梦；定义一份共用常数 `FLOATS_PER_PARTICLE` 供两端使用。
:::

:::warning[⚠️ 常见错误]
把同一个缓冲区同时绑定为 `var<storage, read>` 与 `var<storage, read_write>`，以为「读完再写」就安全。WebGPU 不允许同一 pass 中对同一缓冲区既有读又有写的别名；必须使用两个不同缓冲区并以 ping-pong 交替。另外，忘了在 JS 端交换 bind group，会让粒子永远从同一份初始状态重算。
:::

:::example[📝 例题 1：设计 ping-pong 的帧流程]
**题目**：有 A、B 两个粒子缓冲区，初始资料在 A。请写出前三帧的读写方向与 bind group 选择，并说明何时可以让渲染 pass 读取最新粒子。

**步骤**：

1. 帧 1：计算 pass 绑定 `src = A`、`dst = B`，写出 B；同一 encoder 接续的渲染 pass 读 B。
2. 帧 2：交换角色，计算 pass 绑定 `src = B`、`dst = A`，写出 A；渲染 pass 读 A。
3. 帧 3：再交换，计算 pass 绑定 `src = A`、`dst = B`；渲染 pass 读 B。
4. 只要计算与渲染在同一个 `GPUCommandBuffer` 中依序提交，GPU 会保证前者完成后才执行后者。

**解答**：读写方向依序为 A→B、B→A、A→B，每帧交换 bind group；渲染 pass 一律读取「本帧计算的 dst」，无须等待 CPU，也无须 `mapAsync`。
:::

:::example[📝 例题 2：粒子穿出画面没有重生]
**题目**：开发者发现粒子飞出右侧后消失不见，却永远不重生。检查程式码发现 `p.life` 只在 `p.pos.x > 1.0` 时被设为 0，但下一行又立刻用 `p.life` 判断重生，且忘记把 `p.life` 扣掉 `dt`。请指出问题并修正。

**步骤**：

1. 缺少 `p.life = p.life - dt`，寿命永远不会自然到期。
2. 边界条件只把 `life` 设为 0，但若重生判断写在更新前，会慢一帧；应先更新生命再统一判断。
3. 统一在最后以 `if (p.life <= 0.0 || p.pos.x > 1.0)` 重生并重设 `pos`、`vel`、`life`。
4. 用 `hash(p.seed + sim.w)` 让不同粒子、不同帧的重生位置有变化。

**解答**：补上寿命衰减并把「越界」与「寿命耗尽」合并到同一个重生分支，重设位置、速度与寿命；如此粒子便会在画面内持续循环，不会消失。
:::

:::quiz[🧠 小测 8-3]
**1. 为什么粒子更新需要 ping-pong 缓冲区？**
- [x] 避免同一 pass 中对同一缓冲区同时读写造成未定义结果
- [ ] 为了让粒子数加倍
- [ ] 因为 WGSL 不支援 `vec2f`

> 解析：状态相依的更新必须读取上一帧快照，写入另一个缓冲区，下一帧再交换角色。

**2. 在计算与渲染都于 GPU 上进行时，是否需要每帧 `mapAsync` 把粒子读回 CPU？**
- [x] 不需要，同一 command buffer 内渲染可直接读取计算输出
- [ ] 需要，否则渲染看不到新位置
- [ ] 只有在粒子数小于 64 时才需要

> 解析：资料全程留在 GPU，避免昂贵的 CPU↔GPU 往返。

**3. 若粒子之间需要碰撞或群聚互动，通常还需要什么？**
- [x] 空间分桶／杂凑与多 pass 查询邻居
- [ ] 把 `workgroup_size` 调成 1
- [ ] 关闭 ping-pong，直接原地修改

> 解析：全对全互动成本为 O(N²)，实务上以空间分桶缩小邻居范围，并配合额外 pass 统计。
:::

## 8-4 竞态条件与记忆体屏障

并行计算最难察觉的错误往往不是语法，而是**竞态条件（race condition）**：两个以上 invocation 同时存取同一记忆体位置，且至少一个在写入，结果便取决于排程顺序。最典型的例子是多个执行绪同时对同一全域计数器做 `counter += 1`；这不是原子操作，实际上会被拆成「读、加、写」，若同时执行，多笔递增可能遗失。

WebGPU/WGSL 提供三种层级的同步工具：

1. **`workgroupBarrier()`**：同步同一 workgroup 内的所有 invocation，并保证屏障前的共享记忆体读写对屏障后可见；不同 workgroup 之间彼此不等待。
2. **`storageBarrier()`**：保证同一 workgroup 内对 `var<storage>` 的读写顺序与可见性，常与 `workgroupBarrier()` 搭配（WGSL 亦有 `workgroupUniformLoad` 等工具）。
3. **`atomic<T>`**：`atomicAdd`、`atomicMin`、`atomicMax`、`atomicCompareExchangeWeak` 等对单一 32 位元整数提供硬体原子性，可跨 workgroup 运作，适合全域直方图、配置计数与任务伫列。

| 情境 | 正确工具 | 说明 |
| --- | --- | --- |
| 同 workgroup 共享记忆体写完后再读 | `workgroupBarrier()` | 最常见，用于卷积、归约、扫描 |
| 同 workgroup storage buffer 读写排序 | `storageBarrier()` | 确保 storage 读写可见性 |
| 跨 workgroup 递增全域计数器 | `atomicAdd(&counter, 1u)` | 唯一能安全跨组修改共享位置的方式 |
| 阻止其他 invocation 读取尚未写完的暂存 | 屏障 + 分 pass | 单一 barrier 无法跨 workgroup |
| 两个 pass 之间的资料相依 | 不同 compute pass／command encoder | GPU 保证 pass 依序执行 |

下面的 WGSL 示范以 `atomicAdd` 统计符合条件的粒子数，并取得每个粒子的紧密写入位置：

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

请留意：`atomicAdd` 回传的是**加法前**的旧值，正好可当作唯一且不重复的写入索引；但因为排程顺序不固定，输出阵列中符合要求元素的**相对顺序并不保证与输入一致**。若必须保持顺序，就该改用 8-2 的排除式前缀和。另一个关键限制是 **barrier 不可放在非均匀控制流中**：若 `if` 只有部分 invocation 进入并呼叫 `workgroupBarrier()`，其他 invocation 永久等待，程式会挂起或触发验证错误；屏障必须让 workgroup 内所有 invocation 都抵达。

:::tip[💡 小技巧]
遇到「结果偶尔不对、重跑又正常」的计算 bug，先假设是竞态：检查是否有未加屏障的共享记忆体读写、是否有非原子的 `+=` 指向同一位置，以及 barrier 是否落在只有部分执行绪会走的分支里。
:::

:::warning[⚠️ 常见错误]
以为 `workgroupBarrier()` 能同步「不同 workgroup」对全域缓冲区的写入。它只作用于同一 workgroup；跨 workgroup 的资料相依必须拆成不同 compute pass，或改用 atomic 操作。另一个错误是对 `atomic<u32>` 直接做 `count = count + 1u`，绕过原子指令，让保护完全失效。
:::

:::example[📝 例题 1：找出遗失的递增]
**题目**：一个长度 10000 的阵列全部初始化为 1，开 10000 个 invocation 各自执行 `total = total + 1u;`（`total` 是 `var<storage, read_write> total: u32`），但读回的结果时常是 9xxx 而非 10000。请解释原因并修正。

**步骤**：

1. `total = total + 1u` 会被编译成读取、加法、写回三步，不是原子操作。
2. 多个 invocation 同时读到同一旧值，各自加 1 后又写回相同新值，造成遗失更新（lost update）。
3. 把 `total` 宣告为 `var<storage, read_write> total: atomic<u32>`，并改用 `atomicAdd(&total, 1u)`。
4. 若需读取最终值，在另一个 pass 或 `atomicLoad(&total)` 取得。

**解答**：这是典型竞态。改用 `atomic<u32>` 与 `atomicAdd` 后，硬体保证每次递增不可分割，10000 个 invocation 必定得到 10000。若递增频率极高造成原子热点，可先在各 workgroup 内用共享字元 atomic 或局部归约，再将每组结果合并一次。
:::

:::example[📝 例题 2：屏障放在 if 里面导致当机]
**题目**：某段计算着色器写成 `if (i < 32u) { tile[i] = src[i]; workgroupBarrier(); }`（workgroup_size 为 64），执行时整个 GPU 挂住。请指出问题并改写。

**步骤**：

1. `workgroupBarrier()` 要求同一 workgroup 全部 64 个 invocation 都抵达；此处只有前 32 个会进去，后 32 个永远不呼叫屏障。
2. 将写入与屏障分离：让所有 invocation 都执行到屏障，但只有符合条件者写入共享记忆体。
3. 改写为：`if (i < 32u) { tile[i] = src[i]; } workgroupBarrier();`。
4. 若后续读取也需条件，同样把所有屏障放在均匀控制流（uniform control flow）中。

**解答**：把 `workgroupBarrier()` 移出 `if` 区块，让 64 个 invocation 全数通过屏障；条件只保护资料写入，不保护同步点。记住一条铁律：**屏障必须对 workgroup 内所有执行绪可达**。
:::

:::quiz[🧠 小测 8-4]
**1. 多个 workgroup 要共同递增一个全域计数器，应使用什么？**
- [x] `atomicAdd` 搭配 `atomic<u32>`
- [ ] `workgroupBarrier()`
- [ ] 普通的 `counter = counter + 1u`

> 解析：`workgroupBarrier()` 不跨 workgroup，普通加法非原子；只有 atomic 指令能在跨组并行下保证不遗失更新。

**2. 关于 `workgroupBarrier()` 的放置，下列何者正确？**
- [x] 必须让 workgroup 内所有 invocation 都能抵达，不可只放在部分执行绪会执行的分支中
- [ ] 放在任意 `if` 内都没关系
- [ ] 每个 workgroup 只需一个 invocation 呼叫即可

> 解析：屏障是集体同步点，若部分执行绪永远不抵达，其他执行绪会无限期等待。

**3. `atomicAdd(&count, 1u)` 的回传值是？**
- [x] 加法执行前的旧值，可作为唯一写入索引
- [ ] 加法后的新值
- [ ] 布林值，表示是否成功

> 解析：WGSL 的 `atomicAdd` 回传旧值，因此每个 invocation 会拿到互不重复的槽位，但顺序不保证与输入一致。
:::

:::try[🧪 试试看]
把第 7 章的向量加法改成 Gaussian 1D 模糊：先以直接全域取样写出 3-tap 版本并记录耗时，再改用 `var<workgroup>` 共享记忆体与 halo 重写，比较两者在同一份 1MB 资料上的执行时间。接著把 `workgroupBarrier()` 刻意移到 `if (lid.x == 0u)` 内，观察 装置回报的错误，再移回均匀控制流。
:::

:::challenge[🔥 挑战题]
实作一段「符合条件元素压缩」的计算着色器两次：第一次用 `atomicAdd` 取得写入位置，第二次用 8-2 的排除式前缀和。对同一份 4096 笔资料验证两者输出集合相同，并比较顺序是否一致；再刻意把 `atomic<u32>` 改回普通 `u32` 递增，重跑多次，记录结果如何随排程波动，写下你对竞态与屏障的观察。
:::

:::key[🔑 名词卡]
**卷积（convolution）**：以邻居加权平均计算输出像素的操作。**光环（halo）**：workgroup 为了卷积而在共享视窗外多载入的边界资料。**可分离卷积**：将二维卷积拆成水平与垂直两次一维卷积。**归约（reduction）**：将阵列合成单一结果（总和、最大值）。**前缀和（prefix sum／scan）**：计算每个位置之前所有元素总和的操作。**包含式／排除式扫描**：包含或不包含目前位置的前缀和。**stream compaction**：将符合条件的元素紧密排到前段。**ping-pong 缓冲区**：两个交替作为读／写的缓冲区，用于状态相依模拟。**竞态条件（race condition）**：多个执行绪未同步地存取同一位置且至少一笔为写入。**`workgroupBarrier()`**：workgroup 内的集体同步点。**`storageBarrier()`**：确保 storage buffer 读写可见性的屏障。**`atomicAdd`**：不可分割的原子递增，回传旧值。
:::

:::exam[🏆 大测：第 8 章]
**1. 卷积使用共享记忆体的主要好处是？**
- [x] 让重叠的邻域资料只从全域记忆体读取一次
- [ ] 让片元着色器自动变快
- [ ] 省去所有边界处理

> 解析：共享记忆体把 workgroup 内重复使用的邻域留在片上，降低全域频宽消耗。

**2. 3×3 卷积所需的一维 halo 宽度（单侧）为何？**
- [x] 1
- [ ] 2
- [ ] 3

> 解析：半径为 `(3-1)/2 = 1`，左右各多载入一格。

**3. 并行归约的轮数复杂度为？**
- [x] O(log N)
- [ ] O(N)
- [ ] O(N log N)

> 解析：每轮资料量减半，故约 log₂N 轮。

**4. Hillis–Steele 包含式扫描中，为什么需要双缓冲？**
- [x] 避免同轮已更新的值被其他 invocation 当成旧值读取
- [ ] 因为共享记忆体容量不足
- [ ] 为了支援 atomic 操作

> 解析：每轮必须读取上一轮的完整快照，就地读写会破坏同步性。

**5. 粒子模拟使用 ping-pong 缓冲区的原因为何？**
- [x] 避免同一 pass 中读写同一缓冲区造成未定义结果
- [ ] 为了让粒子可以跨 workgroup 通讯
- [ ] 为了压缩粒子资料

> 解析：状态更新需要读上一帧、写下一帧，两个缓冲区交替即可保证安全。

**6. 计算与渲染都在 GPU 上时，是否需要每帧 `mapAsync` 读回粒子？**
- [x] 不需要，同一 command buffer 内可直接衔接
- [ ] 需要，否则计算结果不会生效
- [ ] 只有粒子数超过 1024 才需要

> 解析：资料留在 GPU，避免昂贵的主机往返。

**7. 跨 workgroup 递增全域计数器，正确做法是？**
- [x] 使用 `atomic<u32>` 与 `atomicAdd`
- [ ] 呼叫 `workgroupBarrier()`
- [ ] 提高 `workgroup_size`

> 解析：屏障仅作用于同 workgroup；跨组共享写入必须靠原子操作。

**8. `workgroupBarrier()` 可以放在哪里？**
- [x]workgroup 内所有 invocation 都会抵达的均匀控制流中
- [ ] 只有部分执行绪进入的 `if` 中
- [ ] 回圈中次数因执行绪而异的位置

> 解析：屏障是集体同步点，路径不一致会造成等待或验证错误。

**9. `atomicAdd(&count, 1u)` 回传什么？**
- [x] 加法前的旧值
- [ ] 加法后的新值
- [ ] 操作是否成功的旗标

> 解析：回传旧值可作为唯一写入槽位，但顺序不保证与输入一致。

**10. 需要保持输入顺序的 stream compaction，应改用哪种技术？**
- [x] 排除式前缀和决定写入位置
- [ ] 更多 `atomicAdd`
- [ ] 关闭所有屏障

> 解析：排除式前缀和等于「前方保留元素数」，能给出保持顺序的目标索引。
:::
