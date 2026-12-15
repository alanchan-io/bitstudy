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
    level: z.number().int().min(1).max(4).optional(),
    order: z.number().optional(),
    minutes: z.number().optional(),
    tags: z.array(z.string()).default([]),
    cover: z.string().optional(),
    prereq: z.array(z.string()).default([]),
    status: z.enum(['draft', 'published']).default('published'),
    translation: z.enum(['source', 'translated', 'outdated']).default('translated'),
  }),
});

export const collections = { books };
