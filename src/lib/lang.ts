export const LANG_LIST = [
  { code: '', label: 'English' },
  { code: 'no', label: 'Norsk' },
  { code: 'da', label: 'Dansk' },
  { code: 'sv', label: 'Svenska' }
] as const;

export const langHome = (code: string) => (code ? `/wiki/${code}/` : '/wiki/');

export function rememberLang(code: string) {
  try {
    localStorage.setItem('wiki-lang', code || 'en');
  } catch {
    /* storage can be unavailable */
  }
}

export function storedLang(): string {
  try {
    const v = localStorage.getItem('wiki-lang');
    return v === 'no' || v === 'da' || v === 'sv' ? v : '';
  } catch {
    return '';
  }
}
