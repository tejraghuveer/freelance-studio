(() => {
  'use strict';

  /**
   * Studio contact configuration.
   * Set `formEndpoint` only after Tej approves a live submission destination (HTTPS).
   * When empty, the form clearly directs visitors to their email app or copy action
   * rather than simulating a sent submission.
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

    window.matchMedia('(min-width: 960px)').addEventListener('change', (e) => {
      if (e.matches) setMenuOpen(false);
    });
  }

  /* ---------- Active Navigation Link Highlight ---------- */
  const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  const navTargets = new Set(navLinks.map((link) => link.getAttribute('href')));
  const trackedSections = Array.from(document.querySelectorAll('main > section[id]'));

  if ('IntersectionObserver' in window && trackedSections.length && navLinks.length) {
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
      { rootMargin: '-30% 0px -60% 0px', threshold: 0 }
    );
    trackedSections.forEach((section) => observer.observe(section));
  }

  /* ---------- Carry Selected Service / Package into Form ---------- */
  const serviceSelect = document.getElementById('enquiry-service');
  const emailLinks = document.querySelectorAll('.contact-copy a[href^="mailto:"]');
  const waLink = document.getElementById('whatsapp-btn');
  const updateEmailSubject = () => {
    const service = serviceSelect.value;
    const subject = service ? 'TEJ. Studio enquiry — ' + service : 'TEJ. Studio Project Enquiry';
    emailLinks.forEach((link) => {
      link.href = 'mailto:' + CONFIG.email + '?subject=' + encodeURIComponent(subject);
    });
    if (waLink && CONFIG.whatsappNumber) {
      const waText = service ? "Hi Tej, I'd like to discuss " + service + " with TEJ. Studio." : "Hi Tej, I'd like to discuss a TEJ. Studio project.";
      waLink.href = 'https://wa.me/' + CONFIG.whatsappNumber + '?text=' + encodeURIComponent(waText);
    }
  };
  serviceSelect?.addEventListener('change', updateEmailSubject);

  const setServiceOption = (value) => {
    if (!serviceSelect || !value) return false;
    const exact = Array.from(serviceSelect.options).find((opt) => opt.value === value);
    if (exact) {
      serviceSelect.value = exact.value;
      return true;
    }
    const lower = value.toLowerCase();
    const fuzzy = Array.from(serviceSelect.options).find(
      (opt) => opt.value && opt.value.toLowerCase().includes(lower)
    );
    if (fuzzy) {
      serviceSelect.value = fuzzy.value;
      return true;
    }
    return false;
  };

  const params = new URLSearchParams(window.location.search);
  const serviceParam = params.get('service');
  if (serviceParam) {
    if (setServiceOption(serviceParam)) updateEmailSubject();
  }

  document.querySelectorAll('[data-select-service]').forEach((el) => {
    el.addEventListener('click', () => {
      const value = el.getAttribute('data-select-service');
      if (setServiceOption(value) && serviceSelect) {
        serviceSelect.dispatchEvent(new Event('change'));
      }
    });
  });

  /* ---------- Clipboard Helper ---------- */
  const copyText = async (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_) {
        // Fallback below
      }
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (_) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  };

  const copyEmailBtn = document.getElementById('copy-email-btn');
  if (copyEmailBtn) {
    copyEmailBtn.hidden = false;
    const defaultLabel = copyEmailBtn.textContent.trim();
    copyEmailBtn.addEventListener('click', async () => {
      const ok = await copyText(CONFIG.email);
      copyEmailBtn.textContent = ok ? 'Copied' : CONFIG.email;
      setTimeout(() => {
        copyEmailBtn.textContent = defaultLabel;
      }, 2200);
    });
  }

  /* ---------- Project Enquiry Form (progressively enhanced) ---------- */
  const draftHelperCard = document.getElementById('draft-helper-card');
  const form = document.getElementById('enquiry-form');
  const formStatus = document.getElementById('form-status');
  const submitBtn = document.getElementById('enquiry-submit');
  const endpointNote = document.getElementById('form-endpoint-note');

  // If a real endpoint is configured later, switch copy and primary button styling.
  if (CONFIG.formEndpoint && submitBtn && endpointNote) {
    const label = submitBtn.querySelector('.btn-label');
    if (label) label.textContent = 'Send project enquiry';
    submitBtn.classList.remove('btn-secondary');
    submitBtn.classList.add('btn-primary');
    endpointNote.innerHTML =
      'Enquiries are reviewed directly by TEJ. Studio. We also remain reachable at <strong>tejmotipalli@gmail.com</strong>.';
  }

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

  const isValidContact = (value) => {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (emailPattern.test(value)) return true;
    // Allow digits and common phone punctuation only (reject letters mixed with digits)
    const phoneCharsPattern = /^[+\d\s().-]+$/;
    if (!phoneCharsPattern.test(value)) return false;
    const digits = value.replace(/\D/g, '');
    return digits.length >= 7 && digits.length <= 15;
  };

  if (form) {
    ['enquiry-name', 'enquiry-contact', 'enquiry-service', 'enquiry-message'].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', () => clearFieldError(id));
      el.addEventListener('change', () => clearFieldError(id));
    });

    // Discard an outdated mailto link whenever the visitor edits the draft.
    const invalidateDraft = () => {
      if (!CONFIG.formEndpoint && formStatus) formStatus.hidden = true;
    };
    form.addEventListener('input', invalidateDraft);
    serviceSelect?.addEventListener('change', invalidateDraft);
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (formStatus) formStatus.hidden = true;

      const name = document.getElementById('enquiry-name').value.trim();
      const business = document.getElementById('enquiry-business').value.trim();
      const contact = document.getElementById('enquiry-contact').value.trim();
      const service = document.getElementById('enquiry-service').value;
      const message = document.getElementById('enquiry-message').value.trim();

      ['enquiry-name', 'enquiry-contact', 'enquiry-service', 'enquiry-message'].forEach(clearFieldError);
      let valid = true;

      if (name.length < 2) {
        setFieldError('enquiry-name', 'Please enter your name.');
        valid = false;
      }
      if (!isValidContact(contact)) {
        setFieldError('enquiry-contact', 'Enter a valid email address or phone number.');
        valid = false;
      }
      if (!service) {
        setFieldError('enquiry-service', 'Please select a service or package.');
        valid = false;
      }
      if (message.length < 10) {
        setFieldError('enquiry-message', 'Share a short project description (at least 10 characters).');
        valid = false;
      }

      if (!valid) {
        showStatus('error', 'Please review the highlighted fields before continuing.');
        const firstInvalid = form.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const subject = `TEJ. Studio Enquiry — ${service} (${name})`;
      const bodyLines = [
        `Name: ${name}`,
        business ? `Business: ${business}` : null,
        `Email / Phone: ${contact}`,
        `Service / Package: ${service}`,
        '',
        'Message:',
        message
      ].filter((line) => line !== null);
      const formattedBody = bodyLines.join('\n');
      const mailtoHref = `mailto:${CONFIG.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(formattedBody)}`;

      /* Real endpoint submission path (only used when CONFIG.formEndpoint is set) */
      if (CONFIG.formEndpoint) {
        const submitLabel = submitBtn.querySelector('.btn-label');
        const originalText = submitLabel ? submitLabel.textContent : submitBtn.textContent;
        submitBtn.disabled = true;
        if (submitLabel) submitLabel.textContent = 'Sending...';
        showStatus('info', 'Sending your enquiry...');

        try {
          const response = await fetch(CONFIG.formEndpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json'
            },
            body: JSON.stringify({ name, business, contact, service, message, _subject: subject })
          });

          if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
          }

          form.reset();
          updateEmailSubject();
          showStatus(
            'success',
            'Thank you. Your enquiry was received by the form service. TEJ. Studio will review it and follow up with next steps.'
          );
        } catch (_) {
          // Keep user input intact on recoverable failure
          showStatus(
            'error',
            `Could not deliver your enquiry automatically right now. Your message is still in the form — you can try again, email ${CONFIG.email} directly, or copy it below.`,
            [
              { label: 'Open email app', href: mailtoHref, variant: 'btn-primary' },
              {
                label: 'Copy enquiry',
                onClick: async (evt) => {
                  const ok = await copyText(`To: ${CONFIG.email}\nSubject: ${subject}\n\n${formattedBody}`);
                  evt.target.textContent = ok ? 'Copied' : 'Copy failed';
                }
              }
            ]
          );
        } finally {
          submitBtn.disabled = false;
          if (submitLabel) submitLabel.textContent = originalText;
        }
        return;
      }

      /* Transparent email-app fallback when no approved backend endpoint is connected */
      showStatus(
        'info',
        `Your draft is ready — it has not been sent yet. Click "Open email app" to review and send it from your email app to ${CONFIG.email}, or copy the message below.`,
        [
          { label: 'Open email app', href: mailtoHref, variant: 'btn-primary' },
          {
            label: 'Copy enquiry',
            onClick: async (evt) => {
              const ok = await copyText(`To: ${CONFIG.email}\nSubject: ${subject}\n\n${formattedBody}`);
              evt.target.textContent = ok ? 'Copied' : 'Copy failed';
            }
          }
        ]
      );
    });

    // Reveal the optional draft-helper form only after its submit handler is attached.
    if (draftHelperCard) draftHelperCard.hidden = false;
    form.hidden = false;
  }

  /* ---------- Founder Portrait Fallback ---------- */
  const founderImg = document.getElementById('founder-profile-img');
  if (founderImg) {
    founderImg.addEventListener('error', () => {
      const wrap = founderImg.closest('.founder-photo-wrap');
      if (!wrap) return;
      wrap.innerHTML = '<div class="founder-fallback" aria-hidden="true">T.</div>';
    });
  }
})();
