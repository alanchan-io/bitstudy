/**
 * 全站設定。上線前記得把 github 改成真正的 repo（例如 https://github.com/<你的帳號>/bitstudy）。
 */
export const SITE = {
  name: 'BitStudy',
  nameZh: '位元書房',
  github: 'https://github.com/alanchan20121201-prog/bitstudy',
  licenseContent: 'CC BY-SA 4.0',
  licenseCode: 'MIT',
} as const;

/** GitHub 上內容資料夾的路徑（給「建議修改」連結用） */
export const CONTENT_DIR = 'content/books';
