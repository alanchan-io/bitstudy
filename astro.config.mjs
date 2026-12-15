import { defineConfig } from 'astro/config';
import remarkGfm from 'remark-gfm';
import remarkDirective from 'remark-directive';
import remarkCallouts from './src/plugins/remark-callouts.mjs';

// GitHub Pages 靜態鏡像：MIRROR=1 npm run build
// → base 設為 /bitstudy/、沒有 Worker API（登入／同步／回饋停用，只供閱讀）。
const isMirror = process.env.MIRROR === '1' || process.env.MIRROR === 'true';

export default defineConfig({
  site: isMirror
    ? 'https://alanchan20121201-prog.github.io'
    : 'https://bitstudy.friendly-stretch-f9e.workers.dev', // 暫存部署網址；有正式網域再改
  base: isMirror ? '/bitstudy/' : '/',
  markdown: {
    remarkPlugins: [remarkGfm, remarkDirective, remarkCallouts],
    shikiConfig: {
      theme: 'github-dark',
      wrap: true,
    },
  },
  devToolbar: { enabled: false },
});
