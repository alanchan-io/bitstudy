import { defineConfig } from 'astro/config';
import remarkGfm from 'remark-gfm';
import remarkDirective from 'remark-directive';
import remarkCallouts from './src/plugins/remark-callouts.mjs';

// TODO: 換成正式網域（用於 canonical / hreflang / sitemap）
export default defineConfig({
  site: 'https://bitstudy.friendly-stretch-f9e.workers.dev', // 暫存部署網址；有正式網域再改
  markdown: {
    remarkPlugins: [remarkGfm, remarkDirective, remarkCallouts],
    shikiConfig: {
      theme: 'github-dark',
      wrap: true,
    },
  },
  devToolbar: { enabled: false },
});
