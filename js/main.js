/**
 * ShipMantras — Main JavaScript
 * Handles navigation, scroll progress, reveal animations, counters,
 * hero Sign Up / Track tabs, Why Choose pillar filters, FAQ accordions,
 * validation, and Google Sheets form submission.
 */

const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyq6_apR6CD64dysPqsfYA1MIZT_gfmC3oLmWzCQeXrpuakKkwmhzBMlX2D3RBzTXwQJg/exec';

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initScrollProgress();
  initScrollReveal();
  initStatsCounter();
  initHeroCardTabs();
  initInlineTracker();
  initWhyChooseFilter();
  initFaqAccordion();
  initLeadForm();
});

/* ======================== NAVBAR & MOBILE MENU ======================== */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('nav-links');
  const links = document.querySelectorAll('.nav-link');

  if (!navbar || !hamburger || !navLinks) return;

  const isLandingPage = Boolean(document.getElementById('home'));

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
    if (isLandingPage) {
      highlightActiveSection(links);
    }
  });

  const closeMenu = () => {
    navLinks.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  };

  hamburger.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', String(isOpen));
  });

  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('click', (e) => {
    if (navLinks.classList.contains('open') && !navbar.contains(e.target)) {
      closeMenu();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navLinks.classList.contains('open')) {
      closeMenu();
    }
  });
}

function highlightActiveSection(links) {
  const scrollPos = window.scrollY + 120;
  const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 20;

  if (atBottom) {
    links.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === '#contact');
    });
    return;
  }

  const sectionIds = ['#home', '#about', '#who-we-serve', '#services', '#why-us', '#faq', '#contact'];
  let activeId = '#home';

  sectionIds.forEach((id) => {
    const section = document.querySelector(id);
    if (!section) return;

    const top = section.getBoundingClientRect().top + window.scrollY;
    if (scrollPos >= top) {
      activeId = id === '#services' ? '#who-we-serve' : id;
    }
  });

  links.forEach((link) => {
    link.classList.toggle('active', link.getAttribute('href') === activeId);
  });
}

/* ======================== SCROLL PROGRESS & BACK TO TOP ======================== */
function initScrollProgress() {
  const bar = document.getElementById('scroll-progress');
  const backToTop = document.getElementById('back-to-top');

  const onScroll = () => {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
    if (bar) bar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
    if (backToTop) backToTop.classList.toggle('show', window.scrollY > 400);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  backToTop?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ======================== SCROLL REVEAL ======================== */
function initScrollReveal() {
  const elements = document.querySelectorAll('.reveal');
  if (!elements.length) return;

  if (!('IntersectionObserver' in window)) {
    elements.forEach((el) => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.01, rootMargin: '0px 0px 100px 0px' }
  );

  elements.forEach((el) => observer.observe(el));
}

/* ======================== STATS COUNTER ======================== */
function initStatsCounter() {
  const counters = document.querySelectorAll('.stat-number');
  if (!counters.length) return;

  const animateCounter = (el) => {
    const target = Number(el.dataset.target || 0);
    const decimals = Number(el.dataset.decimals || 0);
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    const duration = 1400;
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = eased * target;
      el.textContent = prefix + (decimals > 0 ? current.toFixed(decimals) : Math.floor(current).toLocaleString()) + suffix;
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = prefix + (decimals > 0 ? target.toFixed(decimals) : target.toLocaleString()) + suffix;
      }
    };

    requestAnimationFrame(step);
  };

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.4 }
  );

  counters.forEach((c) => observer.observe(c));
}

/* ======================== HERO 2-TAB SWITCHER ======================== */
function initHeroCardTabs() {
  const tabBtns = document.querySelectorAll('.hero-tab-btn');
  const tabPanels = document.querySelectorAll('.hero-tab-panel');
  if (!tabBtns.length || !tabPanels.length) return;

  const switchTab = (targetName) => {
    tabBtns.forEach((btn) => {
      const isMatch = btn.dataset.tab === targetName;
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-selected', String(isMatch));
    });

    tabPanels.forEach((panel) => {
      const isMatch = panel.id === `tab-panel-${targetName}`;
      panel.classList.toggle('active', isMatch);
      panel.hidden = !isMatch;
    });
  };

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      switchTab(btn.dataset.tab);
      if (btn.dataset.tab === 'track') {
        document.getElementById('inline-tracking-id')?.focus();
      }
    });
  });

  document.querySelectorAll('[data-jump-quote="true"]').forEach((link) => {
    link.addEventListener('click', () => {
      switchTab('quote');
      const nameInput = document.getElementById('fullName');
      if (nameInput) {
        setTimeout(() => nameInput.focus({ preventScroll: true }), 400);
      }
    });
  });
}

/* ======================== INLINE TRACK YOUR ORDER ======================== */
function initInlineTracker() {
  const trackForm = document.getElementById('inline-track-form');
  const input = document.getElementById('inline-tracking-id');
  const result = document.getElementById('inline-track-result');
  if (!trackForm || !input || !result) return;

  trackForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = input.value.trim().toUpperCase();
    if (!id) {
      input.focus();
      return;
    }

    result.hidden = false;
    result.innerHTML = `
      <div class="track-status-head">
        <strong>Tracking ID: ${escapeHtml(id)}</strong>
        <span class="track-pill">In Transit</span>
      </div>
      <p class="track-status-copy">Shipment is currently processed via the ShipMantras network. Live tracking milestones and ePOD updates are visible in your ShipMantras dashboard.</p>
      <small>Need live support on this AWB? Call or WhatsApp <a href="tel:9266041297" class="inline-link">+91 9266041297</a>.</small>
    `;
  });
}

/* ======================== WHY CHOOSE 4-PILLAR FILTER & EXPLORE TOGGLES ======================== */
function initWhyChooseFilter() {
  const filterBtns = document.querySelectorAll('.filter-pill');
  const bands = document.querySelectorAll('.pillar-band');
  const exploreBtns = document.querySelectorAll('.btn-explore-pillar');

  if (filterBtns.length && bands.length) {
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.pillar;

        filterBtns.forEach((b) => b.classList.toggle('active', b === btn));

        bands.forEach((band) => {
          const show = target === 'all' || band.dataset.pillar === target;
          band.hidden = !show;
          if (show) {
            band.classList.add('visible');
          }
        });
      });
    });
  }

  exploreBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('aria-controls');
      const extraPanel = targetId ? document.getElementById(targetId) : null;
      if (!extraPanel) return;

      const isExpanded = btn.getAttribute('aria-expanded') === 'true';
      const defaultLabel = btn.dataset.labelCollapsed || 'View All Features';
      const expandedLabel = btn.dataset.labelExpanded || 'Show Less';
      const labelSpan = btn.querySelector('.explore-label');

      btn.setAttribute('aria-expanded', String(!isExpanded));
      btn.classList.toggle('expanded', !isExpanded);
      extraPanel.hidden = isExpanded;

      if (labelSpan) {
        labelSpan.textContent = isExpanded ? defaultLabel : expandedLabel;
      }
    });
  });
}

/* ======================== FAQ ACCORDION ======================== */
function initFaqAccordion() {
  const items = document.querySelectorAll('.faq-item');
  if (!items.length) return;

  items.forEach((item) => {
    const btn = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');

    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');

      items.forEach((other) => {
        other.classList.remove('open');
        other.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
        other.querySelector('.faq-answer').style.maxHeight = null;
      });

      if (!isOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
        answer.style.maxHeight = answer.scrollHeight + 'px';
      }
    });
  });
}

/* ======================== LEAD CAPTURE FORM ======================== */
function initLeadForm() {
  const form = document.getElementById('lead-form');
  const submitBtn = document.getElementById('submit-btn');
  const feedback = document.getElementById('form-feedback');
  if (!form) return;

  form.querySelectorAll('[required]').forEach((field) => {
    const eventName = field.tagName === 'SELECT' || field.type === 'checkbox' ? 'change' : 'input';
    field.addEventListener(eventName, () => {
      const group = field.closest('.form-group');
      const errorEl = group?.querySelector('.error-msg');
      if (group?.classList.contains('invalid')) {
        group.classList.remove('invalid');
        if (errorEl) errorEl.textContent = '';
      }
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideFeedback(feedback);

    if (!validateForm(form)) return;

    setLoading(submitBtn, true);

    const payload = new URLSearchParams(new FormData(form));
    payload.set('privacyPolicy', document.getElementById('privacyPolicy')?.checked ? 'Accepted' : 'No');
    payload.append('submittedAt', new Date().toISOString());

    if (GOOGLE_SCRIPT_URL === 'YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL') {
      setTimeout(() => {
        setLoading(submitBtn, false);
        showFeedback(
          feedback,
          'success',
          'Thank you for signing up! You will receive your Shipping Mantras very shortly.'
        );
        form.reset();
      }, 600);
      return;
    }

    try {
      const response = await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        body: payload
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const result = await response.json();
        if (result.status === 'error') {
          throw new Error(result.message || 'Apps Script error');
        }
      }

      showFeedback(
        feedback,
        'success',
        'Thank you for signing up! You will receive your Shipping Mantras very shortly.'
      );
      form.reset();
    } catch (err) {
      console.error('Form submission error:', err);
      showFeedback(
        feedback,
        'error',
        'Oops! Something went wrong while submitting your inquiry. Please try again or WhatsApp us at +91 9266041297.'
      );
    } finally {
      setLoading(submitBtn, false);
    }
  });
}

function validateForm(form) {
  let isValid = true;
  const requiredFields = form.querySelectorAll('[required]');

  requiredFields.forEach((field) => {
    const group = field.closest('.form-group');
    const errorEl = group.querySelector('.error-msg');
    const val = field.value.trim();
    let msg = '';

    if (field.type === 'checkbox') {
      if (!field.checked) msg = 'Please accept the Privacy Policy & Terms to continue.';
    } else if (!val) {
      msg = 'This field is required.';
    } else if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
      msg = 'Please enter a valid email address.';
    } else if (field.type === 'tel' && val.replace(/\D/g, '').length < 10) {
      msg = 'Please enter a valid 10-digit mobile number.';
    } else if (field.id === 'pickupPincode' && !/^\d{6}$/.test(val)) {
      msg = 'Please enter a valid 6-digit PIN code.';
    }

    if (msg) {
      isValid = false;
      group.classList.add('invalid');
      if (errorEl) errorEl.textContent = msg;
    } else {
      group.classList.remove('invalid');
      if (errorEl) errorEl.textContent = '';
    }
  });

  return isValid;
}

function setLoading(btn, isLoading) {
  btn.disabled = isLoading;
  btn.querySelector('.btn-text').hidden = isLoading;
  btn.querySelector('.btn-loader').hidden = !isLoading;
}

function showFeedback(el, type, message) {
  el.className = `form-feedback ${type}`;
  el.textContent = message;
}

function hideFeedback(el) {
  el.className = 'form-feedback';
  el.textContent = '';
}

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[ch]));
}
