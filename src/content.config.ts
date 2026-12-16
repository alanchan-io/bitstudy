import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

/**
 * 內容結構：content/books/<book>/<locale>/<file>.md
 *   - book.md   ：一本書的 metadata（kind: book）
 *   - 其他 .md  ：章節（kind: chapter，檔名即章節 slug，例：01-first-program.md）
 */
const books = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './content/books' }),
  schema: z.object({
    kind: z.enum(['book', 'chapter']).default('chapter'),
    title: z.string(),
    subtitle: z.string().optional(),
    summary: z.string().optional(),
    track: z.string().optional(),
    // 跨方向共用的書：除主要 track 外，也列在這些方向
    extraTracks: z.array(z.string()).default([]),
    type: z.enum(['language', 'systems', 'devdata', 'security', 'ai', 'literacy']).optional(),
    level: z.number().int().min(1).max(4).optional(),
    order: z.number().optional(),
    minutes: z.number().optional(),
    tags: z.array(z.string()).default([]),
    cover: z.string().optional(),
    prereq: z.array(z.string()).default([]),
    reviewedAt: z
      .union([z.string(), z.date()])
      .transform((v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v))
      .optional(),
    appliesTo: z.string().optional(),
    status: z.enum(['draft', 'published']).default('published'),
    translation: z.enum(['source', 'translated', 'outdated']).default('translated'),
  }),
});

export const collections = { books };
