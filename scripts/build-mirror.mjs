import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';

// 跨平台建置 GitHub Pages 靜態鏡像：
// base = /bitstudy/、site = https://alanchan20121201-prog.github.io、停用 Worker API。
const require = createRequire(import.meta.url);
const astroBin = path.join(path.dirname(require.resolve('astro/package.json')), 'astro.js');

const result = spawnSync(process.execPath, [astroBin, 'build'], {
  stdio: 'inherit',
  env: {
    ...process.env,
    MIRROR: '1',
    PUBLIC_NO_API: '1',
  },
});

process.exit(result.status ?? 1);
