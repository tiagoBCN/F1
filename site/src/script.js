/* ==========================================================================
   Larissa Gabriele Beauty — Interactive Scripts
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const header = document.getElementById('topo');
  const menuToggle = document.querySelector('.menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link, .mobile-nav-cta');
  const navLinks = document.querySelectorAll('.desktop-nav .nav-link');
  const sections = document.querySelectorAll('main section[id]');

  /* ------------------------------------------------------------------------
     1. Footer Year
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  /* ------------------------------------------------------------------------
     2. Sticky Header State & Active Anchor Highlighting
     ------------------------------------------------------------------------ */
  const handleScroll = () => {
    if (header) {
      header.classList.toggle('is-scrolled', window.scrollY > 24);
    }

    const scrollPos = window.scrollY + 130;
    sections.forEach((sec) => {
      const top = sec.offsetTop;
      const bottom = top + sec.offsetHeight;
      const id = sec.getAttribute('id');
      if (scrollPos >= top && scrollPos < bottom) {
        navLinks.forEach((link) => {
          link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  /* ------------------------------------------------------------------------
     3. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const setMobileMenuOpen = (isOpen) => {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute(
      'aria-label',
      isOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'
    );
    mobileMenu.hidden = !isOpen;
    document.body.style.overflow = isOpen ? 'hidden' : '';
  };

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      setMobileMenuOpen(!expanded);
    });

    mobileLinks.forEach((link) => {
      link.addEventListener('click', () => setMobileMenuOpen(false));
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 900 && !mobileMenu.hidden) {
        setMobileMenuOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. Smooth Scroll Reveal
     ------------------------------------------------------------------------ */
  const revealElements = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    revealElements.forEach((el) => observer.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add('is-visible'));
  }

  /* ------------------------------------------------------------------------
     5. Portfolio Category Filter
     ------------------------------------------------------------------------ */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const portfolioItems = Array.from(document.querySelectorAll('.masonry-item'));

  const getVisibleItems = () =>
    portfolioItems.filter((item) => !item.classList.contains('is-hidden'));

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;

      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });

      portfolioItems.forEach((item) => {
        const matches = filter === 'all' || item.dataset.category === filter;
        item.classList.toggle('is-hidden', !matches);
        if (matches) {
          item.classList.add('is-visible');
        }
      });
    });
  });

  /* ------------------------------------------------------------------------
     6. Portfolio Lightbox Modal
     ------------------------------------------------------------------------ */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxCounter = document.getElementById('lightbox-counter');
  const prevBtn = document.querySelector('.lightbox-prev');
  const nextBtn = document.querySelector('.lightbox-next');
  const closeTriggers = document.querySelectorAll('[data-close-lightbox]');

  let currentIndex = 0;
  let lastFocusedEl = null;

  const renderLightboxSlide = (index) => {
    const visible = getVisibleItems();
    if (!visible.length) return;

    currentIndex = (index + visible.length) % visible.length;
    const item = visible[currentIndex];
    const img = item.querySelector('img');

    if (lightboxImg && img) {
      lightboxImg.src = img.getAttribute('src') || '';
      lightboxImg.alt = img.getAttribute('alt') || '';
    }
    if (lightboxTitle) {
      lightboxTitle.textContent = item.dataset.title || '';
    }
    if (lightboxCaption) {
      lightboxCaption.textContent = item.dataset.caption || '';
    }
    if (lightboxCounter) {
      lightboxCounter.textContent = `${currentIndex + 1} / ${visible.length}`;
    }
  };

  const openLightbox = (item) => {
    const visible = getVisibleItems();
    const index = visible.indexOf(item);
    if (!lightbox || index === -1) return;

    lastFocusedEl = document.activeElement;
    renderLightboxSlide(index);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';

    const closeBtn = lightbox.querySelector('.lightbox-close');
    if (closeBtn) closeBtn.focus();
  };

  const closeLightbox = () => {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lightboxImg) lightboxImg.src = '';
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  };

  portfolioItems.forEach((item) => {
    const trigger = item.querySelector('.masonry-trigger');
    if (trigger) {
      trigger.addEventListener('click', () => openLightbox(item));
    }
  });

  if (prevBtn) {
    prevBtn.addEventListener('click', () => renderLightboxSlide(currentIndex - 1));
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => renderLightboxSlide(currentIndex + 1));
  }

  closeTriggers.forEach((el) => {
    el.addEventListener('click', closeLightbox);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (lightbox && !lightbox.hidden) {
        closeLightbox();
      } else if (mobileMenu && !mobileMenu.hidden) {
        setMobileMenuOpen(false);
        if (menuToggle) menuToggle.focus();
      }
      return;
    }

    if (lightbox && !lightbox.hidden) {
      if (e.key === 'ArrowLeft') {
        renderLightboxSlide(currentIndex - 1);
      } else if (e.key === 'ArrowRight') {
        renderLightboxSlide(currentIndex + 1);
      }
    }
  });
});
