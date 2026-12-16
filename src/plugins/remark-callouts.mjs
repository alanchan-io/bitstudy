import { visit, SKIP } from 'unist-util-visit';

/**
 * 把 remark-directive 的 container directive 轉成 <aside class="callout callout--xxx">。
 *
 *   :::tip[💡 小技巧]
 *   內容
 *   :::
 *
 * 支援：note / tip / warning / danger / info / try / challenge / key / example / quiz / exam
 *
 * quiz / exam 容器內的 blockquote 會變成 <blockquote class="quiz-explain" hidden>：
 * 就是每題的「解析」，由前端在按下「核對答案」後才移除 hidden 顯示。
 */
const KINDS = new Set([
  'note',
  'tip',
  'warning',
  'danger',
  'info',
  'try',
  'challenge',
  'key',
  'example',
  'quiz',
  'exam',
]);

const DEFAULT_TITLES = {
  note: '📌 重點',
  tip: '💡 小技巧',
  warning: '⚠️ 常見錯誤',
  danger: '⛔ 注意',
  info: 'ℹ️ 補充',
  try: '🧪 試試看',
  challenge: '🔥 挑戰題',
  key: '🔑 名詞卡',
  example: '📝 例題',
  quiz: '🧠 小測',
  exam: '🏆 大測',
};

export default function remarkCallouts() {
  return (tree) => {
    visit(tree, 'containerDirective', (node) => {
      if (!KINDS.has(node.name)) return;

      const data = node.data || (node.data = {});
      data.hName = 'aside';
      data.hProperties = { className: ['callout', `callout--${node.name}`] };

      const head = node.children && node.children[0];
      if (head && head.type === 'paragraph' && head.data && head.data.directiveLabel) {
        head.data.hName = 'p';
        head.data.hProperties = { className: ['callout__title'] };
      } else {
        node.children.unshift({
          type: 'paragraph',
          data: {
            hName: 'p',
            hProperties: { className: ['callout__title'] },
          },
          children: [{ type: 'text', value: DEFAULT_TITLES[node.name] || '' }],
        });
      }

      if (node.name === 'quiz' || node.name === 'exam') {
        for (const child of node.children) {
          if (child.type !== 'blockquote') continue;
          child.data = child.data || {};
          child.data.hProperties = {
            ...(child.data.hProperties || {}),
            className: ['quiz-explain'],
            hidden: true,
          };
        }
      }
    });
  };
}

/**
 * 章節正文用：把 :::quiz / :::exam 整個移除（測驗已搬到獨立的章節測驗頁）。
 * 只在 astro.config.mjs 的全站 markdown 管線使用；測驗頁自己用 remarkCallouts 渲染。
 */
export function remarkStripQuizzes() {
  return (tree) => {
    visit(tree, 'containerDirective', (node, index, parent) => {
      if (node.name !== 'quiz' && node.name !== 'exam') return;
      if (!parent || typeof index !== 'number') return;
      parent.children.splice(index, 1);
      return [SKIP, index];
    });
  };
}
