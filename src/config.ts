/**
 * 全站設定。上線前記得把 github 改成真正的 repo（例如 https://github.com/<你的帳號>/bitstudy）。
 */
export const SITE = {
  name: 'BitStudy',
  nameZh: '位元書房',
  github: 'https://github.com/alanchan20121201-prog/bitstudy',
  /** 站長／維護者署名（全站四語通用；想改名字只需改這裡）。 */
  author: 'Alan Chan',
  authorUrl: 'https://github.com/alanchan20121201-prog',
  licenseContent: 'CC BY-SA 4.0',
  licenseCode: 'MIT',
} as const;

/** GitHub 上內容資料夾的路徑 */
export const CONTENT_DIR = 'content/books';

/**
 * 網站部署的基底路徑。一般部署（Cloudflare Workers／網域根目錄）為 ''；
 * GitHub Pages 靜態鏡像（MIRROR=1 建置，base: '/bitstudy/'）為 '/bitstudy'。
 */
export const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

/** 靜態鏡像（MIRROR=1）沒有 Worker API：登入、同步與匿名回饋均停用。 */
export const API_ENABLED = import.meta.env.PUBLIC_NO_API !== '1';

/**
 * 介面上是否顯示登入表單（2026-12-16 決定登入功能暫緩 → false）。
 * 改 true 可重新開放帳號頁的登入／同步介面（需要寄信服務設定好才真正可用）。
 */
export const LOGIN_ENABLED = false;

/** 將站內絕對路徑加上部署基底路徑。 */
export function withBase(path: string): string {
  if (/^(https?:|mailto:|tel:|#)/.test(path)) return path;
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${BASE}${clean}`;
}
