(() => {
  'use strict';

  const root = document.documentElement;
  root.classList.add('js-ready');

  // 1. Dynamic copyright year
  const yearEl = document.getElementById('year');
  if (yearEl) {
    const y = new Date().getFullYear();
    yearEl.textContent = String(Math.max(2026, y));
  }

  // 2. Theme Toggle (Light / Dark)
  const themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('pz-theme', next); } catch (_) {}
    });
  }

  // 3. Mobile Navigation Drawer
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  if (menuToggle && mobileDrawer) {
    const closeDrawer = () => {
      mobileDrawer.hidden = true;
      menuToggle.setAttribute('aria-expanded', 'false');
    };
    menuToggle.addEventListener('click', () => {
      const isOpen = !mobileDrawer.hidden;
      mobileDrawer.hidden = isOpen;
      menuToggle.setAttribute('aria-expanded', String(!isOpen));
    });
    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeDrawer);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !mobileDrawer.hidden) closeDrawer();
    });
  }

  // 4. Scroll Reveal with IntersectionObserver
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && reveals.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }

  // 5. Certificate Lightbox Modal
  const lightbox = document.getElementById('lightbox');
  if (lightbox) {
    const closeBtn = lightbox.querySelector('.lightbox-close');
    let lastFocused = null;

    const openLightbox = () => {
      lastFocused = document.activeElement;
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
      if (closeBtn) closeBtn.focus();
    };
    const closeLightbox = () => {
      lightbox.hidden = true;
      document.body.style.overflow = '';
      if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
    };

    document.querySelectorAll('[data-open-lightbox]').forEach((btn) => {
      btn.addEventListener('click', openLightbox);
    });
    lightbox.querySelectorAll('[data-close-lightbox]').forEach((el) => {
      el.addEventListener('click', closeLightbox);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !lightbox.hidden) closeLightbox();
    });
  }

  // 6. Copy Email Button
  const copyBtn = document.getElementById('copy-email-btn');
  if (copyBtn) {
    const labelSpan = copyBtn.querySelector('span');
    const defaultLabel = labelSpan ? labelSpan.textContent : 'Copy';
    const copiedLabel = copyBtn.getAttribute('data-copied') || 'Copied!';
    const email = copyBtn.getAttribute('data-email') || 'kyle082@gmail.com';

    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(email);
      } catch (_) {
        const tmp = document.createElement('textarea');
        tmp.value = email;
        tmp.style.position = 'fixed';
        tmp.style.opacity = '0';
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand('copy');
        document.body.removeChild(tmp);
      }
      if (labelSpan) labelSpan.textContent = copiedLabel;
      setTimeout(() => {
        if (labelSpan) labelSpan.textContent = defaultLabel;
      }, 2200);
    });
  }

  // 7. Service CTA Prefill for Contact Form
  const topicSelect = document.getElementById('c-topic');
  const messageField = document.getElementById('c-message');
  document.querySelectorAll('[data-prefill]').forEach((link) => {
    link.addEventListener('click', () => {
      const value = link.getAttribute('data-prefill');
      if (topicSelect && value) {
        topicSelect.value = value;
      }
      if (messageField) {
        setTimeout(() => messageField.focus(), 450);
      }
    });
  });

  // 8. Contact Form -> Structured Mailto Launcher
  const form = document.getElementById('contact-form');
  const feedback = document.getElementById('form-feedback');
  if (form) {
    const isEn = form.getAttribute('data-lang') === 'en';
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (form.elements.name?.value || '').trim();
      const topic = (form.elements.topic?.value || '').trim();
      const message = (form.elements.message?.value || '').trim();

      if (!name || !topic || !message) {
        if (feedback) {
          feedback.textContent = isEn
            ? 'Please enter your name, topic, and a short message first.'
            : 'Inserisci il tuo nome, argomento e un breve messaggio per continuare.';
        }
        return;
      }

      const subject = `[Paolo Zagarese] ${topic} — ${name}`;
      const body = isEn
        ? `Hello Paolo,\n\nMy name is ${name}.\nTopic: ${topic}\n\n${message}\n\nBest regards,\n${name}`
        : `Ciao Paolo,\n\nMi chiamo ${name}.\nArgomento: ${topic}\n\n${message}\n\nUn cordiale saluto,\n${name}`;

      const mailto = `mailto:kyle082@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      window.location.href = mailto;

      if (feedback) {
        feedback.textContent = isEn
          ? 'Opening your email app… If it did not open, write directly to kyle082@gmail.com.'
          : 'Apertura del client email in corso… Se non si apre automaticamente, scrivi a kyle082@gmail.com.';
      }
    });
  }

  // 9. PWA Service Worker Registration & Install Prompt
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    });
  }

  const installBtn = document.getElementById('pwa-install-btn');
  let deferredPrompt = null;

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    if (installBtn) installBtn.hidden = false;
  });

  if (installBtn) {
    installBtn.addEventListener('click', async () => {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      deferredPrompt = null;
      installBtn.hidden = true;
    });
  }

  window.addEventListener('appinstalled', () => {
    if (installBtn) installBtn.hidden = true;
  });
})();
