---
title: 'WGSL 言語の深掘り'
order: 2
level: 3
minutes: 20
summary: 'WGSL の型システム、関数と制御フロー、uniform／storage／workgroup のアドレス空間、そしてよくある構文の罠とデバッグ手法を詳しく扱い、正しいシェーダーを書くための言語基礎を築く。'
---

:::note[📌 この章のポイント]
この章では WGSL を言語レベルで分解します。まず純量・ベクトル・行列・配列の型地図を作り、次に関数・制御フロー・組み込み関数の書き方を押さえ、続いて uniform・storage・workgroup 三つのアドレス空間の読み書き権限と配置規則を明確にします。最後にもっとも踏みがちな構文の罠とコンパイラーのデバッグ手順を整理します。読み終える頃には、検証を通る WGSL シェーダーを独力で書き、コンパイラーのエラーメッセージを読み解けるようになっているはずです。
:::

## 2-1 型システム：純量・ベクトル・行列・配列

WGSL（WebGPU Shading Language）は**静的強型**の言語です。GLSL のように要素型を省略した `int`、`float`、`vec3`、`mat4` のような略記はなく、異なる数値型間の暗黙変換も許されません。この「煩雑さ」は意図的なものです。GPU のレジスタ幅、メモリ配置、命令選択はすべて型に直接依存するため、コンパイル時に型を確定させてこそ、ドライバーとブラウザーが予測可能で効率的な機械語を生成できます。

まず純量です。中核となる純量型は `bool`、`i32`、`u32`、`f32` の四つだけで、半精度浮動小数点 `f16` を使うにはデバイス生成時に `shader-f16` 機能を有効にする必要があります。`bool` はシェーダー内部の論理判定にのみ使え、uniform や storage バッファの構造体には置けません（CPU と GPU が共有できる型を *host-shareable* と呼びます）。リテラルについては、`42` は抽象整数、`42u` は明示的な `u32`、`1.0` は抽象浮動小数点です。型を書かない `let x = 42;` は `i32` に具体化されるため、符号なしの添字として使うなら積極的に `42u` と記述してください。

ベクトルは `vec2<T>`、`vec3<T>`、`vec4<T>` と書き、`T` は純量でなければなりません。要素へのアクセスには二つの等価な命名があります。位置には `.x/.y/.z/.w`、色には `.r/.g/.b/.a` ですが、一つの swizzle で両方を混ぜることはできません（例：`v.xg` は不正）。Swizzle は読み取るだけでなく並べ替えや拡張もでき、`v.zx` は `vec2<f32>` を返し、`vec4<f32>(v.xyz, 1.0)` は alpha を補います。

行列は `matCxR<T>` と書き、**C が列数、R が行数**で、**列優先（column-major）**に格納されます。したがって `m[col][row]` の第一添字は列であり、`mat4x4<f32>(c0, c1, c2, c3)` に渡す四つのベクトルは数学的な四つの行ではなく四つの列ベクトルです。これは JavaScript 側の `Float32Array` の線形メモリ配置と一致しますが、GLSL や教科書の行列表記から移ってきた開発者がもっともつまずく点です。

配列には固定長 `array<T, N>` と実行時長 `array<T>` の二種類があります。前者はローカル変数・関数の引数・構造体のメンバーに使えます。後者は `storage` アドレス空間にのみ現れ、構造体の最後のメンバー（または最外層の束縛型）でなければならず、長さは実行時に `arrayLength(&buf.data)` で取得します。uniform や storage に置く構造体では各メンバーがその配置境界（alignment）に揃えられ、配列要素のストライド（stride）は `roundUp(alignOf(T), sizeOf(T))` になります。とりわけ `vec3<f32>` の「サイズ 12、配置 16」は CPU と GPU のデータずれの最大の原因です。

| 分類 | 型の記法 | サイズ／配置（バイト） | 主な制約 | 典型的な用途 |
| --- | --- | --- | --- | --- |
| 純量 | `bool`、`i32`、`u32`、`f32` | `i32`/`u32`/`f32` はいずれも 4／4 | `bool` は host-shareable 構造体に置けない | フラグ、添字、色、物理量 |
| ベクトル | `vec2<T>`、`vec3<T>`、`vec4<T>` | `vec2<f32>` 8/8、`vec3<f32>` 12/16、`vec4<f32>` 16/16 | `T` は純量、swizzle の命名を混ぜない | 位置、法線、RGBA |
| 行列 | `matCxR<T>`（C 列 × R 行） | `mat3x3<f32>` 48/16、`mat4x4<f32>` 64/16 | 列優先、`T` は通常 `f32` | モデル・ビュー・投影変換 |
| 固定配列 | `array<T, N>` | stride × N | 要素 stride が配置規則を満たすこと | 定数表、フィルタ重み |
| 実行時配列 | `array<T>` | stride × 実要素数 | storage のみ、構造体の最後のメンバー | 粒子、頂点、ピクセルデータ列 |

次はこれらの型をつなげた WGSL の断片です。すべての数値変換が明示的に書かれている点に注目してください。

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

:::tip[💡 ヒント]
固定不変の値は `const`、実行時に決まるが再代入しない値は `let`、再代入が必要な変数だけ `var` と宣言しましょう。またベクトル構築子は拡張（`vec4<f32>(v.xyz, 1.0)`）に対応しており、要素ごとの代入を大幅に削減できます。
:::

:::warning[⚠️ よくある間違い]
GLSL の `int`、`float`、`vec3`、`mat4` をそのまま WGSL へ持ち込まないでください。ベクトルと行列には必ず要素型を書き、`i32`、`u32`、`f32` の間で暗黙に加算・代入は行われません。もう一つの高頻度ミスは uniform／storage 構造体へ `bool` を入れることで、検証器に即座に拒否されます。
:::

:::example[📝 例題 1：構造体メンバーのオフセットとサイズを計算する]
**問題**：host-shareable バッファで使う `struct S { a : f32, b : vec3<f32>, c : u32 }` について、`a`、`b`、`c` の各バイトオフセットと構造体全体のサイズを求めてください。

**ステップ**：

1. 配置を調べる：`a` は 4／4、`b` は 12／16、`c` は 4／4。構造体の配置は最大値の 16。
2. `a` はオフセット 0 から始まり 0〜3 を占める。次に使える位置は 4。
3. `b` は 16 の倍数が必要なため 4〜15 のパディングを飛ばし、オフセット 16 から 16〜27 を占める。
4. `c` は 4 の倍数なので直後のオフセット 28 に置かれ、28〜31 を占める。
5. 構造体サイズを最大配置 16 へ切り上げる：roundUp(16, 32) = 32。

**解答**：`a` が 0、`b` が 16、`c` が 28、構造体全体は **32 バイト**で、4〜15 に 12 バイトの暗黙パディングが入ります。このため CPU 側で三つの欄を 20 バイトに詰めて送信するのは誤りです。
:::

:::example[📝 例題 2：三つの型エラーを修正する]
**問題**：次の WGSL 関数はコンパイルできません。三か所の誤りを見つけて修正版を書いてください：`let i = 2; let x : f32 = i + 1.0; let v = vec3(1.0, 2.0, 3.0); return v.x + x;`

**ステップ**：

1. `let i = 2;` は型注釈がなく、抽象整数が `i32` に具体化される。添字として使うなら `let i : u32 = 2u;` と書く。
2. `i + 1.0` は整数と浮動小数点の加算で WGSL では不可。`f32(i)` で明示変換する。
3. `vec3(...)` は要素型が抜けている。`vec3<f32>(...)` にする。

**解答**：`let i : u32 = 2u; let x : f32 = f32(i) + 1.0; let v = vec3<f32>(1.0, 2.0, 3.0); return v.x + x;`。戻り値は `1.0 + 3.0 = 4.0`、型は `f32` です。
:::

:::quiz[🧠 小テスト 2-1]
**1. host-shareable 構造体における `vec3<f32>` のサイズと配置はそれぞれいくつですか。**
- [x] サイズ 12 バイト、配置 16 バイト
- [ ] サイズ 12 バイト、配置 12 バイト
- [ ] サイズ 16 バイト、配置 16 バイト

> 解説：`vec3<f32>` は 4 バイト要素を三つ持つためサイズ 12 ですが、ベクトルの配置規則により配置値は 16 です。もっともパディングを生みやすい箇所です。

**2. `mat4x4<f32> m` に対して `m[2][1]` は何を指しますか。**
- [x] 第 2 列・第 1 行の要素
- [ ] 第 2 行・第 1 列の要素
- [ ] 二つ目の行ベクトルの一つ目の要素

> 解説：WGSL の行列は列優先で、`m[c][r]` の第一添字が列、第二添字が行です。構築引数の順序からも確認できます。

**3. 合法的な WGSL のベクトル宣言はどれですか。**
- [x] `vec4<f32>(1.0, 2.0, 3.0, 4.0)`
- [ ] `vec4(1.0, 2.0, 3.0, 4.0)`
- [ ] `float4(1.0, 2.0, 3.0, 4.0)`

> 解説：WGSL のベクトル型は山括弧内に要素型を明示する必要があり、要素型を省略した `vec4` や GLSL の `float4` は不正です。
:::

## 2-2 関数・制御フロー・組み込み関数

WGSL の関数は `fn 名前(引数: 型) -> 戻り型 { ... }` で宣言します。戻り値がない場合は矢印と型を省略できますが、入口点（`@vertex`、`@fragment`、`@compute`）には戻り型を明記するのが実務上おすすめです。二つの言語制約を覚えておきましょう。**関数オーバーロードは非対応**、そして**再帰も非対応**です。再帰を禁じるのは、すべてのシェーダー呼び出しが有限の命令数で終わることを保証し、単一 invocation が GPU 実行単元を無期限に占有するのを防ぐためです。

変数には三つの宣言形式があります。`const` はコンパイル時定数で初期化が必須、`let` は実行時の不変値で一度代入すると変更できず、`var` が読み書き可能な変数です。`var` にはアドレス空間を指定でき、省略時は関数ローカルの `function` になります。初心者が「再設定できるローカル変数」と勘違いしてループ内で `let sum = 0.0;` のあと `sum = sum + x;` と書くと即座に代入エラーになります。累加器は必ず `var` にしてください。

制御フローには `if / else if / else`、`for`、`while`、`loop`、`switch` と、`break`、`continue`、`return`、フラグメントシェーダー専用の `discard` があります。`switch` は C 系言語と二点異なります。選択子は `i32` または `u32` でなければならず、**`default` 分岐が必須**です。また case 間は自動的に fallthrough せず、複数値で処理を共有する場合は `case 1u, 2u: { ... }` と書きます。`loop` には「実行してから末尾で一律更新する」ループ向けの `continuing { ... }` ブロックがあり、`break if (cond);` で早期離脱できます。

組み込み関数は WGSL の生産性の要で、ベクトル幾何、補間、丸め、三角関数、テクスチャサンプリング、同期を網羅します。定義域に注意してください。`normalize(vec3<f32>(0.0))` や負の底での `pow` は未定義結果を返し、コンパイラは検出できません。さらに重要なのが**均一性（uniformity）規則**です。`textureSample`、`dpdx`、`dpdy`、`fwidth` など暗黙の導関数を要する関数は**均一な制御フロー**で呼ばなければなりません。つまり分岐条件がフラグメントや invocation ごとに変わってはならないのです。そうした場合は明示的な LOD を与える `textureSampleLevel` を使うか、サンプリングを分岐の外へ移してください。

| 分類 | 代表的な組み込み関数 | 対象型 | 注意点 |
| --- | --- | --- | --- |
| ベクトル幾何 | `dot`、`cross`、`normalize`、`length`、`distance`、`reflect` | `vecN<f32>` | 零ベクトルの正規化は未定義 |
| 算術・補間 | `clamp`、`mix`、`smoothstep`、`step`、`pow`、`exp`、`log` | 純量またはベクトル | `pow` の負の底は未定義 |
| 丸め・分解 | `floor`、`ceil`、`fract`、`trunc`、`round`、`abs`、`sign` | 純量またはベクトル | `fract(x) = x - floor(x)` |
| 三角関数 | `sin`、`cos`、`tan`、`atan2`、`radians` | `f32` またはベクトル | 角度はラジアン |
| テクスチャ・照会 | `textureSample`、`textureLoad`、`textureSampleLevel`、`arrayLength` | テクスチャまたは storage | `textureSample` は均一制御フローが必須 |
| 同期・アトミック | `workgroupBarrier`、`atomicAdd`、`storageBarrier` | workgroup／storage | 特定のアドレス空間とステージに限定 |

次の `shade` 関数はループ・ベクトル組み込み関数・`switch` を組み合わせ、簡略化した多項拡散エネルギーを計算します。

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

:::tip[💡 ヒント]
すべての場合を列挙したつもりでも `switch` には必ず `default` を付けてください。共通処理を持つ case は `case 1u, 2u: { ... }` と一行にまとめると、可読性と fallthrough 禁止規則の両方を満たせます。早期終了には `break` や `return` を使えばよく、C のように次の case へ落ちるのを防ぐための `break;` は不要です。
:::

:::warning[⚠️ よくある間違い]
再帰禁止・オーバーロード禁止のほかに、もっとも見落としやすいのは `textureSample` をフラグメントのデータに依存する `if` の中へ置くことです。`uv` が単純に見えても、分岐結果がフラグメントごとに異なれば均一性解析は失敗します。`textureSampleLevel` で明示的な mip レベルを与えるか、先にサンプリングしてから分岐してください。
:::

:::example[📝 例題 1：`shade` の戻り値を段階的に求める]
**問題**：上記の関数について `n = vec3<f32>(0.0, 0.6, 0.8)`、`l = vec3<f32>(0.0, 1.0, 0.0)`、`kind = 1u` のとき、`shade` の戻りベクトルを求めてください。

**ステップ**：

1. `n` の長さは sqrt(0.36 + 0.64) = 1.0、`l` はすでに単位ベクトルなので `dot(n, l) = 0.6`、`ndl = max(0.6, 0.0) = 0.6`。
2. ループは `pow(0.6, i + 1) × 0.25` の四項を加算する：`0.6 + 0.36 + 0.216 + 0.1296 = 1.3056`、0.25 を掛けて `energy = 0.3264`。
3. `kind = 1u` は `case 1u, 2u` に一致するため `rgb = vec3<f32>(0.6, 0.3264, 0.0)`。
4. 三成分とも `[0, 1]` 内なので `clamp` では値は変わらない。

**解答**：`vec3<f32>(0.6, 0.3264, 0.0)` を返します。この例は、`for` ループで `u32` を使って数え、`f32(i + 1u)` で明示的に型変換する定番の書き方も示しています。
:::

:::example[📝 例題 2：非均一制御フローでのサンプリングを直す]
**問題**：あるフラグメントシェーダーが `if (uv.x > 0.5) { c = textureSample(tex, samp, uv); }` と書かれており、コンパイラが uniform control flow が必要だと報告します。理由と二つの修正法を説明してください。

**ステップ**：

1. `uv` は `@location(0)` で渡されフラグメントごとに値が異なるため、`uv.x > 0.5` は非均一条件です。
2. `textureSample` は隣接フラグメントから暗黙の LOD 導関数を求めます。分岐が一致しないと、GPU は隣接 invocation がすべて導関数計算に参加する保証ができません。
3. 修正一：`textureSample` を `if` の前に移し、先にサンプリングしてから使うかどうかを決める。
4. 修正二：`textureSampleLevel(tex, samp, uv, 0.0)` に変え、mip レベルを明示指定して暗黙導関数を不要にする。

**解答**：`let sampled = textureSample(tex, samp, uv); if (uv.x > 0.5) { c = sampled; }`、または `c = textureSampleLevel(tex, samp, uv, 0.0);`。いずれも均一性検査を通ります。前者は自動 mip 選択を維持でき、後者は LOD を自分で決める必要があります。
:::

:::quiz[🧠 小テスト 2-2]
**1. WGSL における再帰関数の規定はどれですか。**
- [x] シェーダー実行を有界にするため、あらゆる再帰を完全に禁じる
- [ ] 深さ 16 まで再帰を許す
- [ ] 末尾再帰のみ許す

> 解説：WGSL は相互再帰を含むすべての再帰を明示的に禁じています。一般的な CPU 言語とのもっとも明確な違いの一つです。

**2. WGSL の `switch` について正しいのはどれですか。**
- [x] `default` 分岐が必須で、case 間は自動で fallthrough しない
- [ ] `default` 分岐は省略できる
- [ ] case の終わりで自動的に次の case へ落ちる

> 解説：`default` はすべての入力に明確な行き先を与えるために必須です。C 形式の fallthrough は廃止され、共通処理は同じ case ラベル行に記述します。

**3. `if (frag_value > 0.5)` 内で `textureSample` を呼ぶとコンパイルに失敗する理由は？**
- [x] 均一な制御フローではないため、暗黙の導関数を計算できない
- [ ] `textureSample` は頂点シェーダーでしか使えない
- [ ] 先に `uv` を `i32` へ変換する必要がある

> 解説：分岐条件がフラグメントごとに変わると暗黙の LOD 導関数が定義できません。サンプリングを分岐外へ出すか `textureSampleLevel` を使います。
:::

## 2-3 記憶クラスとアドレス空間：uniform・storage・workgroup

GLSL は `uniform`、`in`、`out` などの記憶修飾子で変数の出自を表しますが、WGSL はより精密な**アドレス空間（address space）**と**アクセスモード（access mode）**という二つの軸を使い、`var<アドレス空間, アクセスモード> 名前 : 型;` と記述します。アクセスモードは `read`、`write`、`read_write` の三種で、`uniform` アドレス空間は暗黙に読み取り専用のため第二引数を省略できます。この階層を理解することが、正しい bind group とバッファフラグを書く前提です。

| アドレス空間 | 宣言 | 可視範囲 | アクセスモード | 典型的な用途と制限 |
| --- | --- | --- | --- | --- |
| `function` | `var x : f32` | 単一 invocation | `read_write` | ローカル作業領域、もっとも一般的 |
| `private` | `var<private> x : f32` | 単一 invocation、モジュールスコープ | `read_write` | 関数をまたいで保持する私有状態 |
| `uniform` | `var<uniform> u : Params` | 全 invocation | 読み取り専用 | CPU が書き GPU が読む；配列 stride は 16 の倍数；上限は一般に 64 KiB |
| `storage` | `var<storage, read_write> buf : array<f32>` | 全 invocation | `read` または `read_write` | 大量データ；実行時長配列に対応、uniform より遥かに大きい |
| `workgroup` | `var<workgroup> tile : array<f32, 64>` | 同一 workgroup 内の invocation | `read_write` | 計算シェーダーのみ；`workgroupBarrier()` が必要；上限は一般に 16 KiB |

`uniform` は「全 invocation で共有され、小さく、CPU が更新する」パラメータに向いています。MVP 行列、光源係数、時刻などが該当します。ハードウェアが 16 バイト単位で読み出すことが多いため、WGSL は uniform アドレス空間に追加制約を課し、配列要素の stride を 16 の倍数に要求します。したがって `array<f32, 4>` は uniform では不正で、`array<vec4<f32>, 4>` と書くか `storage` へ移す必要があります。

`storage` は大量データのために存在します。粒子配列、画像ピクセル、計算結果はすべてここに置き、`read` または `read_write` を指定できます。構造体の最後のメンバーとして実行時長配列 `array<T>` を宣言し、`arrayLength(&buf.data)` で要素数を得ることも可能です。配置制約は uniform より緩やかですが、JavaScript 側は WGSL と同じバイト配置を保たねばなりません。

`workgroup` は計算シェーダー専用の共有メモリで、寿命は単一 workgroup に结び付き、グローバル storage よりずっと高速です。典型手順は、入力の一塊を `var<workgroup>` の tile へ読み込み、`workgroupBarrier()` で同組の全 invocation の書き込み完了を待ち、tile から読んで畳み込みや還元を行う、というものです。**屏障は全 invocation が通る均一な制御フローに置かなければならず**、そうでないと到達しない invocation によってデッドロックや未定義動作が起きます。

テクスチャとサンプラーは `var t : texture_2d<f32>` と宣言され、暗黙の `handle` アドレス空間に属するため手動で注釈を付ける必要はなく、付けることもできません。外部から束縛される変数はすべて `@group(g) @binding(b)` を伴い、JavaScript の bind group layout と一対一で対応します。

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

:::tip[💡 ヒント]
アドレス空間の選択は三つの問いで決められます。CPU が更新するか（`uniform`）？ データが大きい・書き戻す必要があるか（`storage`）？ 同じ workgroup 内で繰り返し読まれるか（`workgroup`）？ 熱いデータを workgroup tile へ置くと、グローバル帯域への負荷を大きく減らせます。
:::

:::warning[⚠️ よくある間違い]
第一の高頻度ミスは `if (lid.x == 0u)` のような非均一分岐の中で `workgroupBarrier()` を呼ぶことです。すべての invocation が屏障へ到達するわけではないため結果は未定義になります。第二は `array<f32, 4>` を `var<uniform>` へ入れることで、stride が 16 の倍数でないため検証器に拒否されます。`array<vec4<f32>, 4>` にするか `storage` へ移してください。
:::

:::example[📝 例題 1：三種類のデータにアドレス空間を選ぶ]
**問題**：ある計算パイプラインで、(A) カメラと拡大率のパラメータ、(B) 一万个の粒子の位置、(C) 畳み込み時に同じ workgroup で共有する 8×8 のタイルを格納します。それぞれに適したアドレス空間と理由を答えてください。

**ステップ**：

1. (A) 小さく CPU が更新し、全 invocation が読み取り専用 → `uniform`。
2. (B) 大量で計算後に書き戻す必要がある → `var<storage, read_write>`。
3. (C) 単一 workgroup 内でのみ共有され同期が必要 → `var<workgroup>`、読み込み後に `workgroupBarrier()`。

**解答**：A は `var<uniform>`、B は `var<storage, read_write>`、C は `var<workgroup>` です。束縛と容量の制約も異なり、A は 64 KiB と 16 バイト stride、B は数十 MB と実行時配列、C は workgroup 記憶上限（一般に 16 KiB）と屏障の均一性に縛られます。
:::

:::example[📝 例題 2：uniform 内の不正な配列を直す]
**問題**：`struct U { weights : array<f32, 4>, count : u32 };` を `var<uniform> u : U;` として使うと検証エラーになります。原因と二つの修正法を説明してください。

**ステップ**：

1. uniform は配列要素の stride を 16 の倍数に要求します。`f32` はサイズ 4・配置 4 で stride = 4 のため不正です。
2. 修正一：四つの浮動小数点を `vec4<f32>` にまとめ、`weights : array<vec4<f32>, 4>`（stride = 16）とする。
3. 修正二：`var<storage, read>` へ移す。storage では stride 4 の `array<f32, 4>` が許されます。

**解答**：第一候補は `struct U { weights : array<vec4<f32>, 4>, count : u32 };` です（`vec4<f32>` は配置 16 なので `count` はオフセット 64、構造体サイズは 80 バイト）。JavaScript 側も 16 バイト配置で `Float32Array` を埋める必要があります。CPU 側の詰め方を変えたくなければ storage 束縛へ切り替えましょう。
:::

:::quiz[🧠 小テスト 2-3]
**1. 計算シェーダーで同一 workgroup 内の全 invocation が共有するアドレス空間はどれですか。**
- [x] `workgroup`
- [ ] `private`
- [ ] `uniform`

> 解説：`workgroup` は単一 workgroup 内で共有され `workgroupBarrier()` と組み合わせます。`private` は invocation ごと、`uniform` は全 invocation が読む共有パラメータです。

**2. `var<uniform>` 変数のアクセスモードは何ですか。**
- [x] 読み取り専用で、CPU が書き GPU が読む
- [ ] `read_write` で GPU が自由に書き換えられる
- [ ] `write` で結果の出力のみに使う

> 解説：uniform バッファはホストが更新しシェーダーからは読み取り専用のため、WGSL は `read` を暗黙に適用し代入を禁じます。

**3. `var<uniform>` の構造体に合法的に置ける配列はどれですか。**
- [x] `array<vec4<f32>, 4>`
- [ ] `array<f32, 4>`
- [ ] `array<u32>`（実行時長）

> 解説：uniform は配列要素の stride が 16 の倍数である必要があり、`vec4<f32>` の stride は 16 で適合します。`array<f32, 4>` の stride は 4、実行時長配列は storage 限定です。
:::

## 2-4 よくある構文の罠とデバッグ

GLSL や HLSL から WGSL へ移る際のコンパイルエラーは、いくつかの決まった型に収まります。第一は**型の略記**で、`vec3`、`mat4`、`float`、`int` は存在しません。第二は**暗黙変換**で、`i32` と `f32` は自動で加算されず、`let i = 3;` は既定で `i32` となり配列の添字には `u32` が要ります。第三は**可変性**で、`let` は再代入できず累加器や状態変数は `var` にします。第四は**整数の補間**で、`@location` の整数 varying に `@interpolate(flat)` を付けないと滑らかな補間ができずエラーになります。第五は**アドレス空間と均一性**で、前二節で述べた配置・stride・屏障の規則です。

デバッグは推測ではなく固定手順で行いましょう。まず `shaderModule.getCompilationInfo()` を呼びます。返る `GPUCompilationInfo` の `messages` 各項目は `type`（`error`、`warning`、`info`）、`message`、`lineNum`（1 始まり）、`linePos`、`offset`、`length` を持つため、行と桁へ飛べば型や括弧の問題がひと目で分かります。次に `device.pushErrorScope('validation')` でパイプラインと bind group の生成を包み、`popErrorScope()` で具体的な検証エラー（binding 番号の不一致や `minBindingSize` 不足など）を受け取ります。コンパイルと検証が通るのに絵がおかしい場合はデータ配置を疑い、`vec3<f32>` を `vec4<f32>` に替えてみる、CPU 側のバイトオフセットを欄ごとに照合する、あるいは一時的に `@builtin(position)` や単色を出力してデータがシェーダーへ届いているか確かめます。

| エラー徴候 | よくある原因 | 修正方向 |
| --- | --- | --- |
| `no matching overload` | `i32`、`u32`、`f32` の混在 | `f32(i)`、`u32(x)` で明示変換 |
| `vec3`／`mat4` と `unknown type` | GLSL 流の要素型省略 | `vec3<f32>`、`mat4x4<f32>` に直す |
| `uniform control flow` の提示 | 分岐内の `textureSample` や `workgroupBarrier` | 分岐外へ出すか `textureSampleLevel` を使う |
| host-shareable／stride 関連 | uniform 配列の stride が 16 の倍数でない、`bool` が含まれる | `array<vec4<f32>, N>` にする、`bool` を除く、storage へ移す |
| コンパイル成功なのに黒画面・値が壊れる | WGSL 構造体配置と JS バイト配置の不一致 | オフセットを欄ごとに照合し、必要なら 16 バイトへ Padding |
| パイプライン生成時の検証失敗 | `@group`／`@binding` やバッファサイズが layout と不一致 | 両側の添字を揃え `minBindingSize` を確認 |

次の例はコンパイル消息と検証エラースコープを繋ぎ、単なる「Shader compilation failed」以上に具体的な原因を得る方法です。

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

:::tip[💡 ヒント]
大きなシェーダーのデバッグでは、まず必要な `@compute` または `@vertex` 入口と最小の文だけを残してコンパイルを確認し、そこから段落を一段ずつ戻しながら毎回 `getCompilationInfo()` の `lineNum` と `linePos` を出力してください。エディターの行番号表示と組み合わせると特定がぐっと速くなります。
:::

:::warning[⚠️ よくある間違い]
ブラウザーコンソールの「Shader compilation failed」一行だけを見てどの行が悪いか推測したり、`warning` を無視したりしないでください。警告のなかには配置問題や将来の仕様非互換を予告するものがあります。必ず `getCompilationInfo()` の全内容を展開し、パイプライン生成を error scope で包んで正確な理由を取りましょう。
:::

:::example[📝 例題 1：行番号から型エラーを読む]
**問題**：`getCompilationInfo()` が `error 7:12 - no matching overload for '+'` を返しました。第 7 行は `return i + 1.0;` で、`i : u32`、関数全体の戻り型は `f32` です。原因と修正を説明してください。

**ステップ**：

1. `7:12` は第 7 行の `+` 演算子を指している。
2. 左の被演算子 `i` は `u32`、右の `1.0` は抽象浮動小数点で、WGSL には整数＋浮動小数点の overload がない。
3. 加算を別にしても戻り型が `f32` なので、浮動小数点の結果が求められている。
4. `f32(i)` で明示変換してから加算する。

**解答**：`return f32(i) + 1.0;` に書き換えます。行番号と桁位置がもっとも価値ある手がかりです。まず位置を特定してから被演算子の型を調べるほうが、繰り返し推測するよりずっと効率的です。
:::

:::example[📝 例題 2：構造体配置から黒画面を追う]
**問題**：シェーダーのコンパイルと検証は通ったのに画面が真っ黒です。JavaScript 側は `struct U { a : f32, b : vec3<f32> }` へ `[1.0, 2.0, 0.0, 0.0]`（4 個の `f32`、計 16 バイト）をアップロードし、`b = (2.0, 0.0, 0.0)` を期待しています。問題を指摘し正しいバイト配置を示してください。

**ステップ**：

1. `a` はオフセット 0（0〜3）。`b` は `vec3<f32>` で配置 16 のため、オフセットは 4 ではなく 16 でなければならない。
2. 4〜15 は 12 バイトの Padding であり、`b` の三成分は 16〜27 に置かれる。
3. 構造体の配置は 16、サイズは 32 バイトへ切り上げられるため、16 バイトのバッファでは不足し検証または読み出しが失敗する。
4. 正しい `Float32Array` は索引 0 に `a`、1〜3 に 0、4〜6 に `b`、7 に 0 を入れる。

**解答**：`[1.0, 0.0, 0.0, 0.0, 2.0, 0.0, 0.0, 0.0]` の 32 バイトをアップロードします。これは 2-1 の配置計算とも呼応し、CPU バッファは WGSL 構造体以上の大きさで、各欄が正しいオフセットに置かれていなければなりません。
:::

:::quiz[🧠 小テスト 2-4]
**1. `shaderModule.getCompilationInfo()` の消息に含まれない項目はどれですか。**
- [x] リアルタイム FPS（FPS）
- [ ] 行番号 `lineNum`
- [ ] メッセージ種別 `type`
- [ ] エラー説明 `message`

> 解説：`GPUCompilationMessage` は `type`、`message`、`lineNum`、`linePos`、`offset`、`length` を提供してソース上の問題を特定させます。実行時の性能データは含みません。

**2. `let x : u32 = 3; return x + 1.0;`（戻り型 `f32`）がエラーになるとき、もっとも直接的な修正は？**
- [x] `return f32(x) + 1.0;`
- [ ] `let x : u32 = 3.0;`
- [ ] `+` を `+=` に変える

> 解説：WGSL は明示変換を要求します。`f32(x)` で `u32` を `f32` にしてから浮動小数点と加算します。`3.0` は `u32` へ代入できず、`+=` は `let` に使えません。

**3. `@binding` 添字と CPU 側バッファサイズの不一致を見つけるのに最も効果的なのは？**
- [x] `device.pushErrorScope('validation')` でパイプラインと bind group 生成を包み、`popErrorScope()` のエラーを読む
- [ ] 画面が出るまでページを何度も再読み込みする
- [ ] すべての変数型を `f32` に変える

> 解説：検証 error scope は binding や `minBindingSize` の不一致を正確に報告します。闇雲な再試行や型変更ではリソース束縛の問題は特定できません。
:::

:::try[🧪 やってみよう]
ブラウザーで最小の compute shader モジュールを作り、まず `vec3<f32>` をわざと `vec3` と書いて `getCompilationInfo()` を呼び、各消息の `lineNum`、`linePos`、`message` を出力してコンパイラーがどう位置を指すか観察しましょう。次に `vec3<f32>` へ戻し、`var<uniform>` 内の `array<f32, 4>` を `array<vec4<f32>, 4>` へ替えて、前後の検証結果を比べてみてください。
:::

:::challenge[🔥 チャレンジ問題]
64 スレッドの計算シェーダーを実装し、`src` 配列の 64 要素ごとのブロックを反転して `dst` へ書き出してください。まず `var<workgroup>` の `tile` へ読み込み、`workgroupBarrier()` でブロック全体の書き込みを確定させ、その後 `63u - lid.x` で読み戻します。対応する uniform の拡大パラメータ、storage 束縛、JavaScript の bind group 設定も併せて書き、GPU 出力と CPU 計算結果が一致するか確かめてください。
:::

:::key[🔑 用語カード]
**WGSL**：WebGPU 専用のシェーダー言語（WebGPU Shading Language）。**純量／ベクトル／行列／配列**：WGSL の基本複合型で、ベクトルと行列は要素型の明記が必須。**swizzle**：`.xy` や `.zxy` などの構文でベクトル要素を並べ替え・拡張すること。**列優先（column-major）**：`matCxR` を列単位で格納し `m[col][row]` で参照する方式。**アドレス空間（address space）**：`function`、`private`、`uniform`、`storage`、`workgroup` の総称で、可視範囲と制約を決める。**host-shareable**：CPU／GPU 共有バッファへ置ける型で、`bool` を含まない。**配置（alignment）と stride**：構造体メンバーのオフセットと配列要素間隔を決める規則。**均一性（uniformity）**：特定の組み込み関数や屏障を、全 invocation で一致する制御フローに置く要求。**getCompilationInfo**：シェーダーコンパイルエラーの行番号とメッセージを非同期に得る API。
:::

:::exam[🏆 大テスト：第 2 章]
**1. 合法的な WGSL ベクトル型宣言はどれですか。**
- [x] `vec3<f32>(1.0, 2.0, 3.0)`
- [ ] `vec3(1.0, 2.0, 3.0)`
- [ ] `float3(1.0, 2.0, 3.0)`

> 解説：WGSL のベクトルは `vecN<T>` と要素型を明記する必要があり、GLSL の `vec3` や HLSL の `float3` は不正です。

**2. host-shareable 構造体における `vec3<f32>` の配置値はいくつですか。**
- [x] 16 バイト
- [ ] 4 バイト
- [ ] 12 バイト

> 解説：`vec3<f32>` はサイズ 12 バイトですが配置は 16 バイトであるため、前後に Padding が生じやすいものです。

**3. `mat4x4<f32>(c0, c1, c2, c3)` の四つの引数は何を表しますか。**
- [x] 四つの列ベクトル
- [ ] 四つの行ベクトル
- [ ] 一つの四次元配列と三つの純量

> 解説：WGSL の行列は列優先で、`matCxR` の構築引数は列順に並び、`m[col][row]` の添字付けと対応します。

**4. WGSL の再帰関数に関する規定はどれですか。**
- [x] 再帰を完全に禁じる
- [ ] 末尾再帰を許す
- [ ] 最大 32 層まで許す

> 解説：WGSL は実行を有界にするためすべての再帰を禁じ、関数オーバーロードもサポートしません。

**5. `switch` の `default` 分岐について正しいのはどれですか。**
- [x] 列挙されない場合を覆うため必須である
- [ ] 省略できる
- [ ] すべての case より前に置かねばならない

> 解説：`default` は WGSL の `switch` で強制され、case 間の fallthrough はありません。

**6. `textureSample` を呼ぶとき、制御フローはどんな条件を満たす必要がありますか。**
- [x] 暗黙の導関数を計算できるよう、均一な制御フローでなければならない
- [ ] 少なくとも三重のループ内に包まれていること
- [ ] `@vertex` 入口関数にのみ現れること

> 解説：`textureSample` は暗黙の LOD 導関数に依存するため分岐がフラグメントごとに異なってはならず、必要なら `textureSampleLevel` を使います。

**7. 小さく共有され、CPU が更新し、全 invocation が読み取り専用で使うパラメータはどのアドレス空間に置きますか。**
- [x] `uniform`
- [ ] `workgroup`
- [ ] `private`

> 解説：`uniform` はホスト更新・GPU 読み取り専用の共有パラメータのために用意され、16 バイト stride と容量上限の制約があります。

**8. 計算シェーダーで同一 workgroup 内で共有し屏障で同期する変数はどう宣言しますか。**
- [x] `var<workgroup>`
- [ ] `var<private>`
- [ ] `var<uniform>`

> 解説：`var<workgroup>` は単一 workgroup 内で共有され `workgroupBarrier()` を必要とし、屏障は均一な制御フローに置きます。

**9. `var<uniform>` の構造体に合法的に置ける配列はどれですか。**
- [x] `array<vec4<f32>, 4>`
- [ ] `array<f32, 4>`
- [ ] `array<u32>`（実行時長）

> 解説：uniform の配列要素 stride は 16 の倍数でなければならず、`vec4<f32>` の stride は 16 で適合します。ほか二つは不適合です。

**10. シェーダーコンパイルエラーの行番号と説明を得るにはどの API を呼びますか。**
- [x] `shaderModule.getCompilationInfo()`
- [ ] `device.createBuffer()`
- [ ] `queue.submit()`

> 解説：`getCompilationInfo()` は `lineNum`、`linePos`、`type`、`message` を含むコンパイルメッセージを返し、WGSL エラー特定の第一の入口です。
:::
