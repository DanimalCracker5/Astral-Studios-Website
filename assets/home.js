// Home page only: the trailer, the car lot, and the clips that play as you reach them.
(function () {
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* trailer, full screen */
  const film = document.getElementById('film');
  const reel = film.querySelector('video');
  const lap = document.querySelector('video[data-lap]');
  document.getElementById('trailer').addEventListener('click', () => {
    film.showModal();
    lap.pause();
    reel.play().catch(() => {});
  });
  document.getElementById('film-close').addEventListener('click', () => film.close());
  film.addEventListener('close', () => {
    reel.pause();
    if (!calm.matches && !document.documentElement.classList.contains('spirit')) lap.play().catch(() => {});
  });

  /* car lot */
  const keys = [...document.querySelectorAll('.keys button')];
  const car = document.getElementById('car');
  const name = document.getElementById('car-name');
  const price = document.getElementById('car-price');
  const quote = document.getElementById('car-quote');
  const stage = document.querySelector('.stage');
  let at = 0;
  let turn = 0;

  const file = i => `assets/lot/${keys[i].dataset.car}.webp`;
  const wrap = i => (i + keys.length) % keys.length;
  function fetchCar(i) { const image = new Image(); image.src = file(i); return image; }

  function show(next) {
    next = wrap(next);
    if (next === at) return;
    at = next;
    const mine = ++turn;
    const key = keys[at];
    keys.forEach(k => k.setAttribute('aria-pressed', String(k === key)));
    name.textContent = key.dataset.name;
    price.textContent = key.dataset.price;
    quote.textContent = key.dataset.quote;

    const image = fetchCar(at);
    const leave = new Promise(done => setTimeout(done, calm.matches ? 0 : 340));
    car.classList.add('away');
    Promise.all([leave, image.decode().catch(() => {})]).then(() => {
      if (mine !== turn) return; // another car was picked while this one loaded
      car.src = image.src;
      car.classList.add('far');
      car.classList.remove('away');
      car.offsetWidth; // start from the back of the lot
      car.classList.remove('far');
      fetchCar(wrap(at + 1));
      fetchCar(wrap(at - 1));
    });
  }
  keys.forEach((key, i) => key.addEventListener('click', () => show(i)));
  document.getElementById('car-back').addEventListener('click', () => show(at - 1));
  document.getElementById('car-next').addEventListener('click', () => show(at + 1));

  // Swiping the picture changes the car, so nav.js leaves swipes here alone.
  let x = null;
  let y = 0;
  stage.addEventListener('touchstart', e => { x = e.touches.length === 1 ? e.touches[0].clientX : null; y = e.touches[0].clientY; }, { passive: true });
  stage.addEventListener('touchend', e => {
    if (x === null) return;
    const dx = e.changedTouches[0].clientX - x;
    const dy = e.changedTouches[0].clientY - y;
    x = null;
    if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.4) show(at + (dx < 0 ? 1 : -1));
  }, { passive: true });

  /* clips: load and play only while they are on screen */
  if (!calm.matches && 'IntersectionObserver' in window) {
    const watch = new IntersectionObserver(entries => entries.forEach(({ target, isIntersecting }) => {
      if (isIntersecting) {
        if (!target.src) target.src = target.dataset.clip;
        target.muted = true;
        target.play().catch(() => {});
      } else target.pause();
    }), { rootMargin: '120px' });
    document.querySelectorAll('video[data-clip]').forEach(video => watch.observe(video));
    new IntersectionObserver((entries, self) => {
      if (entries.some(e => e.isIntersecting)) { fetchCar(1); fetchCar(keys.length - 1); self.disconnect(); }
    }, { rootMargin: '300px' }).observe(stage);
  }
})();
