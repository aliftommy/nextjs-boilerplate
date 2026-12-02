'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { HEADER, HEADER_NAV, navCurrent } from '@/lib/data';
import { useUI } from './ui';
import { useLang } from './lang';

// Layout: foto beranda/section1.jpg. A brown slatted banner with the glowing logo (scrolls away),
// then a white bar with the slogan and the menu (stays at the top while scrolling).

export default function Header() {
  const pathname = usePathname();
  const { t, L } = useLang();
  const { openDrawer } = useUI();
  const home = L('Kopi Padu Rasa, ke beranda', 'Kopi Padu Rasa, go to home');

  return (
    <header className="site-header">
      <div className="banner">
        <div className="container banner__inner">
          <Link className="banner__mark" href="/" aria-label={home}>
            <img src="/img/logo-mark-light.svg" alt="" width="188" height="200" />
          </Link>
          <Link className="banner__word" href="/" tabIndex={-1} aria-hidden="true">
            <span>Kopi</span><span>Padu</span><span>Rasa</span>
          </Link>
        </div>
      </div>
      <div className="navbar">
        <div className="container navbar__inner">
          <p className="slogan">{HEADER.slogan}</p>
          <nav className="nav" aria-label={L('Navigasi utama', 'Main navigation')}>
            <ul className="nav__list">
              {HEADER_NAV.map((n) => (
                <li key={n.href}>
                  <Link className="nav__link" href={n.href} aria-current={navCurrent(n.href, pathname)}>{t(n)}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <button type="button" className="burger" aria-haspopup="dialog" aria-label={t(HEADER.tombol_menu_hp)} onClick={openDrawer}>
            <span /><span /><span />
          </button>
        </div>
      </div>
    </header>
  );
}
