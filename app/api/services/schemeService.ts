import { SCHEME } from '../endpoints';

export const SCHEME_ORIGIN = SCHEME.ORIGIN;
export const SCHEME_PAGE_URL = 'https://bmgjewellers.com/scheme';
export const SCHEME_ANDROID_URL = 'https://play.google.com/store/apps/details?id=com.bmg.bmgscheme';
export const SCHEME_IOS_URL = 'https://apps.apple.com/us/app/bmg-digi-scheme/id6755905380';

export type SchemeLanguage = 'en' | 'tm';
export interface SchemeRecord {
  Id: number;
  schemeId: number;
  schemeName: string;
  SchemeImage?: string | null;
  BigSchemeImage?: string | null;
  SchemeDescription?: string | null;
  QRBanner?: string | null;
}

export const schemeImageUrl = (path?: string | null): string | undefined => {
  if (!path) return undefined;
  if (/^https?:\/\//i.test(path)) return path;
  return `${SCHEME_ORIGIN}/${path.replace(/^\/+/, '')}`;
};

// This is the public API used by the scheme website. Keep app login tokens
// out of requests to the separate scheme service.
const getRecords = async (query: string, signal?: AbortSignal): Promise<SchemeRecord[]> => {
  const response = await fetch(`${SCHEME_ORIGIN}${SCHEME.FILTER}?${query}`, { signal });
  if (!response.ok) throw new Error('Unable to load the savings schemes. Please try again.');
  const result = await response.json();
  if (!Array.isArray(result?.data)) throw new Error('The scheme information is unavailable. Please try again.');
  return result.data;
};

export const getSchemeContent = async (language: SchemeLanguage, signal?: AbortSignal) => {
  const [schemes, banners] = await Promise.all([
    getRecords(`language=${language}`, signal),
    getRecords('keyvalue=banner', signal),
  ]);
  const isConditions = (scheme: SchemeRecord) =>
    scheme.schemeId === 4 || /general\s*conditions|terms|conditions|t\s*&\s*c/i.test(scheme.schemeName);
  return {
    schemes: [...schemes].sort((a, b) =>
      Number(isConditions(a)) - Number(isConditions(b)) || a.schemeId - b.schemeId),
    banners,
  };
};
