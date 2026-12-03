'use client';
import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useState } from 'react';
import { TAB_TITLES } from '@/lib/data';

const KEY = 'kpr-lang';
const LangCtx = createContext(null);

// Tab title in the chosen language. Next.js writes <title> from metadata (always Indonesian) on load
// and on every page change, after the page's own effects have run, so setting document.title once
// gets overwritten. Instead, watch <title> and swap it to its pair in the chosen language whenever it changes.
const TITLE_IN = { en: new Map(), id: new Map() };
for (const t of TAB_TITLES) {
  TITLE_IN.en.set(t.id, t.en);
  TITLE_IN.id.set(t.en, t.id);
}

function setTitleText(text) {
  const el = document.querySelector('title');
  // Change React's own text node instead of replacing it, so Next's later title updates still land on it (and get swapped again).
  if (el && el.childNodes.length === 1 && el.firstChild.nodeType === Node.TEXT_NODE) el.firstChild.data = text;
  else document.title = text;
}

function useTitleInLang(lang) {
  useLayoutEffect(() => {
    const fix = () => {
      const now = document.title;
      const want = TITLE_IN[lang].get(now);
      if (want && want !== now) setTitleText(want);
    };
    fix();
    const mo = new MutationObserver(fix);
    mo.observe(document.head, { subtree: true, childList: true, characterData: true });
    return () => mo.disconnect();
  }, [lang]);
}

function readPreferred() {
  const root = document.documentElement;
  if (root.getAttribute('data-lang') === 'en') return 'en';
  try {
    const l = new URLSearchParams(location.search).get('lang') || localStorage.getItem(KEY);
    return l === 'en' ? 'en' : 'id';
  } catch {
    return 'id';
  }
}

export function LangProvider({ children }) {
  const [lang, setLangState] = useState('id');
  useTitleInLang(lang);

  useLayoutEffect(() => {
    const l = readPreferred();
    setLangState(l);
    const root = document.documentElement;
    root.setAttribute('data-lang', l);
    root.lang = l;
    root.classList.add('i18n-ready');
  }, []);

  const setLang = useCallback((l) => {
    setLangState(l);
    const root = document.documentElement;
    root.setAttribute('data-lang', l);
    root.lang = l;
    try { localStorage.setItem(KEY, l); } catch {}
  }, []);

  const value = useMemo(() => ({
    lang,
    setLang,
    t: (v) => (v && typeof v === 'object' ? (v[lang] != null ? v[lang] : v.id) : v),
    L: (id, en) => (lang === 'en' ? en : id),
  }), [lang, setLang]);

  return <LangCtx.Provider value={value}>{children}</LangCtx.Provider>;
}

export function useLang() {
  return useContext(LangCtx);
}

export function T({ id, en }) {
  const { lang } = useLang();
  return <>{lang === 'en' ? en : id}</>;
}
