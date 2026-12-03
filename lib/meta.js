import { page } from './data';

export const SITE_URL = (process.env.SITE_URL || 'https://kopipadurasa.com').replace(/\/+$/, '');

// No og:locale:alternate: the English version is switched in the browser (?lang=en),
// so link scrapers such as Facebook only ever receive the Indonesian HTML.
const OG_BASE = {
  type: 'website',
  siteName: 'Kopi Padu Rasa',
  locale: 'id_ID',
  ...(SITE_URL ? { images: ['/img/og-image.jpg'] } : {}),
};

// path: the page's address with a trailing slash (next.config trailingSlash), e.g. '/menu/'.
// It becomes <link rel="canonical"> and og:url, so /menu, /menu/?lang=en and www. all count as one page.
export function pageMeta(title, description, path) {
  const meta = { title, description, openGraph: { ...OG_BASE, title, description } };
  if (path) {
    meta.alternates = { canonical: path };
    meta.openGraph.url = path;
  }
  return meta;
}

const withSlash = (p) => (p.endsWith('/') ? p : p + '/');

// withUrl = false for the root layout: pages without their own metadata (the 404 page)
// must not inherit the home page's canonical.
export function metaOf(name, withUrl = true) {
  const p = page(name);
  return pageMeta(p.judul_tab.id, p.deskripsi_google, withUrl ? withSlash(p.alamat) : undefined);
}
