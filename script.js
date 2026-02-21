/**
 * ================================================================
 *  SCRIPT.JS  –  Alex Harper Portfolio Demo
 * ================================================================
 *
 *  TABLE OF CONTENTS
 *  -----------------
 *  01. DOMContentLoaded Bootstrap
 *  02. Navigation: Scroll-glass Effect + Active Links
 *  03. Mobile Menu (Hamburger Toggle)
 *  04. Scroll-Reveal (Intersection Observer)
 *  05. Testimonials Slider (Mobile Swipe + Dots)
 *  06. Contact Form Validation & Submission
 *  07. Back-to-Top Button
 *  08. Footer Year Auto-Update
 *  09. Smooth Anchor Scroll (overrides hash jumps)
 *  10. Nav Active Link Highlight on Scroll
 *
 * ================================================================
 */

/* ================================================================
   01 – DOMCONTENTLOADED BOOTSTRAP
   All JS is wrapped here so we're sure the DOM is ready.
   ================================================================ */
document.addEventListener('DOMContentLoaded', () => {

  /* ================================================================
     02 – NAVIGATION: SCROLL-GLASS EFFECT
     Adds the .nav-scrolled class to the header once the user scrolls
     past 80px so the glass-morphism background kicks in.
     ================================================================ */
  const navHeader = document.getElementById('navHeader');

  /**
   * toggleNavBg() – called on every scroll event (throttled).
   * Adds/removes .nav-scrolled based on window.scrollY threshold.
   */
  function toggleNavBg() {
    if (window.scrollY > 80) {
      navHeader.classList.add('nav-scrolled');
    } else {
      navHeader.classList.remove('nav-scrolled');
    }
  }

  /* Initial call in case page is already scrolled (e.g. browser restore) */
  toggleNavBg();

  /* Throttle: only fire once every 100ms to keep scroll smooth */
  let navThrottle = false;
  window.addEventListener('scroll', () => {
    if (!navThrottle) {
      navThrottle = true;
      toggleNavBg();
      setTimeout(() => { navThrottle = false; }, 100);
    }
  }, { passive: true });


  /* ================================================================
     03 – MOBILE MENU (HAMBURGER TOGGLE)
     Toggles the .open class on both the button and the nav-links
     list on click. Closes if user taps anywhere outside.
     ================================================================ */
  const hamburger  = document.getElementById('hamburger');
  const navLinks   = document.getElementById('navLinks');

  /** openMenu() / closeMenu() – self-explanatory helpers */
  function openMenu() {
    hamburger.classList.add('open');
    navLinks.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    /* Prevent body scroll while menu is open */
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    hamburger.classList.remove('open');
    navLinks.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', () => {
    const isOpen = hamburger.classList.contains('open');
    isOpen ? closeMenu() : openMenu();
  });

  /* Close menu when any nav link is clicked */
  navLinks.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  /* Close menu when clicking outside nav */
  document.addEventListener('click', (e) => {
    if (
      navLinks.classList.contains('open') &&
      !navLinks.contains(e.target) &&
      !hamburger.contains(e.target)
    ) {
      closeMenu();
    }
  });

  /* Close menu on Escape key */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });


  /* ================================================================
     04 – SCROLL-REVEAL WITH INTERSECTION OBSERVER
     Every element with the class .reveal is observed.
     When it enters the viewport (threshold 0.15), .revealed is added,
     triggering the CSS transition defined in style.css.

     Stagger: sibling .reveal items in the same parent each get a
     slight delay so they cascade rather than all animating at once.
     ================================================================ */

  /**
   * Setup stagger delays.
   * Groups reveal children by common parent and applies
   * transition-delay increments (0.1s per sibling).
   */
  function setupRevealStagger() {
    const reveals = document.querySelectorAll('.reveal');

    /* Group by direct parent */
    const parentMap = new Map();
    reveals.forEach(el => {
      const parent = el.parentElement;
      if (!parentMap.has(parent)) parentMap.set(parent, []);
      parentMap.get(parent).push(el);
    });

    /* Apply delay only when there are 2+ siblings */
    parentMap.forEach(siblings => {
      if (siblings.length >= 2) {
        siblings.forEach((el, i) => {
          el.style.transitionDelay = `${i * 0.1}s`;
        });
      }
    });
  }

  setupRevealStagger();

  /**
   * The main Intersection Observer.
   * rootMargin: "-60px 0px" – element must be 60px inside viewport
   * threshold:   0.1        – 10% visible before triggering
   */
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          /* Once revealed, stop watching – no repeat animation */
          observer.unobserve(entry.target);
        }
      });
    },
    {
      rootMargin: '-60px 0px',
      threshold:   0.1,
    }
  );

  /* Observe every .reveal element on the page */
  document.querySelectorAll('.reveal').forEach(el => {
    revealObserver.observe(el);
  });


  /* ================================================================
     05 – TESTIMONIALS SLIDER
     Desktop: shows 3 cards in a CSS grid (no JS control needed).
     Mobile (≤768px): CSS makes each card 100% wide and JS handles:
       - Dot navigation
       - Touch/swipe gestures
       - Auto-advance every 5 seconds
     ================================================================ */
  const track      = document.getElementById('testimonialsTrack');
  const dotsWrap   = document.getElementById('sliderDots');
  const cards      = track ? Array.from(track.querySelectorAll('.testimonial-card')) : [];
  const cardCount  = cards.length;

  /* Track current slide index */
  let currentSlide = 0;
  let sliderTimer  = null;

  /**
   * isMobileSlider()
   * Returns true when the viewport is ≤768px (matches CSS media query
   * where each card takes 100% width and JS slider is active).
   */
  function isMobileSlider() {
    return window.innerWidth <= 768;
  }

  /**
   * buildDots()
   * Creates one dot button per card and appends them to dotsWrap.
   * Called once on load, then updated visually via updateDots().
   */
  function buildDots() {
    if (!dotsWrap) return;
    dotsWrap.innerHTML = '';
    cards.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.className     = 'dot' + (i === 0 ? ' active' : '');
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-label', `Go to testimonial ${i + 1}`);
      dot.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
      dot.dataset.index = i;

      dot.addEventListener('click', () => {
        goToSlide(i);
        resetAutoplay();
      });

      dotsWrap.appendChild(dot);
    });
  }

  /**
   * updateDots()
   * Sets .active class and aria attributes on the correct dot.
   */
  function updateDots() {
    if (!dotsWrap) return;
    dotsWrap.querySelectorAll('.dot').forEach((dot, i) => {
      const isActive = i === currentSlide;
      dot.classList.toggle('active', isActive);
      dot.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });
  }

  /**
   * goToSlide(index)
   * Translates the track to show the target slide.
   * Works by shifting 100% * index to the left.
   */
  function goToSlide(index) {
    /* Clamp index to valid range */
    currentSlide = Math.max(0, Math.min(index, cardCount - 1));

    if (isMobileSlider()) {
      /* Each card is 100% of the wrapper width on mobile */
      track.style.transform = `translateX(-${currentSlide * 100}%)`;
    } else {
      /* Desktop – reset transform; CSS grid handles layout */
      track.style.transform = '';
    }

    updateDots();
  }

  /**
   * nextSlide() / prevSlide()
   * Advance or retreat by one, wrapping around.
   */
  function nextSlide() {
    goToSlide((currentSlide + 1) % cardCount);
  }

  function prevSlide() {
    goToSlide((currentSlide - 1 + cardCount) % cardCount);
  }

  /**
   * startAutoplay() – advance every 5 seconds on mobile
   * resetAutoplay() – clear old timer then restart
   */
  function startAutoplay() {
    if (!isMobileSlider()) return;
    sliderTimer = setInterval(nextSlide, 5000);
  }

  function resetAutoplay() {
    clearInterval(sliderTimer);
    startAutoplay();
  }

  /* ---- Touch / Swipe support ---- */
  let touchStartX = 0;
  let touchEndX   = 0;
  const SWIPE_THRESHOLD = 50; /* px – minimum swipe distance to register */

  if (track) {
    track.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    track.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      const delta = touchStartX - touchEndX;

      if (Math.abs(delta) > SWIPE_THRESHOLD) {
        delta > 0 ? nextSlide() : prevSlide();
        resetAutoplay();
      }
    }, { passive: true });
  }

  /* ---- Keyboard navigation inside slider ---- */
  if (track) {
    track.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { nextSlide(); resetAutoplay(); }
      if (e.key === 'ArrowLeft')  { prevSlide(); resetAutoplay(); }
    });
  }

  /* ---- Reinitialize on resize ---- */
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      goToSlide(isMobileSlider() ? currentSlide : 0);
      if (!isMobileSlider()) {
        clearInterval(sliderTimer);
        track.style.transform = '';
      } else {
        resetAutoplay();
      }
    }, 200);
  }, { passive: true });

  /* ---- Bootstrap slider ---- */
  buildDots();
  goToSlide(0);
  startAutoplay();


  /* ================================================================
     06 – CONTACT FORM VALIDATION & SUBMISSION
     Client-side validation with inline error messages.
     Simulates an async API call with a 2-second loading state
     then shows a success/error feedback message.
     ================================================================ */
  const form        = document.getElementById('contactForm');
  const submitBtn   = document.getElementById('submitBtn');
  const formFeedback = document.getElementById('formFeedback');

  if (form) {

    /**
     * validateField(input, errorEl, message)
     * Adds the .error class to input and shows the error message.
     * Returns false if invalid.
     */
    function setError(input, errorEl, message) {
      input.classList.add('error');
      errorEl.textContent = message;
      return false;
    }

    /**
     * clearError(input, errorEl)
     * Removes the .error class and clears the message.
     * Returns true (valid).
     */
    function clearError(input, errorEl) {
      input.classList.remove('error');
      errorEl.textContent = '';
      return true;
    }

    /**
     * validateForm()
     * Checks all required fields and returns true only if all pass.
     */
    function validateForm() {
      const nameInput     = document.getElementById('name');
      const emailInput    = document.getElementById('email');
      const messageInput  = document.getElementById('message');
      const nameError     = document.getElementById('nameError');
      const emailError    = document.getElementById('emailError');
      const messageError  = document.getElementById('messageError');

      let isValid = true;

      /* --- Name: required, min 2 chars --- */
      if (!nameInput.value.trim()) {
        setError(nameInput, nameError, 'Please enter your full name.');
        isValid = false;
      } else if (nameInput.value.trim().length < 2) {
        setError(nameInput, nameError, 'Name must be at least 2 characters.');
        isValid = false;
      } else {
        clearError(nameInput, nameError);
      }

      /* --- Email: required + regex format check --- */
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailInput.value.trim()) {
        setError(emailInput, emailError, 'Please enter your email address.');
        isValid = false;
      } else if (!emailRegex.test(emailInput.value.trim())) {
        setError(emailInput, emailError, 'Please enter a valid email address.');
        isValid = false;
      } else {
        clearError(emailInput, emailError);
      }

      /* --- Message: required, min 10 chars --- */
      if (!messageInput.value.trim()) {
        setError(messageInput, messageError, 'Please tell us about your project.');
        isValid = false;
      } else if (messageInput.value.trim().length < 10) {
        setError(messageInput, messageError, 'Message must be at least 10 characters.');
        isValid = false;
      } else {
        clearError(messageInput, messageError);
      }

      return isValid;
    }

    /**
     * Live inline validation – clear errors as user types
     * so feedback is instant and non-annoying.
     */
    ['name', 'email', 'message'].forEach(id => {
      const input = document.getElementById(id);
      const errorEl = document.getElementById(`${id}Error`);
      if (input && errorEl) {
        input.addEventListener('input', () => {
          if (input.value.trim()) clearError(input, errorEl);
        });
      }
    });

    /**
     * simulateFormSubmit()
     * In production, replace this with a real fetch() to your API.
     * Returns a Promise that resolves after 2s with a success/error toggle.
     */
    function simulateFormSubmit(data) {
      return new Promise((resolve, reject) => {
        /* Simulate 2-second network delay */
        setTimeout(() => {
          /* 95% chance of success for demo purposes */
          Math.random() > 0.05 ? resolve(data) : reject(new Error('Server error'));
        }, 2000);
      });
    }

    /**
     * Form submit handler
     */
    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      /* Reset previous feedback */
      formFeedback.className    = 'form-feedback';
      formFeedback.textContent  = '';

      /* Run validation; abort if invalid */
      if (!validateForm()) return;

      /* Gather form data */
      const formData = {
        name:    document.getElementById('name').value.trim(),
        email:   document.getElementById('email').value.trim(),
        service: document.getElementById('service').value,
        message: document.getElementById('message').value.trim(),
      };

      /* Show loading state */
      submitBtn.classList.add('loading');
      submitBtn.disabled = true;

      try {
        /* Await the (simulated) API call */
        await simulateFormSubmit(formData);

        /* SUCCESS: show message + reset form */
        formFeedback.textContent = '🎉 Thank you! We\'ll be in touch within 24 hours.';
        formFeedback.classList.add('success');
        form.reset();

      } catch (err) {
        /* FAIL: show error message */
        formFeedback.textContent = 'Something went wrong. Please try again or contact us directly.';
        formFeedback.classList.add('error-msg');
        console.error('Form submission error:', err);

      } finally {
        /* Always remove loading state */
        submitBtn.classList.remove('loading');
        submitBtn.disabled = false;

        /* Scroll feedback into view */
        formFeedback.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });

  } /* end if (form) */


  /* ================================================================
     07 – BACK-TO-TOP BUTTON
     Shows after scrolling 400px; smooth-scrolls to top on click.
     ================================================================ */
  const backToTop = document.getElementById('backToTop');

  if (backToTop) {

    /**
     * toggleBackToTop() – shows or hides the button based on scroll.
     */
    function toggleBackToTop() {
      if (window.scrollY > 400) {
        backToTop.classList.add('visible');
      } else {
        backToTop.classList.remove('visible');
      }
    }

    toggleBackToTop();

    let bttThrottle = false;
    window.addEventListener('scroll', () => {
      if (!bttThrottle) {
        bttThrottle = true;
        toggleBackToTop();
        setTimeout(() => { bttThrottle = false; }, 100);
      }
    }, { passive: true });

    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

  }


  /* ================================================================
     08 – FOOTER YEAR AUTO-UPDATE
     Keeps the copyright year current without editing the HTML.
     ================================================================ */
  const footerYear = document.getElementById('footerYear');
  if (footerYear) {
    footerYear.textContent = new Date().getFullYear();
  }


  /* ================================================================
     09 – SMOOTH ANCHOR SCROLL
     Overrides default jump-to-hash browser behaviour for internal
     anchor links so every scroll is smooth and accounts for the
     fixed 70px navigation bar.
     ================================================================ */
  const NAV_HEIGHT = 70; /* Must match --nav height in CSS */

  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');

      /* Skip if it's just "#" (scroll to top) */
      if (targetId === '#') {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();

      /* Calculate offset accounting for fixed nav */
      const targetTop = target.getBoundingClientRect().top + window.scrollY - NAV_HEIGHT;

      window.scrollTo({
        top:      targetTop,
        behavior: 'smooth',
      });

      /* Update URL hash without triggering jump */
      history.pushState(null, '', targetId);
    });
  });


  /* ================================================================
     10 – NAV ACTIVE LINK HIGHLIGHT ON SCROLL
     Uses a second IntersectionObserver on each section.
     When a section is ≥30% visible, the corresponding nav link
     gets the .active class.
     ================================================================ */
  const navLinkEls = document.querySelectorAll('.nav-link');

  /**
   * setActiveLink(id)
   * Removes .active from all links then adds it to the one whose
   * href matches "#id".
   */
  function setActiveLink(id) {
    navLinkEls.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
    });
  }

  /* Map of sectionId → NavLink to watch */
  const sectionIds = ['about', 'services', 'portfolio', 'testimonials', 'contact'];

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setActiveLink(entry.target.id);
        }
      });
    },
    {
      rootMargin: `-${NAV_HEIGHT}px 0px -50% 0px`,
      threshold:   0,
    }
  );

  sectionIds.forEach(id => {
    const el = document.getElementById(id);
    if (el) sectionObserver.observe(el);
  });

  /* Clear active link when scrolled back to hero */
  window.addEventListener('scroll', () => {
    if (window.scrollY < 200) {
      navLinkEls.forEach(link => link.classList.remove('active'));
    }
  }, { passive: true });


  /* ================================================================
     END – All modules initialised successfully
     ================================================================ */
  console.log('%c Alex Harper Portfolio — Loaded ✓', 'color:#0ea5e9;font-weight:bold;font-size:13px;');

}); /* end DOMContentLoaded */
