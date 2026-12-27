// ==========================================================================
// J S Chinmaya Ojaswi — Personal Developer Portfolio
// Robust, Production-Grade Interactive Logic (Vanilla JS)
// ==========================================================================

const CHINMAYA_EMAIL = 'js.c.ojaswi01@gmail.com';
const THEME_KEY = 'portfolio-theme';
const SAFE_LOCAL_IMAGE_RE = /^\.\/[a-zA-Z0-9._-]+\.(?:jpe?g|png|webp|gif)$/i;
const CONTACT_COOLDOWN_MS = 15000;
let lastContactSubmitAt = 0;

function safeGetStorage(key) {
  try {
    return window.localStorage.getItem(key);
  } catch (e) {
    return null;
  }
}

function safeSetStorage(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch (e) {}
}

function isSafeLocalImageSrc(src) {
  return typeof src === 'string' && SAFE_LOCAL_IMAGE_RE.test(src);
}

function stripControlChars(str, replaceNewlinesWithSpace) {
  if (typeof str !== 'string') return '';
  if (replaceNewlinesWithSpace) {
    return str.replace(/[\r\n\t]+/g, ' ').replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '').trim();
  }
  return str.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '').trim();
}

// --------------------------------------------------------------------------
// 1. Theme Management (Zero-FOUC & Reactive)
// --------------------------------------------------------------------------
function getActiveTheme() {
  const saved = safeGetStorage(THEME_KEY);
  if (saved === 'dark' || saved === 'light') return saved;
  try {
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch (e) {
    return 'light';
  }
}

function updateThemeUI(isDark) {
  const sunIcons = document.querySelectorAll('.theme-sun-icon');
  const moonIcons = document.querySelectorAll('.theme-moon-icon');
  const themeLabels = document.querySelectorAll('.theme-label-text');
  const mobileThemeIcons = document.querySelectorAll('.mobile-theme-icon');
  const mobileThemeTexts = document.querySelectorAll('.mobile-theme-text');

  sunIcons.forEach(el => {
    if (isDark) el.classList.remove('hidden');
    else el.classList.add('hidden');
  });

  moonIcons.forEach(el => {
    if (isDark) el.classList.add('hidden');
    else el.classList.remove('hidden');
  });

  themeLabels.forEach(el => {
    el.textContent = isDark ? 'Light' : 'Dark';
  });

  mobileThemeIcons.forEach(el => {
    el.textContent = isDark ? '☀️' : '🌙';
  });

  mobileThemeTexts.forEach(el => {
    el.textContent = isDark ? 'Switch to Light' : 'Switch to Dark';
  });
}

function applyTheme(themeName) {
  const isDark = themeName === 'dark';
  const html = document.documentElement;

  if (isDark) {
    html.classList.add('dark');
  } else {
    html.classList.remove('dark');
  }

  safeSetStorage(THEME_KEY, themeName);

  updateThemeUI(isDark);
}

function toggleTheme() {
  const current = document.documentElement.classList.contains('dark') ? 'dark' : 'light';
  const next = current === 'dark' ? 'light' : 'dark';
  applyTheme(next);
}

// Expose globally
window.getActiveTheme = getActiveTheme;
window.applyTheme = applyTheme;
window.toggleTheme = toggleTheme;
window.updateThemeUI = updateThemeUI;

// --------------------------------------------------------------------------
// 2. Lifecycle Initialization on DOMContentLoaded
// --------------------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  // Sync UI state with current theme
  const currentIsDark = document.documentElement.classList.contains('dark');
  updateThemeUI(currentIsDark);

  // Theme Toggle Button Listeners (Single unified event binding)
  const toggleBtn = document.getElementById('theme-toggle-btn');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', (e) => {
      e.preventDefault();
      toggleTheme();
    });
  }

  const mobileToggleBtn = document.getElementById('mobile-theme-toggle-btn');
  if (mobileToggleBtn) {
    mobileToggleBtn.addEventListener('click', (e) => {
      e.preventDefault();
      toggleTheme();
    });
  }

  // Listen for OS system theme changes
  if (window.matchMedia) {
    try {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
        if (!safeGetStorage(THEME_KEY)) {
          applyTheme(e.matches ? 'dark' : 'light');
        }
      });
    } catch (err) {}
  }

  // Set current year in footer
  const yearSpan = document.getElementById('year-span');
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }

  // Initialize interactive components
  initLiveTime();
  initMobileMenu();
  initCopyEmailButtons();
  initLightbox();
  initCertificateFilters();
  initScrollWatchers();
  initContactForm();
  initResumeButtons();
});

// --------------------------------------------------------------------------
// 3. Live Hassan, India Time Indicator (IST: UTC+5:30)
// --------------------------------------------------------------------------
function initLiveTime() {
  const timeEl = document.getElementById('local-time-indicator');
  if (!timeEl) return;

  function update() {
    try {
      const now = new Date();
      const options = {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      };
      const timeStr = new Intl.DateTimeFormat('en-US', options).format(now);
      timeEl.textContent = `${timeStr} IST • Hassan, Karnataka`;
    } catch (e) {
      timeEl.textContent = 'Hassan, Karnataka (IST)';
    }
  }

  update();
  setInterval(update, 30000);
}

// --------------------------------------------------------------------------
// 4. Mobile Menu Navigation Drawer (Accessible & Keyboard Safe)
// --------------------------------------------------------------------------
function initMobileMenu() {
  const toggleBtn = document.getElementById('mobile-toggle-btn');
  const menu = document.getElementById('mobile-menu');

  if (!toggleBtn || !menu) return;

  toggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isHidden = menu.classList.contains('hidden');
    if (isHidden) {
      menu.classList.remove('hidden');
      toggleBtn.setAttribute('aria-expanded', 'true');
    } else {
      menu.classList.add('hidden');
      toggleBtn.setAttribute('aria-expanded', 'false');
    }
  });

  const mobileLinks = menu.querySelectorAll('.mobile-link');
  mobileLinks.forEach(link => {
    link.addEventListener('click', () => {
      menu.classList.add('hidden');
      toggleBtn.setAttribute('aria-expanded', 'false');
    });
  });

  document.addEventListener('click', (e) => {
    if (!menu.classList.contains('hidden') && !menu.contains(e.target) && !toggleBtn.contains(e.target)) {
      menu.classList.add('hidden');
      toggleBtn.setAttribute('aria-expanded', 'false');
    }
  });
}

// --------------------------------------------------------------------------
// 5. Copy Email to Clipboard with Accessible Toast Feedback
// --------------------------------------------------------------------------
function initCopyEmailButtons() {
  const copyButtons = document.querySelectorAll('.copy-email-btn');

  copyButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      copyEmailToClipboard();
    });
  });
}

function copyEmailToClipboard() {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(CHINMAYA_EMAIL)
      .then(() => showToast('Email copied: ' + CHINMAYA_EMAIL))
      .catch(() => fallbackCopyText(CHINMAYA_EMAIL));
  } else {
    fallbackCopyText(CHINMAYA_EMAIL);
  }
}

function fallbackCopyText(text) {
  try {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    const successful = document.execCommand('copy');
    document.body.removeChild(textArea);
    if (successful) {
      showToast('Email copied: ' + text);
    } else {
      showToast(text);
    }
  } catch (err) {
    showToast(text);
  }
}

let toastTimer = null;
function showToast(message) {
  const toast = document.getElementById('toast');
  const msgEl = document.getElementById('toast-msg');
  if (!toast || !msgEl) return;

  msgEl.textContent = message;
  toast.classList.remove('hidden');
  toast.classList.add('flex');

  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.add('hidden');
    toast.classList.remove('flex');
  }, 2600);
}

// --------------------------------------------------------------------------
// 6. Certificate Category Filter Tabs + Live Search (Combined, Safe Text Match)
// --------------------------------------------------------------------------
function initCertificateFilters() {
  const filterBtns = document.querySelectorAll('.cert-filter-btn');
  const certItems = document.querySelectorAll('.cert-grid-item');
  const searchInput = document.getElementById('cert-search-input');
  const searchClear = document.getElementById('cert-search-clear');
  const countLabel = document.getElementById('cert-count-label');
  const emptyState = document.getElementById('cert-empty-state');

  if (!filterBtns.length || !certItems.length) return;

  let activeCategory = 'all';
  const totalCount = certItems.length;

  function applyFilters() {
    const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
    let visibleCount = 0;

    certItems.forEach(item => {
      const itemCategory = item.getAttribute('data-category') || '';
      const categoryMatch = activeCategory === 'all' || itemCategory === activeCategory;
      const caption = (item.querySelector('[data-lightbox-caption]')?.getAttribute('data-lightbox-caption') || '').toLowerCase();
      const text = (item.textContent || '').toLowerCase();
      const queryMatch = !query || text.includes(query) || caption.includes(query);

      if (categoryMatch && queryMatch) {
        item.style.display = 'flex';
        item.classList.remove('hidden');
        visibleCount++;
      } else {
        item.style.display = 'none';
        item.classList.add('hidden');
      }
    });

    if (searchClear) {
      if (query) searchClear.classList.remove('hidden');
      else searchClear.classList.add('hidden');
    }

    if (countLabel) {
      countLabel.textContent = (activeCategory === 'all' && !query)
        ? `${totalCount} Verified Official Scans • Click to inspect full resolution`
        : `Showing ${visibleCount} of ${totalCount} credentials`;
    }

    if (emptyState) {
      if (visibleCount === 0) emptyState.classList.remove('hidden');
      else emptyState.classList.add('hidden');
    }
  }

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      activeCategory = btn.getAttribute('data-filter') || 'all';

      filterBtns.forEach(b => {
        b.classList.remove('is-active', 'active');
        b.setAttribute('aria-pressed', 'false');
      });

      btn.classList.add('is-active', 'active');
      btn.setAttribute('aria-pressed', 'true');

      applyFilters();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', applyFilters);
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && searchInput.value) {
        e.stopPropagation();
        searchInput.value = '';
        applyFilters();
      }
    });
  }

  if (searchClear && searchInput) {
    searchClear.addEventListener('click', () => {
      searchInput.value = '';
      applyFilters();
      searchInput.focus();
    });
  }
}

// --------------------------------------------------------------------------
// 7. Lightbox Modal for Full-Resolution Document Inspection (WCAG Accessible)
// --------------------------------------------------------------------------
let lastFocusedElement = null;

function initLightbox() {
  const lightbox = document.getElementById('lightbox');
  if (!lightbox) return;

  // Delegated click handler replaces inline onclick attributes (CSP-safe)
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-lightbox-src]');
    if (trigger) {
      e.preventDefault();
      const src = trigger.getAttribute('data-lightbox-src') || '';
      const caption = trigger.getAttribute('data-lightbox-caption') || 'Verified Credential Scan';
      openLightbox(src, caption);
      return;
    }

    if (e.target.closest('[data-lightbox-close]')) {
      e.preventDefault();
      closeLightbox();
    }
  });

  // Keyboard support for role="button" thumbnail triggers
  document.addEventListener('keydown', (e) => {
    const trigger = e.target.closest && e.target.closest('[data-lightbox-src]');
    if (trigger && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      const src = trigger.getAttribute('data-lightbox-src') || '';
      const caption = trigger.getAttribute('data-lightbox-caption') || 'Verified Credential Scan';
      openLightbox(src, caption);
      return;
    }

    if (e.key === 'Escape' && !lightbox.classList.contains('hidden')) {
      closeLightbox();
    }
  });

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) {
      closeLightbox();
    }
  });
}

window.openLightbox = function(src, caption) {
  const lightbox = document.getElementById('lightbox');
  const img = document.getElementById('lightbox-img');
  const cap = document.getElementById('lightbox-caption');

  if (!lightbox || !img) return;

  // Enforce strict relative local image allowlist (prevents javascript:/data:/external injection)
  if (!isSafeLocalImageSrc(src)) {
    showToast('Unable to preview invalid image path.');
    return;
  }

  lastFocusedElement = document.activeElement;
  img.src = src;
  // Use textContent instead of innerHTML to prevent DOM-based XSS
  if (cap) cap.textContent = stripControlChars(caption || 'Verified Credential Scan', true);

  lightbox.classList.remove('hidden');
  lightbox.classList.add('flex');
  document.body.classList.add('overflow-hidden');

  // Focus close button inside modal
  const closeBtn = lightbox.querySelector('button[aria-label="Close modal"]');
  if (closeBtn) {
    setTimeout(() => closeBtn.focus(), 50);
  }
};

window.closeLightbox = function() {
  const lightbox = document.getElementById('lightbox');
  if (!lightbox) return;

  lightbox.classList.add('hidden');
  lightbox.classList.remove('flex');
  document.body.classList.remove('overflow-hidden');

  const img = document.getElementById('lightbox-img');
  if (img) img.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E";

  if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
    lastFocusedElement.focus();
  }
};

// --------------------------------------------------------------------------
// 8. Scroll Watchers: Header border styling & Back to Top button
// --------------------------------------------------------------------------
function initScrollWatchers() {
  const header = document.querySelector('header');
  const backToTopBtn = document.getElementById('back-to-top-btn');

  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;

    if (header) {
      if (scrollY > 20) {
        header.classList.add('is-scrolled');
      } else {
        header.classList.remove('is-scrolled');
      }
    }

    if (backToTopBtn) {
      if (scrollY > 400) {
        backToTopBtn.classList.remove('opacity-0', 'pointer-events-none', 'translate-y-4');
        backToTopBtn.classList.add('opacity-100', 'translate-y-0');
      } else {
        backToTopBtn.classList.add('opacity-0', 'pointer-events-none', 'translate-y-4');
        backToTopBtn.classList.remove('opacity-100', 'translate-y-0');
      }
    }
  }, { passive: true });

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
}

// --------------------------------------------------------------------------
// 9. Contact Form Handler (Validated, Throttled & Honeypot-Protected Mailto)
// --------------------------------------------------------------------------
function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    // Anti-spam honeypot: bots filling the hidden field are silently dropped
    const honeypot = document.getElementById('contact-website');
    if (honeypot && honeypot.value.trim() !== '') {
      form.reset();
      return;
    }

    // Client-side rate limiting / submission cooldown
    const now = Date.now();
    const elapsed = now - lastContactSubmitAt;
    if (lastContactSubmitAt > 0 && elapsed < CONTACT_COOLDOWN_MS) {
      const remaining = Math.ceil((CONTACT_COOLDOWN_MS - elapsed) / 1000);
      showToast(`Please wait ${remaining}s before sending another message.`);
      return;
    }

    const nameInput = document.getElementById('contact-name');
    const emailInput = document.getElementById('contact-email');
    const messageInput = document.getElementById('contact-message');

    // Sanitize control characters (prevents CRLF header injection in mailto subject)
    const name = stripControlChars(nameInput ? nameInput.value : '', true);
    const email = stripControlChars(emailInput ? emailInput.value : '', true);
    const message = stripControlChars(messageInput ? messageInput.value : '', false);

    if (!name || !email || !message) {
      showToast('Please complete all form fields.');
      return;
    }

    if (name.length < 2 || name.length > 100) {
      showToast('Name must be between 2 and 100 characters.');
      if (nameInput) nameInput.focus();
      return;
    }

    const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/;
    if (email.length > 254 || !emailRegex.test(email)) {
      showToast('Please enter a valid email address.');
      if (emailInput) emailInput.focus();
      return;
    }

    if (message.length < 10 || message.length > 2000) {
      showToast('Message must be between 10 and 2000 characters.');
      if (messageInput) messageInput.focus();
      return;
    }

    const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
    const body = encodeURIComponent(`Hi Chinmaya,\n\n${message}\n\nFrom: ${name}\nEmail: ${email}`);

    // Dispatch mailto cleanly without spawning a blank tab
    const mailtoLink = document.createElement('a');
    mailtoLink.href = `mailto:${CHINMAYA_EMAIL}?subject=${subject}&body=${body}`;
    mailtoLink.rel = 'noopener noreferrer';
    document.body.appendChild(mailtoLink);
    mailtoLink.click();
    document.body.removeChild(mailtoLink);

    lastContactSubmitAt = now;
    showToast('Opening your email client to send message...');
    form.reset();
  });
}

// --------------------------------------------------------------------------
// 10. Resume Download Feedback
// --------------------------------------------------------------------------
function initResumeButtons() {
  const resumeButtons = document.querySelectorAll('.resume-btn');
  resumeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      showToast('Downloading Chinmaya Ojaswi Resume PDF...');
    });
  });
}
