// Shared by every page: header, menu (with swipe), footer, spirit mode,
// the "get the game" button, and business-card referrals.
// Include with <script src="assets/nav.js"></script> at the top of <body>.
// Set data-page="name" on <body> to mark the current link.

(function () {
  const root = document.documentElement;
  const body = document.body;

  const PAGES = [
    ['astral', 'astral.html', 'The game'],
    ['news', 'news.html', 'News'],
    ['portfolio', 'portfolio.html', 'Other stuff'],
    ['contact', 'contact.html', 'Contact'],
  ];

  // Pages served from a missing path (404.html) need links from the site root.
  const base = body.dataset.root || '';
  const links = PAGES.map(([id, href, label]) =>
    `<a href="${base}${href}"${body.dataset.page === id ? ' aria-current="page"' : ''}>${label}</a>`).join('');

  body.insertAdjacentHTML('afterbegin', `
<a class="skip" href="#main">Skip to content</a>
<header class="top">
  <a class="mark" href="${base}index.html"><img src="${base}assets/img/wordmark.webp" alt="Astral Studios, home" width="440" height="200"></a>
  <button class="soul" type="button" data-soul aria-pressed="false" aria-label="Leave your body">
    <img src="${base}assets/img/ghost.webp" alt="" width="560" height="560">
  </button>
  <button class="open" type="button" id="menu-open" aria-expanded="false" aria-controls="menu">Menu</button>
  <div class="veil" id="veil"></div>
  <nav id="menu" aria-label="Main">
    <button class="close" type="button" id="menu-close">Close</button>
    <a class="menu-home" href="${base}index.html"${body.dataset.page === 'home' ? ' aria-current="page"' : ''}>Home</a>
    ${links}
    <p class="menu-tip">Swipe left anywhere to open this. Swipe right to close it.</p>
  </nav>
</header>`);

  /* --- menu: tap, or swipe left to open and right to close --------------- */

  const menu = document.getElementById('menu');
  const veil = document.getElementById('veil');
  const openButton = document.getElementById('menu-open');
  const closeButton = document.getElementById('menu-close');
  const small = window.matchMedia('(max-width: 859px)');
  let isOpen = false;

  function setMenu(open, focus) {
    isOpen = open && small.matches;
    root.classList.toggle('menu-open', isOpen);
    openButton.setAttribute('aria-expanded', String(isOpen));
    menu.inert = small.matches && !isOpen;
    menu.style.transform = '';
    veil.style.opacity = '';
    if (focus) (isOpen ? closeButton : openButton).focus({ preventScroll: true });
  }
  openButton.addEventListener('click', () => setMenu(true, true));
  closeButton.addEventListener('click', () => setMenu(false, true));
  veil.addEventListener('click', () => setMenu(false));
  menu.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && isOpen) setMenu(false, true); });
  small.addEventListener('change', () => setMenu(false));
  window.addEventListener('pageshow', () => setMenu(false));
  setMenu(false);

  // The page allows only vertical panning (touch-action in the stylesheet), so
  // sideways moves come here instead of scrolling.
  let swipe = null;

  document.addEventListener('touchstart', event => {
    swipe = null;
    if (!small.matches || event.touches.length !== 1) return;
    if (event.target.closest('video, input, textarea, select, iframe, elevenlabs-convai')) return;
    const touch = event.touches[0];
    swipe = { x: touch.clientX, y: touch.clientY, lastX: touch.clientX, lastT: event.timeStamp, speed: 0, live: false, width: menu.offsetWidth };
  }, { passive: true });

  document.addEventListener('touchmove', event => {
    if (!swipe) return;
    const touch = event.touches[0];
    const dx = touch.clientX - swipe.x;
    const dy = touch.clientY - swipe.y;
    if (!swipe.live) {
      if (Math.abs(dx) < 12 && Math.abs(dy) < 12) return;
      const sideways = Math.abs(dx) > Math.abs(dy) * 1.4;
      if (!sideways || (isOpen ? dx < 0 : dx > 0)) { swipe = null; return; }
      swipe.live = true;
      swipe.x = touch.clientX;
      root.classList.add('menu-drag');
      return;
    }
    if (event.cancelable) event.preventDefault(); // no scrolling under a sideways drag
    const time = Math.max(1, event.timeStamp - swipe.lastT);
    swipe.speed = (touch.clientX - swipe.lastX) / time;
    swipe.lastX = touch.clientX;
    swipe.lastT = event.timeStamp;
    const from = isOpen ? 0 : swipe.width;
    const at = Math.min(swipe.width, Math.max(0, from + touch.clientX - swipe.x));
    swipe.at = at;
    menu.style.transform = `translateX(${at}px)`;
    veil.style.opacity = String(1 - at / swipe.width);
  }, { passive: false });

  function endSwipe() {
    if (!swipe || !swipe.live) { swipe = null; return; }
    const { speed, width } = swipe;
    const at = swipe.at === undefined ? (isOpen ? 0 : width) : swipe.at;
    swipe = null;
    root.classList.remove('menu-drag');
    menu.offsetWidth; // apply the transition before the panel settles
    if (Math.abs(speed) > 0.35) setMenu(speed < 0);
    else setMenu(at < width * 0.6);
  }
  document.addEventListener('touchend', endSwipe, { passive: true });
  document.addEventListener('touchcancel', endSwipe, { passive: true });

  /* --- spirit mode: leave your body, the page turns to the spirit world --- */

  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const ghost = document.createElement('img');
  ghost.className = 'drifter';
  ghost.src = base + 'assets/img/ghost.webp';
  ghost.alt = '';
  ghost.setAttribute('aria-hidden', 'true');
  let homeTimer = 0;

  const store = {
    get() { try { return sessionStorage.getItem('spirit') === '1'; } catch (_) { return false; } },
    set(on) { try { sessionStorage.setItem('spirit', on ? '1' : '0'); } catch (_) { /* fine without it */ } },
  };

  function drift(x, y) {
    ghost.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
  }
  function driftHome() {
    drift(window.innerWidth - 74, window.innerHeight - 150);
  }
  function setSpirit(on, from) {
    root.classList.toggle('spirit', on);
    store.set(on);
    document.querySelectorAll('[data-soul]').forEach(button => {
      button.setAttribute('aria-pressed', String(on));
      const label = on ? 'Get back in' : 'Leave your body';
      const text = button.querySelector('[data-soul-label]');
      if (text) text.textContent = label; else button.setAttribute('aria-label', label);
    });
    if (on) {
      if (from) { const box = from.getBoundingClientRect(); drift(box.left, box.top); }
      body.append(ghost);
      ghost.offsetWidth;
      driftHome();
    } else {
      ghost.remove();
    }
    document.querySelectorAll('video[data-lap]').forEach(video => {
      if (on || calm.matches) video.pause(); else video.play().catch(() => {});
    });
  }
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-soul]');
    if (button) setSpirit(!root.classList.contains('spirit'), button);
  });
  document.addEventListener('pointerdown', event => {
    if (!root.classList.contains('spirit') || calm.matches || event.target.closest('a, button')) return;
    drift(event.clientX - 42, event.clientY - 100);
    clearTimeout(homeTimer);
    homeTimer = setTimeout(driftHome, 2200);
  });
  window.addEventListener('resize', () => { if (ghost.isConnected) driftHome(); });
  if (store.get()) root.classList.add('spirit');

  /* --- things that need the rest of the page ------------------------------ */

  const STORES = {
    ios: ['https://apps.apple.com/us/app/astral-projection-game/id6741694456', 'Get it on iPhone'],
    android: ['https://play.google.com/store/apps/details?id=com.AstralStudios.AstralFreeEdition', 'Get it on Android'],
    quest: ['https://www.meta.com/experiences/astral-vr-edition/24935973916024636/', 'Get it on Quest'],
    steam: ['https://store.steampowered.com/app/3910490/Astral__Steam_Edition', 'Get it on Steam'],
  };
  function device() {
    const ua = navigator.userAgent;
    if (/OculusBrowser|Quest/i.test(ua)) return 'quest';
    if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'ios';
    if (/Android/.test(ua)) return 'android';
    if (/Windows/.test(ua)) return 'steam';
    return null;
  }

  function ready() {
    // One tap to the right store. Without a match the link keeps its default.
    const mine = device();
    if (mine) {
      document.querySelectorAll('[data-get]').forEach(link => {
        link.href = STORES[mine][0];
        link.textContent = STORES[mine][1];
      });
      const row = document.querySelector(`.stores [data-store="${mine}"]`);
      if (row) { row.classList.add('mine'); row.parentElement.prepend(row); }
    }

    // The background lap: a tall cut for phones, a wide one for everything else.
    document.querySelectorAll('video[data-lap]').forEach(video => {
      const tall = window.innerWidth <= 720 && window.innerHeight > window.innerWidth;
      video.muted = true;
      video.poster = tall ? 'assets/img/lap-tall.webp' : 'assets/img/lap-wide.webp';
      if (calm.matches) return;
      video.src = tall ? 'assets/img/lap-tall.mp4' : 'assets/img/lap-wide.mp4';
      if (!root.classList.contains('spirit')) video.play().catch(() => {});
    });

    setSpirit(root.classList.contains('spirit'));

    body.insertAdjacentHTML('beforeend', `
<footer class="foot">
  <p>Astral Studios LLC, White Lake, Michigan</p>
  <p><a href="${base}privacy.html">Privacy</a> <a href="https://www.youtube.com/@danimalcracker5" target="_blank" rel="noopener">YouTube</a></p>
</footer>`);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready, { once: true });
  else ready();
})();

// Remember an optional business-card referral and include it in inquiry emails.
// This is local attribution only; there is no sales or commission backend.
(function () {
  const key = 'astral-referral';
  const codePattern = /^[a-zA-Z0-9_-]{1,40}$/;
  const requested = new URLSearchParams(location.search).get('ref');
  let referral = null;
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved && codePattern.test(saved.code) && saved.expires > Date.now()) referral = saved;
    else localStorage.removeItem(key);
  } catch (_) { /* Browsing without storage still supports the current URL. */ }
  if (requested && codePattern.test(requested)) {
    referral = { code: requested, expires: Date.now() + 30 * 24 * 60 * 60 * 1000 };
    try { localStorage.setItem(key, JSON.stringify(referral)); } catch (_) {}
  }
  if (!referral) return;
  function applyReferral() {
    document.querySelectorAll('a[href^="mailto:"]').forEach(link => {
      const url = new URL(link.href);
      const subject = url.searchParams.get('subject') || 'Astral Studios inquiry';
      url.search = 'subject=' + encodeURIComponent(subject + ' [Referral: ' + referral.code + ']');
      link.href = url.href;
    });
    document.querySelectorAll('[data-referral-note]').forEach(note => {
      note.hidden = false;
      note.textContent = 'Referred by ' + referral.code + '. The code is added to your email for you. If you call, mention it.';
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', applyReferral, { once: true });
  else applyReferral();
})();
