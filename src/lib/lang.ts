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

export type UiText = {
  docs: string;
  onThisPage: string;
  prev: string;
  next: string;
  edit: string;
  report: string;
  browse: string;
  hide: string;
  language: string;
};

const UI: Record<string, UiText> = {
  '': { docs: 'Docs', onThisPage: 'On this page', prev: 'Previous', next: 'Next', edit: 'Edit this page on GitHub', report: 'Report a problem', browse: 'Browse pages', hide: 'Hide pages', language: 'Language' },
  no: { docs: 'Dokumentasjon', onThisPage: 'På denne siden', prev: 'Forrige', next: 'Neste', edit: 'Rediger denne siden på GitHub', report: 'Meld fra om en feil', browse: 'Bla gjennom sider', hide: 'Skjul sider', language: 'Språk' },
  da: { docs: 'Dokumentation', onThisPage: 'På denne side', prev: 'Forrige', next: 'Næste', edit: 'Rediger denne side på GitHub', report: 'Rapportér et problem', browse: 'Gennemse sider', hide: 'Skjul sider', language: 'Sprog' },
  sv: { docs: 'Dokumentation', onThisPage: 'På den här sidan', prev: 'Föregående', next: 'Nästa', edit: 'Redigera den här sidan på GitHub', report: 'Rapportera ett problem', browse: 'Bläddra bland sidor', hide: 'Dölj sidor', language: 'Språk' }
};

export const ui = (code: string): UiText => UI[code] ?? UI[''];
