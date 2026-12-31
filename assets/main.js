(() => {
  'use strict';

  /**
   * Configuration — keep real values here without inventing placeholders.
   * To enable direct backend form submissions (e.g., Formspree or Web3Forms),
   * set formEndpoint to your HTTPS endpoint URL.
   * To enable direct WhatsApp chat links, set whatsappNumber in international
   * format without "+" or spaces (e.g., "91XXXXXXXXXX").
   */
  const CONFIG = {
    email: 'tejmotipalli@gmail.com',
    whatsappNumber: '919553322890',
    formEndpoint: ''
  };

  /* ---------- Mobile Navigation ---------- */
  const navToggle = document.getElementById('nav-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const iconOpen = document.getElementById('nav-icon-open');
  const iconClose = document.getElementById('nav-icon-close');

  const setMenuOpen = (open) => {
    if (!navToggle || !mobileMenu) return;
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    mobileMenu.hidden = !open;
    if (iconOpen) iconOpen.toggleAttribute('hidden', open);
    if (iconClose) iconClose.toggleAttribute('hidden', !open);
    document.body.style.overflow = open ? 'hidden' : '';
  };

  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!isOpen);
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        navToggle.focus();
      }
    });

    window.matchMedia('(min-width: 900px)').addEventListener('change', (e) => {
      if (e.matches) setMenuOpen(false);
    });
  }

  /* ---------- Active Nav Highlight ---------- */
  const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  const navTargets = new Set(navLinks.map((link) => link.getAttribute('href')));
  const trackedSections = Array.from(document.querySelectorAll('main > section[id]'));

  if ('IntersectionObserver' in window && trackedSections.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          const activeHref = navTargets.has(id) ? id : '';
          navLinks.forEach((link) => {
            link.classList.toggle('active', Boolean(activeHref) && link.getAttribute('href') === activeHref);
          });
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    );
    trackedSections.forEach((section) => observer.observe(section));
  }

  /* ---------- Project Filters ---------- */
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));
  const projectCards = Array.from(document.querySelectorAll('.project-card'));
  const projectCount = document.getElementById('project-count');

  const applyFilter = (category) => {
    let visible = 0;
    projectCards.forEach((card) => {
      const match = category === 'all' || card.dataset.category === category;
      card.hidden = !match;
      if (match) visible += 1;
    });
    if (projectCount) {
      projectCount.textContent = `Showing ${visible} ${visible === 1 ? 'project' : 'projects'}`;
    }
    filterBtns.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.filter === category));
    });
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => applyFilter(btn.dataset.filter));
  });

  if (projectCards.length) {
    applyFilter('all');
  }

  /* ---------- Pre-select Service / Package in Enquiry Form ---------- */
  const serviceSelect = document.getElementById('enquiry-service');
  const setServiceOption = (value) => {
    if (!serviceSelect || !value) return false;
    const match = Array.from(serviceSelect.options).find((opt) => opt.value === value);
    if (match) {
      serviceSelect.value = match.value;
      return true;
    }
    return false;
  };

  // Support ?service=... handoff from demo pages
  const params = new URLSearchParams(window.location.search);
  const serviceParam = params.get('service');
  if (serviceParam) {
    setServiceOption(serviceParam);
  }

  document.querySelectorAll('[data-select-service]').forEach((el) => {
    el.addEventListener('click', () => {
      const value = el.getAttribute('data-select-service');
      setServiceOption(value);
      const isTouch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
      const messageField = document.getElementById('enquiry-message');
      if (!isTouch && messageField && !messageField.value.trim()) {
        messageField.focus({ preventScroll: true });
      }
    });
  });

  /* ---------- Copy Email Helper ---------- */
  const copyEmailBtn = document.getElementById('copy-email-btn');
  const copyText = async (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (_) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  };

  if (copyEmailBtn) {
    const defaultLabel = copyEmailBtn.textContent.trim();
    copyEmailBtn.addEventListener('click', async () => {
      try {
        const ok = await copyText(CONFIG.email);
        copyEmailBtn.textContent = ok ? 'Copied' : CONFIG.email;
      } catch (_) {
        copyEmailBtn.textContent = CONFIG.email;
      }
      setTimeout(() => { copyEmailBtn.textContent = defaultLabel; }, 2200);
    });
  }

  /* ---------- WhatsApp Contact Integration ---------- */
  const waBtn = document.getElementById('whatsapp-btn');
  const waStatus = document.getElementById('whatsapp-status');

  if (waBtn) {
    if (CONFIG.whatsappNumber) {
      const msg = encodeURIComponent("Hi Tej, I'd like to discuss a project.");
      waBtn.href = `https://wa.me/${CONFIG.whatsappNumber}?text=${msg}`;
      waBtn.target = '_blank';
      waBtn.rel = 'noopener noreferrer';
      waBtn.textContent = 'Message on WhatsApp';
    } else {
      waBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if (waStatus) {
          waStatus.hidden = false;
          waStatus.textContent =
            'WhatsApp number is not published on this site yet. If Tej already messaged you on WhatsApp, reply there — or email tejmotipalli@gmail.com to request a call or WhatsApp chat.';
        }
      });
    }
  }

  /* ---------- Project Enquiry Form ---------- */
  const form = document.getElementById('enquiry-form');
  const formStatus = document.getElementById('form-status');
  const submitBtn = document.getElementById('enquiry-submit');

  const clearFieldError = (id) => {
    const input = document.getElementById(id);
    if (!input) return;
    const field = input.closest('.field');
    if (field) field.classList.remove('has-error');
    const err = document.getElementById(`${id}-error`);
    if (err) err.textContent = '';
    input.removeAttribute('aria-invalid');
  };

  const setFieldError = (id, message) => {
    const input = document.getElementById(id);
    if (!input) return;
    const field = input.closest('.field');
    if (field) field.classList.add('has-error');
    const err = document.getElementById(`${id}-error`);
    if (err) err.textContent = message;
    input.setAttribute('aria-invalid', 'true');
  };

  const showStatus = (type, message, actions = []) => {
    if (!formStatus) return;
    formStatus.hidden = false;
    formStatus.className = `form-status form-status--${type}`;
    formStatus.innerHTML = '';

    const p = document.createElement('p');
    p.textContent = message;
    formStatus.appendChild(p);

    if (actions.length) {
      const wrap = document.createElement('div');
      wrap.className = 'form-status-actions';
      actions.forEach(({ label, href, onClick, variant }) => {
        const el = href ? document.createElement('a') : document.createElement('button');
        el.className = `btn btn-sm ${variant || 'btn-secondary'}`;
        el.textContent = label;
        if (href) {
          el.href = href;
        } else {
          el.type = 'button';
          el.addEventListener('click', onClick);
        }
        wrap.appendChild(el);
      });
      formStatus.appendChild(wrap);
    }
  };

  if (form) {
    ['enquiry-name', 'enquiry-email', 'enquiry-service', 'enquiry-message'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', () => clearFieldError(id));
        el.addEventListener('change', () => clearFieldError(id));
      }
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (formStatus) formStatus.hidden = true;

      const name = document.getElementById('enquiry-name').value.trim();
      const email = document.getElementById('enquiry-email').value.trim();
      const phone = document.getElementById('enquiry-phone').value.trim();
      const clientType = document.getElementById('enquiry-type').value;
      const service = document.getElementById('enquiry-service').value;
      const message = document.getElementById('enquiry-message').value.trim();

      let valid = true;
      ['enquiry-name', 'enquiry-email', 'enquiry-service', 'enquiry-message'].forEach(clearFieldError);

      if (name.length < 2) {
        setFieldError('enquiry-name', 'Please enter your name.');
        valid = false;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setFieldError('enquiry-email', 'Please enter a valid email address.');
        valid = false;
      }
      if (!service) {
        setFieldError('enquiry-service', 'Please choose a service or package.');
        valid = false;
      }
      if (message.length < 15) {
        setFieldError('enquiry-message', 'Please share a brief description (at least 15 characters).');
        valid = false;
      }

      if (!valid) {
        showStatus('error', 'Please fix the highlighted fields before sending your enquiry.');
        const firstInvalid = form.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const subject = `Project Enquiry — ${service} (${name})`;
      const bodyLines = [
        `Name: ${name}`,
        `Email: ${email}`,
        phone ? `Phone / WhatsApp: ${phone}` : null,
        `Enquiring as: ${clientType}`,
        `Service / Package: ${service}`,
        '',
        'Project details:',
        message
      ].filter((line) => line !== null);
      const formattedBody = bodyLines.join('\n');
      const mailtoHref = `mailto:${CONFIG.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(formattedBody)}`;

      /* Real endpoint submission when configured */
      if (CONFIG.formEndpoint) {
        submitBtn.disabled = true;
        const submitLabel = submitBtn.querySelector('.btn-label');
        const originalText = submitLabel ? submitLabel.textContent : submitBtn.textContent;
        if (submitLabel) {
          submitLabel.textContent = 'Sending...';
        } else {
          submitBtn.textContent = 'Sending...';
        }
        try {
          const response = await fetch(CONFIG.formEndpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json'
            },
            body: JSON.stringify({ name, email, phone, clientType, service, message, _subject: subject })
          });
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          form.reset();
          showStatus('success', 'Thank you! Your enquiry has been sent. Tej will reply directly via email.');
        } catch (_) {
          showStatus(
            'error',
            `Could not send via the form endpoint right now. Please send directly to ${CONFIG.email} or open your email app below.`,
            [
              { label: 'Open Email Draft', href: mailtoHref, variant: 'btn-primary' },
              {
                label: 'Copy Enquiry',
                onClick: async (evt) => {
                  await copyText(`To: ${CONFIG.email}\nSubject: ${subject}\n\n${formattedBody}`);
                  evt.target.textContent = 'Copied';
                }
              }
            ]
          );
        } finally {
          submitBtn.disabled = false;
          if (submitLabel) {
            submitLabel.textContent = originalText;
          } else {
            submitBtn.textContent = originalText;
          }
        }
        return;
      }

      /* Transparent mailto flow when no backend form endpoint is configured */
      showStatus(
        'success',
        `Your enquiry is ready for ${CONFIG.email}. Direct web submission is not configured yet, so click "Open Email Draft" to send it from your email app (or copy the message below).`,
        [
          { label: 'Open Email Draft', href: mailtoHref, variant: 'btn-primary' },
          {
            label: 'Copy Enquiry',
            onClick: async (evt) => {
              await copyText(`To: ${CONFIG.email}\nSubject: ${subject}\n\n${formattedBody}`);
              evt.target.textContent = 'Copied';
            }
          }
        ]
      );
      window.location.href = mailtoHref;
    });
  }

  /* ---------- Profile Photo Fallback ---------- */
  const profileImg = document.getElementById('about-profile-img');
  if (profileImg) {
    profileImg.addEventListener('error', () => {
      const wrap = profileImg.closest('.about-photo-wrap');
      if (!wrap) return;
      wrap.innerHTML =
        '<div style="width:100%;height:100%;display:grid;place-items:center;font-family:var(--font-display);font-size:64px;font-weight:700;color:var(--accent);background:var(--surface-alt);">T.</div>';
    });
  }
})();
