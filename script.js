/**
 * Personal Portfolio - Vanilla JavaScript Interactions
 * Handles navigation, active section tracking, typing animation,
 * scroll reveals, skill filtering, spotlight hover, and demo form validation.
 */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* =========================================================
     1. DOM REFERENCES
     ========================================================= */
  const header = document.getElementById('siteHeader');
  const scrollProgress = document.getElementById('scrollProgress');
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sections = Array.from(document.querySelectorAll('main section[id]'));
  const backToTopBtn = document.getElementById('backToTop');

  /* =========================================================
     2. MOBILE NAVIGATION MENU
     ========================================================= */
  function setMenuOpen(isOpen) {
    if (!navMenu || !navToggle) return;
    navMenu.classList.toggle('open', isOpen);
    navToggle.setAttribute('aria-expanded', String(isOpen));
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const nextState = navToggle.getAttribute('aria-expanded') !== 'true';
      setMenuOpen(nextState);
    });

    navMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('click', (event) => {
      if (
        navMenu.classList.contains('open') &&
        !navMenu.contains(event.target) &&
        !navToggle.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && navMenu.classList.contains('open')) {
        setMenuOpen(false);
        navToggle.focus();
      }
    });

    const desktopQuery = window.matchMedia('(min-width: 961px)');
    desktopQuery.addEventListener('change', (event) => {
      if (event.matches && navMenu.classList.contains('open')) {
        setMenuOpen(false);
      }
    });
  }

  /* =========================================================
     3. SCROLL HEADER, PROGRESS BAR, ACTIVE LINK & BACK TO TOP
     ========================================================= */
  function updateScrollState() {
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;

    if (header) {
      header.classList.toggle('scrolled', scrollY > 24);
    }

    if (scrollProgress && docHeight > 0) {
      const progress = Math.min(100, Math.max(0, (scrollY / docHeight) * 100));
      scrollProgress.style.width = `${progress}%`;
    }

    if (backToTopBtn) {
      backToTopBtn.classList.toggle('visible', scrollY > 420);
    }

    // Active navigation highlight
    const headerOffset = (header ? header.offsetHeight : 76) + 90;
    const isNearBottom = window.innerHeight + scrollY >= document.documentElement.scrollHeight - 24;

    let activeId = sections[0]?.id || 'home';
    if (isNearBottom && sections.length > 0) {
      activeId = sections[sections.length - 1].id;
    } else {
      for (const section of sections) {
        if (scrollY + headerOffset >= section.offsetTop) {
          activeId = section.id;
        }
      }
    }

    navLinks.forEach((link) => {
      const isActive = link.dataset.section === activeId;
      link.classList.toggle('active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  let scrollTicking = false;
  window.addEventListener(
    'scroll',
    () => {
      if (!scrollTicking) {
        window.requestAnimationFrame(() => {
          updateScrollState();
          scrollTicking = false;
        });
        scrollTicking = true;
      }
    },
    { passive: true }
  );

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    });
  }

  /* =========================================================
     4. HERO TYPING / ROTATING INTERESTS ANIMATION
     ========================================================= */
  function initTypedInterests() {
    const target = document.getElementById('typedInterests');
    if (!target || prefersReducedMotion) return;

    let phrases = [];
    try {
      phrases = JSON.parse(target.dataset.phrases || '[]');
    } catch {
      return;
    }

    if (!Array.isArray(phrases) || phrases.length < 2) return;

    let phraseIndex = 0;
    let charIndex = phrases[0].length;
    let isDeleting = true;

    function tick() {
      const currentPhrase = phrases[phraseIndex];

      if (isDeleting) {
        charIndex -= 1;
        target.textContent = currentPhrase.slice(0, charIndex);

        if (charIndex === 0) {
          isDeleting = false;
          phraseIndex = (phraseIndex + 1) % phrases.length;
          window.setTimeout(tick, 320);
          return;
        }
        window.setTimeout(tick, 38);
      } else {
        charIndex += 1;
        target.textContent = currentPhrase.slice(0, charIndex);

        if (charIndex === currentPhrase.length) {
          isDeleting = true;
          window.setTimeout(tick, 1850);
          return;
        }
        window.setTimeout(tick, 68);
      }
    }

    window.setTimeout(tick, 1800);
  }

  /* =========================================================
     5. SCROLL REVEAL & SKILL PROGRESS ANIMATION
     ========================================================= */
  function animateSkillBar(container) {
    const fills = container.querySelectorAll('.progress-fill');
    fills.forEach((fill) => {
      const level = fill.dataset.level;
      if (level) {
        fill.style.width = `${level}%`;
      }
    });
  }

  function initScrollReveals() {
    const revealEls = Array.from(document.querySelectorAll('.reveal'));

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => {
        el.classList.add('is-visible');
        animateSkillBar(el);
      });
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const delay = Number(el.dataset.delay || 0);

          window.setTimeout(() => {
            el.classList.add('is-visible');
            animateSkillBar(el);
          }, delay);

          observer.unobserve(el);
        });
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -20px 0px',
      }
    );

    revealEls.forEach((el) => observer.observe(el));
  }

  /* =========================================================
     6. SKILLS CATEGORY FILTERING
     ========================================================= */
  function initSkillFilters() {
    const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
    const skillCards = Array.from(document.querySelectorAll('.skill-card'));

    if (!filterButtons.length || !skillCards.length) return;

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const selected = btn.dataset.filter || 'all';

        filterButtons.forEach((item) => {
          const isCurrent = item === btn;
          item.classList.toggle('active', isCurrent);
          item.setAttribute('aria-pressed', String(isCurrent));
        });

        skillCards.forEach((card) => {
          const categories = (card.dataset.category || '').split(' ');
          const shouldShow = selected === 'all' || categories.includes(selected);
          card.classList.toggle('is-hidden', !shouldShow);

          if (shouldShow) {
            card.classList.add('is-visible');
            animateSkillBar(card);
          }
        });
      });
    });
  }

  /* =========================================================
     7. SUBTLE GLASS SPOTLIGHT HOVER
     ========================================================= */
  function initCardSpotlights() {
    if (prefersReducedMotion || !window.matchMedia('(pointer: fine)').matches) return;

    document.querySelectorAll('.spotlight-card').forEach((card) => {
      card.addEventListener('mousemove', (event) => {
        const rect = card.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        card.style.setProperty('--mouse-x', `${x}px`);
        card.style.setProperty('--mouse-y', `${y}px`);
      });
    });
  }

  /* =========================================================
     8. COPY EMAIL BUTTON
     ========================================================= */
  function initCopyEmail() {
    const copyBtn = document.getElementById('copyEmailBtn');
    const emailEl = document.getElementById('emailAddress');
    if (!copyBtn || !emailEl) return;

    copyBtn.addEventListener('click', async () => {
      const email = emailEl.textContent.trim();
      try {
        await navigator.clipboard.writeText(email);
        copyBtn.textContent = 'Copied!';
      } catch {
        // Fallback for non-HTTPS contexts
        const temp = document.createElement('input');
        temp.value = email;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
        copyBtn.textContent = 'Copied!';
      }

      window.setTimeout(() => {
        copyBtn.textContent = 'Copy';
      }, 2000);
    });
  }

  /* =========================================================
     9. CONTACT FORM VALIDATION (FRONTEND-ONLY DEMO)
     ========================================================= */
  function initContactForm() {
    const form = document.getElementById('contactForm');
    if (!form) return;

    const nameInput = document.getElementById('contactName');
    const emailInput = document.getElementById('contactEmail');
    const messageInput = document.getElementById('contactMessage');

    const nameError = document.getElementById('nameError');
    const emailError = document.getElementById('emailError');
    const messageError = document.getElementById('messageError');
    const formStatus = document.getElementById('formStatus');

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    function setFieldError(input, errorEl, message) {
      const hasError = Boolean(message);
      input.classList.toggle('invalid', hasError);
      if (hasError) {
        input.setAttribute('aria-invalid', 'true');
      } else {
        input.removeAttribute('aria-invalid');
      }
      errorEl.textContent = message;
    }

    function clearStatus() {
      formStatus.className = 'form-status';
      formStatus.textContent = '';
    }

    [nameInput, emailInput, messageInput].forEach((field) => {
      field.addEventListener('input', () => {
        clearStatus();
        if (field === nameInput && nameInput.value.trim().length >= 2) {
          setFieldError(nameInput, nameError, '');
        }
        if (field === emailInput && emailRegex.test(emailInput.value.trim())) {
          setFieldError(emailInput, emailError, '');
        }
        if (field === messageInput && messageInput.value.trim().length >= 10) {
          setFieldError(messageInput, messageError, '');
        }
      });
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      clearStatus();

      const nameVal = nameInput.value.trim();
      const emailVal = emailInput.value.trim();
      const messageVal = messageInput.value.trim();

      let isValid = true;

      if (nameVal.length < 2) {
        setFieldError(nameInput, nameError, 'Please enter your name (at least 2 characters).');
        isValid = false;
      } else {
        setFieldError(nameInput, nameError, '');
      }

      if (!emailRegex.test(emailVal)) {
        setFieldError(emailInput, emailError, 'Please enter a valid email address.');
        isValid = false;
      } else {
        setFieldError(emailInput, emailError, '');
      }

      if (messageVal.length < 10) {
        setFieldError(messageInput, messageError, 'Please enter a message of at least 10 characters.');
        isValid = false;
      } else {
        setFieldError(messageInput, messageError, '');
      }

      if (!isValid) {
        formStatus.className = 'form-status error';
        formStatus.textContent = 'Please fix the highlighted fields before submitting.';
        return;
      }

      formStatus.className = 'form-status success';
      formStatus.textContent =
        `Demo preview complete, ${nameVal}! Your inputs passed validation. ` +
        'Because this is a static frontend-only site, no email was transmitted — ' +
        'use the direct email link on the left or connect a static form service.';
      form.reset();
    });
  }

  /* =========================================================
     10. INITIALIZATION
     ========================================================= */
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  updateScrollState();
  initTypedInterests();
  initScrollReveals();
  initSkillFilters();
  initCardSpotlights();
  initCopyEmail();
  initContactForm();
})();
