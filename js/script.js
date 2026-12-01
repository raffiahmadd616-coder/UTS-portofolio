/**
 * Rafi Ahmad Karunianto - Portfolio Script
 * Pure Vanilla JavaScript: Navigation, Filtering, Accessible Form Handling
 */

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initProjectFilter();
  initContactForm();
  initCopyEmail();
});

/**
 * Navigation & Section Observer
 */
function initNavigation() {
  const navToggle = document.getElementById('nav-toggle');
  const navList = document.getElementById('nav-list');
  const navLinks = document.querySelectorAll('.nav-link');
  const homeTriggers = document.querySelectorAll('a[href="#home"]');
  const sections = Array.from(document.querySelectorAll('main > section[id]'));

  function setActiveLink(targetId) {
    navLinks.forEach((link) => {
      const isMatch = link.getAttribute('href') === `#${targetId}`;
      link.classList.toggle('active', isMatch);
    });
  }

  function updateActiveNav() {
    if (sections.length === 0) return;

    if (window.scrollY <= 40) {
      setActiveLink(sections[0].id);
      return;
    }

    const atBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    if (atBottom) {
      setActiveLink(sections[sections.length - 1].id);
      return;
    }

    let currentId = sections[0].id;
    for (const sec of sections) {
      if (sec.getBoundingClientRect().top <= 120) {
        currentId = sec.id;
      }
    }
    setActiveLink(currentId);
  }

  function closeMobileMenu() {
    if (navToggle && navList) {
      navToggle.setAttribute('aria-expanded', 'false');
      navList.classList.remove('is-open');
    }
  }

  if (navToggle && navList) {
    navToggle.addEventListener('click', () => {
      const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!isExpanded));
      navList.classList.toggle('is-open', !isExpanded);
    });

    // Close on link click on mobile and sync active state
    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        closeMobileMenu();
        const targetId = link.getAttribute('href')?.slice(1);
        if (targetId) {
          setActiveLink(targetId);
        }
      });
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navList.classList.contains('is-open')) {
        closeMobileMenu();
        navToggle.focus();
      }
    });
  }

  // Ensure clicking any #home link scrolls cleanly to the very top
  homeTriggers.forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      closeMobileMenu();
      window.scrollTo({ top: 0 });
      setActiveLink('home');
    });
  });

  window.addEventListener('scroll', updateActiveNav, { passive: true });
  window.addEventListener('resize', updateActiveNav);
  updateActiveNav();
}

/**
 * Filter Projects by Category
 */
function initProjectFilter() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  if (filterBtns.length === 0 || projectCards.length === 0) return;

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const category = btn.getAttribute('data-filter');

      // Update button states
      filterBtns.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');

      // Filter cards
      projectCards.forEach((card) => {
        const cardCat = card.getAttribute('data-category');
        if (category === 'all' || cardCat === category) {
          card.removeAttribute('hidden');
        } else {
          card.setAttribute('hidden', '');
        }
      });
    });
  });
}

/**
 * Contact Form Validation & Real Mailto Action
 */
function initContactForm() {
  const form = document.getElementById('contact-form');
  const feedback = document.getElementById('form-feedback');
  const submitBtn = document.getElementById('contact-submit');

  if (!form || !feedback) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = form.elements['name']?.value.trim();
    const email = form.elements['email']?.value.trim();
    const category = form.elements['category']?.value;
    const message = form.elements['message']?.value.trim();

    feedback.className = 'form-feedback';
    feedback.textContent = '';

    // Validation
    if (!name || !email || !message) {
      feedback.classList.add('is-error');
      feedback.textContent = 'Silakan lengkapi nama, alamat surel, dan isi pesan Anda.';
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      feedback.classList.add('is-error');
      feedback.textContent = 'Format alamat surel tidak valid. Periksa kembali input Anda.';
      return;
    }

    // Prepare direct mailto link to open user's email client
    const subject = encodeURIComponent(`[Portofolio] ${category.toUpperCase()} - ${name}`);
    const body = encodeURIComponent(`Pengirim: ${name} (${email})\nTopik: ${category}\n\nPesan:\n${message}`);
    const targetEmail = 'rafi.ahmad.karunianto@example.com';
    const mailtoUrl = `mailto:${targetEmail}?subject=${subject}&body=${body}`;

    feedback.textContent = 'Pesan divalidasi. Membuka aplikasi surel untuk pengiriman langsung…';

    if (submitBtn) {
      submitBtn.setAttribute('disabled', 'true');
    }

    setTimeout(() => {
      window.location.href = mailtoUrl;
      feedback.textContent = 'Aplikasi surel telah dipicu. Anda juga dapat mengirim langsung ke rafi.ahmad.karunianto@example.com.';
      if (submitBtn) {
        submitBtn.removeAttribute('disabled');
      }
    }, 400);
  });
}

/**
 * Copy Email to Clipboard
 */
function initCopyEmail() {
  const copyBtn = document.getElementById('copy-email-btn');
  const emailText = document.getElementById('email-address-text');

  if (!copyBtn || !emailText) return;

  copyBtn.addEventListener('click', async () => {
    const textToCopy = emailText.textContent?.trim() || '';
    if (!textToCopy) return;

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(textToCopy);
      } else {
        // Fallback for older browsers
        const tempInput = document.createElement('textarea');
        tempInput.value = textToCopy;
        tempInput.style.position = 'fixed';
        tempInput.style.left = '-9999px';
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand('copy');
        document.body.removeChild(tempInput);
      }

      const originalText = copyBtn.textContent;
      copyBtn.textContent = 'Tersalin!';
      copyBtn.setAttribute('aria-label', 'Alamat surel berhasil disalin');

      setTimeout(() => {
        copyBtn.textContent = originalText;
        copyBtn.setAttribute('aria-label', 'Salin alamat surel ke papan klip');
      }, 2000);
    } catch {
      copyBtn.textContent = 'Gagal';
      setTimeout(() => {
        copyBtn.textContent = 'Salin';
      }, 2000);
    }
  });
}
