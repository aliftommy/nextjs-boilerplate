'use client';
import Link from 'next/link';
import { useRef, useState } from 'react';
import { BIG_ORDER, MENU, WA_ORDER } from '@/lib/data';
import { gsap, motionOK, useGSAP } from '@/lib/gsap';
import { LOGO_PATHS, LOGO_STROKE, LOGO_VIEWBOX } from '@/lib/logo';
import { IconChevron } from '../icons';
import { T, useLang } from '../lang';

// Section 1 of the home page (layout: foto beranda/section1.jpg): one rounded card holding the slider.
// Slide 1 is Big Order: the drawing (van, booth, city, hill) is an image, all text is HTML on top of it.
const AUTOPLAY_SECONDS = 5;
const VEIL_MAX_MS = 2200;
let stopTimer = 0;

function imgSet(base, widths, main) {
  return { src: `${base}-${main}.webp`, srcSet: widths.map((w) => `${base}-${w}.webp ${w}w`).join(', ') };
}
const PLATE = imgSet('/img/beranda/big-order', [800, 1200, 1600, 2076], 1600);
// small copy (blurred) fills the card around a poster whose shape differs from the card's
const slideImg = (name) => ({ ...imgSet(`/img/beranda/slide-${name}`, [800, 1200, 1600, 2400], 1600), small: `/img/beranda/slide-${name}-800.webp` });

const BOTTLES = [
  { img: 'coklat-1l', l: '0%', b: '4%', r: '-10deg' },
  { img: 'kpa-1l', l: '20%', b: '22%', r: '-3deg' },
  { img: 'kpk-1l', l: '41%', b: '10%', r: '5deg' },
  { img: 'matcha-1l', l: '61%', b: '26%', r: '11deg' },
];

export function HeroVeil() {
  return (
    <div className="veil" aria-hidden="true">
      <svg className="veil__mark" viewBox={LOGO_VIEWBOX} strokeWidth={LOGO_STROKE}>
        {LOGO_PATHS.map((d) => <path key={d} pathLength="1" d={d} />)}
      </svg>
    </div>
  );
}

function whenReady(img, veil) {
  const settle = (p) => Promise.resolve(p).catch(() => {});
  const jobs = [settle(document.fonts?.ready), settle(img?.decode?.())];
  try { veil.getAnimations({ subtree: true }).forEach((a) => jobs.push(settle(a.finished))); } catch {}
  const cap = new Promise((r) => setTimeout(r, Math.max(250, VEIL_MAX_MS - performance.now())));
  return Promise.race([Promise.all(jobs), cap]);
}

// "Padu GO!" style badge: two lines of lettering over a brown disc.
function PkgLogo({ name, i }) {
  const [a, b = ''] = name.toUpperCase().split(' ');
  const long = b.length > 3;
  const g = `pkg-disc-${i}`;
  return (
    <svg className="pkg__logo" viewBox="0 0 132 100" aria-hidden="true">
      <defs>
        <radialGradient id={g} cx="36%" cy="30%" r="78%">
          <stop offset="0" stopColor="#8f6e3c" />
          <stop offset="1" stopColor="#5c4527" />
        </radialGradient>
      </defs>
      <circle cx="62" cy="52" r="38" fill={`url(#${g})`} />
      <g className="pkg__ink" transform="rotate(-8 62 52)">
        <text x="60" y="47" textAnchor="middle">{a}</text>
        <text x={long ? 66 : 61} y="81" textAnchor="middle" className={long ? 'is-long' : undefined}>{b}</text>
      </g>
    </svg>
  );
}

function BigOrderSlide({ label }) {
  const { t, L } = useLang();
  const s = BIG_ORDER;
  return (
    <div className="slide slide--bo" role="group" aria-roledescription="slide" aria-label={label}>
      <div className="bo">
        <img className="bo__plate" {...PLATE} sizes="(min-width: 1260px) 1200px, 100vw" alt="" width="2076" height="814" fetchPriority="high" />
        <div className="bo__body">
          <h2 className="bo__title" id="boTitle">{t(s.judul)}</h2>
          <ul className="bo__pkgs">
            {s.paket.map((p, i) => (
              <li className="pkg" key={p.nama}>
                <PkgLogo name={p.nama} i={i} />
                <span className="sr-only">{p.nama}: </span>
                <span className="pkg__cap">{t(p.keterangan)}</span>
              </li>
            ))}
          </ul>
          <div className="bo__cta">
            <p className="bo__ask" id="boAsk">{t(s.ajakan)}</p>
            <a className="bo__phone" href={s.link} target="_blank" rel="noopener" aria-describedby="boAsk"
              aria-label={L(`WhatsApp ${s.nomor} untuk Big Order`, `WhatsApp ${s.nomor} for Big Orders`)}>{s.nomor}</a>
          </div>
        </div>
      </div>
    </div>
  );
}

function PosterSlide({ img, alt, href, label }) {
  const Media = href ? 'a' : 'div';
  const extra = href ? { href, target: '_blank', rel: 'noopener' } : {};
  return (
    <div className="slide slide--poster" role="group" aria-roledescription="slide" aria-label={label}>
      <Media className="slide__media" {...extra}>
        <img className="slide__fill" src={img.small} alt="" aria-hidden="true" loading="lazy" decoding="async" />
        <img className="slide__img" src={img.src} srcSet={img.srcSet} sizes="(min-width: 1260px) 820px, 100vw" width="1600" height="933" loading="lazy" decoding="async" alt={alt} />
      </Media>
    </div>
  );
}

export default function HeroSlider() {
  const { L } = useLang();
  const boxRef = useRef(null);
  const vpRef = useRef(null);
  const api = useRef({ go() {} });
  const [idx, setIdx] = useState(0);
  const N = 3;
  const seliter = MENU.kategori.find((c) => /seliter/.test(c.alamat_bagian));
  const of = (k) => L(`${k} dari ${N}`, `${k} of ${N}`);

  useGSAP((ctx, contextSafe) => {
    const vp = vpRef.current;
    const box = boxRef.current;
    const root = document.documentElement;
    const motion = motionOK();
    let i = 0;
    let tween = null;
    let timer = null;
    let hold = false;
    let alive = true;

    const go = contextSafe((k, smooth = true) => {
      i = (k + N) % N;
      setIdx(i);
      if (tween) tween.kill();
      const x = i * vp.clientWidth;
      if (!smooth || !motion) { vp.scrollLeft = x; tween = null; return; }
      vp.style.scrollSnapType = 'none';
      tween = gsap.to(vp, {
        scrollTo: { x, autoKill: false },
        duration: 0.85,
        ease: 'power3.inOut',
        onComplete: () => { vp.style.scrollSnapType = ''; tween = null; },
        onInterrupt: () => { vp.style.scrollSnapType = ''; tween = null; },
      });
    });
    const tick = contextSafe(() => {
      if (timer) timer.kill();
      if (!motion || hold || document.hidden) return;
      timer = gsap.delayedCall(AUTOPLAY_SECONDS, () => { go(i + 1); tick(); });
    });
    api.current = { go: (k) => { go(k); tick(); } };

    let raf = 0;
    const onScroll = () => {
      if (tween) return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const k = Math.round(vp.scrollLeft / vp.clientWidth);
        if (k !== i && k >= 0 && k < N) { i = k; setIdx(k); }
      });
    };
    const onKey = (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(i + 1); tick(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(i - 1); tick(); }
    };
    const pause = () => { hold = true; tick(); };
    const resume = () => { hold = false; tick(); };
    const onResize = () => go(i, false);

    vp.addEventListener('scroll', onScroll, { passive: true });
    vp.addEventListener('keydown', onKey);
    vp.addEventListener('touchstart', tick, { passive: true });
    box.addEventListener('mouseenter', pause);
    box.addEventListener('mouseleave', resume);
    box.addEventListener('focusin', pause);
    box.addEventListener('focusout', resume);
    document.addEventListener('visibilitychange', tick);
    window.addEventListener('resize', onResize);

    // First visit per session: the cream veil with the drawn logo fades, the banner neon switches on,
    // then slide 1 builds up. Later visits start in the final state.
    clearTimeout(stopTimer);
    const veil = document.querySelector('.veil');
    const endVeil = () => {
      root.classList.remove('intro-veil');
      if (veil) gsap.set([veil, veil.firstChild], { clearProps: 'all' });
    };
    let intro = motion && root.classList.contains('intro');
    if (motion && !intro) {
      try {
        if (!sessionStorage.getItem('kpr-intro')) { intro = true; sessionStorage.setItem('kpr-intro', '1'); root.classList.add('intro'); }
      } catch {}
    }
    const withVeil = intro && !!veil && root.classList.contains('intro-veil');
    if (!withVeil) endVeil();

    if (!intro) {
      root.classList.remove('intro');
      tick();
    } else {
      const q = gsap.utils.selector(box);
      const glow = document.querySelectorAll('.banner__mark img, .banner__word');
      const parts = q('.bo__title, .pkg, .bo__cta');
      const done = () => {
        root.classList.remove('intro');
        gsap.set([...parts, ...glow, box], { clearProps: 'transform,opacity,visibility,filter' });
        tick();
      };
      const o = withVeil ? 0.35 : 0;
      const tl = gsap.timeline({ paused: withVeil, onComplete: done });
      if (withVeil) {
        tl.set(veil, { pointerEvents: 'none' }, 0);
        tl.to(veil.firstChild, { scale: 1.08, autoAlpha: 0, duration: 0.4, ease: 'power2.in' }, 0);
        tl.to(veil, { autoAlpha: 0, duration: 0.75, ease: 'power2.inOut' }, 0.15);
        tl.call(endVeil, null, 0.9);
      }
      // neon: two quick flickers, then steady
      tl.set(glow, { autoAlpha: 0.15 }, 0);
      glow.forEach((el, k) => tl.to(el, {
        keyframes: [{ autoAlpha: 1, duration: 0.06 }, { autoAlpha: 0.3, duration: 0.08 }, { autoAlpha: 1, duration: 0.05 }, { autoAlpha: 0.55, duration: 0.1 }, { autoAlpha: 1, duration: 0.2 }],
      }, o + 0.1 + k * 0.14));
      tl.fromTo(box, { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out' }, o);
      tl.fromTo(q('.bo__title'), { autoAlpha: 0, y: -26 }, { autoAlpha: 1, y: 0, duration: 0.7, ease: 'power3.out' }, o + 0.3);
      tl.fromTo(q('.pkg'), { autoAlpha: 0, scale: 0.55, rotation: -10 }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.6, ease: 'back.out(2)', stagger: 0.12 }, o + 0.55);
      tl.fromTo(q('.bo__cta'), { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power3.out' }, o + 0.85);
      if (withVeil) {
        veil.style.animation = 'none';
        whenReady(q('.bo__plate')[0], veil).then(() => { if (alive) tl.play(); });
      }
    }

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      vp.removeEventListener('scroll', onScroll);
      vp.removeEventListener('keydown', onKey);
      vp.removeEventListener('touchstart', tick);
      box.removeEventListener('mouseenter', pause);
      box.removeEventListener('mouseleave', resume);
      box.removeEventListener('focusin', pause);
      box.removeEventListener('focusout', resume);
      document.removeEventListener('visibilitychange', tick);
      window.removeEventListener('resize', onResize);
      stopTimer = setTimeout(() => root.classList.remove('intro', 'intro-veil'), 0);
    };
  }, { scope: boxRef });

  return (
    <section className="hs" id="big-order" aria-labelledby="boTitle">
      <div className="container">
        <div className="slider" ref={boxRef} role="region" aria-roledescription="carousel" aria-label={L('Big Order dan promo Kopi Padu Rasa', 'Kopi Padu Rasa big orders and promos')}>
          <div className="slider__viewport" ref={vpRef} tabIndex={0} aria-label={L('Geser untuk melihat slide lain', 'Swipe to see more slides')}>
            <BigOrderSlide label={of(1)} />

            <PosterSlide label={of(2)} img={slideImg('pesan-cepat')} href={WA_ORDER}
              alt={L(
                'Pesan cepat? WhatsApp Kopi Padu Rasa 0881-0367-54178. Klik untuk chat: Min, saya mau order.',
                "Need it fast? WhatsApp Kopi Padu Rasa at 0881-0367-54178. Click to chat: Hi, I'd like to order.",
              )} />

            <div className="slide slide--seliter" role="group" aria-roledescription="slide" aria-label={of(3)}>
              <div className="slide__media seliter">
                <div className="seliter__text">
                  <p className="kicker kicker--light">Seliter Padu</p>
                  <h3 className="seliter__title">
                    <T id={<>Seliter<br /><em>lebih puas.</em></>} en={<>A whole liter,<br /><em>extra satisfying.</em></>} />
                  </h3>
                  <ul className="seliter__prices">
                    {seliter?.produk.map((p) => {
                      const m = /(Rp.*)$/.exec(p.harga);
                      return <li key={p.nama}><span>{p.nama}</span><b>{m ? m[1] : p.harga}</b></li>;
                    })}
                  </ul>
                  <Link className="btn btn--cream" href="/menu/#menu-seliter">
                    <span><T id="Lihat Seliter Padu" en="See Seliter Padu" /></span><span className="arr" aria-hidden="true">→</span>
                  </Link>
                </div>
                <div className="seliter__bottles" aria-hidden="true">
                  {BOTTLES.map((b) => (
                    <span key={b.img} className="bottle" style={{ '--l': b.l, '--b': b.b, '--r': b.r }}>
                      <img src={`/img/produk/${b.img}.webp`} alt="" width="640" height="640" loading="lazy" />
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <button type="button" className="slider__arrow slider__arrow--prev" aria-label={L('Slide sebelumnya', 'Previous slide')} onClick={() => api.current.go(idx - 1)}>
            <IconChevron dir="left" />
          </button>
          <button type="button" className="slider__arrow slider__arrow--next" aria-label={L('Slide berikutnya', 'Next slide')} onClick={() => api.current.go(idx + 1)}>
            <IconChevron />
          </button>
        </div>
        <div className="slider__dots">
          {Array.from({ length: N }, (_, k) => (
            <button key={k} type="button" className="slider__dot" aria-current={k === idx} aria-label={L('Ke slide ', 'Go to slide ') + (k + 1)}
              onClick={() => api.current.go(k)} />
          ))}
        </div>
      </div>
    </section>
  );
}
