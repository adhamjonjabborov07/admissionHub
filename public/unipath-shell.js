(() => {
  const os = matchMedia('(prefers-reduced-motion: reduce)');
  const wide = matchMedia('(min-width: 1024px)');
  const root = document.documentElement;
  const reduced = () => os.matches || root.hasAttribute('data-reduce-motion');
  const selector = '[data-motion], [data-motion-count], [data-reveal], [data-featured]';
  const activeCounts = new Map();
  const stateAnimations = new WeakMap();
  const count = (element) => {
    const end = Number(element.dataset.motionCount);
    if (!end || reduced()) return;
    let start = 0;
    let rendered = end;
    const frame = (now) => {
      start ||= now;
      const progress = Math.min((now - start) / 400, 1);
      const value = Math.round(end * (1 - (1 - progress) ** 3));
      if (value !== rendered) element.textContent = String(value);
      rendered = value;
      if (progress < 1 && !reduced() && element.isConnected) activeCounts.set(element, requestAnimationFrame(frame));
      else {
        element.textContent = String(end);
        activeCounts.delete(element);
      }
    };
    activeCounts.set(element, requestAnimationFrame(frame));
  };
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const target = entry.target;
      observer.unobserve(target);
      if (target.hasAttribute('data-featured')) {
        target.dataset.featuredSeen = '';
        mountFeatured(target);
      }
      if (reduced()) continue;
      const image = target.dataset.motion === 'clip' ? target.querySelector('img') : null;
      const reveal = () => {
        if (!reduced() && target.isConnected) target.classList.add('motion-visible', 'is-visible');
      };
      if (image) {
        const afterPaint = () => requestAnimationFrame(() => requestAnimationFrame(reveal));
        if (image.complete) afterPaint();
        else image.addEventListener('load', afterPaint, { once: true });
      } else reveal();
      if (target.hasAttribute('data-motion-count')) count(target);
    }
  }, { threshold: 0.08 }) : null;
  const seen = new WeakSet();
  function mountFeatured(element) {
    if (!wide.matches || reduced() || element.hasAttribute('data-cylinder-ready')) return;
    import('/featured-carousel.js').then(({ initFeaturedCarousel }) => {
      if (element.isConnected) initFeaturedCarousel(element, wide, reduced);
    }).catch(() => {});
  }
  function watch(element) {
    if (element.matches(selector) && !seen.has(element)) {
      seen.add(element);
      observer?.observe(element);
    }
    const control = element.matches('[data-motion-preference]') ? element : null;
    if (control) control.checked = root.hasAttribute('data-reduce-motion');
  }
  function watchTree(element) {
    watch(element);
    element.querySelectorAll(selector + ', [data-motion-preference]').forEach(watch);
  }
  function flagsChanged() {
    if (reduced()) {
      for (const [element, id] of activeCounts) {
        cancelAnimationFrame(id);
        element.textContent = element.dataset.motionCount;
      }
      activeCounts.clear();
    }
    document.querySelectorAll('[data-featured-seen]').forEach(mountFeatured);
    document.dispatchEvent(new Event('unipath-motion-change'));
  }
  os.addEventListener('change', flagsChanged);
  wide.addEventListener('change', flagsChanged);
  document.addEventListener('change', (event) => {
    const input = event.target;
    if (!(input instanceof HTMLInputElement) || !input.hasAttribute('data-motion-preference')) return;
    root.toggleAttribute('data-reduce-motion', input.checked);
    try { localStorage.setItem('unipath_reduce_motion', input.checked ? '1' : '0'); } catch {}
    flagsChanged();
  });
  document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    if (event.target.closest('[data-start-quiz]')) {
      const quiz = document.getElementById('start');
      if (quiz) quiz.open = true;
    }
    const flip = event.target.closest('[data-featured-flip]');
    if (flip) {
      const pressed = flip.getAttribute('aria-pressed') !== 'true';
      flip.setAttribute('aria-pressed', String(pressed));
      const card = flip.closest('[data-featured-card]');
      card?.querySelector('[data-featured-front]')?.toggleAttribute('inert', pressed);
      card?.querySelector('[data-featured-back]')?.toggleAttribute('inert', !pressed);
    }
    const link = event.target.closest('[data-shared-link]');
    if (link && !reduced() && event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
      document.querySelectorAll('[data-shared-photo="active"]').forEach((photo) => { photo.dataset.sharedPhoto = ''; });
      const photo = link.querySelector('[data-shared-photo]') || link.closest('article')?.querySelector('[data-shared-photo]');
      if (photo) photo.dataset.sharedPhoto = 'active';
    }
  }, { capture: true });

  watchTree(document.body);
  const main = document.getElementById('main-content');
  if (main) new MutationObserver((changes) => {
    for (const change of changes) {
      if (change.type === 'attributes' && !reduced() && change.target.matches('[data-motion-state]')) {
        const item = change.target;
        stateAnimations.get(item)?.cancel();
        if (typeof item.animate === 'function') stateAnimations.set(item, item.animate(
          [{ transform: 'scale(.96)' }, { transform: 'scale(1)' }],
          { duration: 220, easing: 'cubic-bezier(.2,.8,.3,1.22)' }));
      }
      for (const element of change.addedNodes) if (element instanceof HTMLElement || element instanceof SVGElement) watchTree(element);
    }
  }).observe(main, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-pressed', 'data-motion-state'] });

  if ('serviceWorker' in navigator) {
    const register = () => navigator.serviceWorker.register('/sw.js').catch(() => {});
    if ('requestIdleCallback' in window) requestIdleCallback(register, { timeout: 3500 });
    else setTimeout(register, 1500);
  }
})();
