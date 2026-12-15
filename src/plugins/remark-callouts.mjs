import { visit } from 'unist-util-visit';

/**
 * 把 remark-directive 的 container directive 轉成 <aside class="callout callout--xxx">。
 *
 *   :::tip[💡 小技巧]
 *   內容
 *   :::
 *
 * 支援：note / tip / warning / danger / info / try / challenge / key / example / quiz / exam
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
    });
  };
}
