(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hero = document.querySelector('.hero');
  const art = document.querySelector('.hero-art');

  // Keep the hero response subtle, and avoid pointer tracking on touch screens.
  if (hero && art && !reducedMotion && window.matchMedia('(pointer: fine)').matches) {
    hero.addEventListener('pointermove', (event) => {
      const bounds = hero.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      art.style.setProperty('--mx', `${x * 13}px`);
      art.style.setProperty('--my', `${y * 13}px`);
    }, { passive: true });
    hero.addEventListener('pointerleave', () => {
      art.style.setProperty('--mx', '0px');
      art.style.setProperty('--my', '0px');
    });
  }

  const revealItems = document.querySelectorAll('.reveal');
  if (reducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((item) => item.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -35px 0px' });
  revealItems.forEach((item) => observer.observe(item));

  const modal = document.querySelector('#contact-modal');
  const openButton = document.querySelector('[data-contact-open]');
  const closeButtons = modal ? modal.querySelectorAll('[data-contact-close]') : [];
  let previousFocus = null;

  if (modal && openButton) {
    const getFocusable = () => Array.from(modal.querySelectorAll(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
    ));

    const openModal = () => {
      previousFocus = document.activeElement;
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('contact-modal-open');
      const closeButton = modal.querySelector('.contact-modal-close');
      window.requestAnimationFrame(() => closeButton?.focus());
    };

    const closeModal = () => {
      if (!modal.classList.contains('is-open')) return;
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('contact-modal-open');
      window.setTimeout(() => previousFocus?.focus(), reducedMotion ? 0 : 420);
    };

    openButton.addEventListener('click', openModal);
    closeButtons.forEach((button) => button.addEventListener('click', closeModal));

    document.addEventListener('keydown', (event) => {
      if (!modal.classList.contains('is-open')) return;

      if (event.key === 'Escape') {
        event.preventPageScroll = true;
        closeModal();
        return;
      }

      if (event.key === 'Tab') {
        const focusable = getFocusable();
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });

    const panel = modal.querySelector('.contact-modal-panel');
    if (panel && !reducedMotion && window.matchMedia('(pointer: fine)').matches) {
      panel.addEventListener('pointermove', (event) => {
        const rect = panel.getBoundingClientRect();
        panel.style.setProperty('--cursor-x', `${event.clientX - rect.left}px`);
        panel.style.setProperty('--cursor-y', `${event.clientY - rect.top}px`);
      });
    }
  }
})();
