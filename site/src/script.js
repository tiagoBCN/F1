/* ==========================================================================
   Larissa Gabriele Beauty — Interactive Scripts
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const header = document.getElementById('topo');
  const menuToggle = document.querySelector('.menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const drawerCloseTriggers = document.querySelectorAll('[data-close-drawer]');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link, .mobile-nav-cta');
  const navLinks = document.querySelectorAll('.desktop-nav .nav-link');
  const sections = document.querySelectorAll('main section[id]');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
     3. Animated Mobile Side Drawer
     ------------------------------------------------------------------------ */
  const isDrawerOpen = () => Boolean(mobileMenu && mobileMenu.classList.contains('is-open'));

  const setMobileMenuOpen = (isOpen) => {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute(
      'aria-label',
      isOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'
    );
    mobileMenu.classList.toggle('is-open', isOpen);
    mobileMenu.setAttribute('aria-hidden', String(!isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';

    if (isOpen) {
      const closeBtn = mobileMenu.querySelector('.mobile-drawer-close');
      if (closeBtn) {
        setTimeout(() => closeBtn.focus(), 60);
      }
    }
  };

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      setMobileMenuOpen(!isDrawerOpen());
    });

    drawerCloseTriggers.forEach((trigger) => {
      trigger.addEventListener('click', () => {
        setMobileMenuOpen(false);
        menuToggle.focus();
      });
    });

    mobileLinks.forEach((link) => {
      link.addEventListener('click', () => setMobileMenuOpen(false));
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 900 && isDrawerOpen()) {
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
     5. Portfolio Category Filter + Mobile Animated Slide Carousel
     ------------------------------------------------------------------------ */
  const portfolioSection = document.getElementById('portfolio');
  const portfolioGrid = document.getElementById('portfolio-grid');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const portfolioItems = Array.from(document.querySelectorAll('.masonry-item'));
  const sliderPrev = document.getElementById('slider-prev');
  const sliderNext = document.getElementById('slider-next');
  const sliderDotsContainer = document.getElementById('slider-dots');
  const sliderCounter = document.getElementById('slider-counter');

  let activeSlideIndex = 0;
  let sliderScrollRaf = null;
  let autoSlideTimer = null;
  let userInteractedWithSlider = false;
  let portfolioInView = false;

  const isMobileSlider = () => window.innerWidth <= 768;

  const getVisibleItems = () =>
    portfolioItems.filter((item) => !item.classList.contains('is-hidden'));

  const stopAutoSlide = () => {
    if (autoSlideTimer) {
      clearInterval(autoSlideTimer);
      autoSlideTimer = null;
    }
  };

  const updateSliderUI = (index) => {
    const visible = getVisibleItems();
    if (!visible.length) return;

    activeSlideIndex = Math.max(0, Math.min(index, visible.length - 1));

    portfolioItems.forEach((item) => item.classList.remove('is-slide-active'));
    visible[activeSlideIndex].classList.add('is-slide-active');

    if (sliderDotsContainer) {
      const dots = sliderDotsContainer.querySelectorAll('.slider-dot');
      dots.forEach((dot, i) => {
        const active = i === activeSlideIndex;
        dot.classList.toggle('is-active', active);
        dot.setAttribute('aria-selected', String(active));
      });
    }

    if (sliderCounter) {
      sliderCounter.textContent = `${activeSlideIndex + 1} / ${visible.length}`;
    }
  };

  const scrollToSlide = (index, smooth = true) => {
    if (!portfolioGrid) return;
    const visible = getVisibleItems();
    if (!visible.length) return;

    const targetIndex = (index + visible.length) % visible.length;
    const targetItem = visible[targetIndex];

    const targetLeft =
      targetItem.offsetLeft - (portfolioGrid.clientWidth - targetItem.clientWidth) / 2;

    portfolioGrid.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: smooth && !prefersReducedMotion ? 'smooth' : 'auto'
    });

    updateSliderUI(targetIndex);
  };

  const buildSliderDots = () => {
    if (!sliderDotsContainer) return;
    const visible = getVisibleItems();
    sliderDotsContainer.innerHTML = '';

    visible.forEach((item, idx) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'slider-dot' + (idx === activeSlideIndex ? ' is-active' : '');
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-selected', String(idx === activeSlideIndex));
      dot.setAttribute('aria-label', `Ir para resultado ${idx + 1}: ${item.dataset.title || ''}`);
      dot.addEventListener('click', () => {
        userInteractedWithSlider = true;
        stopAutoSlide();
        scrollToSlide(idx);
      });
      sliderDotsContainer.appendChild(dot);
    });
  };

  const syncActiveSlideFromScroll = () => {
    if (!portfolioGrid || !isMobileSlider()) return;
    const visible = getVisibleItems();
    if (!visible.length) return;

    const center = portfolioGrid.scrollLeft + portfolioGrid.clientWidth / 2;
    let closestIndex = 0;
    let minDistance = Infinity;

    visible.forEach((item, idx) => {
      const itemCenter = item.offsetLeft + item.clientWidth / 2;
      const dist = Math.abs(center - itemCenter);
      if (dist < minDistance) {
        minDistance = dist;
        closestIndex = idx;
      }
    });

    updateSliderUI(closestIndex);
  };

  const startAutoSlide = () => {
    stopAutoSlide();
    if (prefersReducedMotion || !isMobileSlider() || userInteractedWithSlider || !portfolioInView) {
      return;
    }
    autoSlideTimer = setInterval(() => {
      if (!isMobileSlider() || userInteractedWithSlider || !portfolioInView) {
        stopAutoSlide();
        return;
      }
      if (lightbox && !lightbox.hidden) return;
      scrollToSlide(activeSlideIndex + 1, true);
    }, 4500);
  };

  const refreshMobileSlider = (resetIndex = false) => {
    if (isMobileSlider()) {
      portfolioItems.forEach((item) => item.classList.add('is-visible'));
    }
    if (resetIndex) {
      activeSlideIndex = 0;
    }
    buildSliderDots();
    if (resetIndex && portfolioGrid) {
      portfolioGrid.scrollTo({ left: 0, behavior: 'auto' });
    }
    updateSliderUI(activeSlideIndex);
    startAutoSlide();
  };

  if (portfolioGrid) {
    portfolioGrid.addEventListener(
      'scroll',
      () => {
        if (!isMobileSlider()) return;
        if (sliderScrollRaf) cancelAnimationFrame(sliderScrollRaf);
        sliderScrollRaf = requestAnimationFrame(syncActiveSlideFromScroll);
      },
      { passive: true }
    );

    portfolioGrid.addEventListener(
      'touchstart',
      () => {
        userInteractedWithSlider = true;
        stopAutoSlide();
      },
      { passive: true }
    );

    portfolioGrid.addEventListener('pointerdown', () => {
      userInteractedWithSlider = true;
      stopAutoSlide();
    });
  }

  if (sliderPrev) {
    sliderPrev.addEventListener('click', () => {
      userInteractedWithSlider = true;
      stopAutoSlide();
      scrollToSlide(activeSlideIndex - 1);
    });
  }

  if (sliderNext) {
    sliderNext.addEventListener('click', () => {
      userInteractedWithSlider = true;
      stopAutoSlide();
      scrollToSlide(activeSlideIndex + 1);
    });
  }

  if (portfolioSection && 'IntersectionObserver' in window) {
    const sliderObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          portfolioInView = entry.isIntersecting;
          if (portfolioInView) {
            startAutoSlide();
          } else {
            stopAutoSlide();
          }
        });
      },
      { threshold: 0.25 }
    );
    sliderObserver.observe(portfolioSection);
  }

  window.addEventListener('resize', () => {
    if (isMobileSlider()) {
      refreshMobileSlider(false);
    } else {
      stopAutoSlide();
    }
  });

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      userInteractedWithSlider = true;
      stopAutoSlide();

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

      refreshMobileSlider(true);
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

    stopAutoSlide();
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
      } else if (isDrawerOpen()) {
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

  // Initialize mobile slider UI on load
  refreshMobileSlider(true);
});
