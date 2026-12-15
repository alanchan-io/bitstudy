import { getCollection, type CollectionEntry } from 'astro:content';
import type { Locale } from '../i18n/ui';

export type BookEntry = CollectionEntry<'books'>;

export interface IdParts {
  book: string;
  locale: string;
  file: string;
}

/** 內容 id 的格式：<book>/<locale>/<file>（例如 python-intro/zh-hant/01-first-program） */
export function splitId(id: string): IdParts {
  const [book = '', locale = '', ...rest] = id.split('/');
  return { book, locale, file: rest.join('/') };
}

export async function allEntries(): Promise<BookEntry[]> {
  return await getCollection('books');
}

/** 某語言的每一本書（book.md） */
export async function getBookEntries(locale: Locale): Promise<BookEntry[]> {
  const entries = await allEntries();
  return entries
    .filter((e) => {
      const p = splitId(e.id);
      return p.locale === locale && p.file === 'book';
    })
    .sort((a, b) => (a.data.order ?? 99) - (b.data.order ?? 99));
}

export async function getBookEntry(locale: Locale, book: string): Promise<BookEntry | undefined> {
  const entries = await allEntries();
  return entries.find((e) => {
    const p = splitId(e.id);
    return p.locale === locale && p.book === book && p.file === 'book';
  });
}

/** 某本書、某語言的章節（依 order 排序） */
export async function getChapterEntries(locale: Locale, book: string): Promise<BookEntry[]> {
  const entries = await allEntries();
  return entries
    .filter((e) => {
      const p = splitId(e.id);
      return p.locale === locale && p.book === book && p.file !== 'book';
    })
    .sort((a, b) => (a.data.order ?? 99) - (b.data.order ?? 99));
}

export function chapterSlug(entry: BookEntry): string {
  return splitId(entry.id).file;
}

export function levelRange(chapters: BookEntry[]): [number, number] {
  const levels = chapters.map((c) => c.data.level ?? 1);
  if (levels.length === 0) return [1, 1];
  return [Math.min(...levels), Math.max(...levels)];
}

export function totalMinutes(chapters: BookEntry[]): number {
  return chapters.reduce((sum, c) => sum + (c.data.minutes ?? 0), 0);
}

/** 這個書有哪些語言版本（用於語言切換與 hreflang） */
export async function bookLocales(book: string): Promise<Locale[]> {
  const entries = await allEntries();
  const found = new Set<string>();
  for (const e of entries) {
    const p = splitId(e.id);
    if (p.book === book && p.file === 'book') found.add(p.locale);
  }
  return ['zh-hant', 'zh-hans', 'en', 'ja'].filter((l) => found.has(l)) as Locale[];
}
