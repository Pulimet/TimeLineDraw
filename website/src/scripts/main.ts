const root = document.documentElement;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const THEME_KEY = 'tld-docs-theme';

type Theme = 'light' | 'dark';
const currentTheme = (): Theme => (root.dataset.theme === 'dark' ? 'dark' : 'light');

// Theme: system preference by default, manual choice remembered.
function applyTheme(theme: Theme) {
  root.dataset.theme = theme;
  document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]').forEach((btn) => {
    btn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  });
  window.dispatchEvent(new CustomEvent('themechange'));
}

function setTheme(theme: Theme) {
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  if (doc.startViewTransition && !reduceMotion.matches) doc.startViewTransition(() => applyTheme(theme));
  else applyTheme(theme);
}

applyTheme(currentTheme());
document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]').forEach((btn) =>
  btn.addEventListener('click', () => {
    const next: Theme = currentTheme() === 'dark' ? 'light' : 'dark';
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // storage unavailable
    }
    setTheme(next);
  }),
);
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(THEME_KEY);
  } catch {
    // storage unavailable
  }
  if (!saved) setTheme(e.matches ? 'dark' : 'light');
});

// Header shadow and mobile menu.
const onScroll = () => root.classList.toggle('scrolled', window.scrollY > 8);
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

const menuBtn = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
const navEl = document.getElementById('site-nav');
if (menuBtn && navEl) {
  const setOpen = (open: boolean) => {
    navEl.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
  };
  menuBtn.addEventListener('click', () => setOpen(!navEl.classList.contains('open')));
  navEl.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('a')) setOpen(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navEl.classList.contains('open')) {
      setOpen(false);
      menuBtn.focus();
    }
  });
}

// Active nav link.
const navLinks = [...document.querySelectorAll<HTMLAnchorElement>('.nav a[href^="#"]')];
const navObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((a) => a.setAttribute('aria-current', String(a.getAttribute('href') === `#${entry.target.id}`)));
    });
  },
  { rootMargin: '-45% 0px -50% 0px' },
);
navLinks.forEach((a) => {
  const target = document.querySelector(a.getAttribute('href')!);
  if (target) navObserver.observe(target);
});

// Scroll reveals.
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { rootMargin: '0px 0px -8% 0px', threshold: 0.05 },
);
document.querySelectorAll('[data-reveal]').forEach((el) => revealObserver.observe(el));

// Cursor-following glow and hero tilt (pointer devices, motion allowed).
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
document.querySelectorAll<HTMLElement>('.glow').forEach((el) => {
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  });
});
document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((el) => {
  el.addEventListener('pointermove', (e) => {
    if (reduceMotion.matches || !finePointer.matches) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty('--ry', `${x * 6}deg`);
    el.style.setProperty('--rx', `${-y * 6}deg`);
  });
  el.addEventListener('pointerleave', () => {
    el.style.removeProperty('--rx');
    el.style.removeProperty('--ry');
  });
});

// Audience tabs (WAI-ARIA tabs pattern with arrow/Home/End keys).
document.querySelectorAll<HTMLElement>('[data-tabs]').forEach((wrap) => {
  const tabs = [...wrap.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
  const pill = wrap.querySelector<HTMLElement>('.pill');
  const list = wrap.querySelector<HTMLElement>('[role="tablist"]');
  const movePill = () => {
    const active = tabs.find((t) => t.getAttribute('aria-selected') === 'true');
    if (!active || !pill || !list) return;
    list.style.setProperty('--pl', `${active.offsetLeft}px`);
    list.style.setProperty('--pw', `${active.offsetWidth}px`);
  };
  const select = (tab: HTMLButtonElement, focus = true) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute('aria-controls')!);
      if (panel) panel.hidden = !on;
    });
    if (focus) tab.focus();
    movePill();
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab, false));
    tab.addEventListener('keydown', (e) => {
      const map: Record<string, number> = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 };
      if (!(e.key in map)) return;
      e.preventDefault();
      select(tabs[(map[e.key] + tabs.length) % tabs.length]);
    });
  });
  movePill();
  window.addEventListener('resize', movePill);
  document.fonts?.ready.then(movePill);
});

// Feature tour: sticky screenshot follows the step nearest the viewport center.
document.querySelectorAll<HTMLElement>('[data-tour]').forEach((tour) => {
  const steps = [...tour.querySelectorAll<HTMLElement>('[data-step]')];
  const layers = [...tour.querySelectorAll<HTMLElement>('[data-layer]')];
  const progress = tour.querySelector<HTMLElement>('.progress');
  const activate = (i: number) => {
    steps.forEach((s, j) => (j === i ? s.setAttribute('aria-current', 'step') : s.removeAttribute('aria-current')));
    layers.forEach((l, j) => l.classList.toggle('active', j === i));
    progress?.style.setProperty('--p', `${((i + 1) / steps.length) * 100}%`);
  };
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) activate(Number((entry.target as HTMLElement).dataset.step));
      });
    },
    { rootMargin: '-50% 0px -50% 0px' },
  );
  steps.forEach((s) => io.observe(s));
  activate(0);
});

// Copy buttons.
document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(btn.dataset.copy ?? '');
      btn.classList.add('copied');
      const label = btn.getAttribute('aria-label');
      btn.setAttribute('aria-label', 'Copied');
      setTimeout(() => {
        btn.classList.remove('copied');
        if (label) btn.setAttribute('aria-label', label);
      }, 1600);
    } catch {
      // clipboard blocked; nothing to do
    }
  });
});

// Lightbox: arrow keys navigate, Esc closes (native <dialog>), focus returns to the thumbnail.
const dialog = document.querySelector<HTMLDialogElement>('[data-lightbox]');
const dataEl = document.querySelector<HTMLScriptElement>('[data-gallery-json]');
if (dialog && dataEl) {
  const items = JSON.parse(dataEl.textContent || '[]') as { alt: string; light: string; dark: string }[];
  const img = dialog.querySelector<HTMLImageElement>('[data-lb-img]')!;
  const cap = dialog.querySelector<HTMLElement>('[data-lb-cap]')!;
  let index = 0;
  let opener: HTMLElement | null = null;
  const show = (i: number) => {
    index = (i + items.length) % items.length;
    const item = items[index];
    img.src = item[currentTheme()];
    img.alt = item.alt;
    cap.textContent = `${item.alt} (${index + 1} of ${items.length})`;
  };
  document.querySelectorAll<HTMLButtonElement>('[data-lightbox-index]').forEach((btn) =>
    btn.addEventListener('click', () => {
      opener = btn;
      show(Number(btn.dataset.lightboxIndex));
      dialog.showModal();
    }),
  );
  dialog.querySelector('[data-lb-prev]')!.addEventListener('click', () => show(index - 1));
  dialog.querySelector('[data-lb-next]')!.addEventListener('click', () => show(index + 1));
  dialog.querySelector('[data-lb-close]')!.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog || e.target === dialog.firstElementChild) dialog.close();
  });
  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') show(index + 1);
    if (e.key === 'ArrowLeft') show(index - 1);
  });
  dialog.addEventListener('close', () => opener?.focus());
  window.addEventListener('themechange', () => {
    if (dialog.open) show(index);
  });
}
