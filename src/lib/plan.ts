import fs from 'node:fs';
import path from 'node:path';

export interface PlanBook {
  title: string;
  level: string;
  note: string;
}

const TRACK_BY_NUMBER: Record<string, string> = {
  '1': 'basics',
  '2': 'hardware',
  '3': 'os',
  '4': 'network',
  '5': 'programming',
  '6': 'web',
  '7': 'data',
  '8': 'security',
  '9': 'ai',
  '10': 'productivity',
  '11': 'sysadmin',
  '12': 'cs',
};

let cached: Record<string, PlanBook[]> | null = null;

/**
 * 解析 docs/book-plan.md §4「各方向核心書目」，取得每個方向規劃中的書單。
 * 書名為規劃時的繁體中文暫定名稱；已上架的書由呼叫端比對後排除。
 */
export function getPlanBooks(): Record<string, PlanBook[]> {
  if (cached) return cached;
  const out: Record<string, PlanBook[]> = {};
  try {
    const file = path.resolve(process.cwd(), 'docs', 'book-plan.md');
    const text = fs.readFileSync(file, 'utf-8');
    const startMatch = /^## 4\./m.exec(text);
    if (!startMatch) {
      cached = out;
      return out;
    }
    const rest = text.slice(startMatch.index);
    const endMatch = /^## 5\./m.exec(rest.slice(1));
    const section = endMatch ? rest.slice(0, endMatch.index + 1) : rest;
    const chunks = section.split(/^### 方向 /m).slice(1);
    for (const chunk of chunks) {
      const head = /^(\d+)：([^\n]*)\n/.exec(chunk);
      if (!head) continue;
      const trackId = TRACK_BY_NUMBER[head[1]];
      if (!trackId) continue;
      const body = chunk.slice(head[0].length);
      const items: PlanBook[] = [];
      for (const line of body.split(/\r?\n/)) {
        const im = /^\d+\.\s+(.+)$/.exec(line.trim());
        if (!im) continue;
        const raw = im[1].trim();
        let title = raw;
        let note = '';
        const pm = /^(.*?)（(.+)）\s*$/.exec(raw);
        if (pm) {
          title = pm[1].trim();
          note = pm[2].trim();
        }
        const lm = /L[1-4](?:–L?[1-4])?/.exec(note) || /L[1-4](?:–L?[1-4])?/.exec(raw);
        const level = lm ? lm[0].replace(/–L(\d)/, '–L$1') : '';
        const noteClean = note
          .replace(/^L[1-4](?:–L?[1-4])?\s*[；;]?\s*/, '')
          .trim();
        items.push({ title, level, note: noteClean });
      }
      out[trackId] = items;
    }
  } catch {
    // 沒有 docs/book-plan.md 時（例如單獨建置內容目錄）忽略規劃書單
  }
  cached = out;
  return out;
}
