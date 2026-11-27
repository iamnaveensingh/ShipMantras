/**
 * Ship Mantras — Main JavaScript
 * Handles navigation, animations, counters, carousel, FAQ, tracking modal,
 * client-side validation, and Google Sheets form submission.
 */

// TODO: Replace this with your deployed Google Apps Script Web App URL
const GOOGLE_SCRIPT_URL = 'YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL';

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initScrollProgress();
  initScrollReveal();
  initStatsCounter();
  initServicePrefill();
  initCityPills();
  initTestimonials();
  initFaqAccordion();
  initTrackModal();
  initLeadForm();
});

/* ======================== NAVBAR & MOBILE MENU ======================== */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('nav-links');
  const links = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
    highlightActiveSection(links);
  });

  hamburger.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', String(isOpen));
  });

  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
    });
  });

  document.querySelectorAll('a[href="#quote-form"]').forEach((link) => {
    link.addEventListener('click', () => {
      const nameInput = document.getElementById('fullName');
      if (nameInput) {
        setTimeout(() => nameInput.focus({ preventScroll: true }), 350);
      }
    });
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

  let activeId = '#home';

  links.forEach((link) => {
    const targetId = link.getAttribute('href');
    if (!targetId || !targetId.startsWith('#') || targetId === '#quote-form') return;
    const section = document.querySelector(targetId);
    if (!section) return;

    const top = section.getBoundingClientRect().top + window.scrollY;
    if (scrollPos >= top) {
      activeId = targetId;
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

/* ======================== INTERACTIVE CITY PILLS ======================== */
function initCityPills() {
  const pickupInput = document.getElementById('pickupLocation');
  const deliveryInput = document.getElementById('deliveryLocation');
  const messageInput = document.getElementById('message');
  const formContainer = document.getElementById('quote-form');

  document.querySelectorAll('.city-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      const city = pill.textContent.trim();
      formContainer?.scrollIntoView({ behavior: 'smooth', block: 'center' });

      if (pill.classList.contains('active') && pickupInput) {
        pickupInput.value = city;
        pickupInput.dispatchEvent(new Event('input', { bubbles: true }));
        setTimeout(() => deliveryInput?.focus({ preventScroll: true }), 400);
      } else if (pill.classList.contains('soon') && messageInput) {
        messageInput.value = `Interested in upcoming service in ${city}.`;
        setTimeout(() => document.getElementById('fullName')?.focus({ preventScroll: true }), 400);
      }
    });
  });
}

/* ======================== SCROLL REVEAL ======================== */
function initScrollReveal() {
  const elements = document.querySelectorAll('.reveal');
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
    { threshold: 0.12 }
  );

  elements.forEach((el) => observer.observe(el));
}

/* ======================== STATS COUNTER ======================== */
function initStatsCounter() {
  const counters = document.querySelectorAll('.stat-number');
  if (!counters.length) return;

  const animateCounter = (el) => {
    const target = Number(el.dataset.target || 0);
    const suffix = el.dataset.suffix || '';
    const duration = 1400;
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(eased * target);
      el.textContent = current.toLocaleString() + suffix;
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target.toLocaleString() + suffix;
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

/* ======================== SERVICE CARD PREFILL ======================== */
function initServicePrefill() {
  const select = document.getElementById('parcelType');
  document.querySelectorAll('.service-link[data-service]').forEach((link) => {
    link.addEventListener('click', () => {
      if (!select) return;
      const value = link.dataset.service;
      if ([...select.options].some((opt) => opt.value === value)) {
        select.value = value;
      }
    });
  });
}

/* ======================== TESTIMONIALS CAROUSEL ======================== */
function initTestimonials() {
  const track = document.getElementById('testimonial-track');
  const dotsContainer = document.getElementById('carousel-dots');
  const prevBtn = document.getElementById('prev-testimonial');
  const nextBtn = document.getElementById('next-testimonial');
  if (!track || !dotsContainer) return;

  const slides = track.querySelectorAll('.testimonial-slide');
  let index = 0;
  let timer;

  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'carousel-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Go to testimonial ${i + 1}`);
    dot.addEventListener('click', () => goTo(i));
    dotsContainer.appendChild(dot);
  });

  const dots = dotsContainer.querySelectorAll('.carousel-dot');

  const goTo = (nextIndex) => {
    index = (nextIndex + slides.length) % slides.length;
    track.style.transform = `translateX(-${index * 100}%)`;
    dots.forEach((d, i) => d.classList.toggle('active', i === index));
    restartAutoplay();
  };

  const restartAutoplay = () => {
    clearInterval(timer);
    timer = setInterval(() => goTo(index + 1), 5500);
  };

  prevBtn?.addEventListener('click', () => goTo(index - 1));
  nextBtn?.addEventListener('click', () => goTo(index + 1));
  restartAutoplay();
}

/* ======================== FAQ ACCORDION ======================== */
function initFaqAccordion() {
  const items = document.querySelectorAll('.faq-item');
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

/* ======================== TRACK SHIPMENT MODAL ======================== */
function initTrackModal() {
  const modal = document.getElementById('track-modal');
  const openBtn = document.getElementById('open-track-modal');
  const closeBtn = document.getElementById('close-track-modal');
  const trackForm = document.getElementById('track-form');
  const input = document.getElementById('tracking-id-input');
  const result = document.getElementById('track-result');

  if (!modal || !openBtn) return;

  const openModal = () => {
    modal.hidden = false;
    input.focus();
  };

  const closeModal = () => {
    modal.hidden = true;
  };

  openBtn.addEventListener('click', openModal);
  closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) closeModal();
  });

  trackForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = input.value.trim().toUpperCase();
    if (!id) return;

    result.hidden = false;
    result.innerHTML = `
      <strong>Tracking ID: ${escapeHtml(id)}</strong><br />
      Status: <em>In Transit — Out for Hub Dispatch</em><br />
      <small>For live updates, connect your tracking API or reach us on WhatsApp.</small>
    `;
  });
}

/* ======================== LEAD CAPTURE FORM ======================== */
function initLeadForm() {
  const form = document.getElementById('lead-form');
  const submitBtn = document.getElementById('submit-btn');
  const feedback = document.getElementById('form-feedback');
  if (!form) return;

  const dateInput = document.getElementById('deliveryDate');
  if (dateInput) {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    dateInput.min = `${yyyy}-${mm}-${dd}`;
  }

  // Clear field error as soon as the user edits it
  form.querySelectorAll('[required]').forEach((field) => {
    const eventName = field.tagName === 'SELECT' ? 'change' : 'input';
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
    payload.append('submittedAt', new Date().toISOString());

    // Demo fallback if Google Apps Script URL is not configured yet
    if (GOOGLE_SCRIPT_URL === 'YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL') {
      setTimeout(() => {
        setLoading(submitBtn, false);
        showFeedback(
          feedback,
          'success',
          'Thank you! Your request has been recorded (Demo Mode — connect your Google Apps Script URL in js/main.js to save to Google Sheets).'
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
        'Thank you! Your shipment request has been received. Our team will contact you shortly.'
      );
      form.reset();
    } catch (err) {
      console.error('Form submission error:', err);
      showFeedback(
        feedback,
        'error',
        'Oops! Something went wrong while submitting your request. Please try again or reach us on WhatsApp.'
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

    if (!val) {
      msg = 'This field is required.';
    } else if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
      msg = 'Please enter a valid email address.';
    } else if (field.type === 'tel' && val.replace(/\D/g, '').length < 8) {
      msg = 'Please enter a valid phone number.';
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
