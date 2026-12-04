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
  search: string;
  searchPlaceholder: string;
  noMatches: string;
  untranslated: string;
  title: string;
  tasks: string;
  untranslatedNote: string;
};

const UI: Record<string, UiText> = {
  '': { untranslatedNote: 'This page is not translated yet. Showing the English version.', search: 'Search the docs', searchPlaceholder: 'Search docs', noMatches: 'No matches.', untranslated: 'English text only', title: 'Woggle documentation', tasks: 'I want to…', docs: 'Docs', onThisPage: 'On this page', prev: 'Previous', next: 'Next', edit: 'Edit this page on GitHub', report: 'Report a problem', browse: 'Browse pages', hide: 'Hide pages', language: 'Language' },
  no: { untranslatedNote: 'Denne siden er ikke oversatt ennå. Viser den engelske versjonen.', search: 'Søk i dokumentasjonen', searchPlaceholder: 'Søk', noMatches: 'Ingen treff.', untranslated: 'bare engelsk tekst', title: 'Woggle-dokumentasjon', tasks: 'Jeg vil…', docs: 'Dokumentasjon', onThisPage: 'På denne siden', prev: 'Forrige', next: 'Neste', edit: 'Rediger denne siden på GitHub', report: 'Meld fra om en feil', browse: 'Bla gjennom sider', hide: 'Skjul sider', language: 'Språk' },
  da: { untranslatedNote: 'Denne side er ikke oversat endnu. Viser den engelske version.', search: 'Søg i dokumentationen', searchPlaceholder: 'Søg', noMatches: 'Ingen resultater.', untranslated: 'kun engelsk tekst', title: 'Woggle-dokumentation', tasks: 'Jeg vil…', docs: 'Dokumentation', onThisPage: 'På denne side', prev: 'Forrige', next: 'Næste', edit: 'Rediger denne side på GitHub', report: 'Rapportér et problem', browse: 'Gennemse sider', hide: 'Skjul sider', language: 'Sprog' },
  sv: { untranslatedNote: 'Den här sidan är inte översatt än. Visar den engelska versionen.', search: 'Sök i dokumentationen', searchPlaceholder: 'Sök', noMatches: 'Inga träffar.', untranslated: 'endast engelsk text', title: 'Woggle-dokumentation', tasks: 'Jag vill…', docs: 'Dokumentation', onThisPage: 'På den här sidan', prev: 'Föregående', next: 'Nästa', edit: 'Redigera den här sidan på GitHub', report: 'Rapportera ett problem', browse: 'Bläddra bland sidor', hide: 'Dölj sidor', language: 'Språk' }
};

export const ui = (code: string): UiText => UI[code] ?? UI[''];
