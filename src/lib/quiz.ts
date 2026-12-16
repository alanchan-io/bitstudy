import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkDirective from 'remark-directive';
import remarkRehype from 'remark-rehype';
import rehypeStringify from 'rehype-stringify';
import { codeToHtml } from 'shiki';
import remarkCallouts from '../plugins/remark-callouts.mjs';

/**
 * 章節測驗（:::quiz / :::exam）的抽取與渲染。
 *
 * 測驗不再出現在章節閱讀頁（astro.config.mjs 的 remarkStripQuizzes 會把它移走），
 * 而是由獨立的章節測驗頁（/[lang]/books/<book>/<chapter>/quiz/）在 build 時
 * 從章節 Markdown 原檔抽出區塊、用同一套 remark 管線渲染，內容只有單一來源。
 *
 * 每題解析：在該題選項清單之後空一行寫一段 blockquote（> 解析：…），
 * remark-callouts 會把它變成 <blockquote class="quiz-explain" hidden>，
 * 前端按「核對答案」後才顯示（只顯示已作答的題目）。
 */

export type QuizKind = 'quiz' | 'exam';

export interface RawQuizBlock {
  /** 章內次序（0 起），與舊閱讀頁的 boxIndex 對應 → quiz-results 的 key 不變 */
  index: number;
  kind: QuizKind;
  title: string;
  markdown: string;
}

export interface QuizBlock extends RawQuizBlock {
  html: string;
  questions: number;
  hasExplanation: boolean;
}

export interface ChapterQuizSummary {
  /** 測驗區塊總數（小測 + 大測） */
  blockCount: number;
  quizCount: number;
  examCount: number;
  questionCount: number;
  /** 每題解析的題目數 / 有解析的題目數（給內容檢查用） */
  explainedQuestions: number;
}

export interface ChapterQuizzes extends ChapterQuizSummary {
  blocks: QuizBlock[];
}

/** 從章節 Markdown 抽出頂層的 :::quiz / :::exam 區塊（按出現順序）。 */
export function parseQuizBlocks(markdown: string): RawQuizBlock[] {
  const lines = String(markdown ?? '').replace(/\r\n?/g, '\n').split('\n');
  const found: { kind: QuizKind; title: string; markdown: string }[] = [];
  let fence = false;
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (/^\s{0,3}(?:```|~~~)/.test(line)) {
      fence = !fence;
      i += 1;
      continue;
    }
    if (!fence) {
      const m = /^:::(quiz|exam)(?:\[(.*)\])?\s*$/.exec(line);
      if (m) {
        let j = i + 1;
        let innerFence = false;
        const body: string[] = [];
        while (j < lines.length) {
          const l = lines[j];
          if (/^\s{0,3}(?:```|~~~)/.test(l)) {
            innerFence = !innerFence;
          } else if (!innerFence && l.trim() === ':::') {
            break;
          }
          body.push(l);
          j += 1;
        }
        found.push({
          kind: m[1] as QuizKind,
          title: (m[2] || '').trim(),
          markdown: body.join('\n').trim(),
        });
        i = j + 1;
        continue;
      }
    }
    i += 1;
  }

  return found.map((b, index) => ({ ...b, index }));
}

/** 數一個測驗區塊有幾題：每組連續的 task list（- [x] / - [ ]）算 1 題。 */
export function countQuizQuestions(markdown: string): number {
  const lines = String(markdown ?? '').replace(/\r\n?/g, '\n').split('\n');
  let fence = false;
  let inOptions = false;
  let count = 0;
  for (const line of lines) {
    if (/^\s{0,3}(?:```|~~~)/.test(line)) {
      fence = !fence;
      inOptions = false;
      continue;
    }
    if (fence) continue;
    const isTask = /^\s*[-*+]\s+\[[ xX]\](?:\s|$)/.test(line);
    if (isTask) {
      if (!inOptions) {
        count += 1;
        inOptions = true;
      }
    } else {
      inOptions = false;
    }
  }
  return count;
}

/** 有幾題寫了解析（blockquote 在選項清單之後；quiz 內任何 blockquote 都算解析）。 */
export function countExplainedQuestions(markdown: string): number {
  const lines = String(markdown ?? '').replace(/\r\n?/g, '\n').split('\n');
  const hasExplain: boolean[] = [];
  let fence = false;
  let inOptions = false;
  let q = -1;
  for (const line of lines) {
    if (/^\s{0,3}(?:```|~~~)/.test(line)) {
      fence = !fence;
      inOptions = false;
      continue;
    }
    if (fence) continue;
    if (/^\s*[-*+]\s+\[[ xX]\](?:\s|$)/.test(line)) {
      if (!inOptions) {
        q += 1;
        hasExplain[q] = false;
      }
      inOptions = true;
      continue;
    }
    if (/^\s{0,3}>/.test(line) && q >= 0) {
      hasExplain[q] = true;
    }
    inOptions = false;
  }
  return hasExplain.filter(Boolean).length;
}

/* ─────────────────────────── rendering ─────────────────────────── */

function textOf(node: any): string {
  if (!node) return '';
  if (node.type === 'text') return node.value || '';
  if (!Array.isArray(node.children)) return '';
  return node.children.map(textOf).join('');
}

/**
 * rehype plugin：把 <pre><code class="language-x"> 換成 Shiki 高亮（與全站 markdown 設定一致）。
 * 只有少數測驗題目含程式碼區塊，沒有語言標記時當純文字處理。
 */
function rehypeShiki() {
  return async (tree: any) => {
    const pres: any[] = [];
    const walk = (node: any) => {
      if (!node || typeof node !== 'object') return;
      if (node.type === 'element' && node.tagName === 'pre') {
        pres.push(node);
        return;
      }
      if (Array.isArray(node.children)) node.children.forEach(walk);
    };
    walk(tree);

    await Promise.all(
      pres.map(async (pre) => {
        const code = (pre.children || []).find(
          (c: any) => c && c.type === 'element' && c.tagName === 'code'
        );
        if (!code) return;
        const classes: string[] = Array.isArray(code.properties?.className)
          ? code.properties.className
          : [];
        const langClass = classes.find(
          (c) => typeof c === 'string' && c.startsWith('language-')
        );
        const lang = langClass ? langClass.slice('language-'.length) : 'text';
        try {
          const html = await codeToHtml(textOf(code), { lang, theme: 'github-dark' });
          pre.type = 'raw';
          pre.value = html;
          delete pre.tagName;
          delete pre.properties;
          delete pre.children;
        } catch {
          /* fall back to the plain code block */
        }
      })
    );
  };
}

let processorPromise: Promise<any> | null = null;

function getProcessor() {
  if (!processorPromise) {
    processorPromise = Promise.resolve(
      unified()
        .use(remarkParse)
        .use(remarkGfm)
        .use(remarkDirective)
        .use(remarkCallouts)
        .use(remarkRehype, { allowDangerousHtml: true })
        .use(rehypeShiki)
        .use(rehypeStringify, { allowDangerousHtml: true })
    );
  }
  return processorPromise;
}

/** 把一個測驗區塊渲染成 HTML（<aside class="callout callout--quiz">…</aside>）。 */
export async function renderQuizBlock(block: RawQuizBlock): Promise<string> {
  const processor = await getProcessor();
  const md = `:::${block.kind}[${block.title}]\n${block.markdown}\n:::`;
  const file = await processor.process(md);
  return String(file);
}

/** 只要統計數字（閱讀頁入口卡、書本測驗總覽用；不渲染 HTML）。 */
export function summarizeQuizzes(markdown: string): ChapterQuizSummary {
  const raw = parseQuizBlocks(markdown);
  let questionCount = 0;
  let explainedQuestions = 0;
  for (const b of raw) {
    questionCount += countQuizQuestions(b.markdown);
    explainedQuestions += countExplainedQuestions(b.markdown);
  }
  return {
    blockCount: raw.length,
    quizCount: raw.filter((b) => b.kind === 'quiz').length,
    examCount: raw.filter((b) => b.kind === 'exam').length,
    questionCount,
    explainedQuestions,
  };
}

/** 抽出並渲染整章所有測驗（章節測驗頁用）。 */
export async function getChapterQuizzes(markdown: string): Promise<ChapterQuizzes> {
  const raw = parseQuizBlocks(markdown);
  const blocks: QuizBlock[] = [];
  for (const b of raw) {
    blocks.push({
      ...b,
      html: await renderQuizBlock(b),
      questions: countQuizQuestions(b.markdown),
      hasExplanation: countExplainedQuestions(b.markdown) > 0,
    });
  }
  return {
    blocks,
    blockCount: blocks.length,
    quizCount: blocks.filter((b) => b.kind === 'quiz').length,
    examCount: blocks.filter((b) => b.kind === 'exam').length,
    questionCount: blocks.reduce((sum, b) => sum + b.questions, 0),
    explainedQuestions: blocks.reduce(
      (sum, b) => sum + countExplainedQuestions(b.markdown),
      0
    ),
  };
}
