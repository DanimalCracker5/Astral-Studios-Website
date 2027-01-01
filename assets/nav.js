// Shared by every page: header, menu (with swipe), footer,
// store buttons that know your device, and business-card referrals.
// Include with <script src="assets/nav.js"></script> at the top of <body>.
// Set data-page="name" on <body> to mark the current link.

(function () {
  const root = document.documentElement;
  const body = document.body;

  const PAGES = [
    ['home', 'index.html', 'The game'],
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
  <button class="open" type="button" id="menu-open" aria-expanded="false" aria-controls="menu">Menu</button>
  <div class="veil" id="veil"></div>
  <nav id="menu" aria-label="Main">
    <button class="close" type="button" id="menu-close">Close</button>
    ${links}
    <p class="menu-tip">Swipe left to open this. Swipe right to close it.</p>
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
    if (event.target.closest('.stage, dialog, video[controls], input, textarea, select, iframe, elevenlabs-convai')) return;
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

  /* --- things that need the rest of the page ------------------------------ */

  function device() {
    const ua = navigator.userAgent;
    if (/OculusBrowser|Quest/i.test(ua)) return 'quest';
    if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'ios';
    if (/Android/.test(ua)) return 'android';
    if (/Windows/.test(ua)) return 'steam';
    return null;
  }

  function ready() {
    // Your device's store goes first and stands out; the rest stay quiet.
    const mine = document.querySelector(`[data-get="${device()}"]`);
    if (mine) {
      const label = mine.querySelector('span');
      mine.classList.remove('line');
      label.textContent = 'Get it on ' + label.textContent;
      mine.parentElement.classList.add('known');
      mine.parentElement.prepend(mine);
    }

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
