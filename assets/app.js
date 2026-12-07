/* Simply Beautiful by Katerina — Interactive UI & Booking Flow */
(function () {
  'use strict';

  const STUDIO_SMS = '+19192102025';
  const isAppleMobile =
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  // Use platform-native SMS body separator so pre-filled text works on iOS and Android
  function buildSmsHref(phone, message) {
    const sep = isAppleMobile ? '&body=' : '?body=';
    return `sms:${phone}${sep}${encodeURIComponent(message)}`;
  }

  function copyWithFeedback(text, btn, defaultLabel) {
    const showCopied = () => {
      btn.textContent = 'Copied — Paste in Messages';
      window.setTimeout(() => {
        btn.textContent = defaultLabel;
      }, 2600);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showCopied, () => {
        fallbackCopy(text, showCopied);
      });
    } else {
      fallbackCopy(text, showCopied);
    }
  }

  function fallbackCopy(text, onDone) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      onDone();
    } finally {
      document.body.removeChild(ta);
    }
  }
  const SERVICE_OPTIONS = [
    'Free Aesthetics Consultation (Botox / Fillers / PRP)',
    'Botox & Dysport',
    'Dermal Fillers & Lip Fillers',
    'PRP Facial Rejuvenation',
    'PRP Microneedling',
    'PDO Thread Lift',
    'Ombre / Powder Shading Brows ($500)',
    'Combo Brows: Hair Strokes + Shading ($650)',
    'Classic Upper Eyeliner ($500)',
    'Top & Bottom Eyeliner ($650)',
    'Winged & Smoky Top Eyeliner ($550)',
    'Eyelash Enhancement ($400)',
    'Full Lip Blush Color ($500)',
    'Procell Microchanneling — Face, Neck & Chest ($450)',
    'Procell Microchanneling — Face & Neck ($400)',
    'Procell Microchanneling — Neck & Chest ($350)',
    'Procell Microchanneling — Single Area ($350)',
    'Restorative PMU Consultation (Breast Cancer / Alopecia)'
  ];

  // 1. Mobile Navigation Drawer
  const menuBtn = document.querySelector('[data-nav-toggle]');
  const mobileDrawer = document.querySelector('[data-nav-drawer]');
  if (menuBtn && mobileDrawer) {
    menuBtn.addEventListener('click', () => {
      const open = mobileDrawer.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
      const label = menuBtn.querySelector('.mobile-menu-label');
      if (label) label.textContent = open ? 'Close' : 'Menu';
    });
  }

  // 2. Shared Booking Drawer & Owner Notes Injection
  function ensureSharedOverlays() {
    if (!document.getElementById('booking-drawer')) {
      const optionsHtml = SERVICE_OPTIONS.map(
        (s) => `<option value="${s}">${s}</option>`
      ).join('');
      const bookingHtml = `
        <div id="booking-drawer" class="drawer-backdrop no-print" role="dialog" aria-modal="true" aria-labelledby="booking-title" aria-hidden="true">
          <div class="drawer-panel">
            <div class="drawer-head">
              <div>
                <span class="eyebrow" style="margin-bottom:4px;"><span class="pip">●</span> Morrisville Studio · By Appointment</span>
                <h2 id="booking-title" style="font-size:1.75rem;">Request an Appointment</h2>
              </div>
              <button type="button" class="icon-close" data-close-booking aria-label="Close booking drawer">Close ×</button>
            </div>

            <form id="booking-form" class="form-grid" novalidate>
              <div class="field full">
                <label for="bk-service">Treatment or Consultation</label>
                <select id="bk-service" name="service" required>${optionsHtml}</select>
              </div>
              <div class="field">
                <label for="bk-day">Preferred Day (Mon–Sat)</label>
                <input id="bk-day" name="day" type="date" required />
              </div>
              <div class="field">
                <label for="bk-window">Preferred Time Window</label>
                <select id="bk-window" name="window" required>
                  <option value="Morning (9:00 AM – 12:00 PM)">Morning (9:00 AM – 12:00 PM)</option>
                  <option value="Midday (12:00 PM – 3:00 PM)">Midday (12:00 PM – 3:00 PM)</option>
                  <option value="Afternoon (3:00 PM – 6:00 PM)">Afternoon (3:00 PM – 6:00 PM)</option>
                </select>
              </div>
              <div class="field full">
                <label for="bk-name">Full Name</label>
                <input id="bk-name" name="name" type="text" placeholder="Your full name" required />
              </div>
              <div class="field">
                <label for="bk-phone">Mobile Phone (for text confirmation)</label>
                <input id="bk-phone" name="phone" type="tel" placeholder="(919) 555-0142" required />
              </div>
              <div class="field">
                <label for="bk-email">Email Address</label>
                <input id="bk-email" name="email" type="email" placeholder="you@example.com" required />
              </div>
              <div class="field full">
                <label for="bk-notes">Questions or Goals (Optional)</label>
                <textarea id="bk-notes" name="notes" placeholder="First-time Botox, brow touch-up, or questions about timing..."></textarea>
              </div>

              <div class="field full deposit-box">
                <strong>$100 Booking Deposit &amp; 72-Hour Policy</strong>
                A $100 deposit reserves your session and applies directly toward your treatment total. Cancellations or rescheduling require at least 72 hours' notice; cancellations within 72 hours or no-shows forfeit the deposit.
              </div>

              <div class="field full">
                <label class="check-item" style="background:transparent;">
                  <input id="bk-agree" type="checkbox" required />
                  <span>I understand the $100 booking deposit and 72-hour cancellation policy.</span>
                </label>
              </div>

              <div id="bk-error" class="field full" style="color:#8B1E1E;font-size:14px;" hidden></div>

              <div class="field full">
                <button type="submit" class="btn btn-primary" style="width:100%;">Confirm Request &amp; Prepare Text</button>
              </div>
            </form>

            <div id="bk-confirm" hidden>
              <div class="readiness-result" style="margin-bottom:16px;">
                <h3 style="font-size:1.5rem;">Request Prepared for Katerina</h3>
                <p id="bk-summary-text" style="margin-bottom:10px;"></p>
                <p style="margin-bottom:0;">Because Katerina works hands-on with clients all day, texting is the fastest way to lock in your slot.</p>
              </div>
              <div style="display:flex;flex-direction:column;gap:10px;">
                <a id="bk-sms-link" href="sms:+19192102025" class="btn btn-primary">Send Pre-Filled Text to (919) 210-2025</a>
                <button type="button" id="bk-copy-btn" class="btn btn-secondary">Copy Message Text</button>
                <a href="tel:+19192102025" class="btn btn-ghost">Or Call (919) 210-2025</a>
                <button type="button" class="btn btn-secondary" data-reset-booking>Modify Request</button>
              </div>
              <p style="font-size:13px;margin-top:14px;">
                Studio integration note: link this flow directly to Square Appointments, Vagaro, or GlossGenius to collect the $100 deposit automatically online.
              </p>
            </div>
          </div>
        </div>`;
      document.body.insertAdjacentHTML('beforeend', bookingHtml);
    }

    if (!document.getElementById('owner-notes-modal')) {
      const notesHtml = `
        <button type="button" class="owner-notes-pill no-print" data-open-notes>Notes for Katerina &amp; Son</button>
        <div id="owner-notes-modal" class="notes-modal-backdrop no-print" role="dialog" aria-modal="true" aria-labelledby="notes-title" aria-hidden="true">
          <div class="notes-modal">
            <div class="drawer-head" style="margin-bottom:14px;">
              <div>
                <span class="eyebrow" style="margin-bottom:4px;"><span class="pip">●</span> Launch Checklist</span>
                <h2 id="notes-title" style="font-size:1.7rem;">Redesign Notes for Katerina &amp; Son</h2>
              </div>
              <button type="button" class="icon-close" data-close-notes aria-label="Close redesign notes">Close ×</button>
            </div>
            <p>This 4-page prototype preserves Katerina's real photos, credentials, services, and prices while fixing the friction found on the live GoDaddy site (unified phone number <strong>(919) 210-2025</strong>, Morrisville + Cary NAP clarity, embedded map, typo &amp; policy wording fixes, mobile intake form, and zero template placeholders).</p>
            <p style="margin-bottom:6px;color:var(--pine-deep);font-weight:500;">4 items to plug in before publishing live:</p>
            <ol>
              <li><strong>Connect Online Booking + $100 Deposit:</strong> Point the "Book Appointment" button in <code>app.js</code> / HTML to a real Square Appointments, Vagaro, or GlossGenius booking link so clients pay the $100 deposit at 11 PM without texting back and forth.</li>
              <li><strong>Confirm Starting Aesthetics Pricing:</strong> Add per-unit Botox/Dysport rates, starting Dermal/Lip Filler prices, and PRP / PDO Thread starting ranges on <code>services.html</code> once Katerina confirms her current rates.</li>
              <li><strong>Add NC Supervising Physician Line:</strong> As a Registered Nurse injector in North Carolina, add her collaborating medical director's name/credentials in the Trust section for extra clinical confidence.</li>
              <li><strong>Link Google Business Profile &amp; Add Injectable Photos:</strong> Paste her exact Google Reviews link on the Home page and add 3–6 Botox/filler before-and-after photos alongside her PMU gallery.</li>
            </ol>
            <div style="margin-top:18px;display:flex;justify-content:flex-end;">
              <button type="button" class="btn btn-primary btn-sm" data-close-notes>Got It</button>
            </div>
          </div>
        </div>`;
      document.body.insertAdjacentHTML('beforeend', notesHtml);
    }

    const footerBottom = document.querySelector('.footer-bottom');
    if (footerBottom && !footerBottom.querySelector('.footer-notes-btn')) {
      footerBottom.insertAdjacentHTML(
        'beforeend',
        '<button type="button" class="footer-notes-btn no-print" data-open-notes>Notes for Katerina &amp; Son</button>'
      );
    }
  }

  ensureSharedOverlays();

  // Booking drawer interactions
  const bookingDrawer = document.getElementById('booking-drawer');
  const bookingForm = document.getElementById('booking-form');
  const bookingConfirm = document.getElementById('bk-confirm');
  const serviceSelect = document.getElementById('bk-service');
  const dayInput = document.getElementById('bk-day');

  if (dayInput && !dayInput.value) {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    dayInput.min = new Date().toISOString().split('T')[0];
    dayInput.value = d.toISOString().split('T')[0];
  }

  function openBooking(preselect) {
    if (!bookingDrawer) return;
    if (preselect && serviceSelect) {
      const match = [...serviceSelect.options].find((o) =>
        o.value.toLowerCase().includes(preselect.toLowerCase())
      );
      if (match) serviceSelect.value = match.value;
    }
    bookingForm.hidden = false;
    bookingConfirm.hidden = true;
    bookingDrawer.classList.add('open');
    bookingDrawer.setAttribute('aria-hidden', 'false');
    if (serviceSelect) serviceSelect.focus();
  }

  function closeBooking() {
    if (!bookingDrawer) return;
    bookingDrawer.classList.remove('open');
    bookingDrawer.setAttribute('aria-hidden', 'true');
  }

  document.addEventListener('click', (e) => {
    const bookBtn = e.target.closest('[data-book-service]');
    if (bookBtn) {
      e.preventDefault();
      openBooking(bookBtn.getAttribute('data-book-service') || '');
      return;
    }
    if (e.target.closest('[data-close-booking]') || e.target === bookingDrawer) {
      closeBooking();
      return;
    }
    if (e.target.closest('[data-reset-booking]')) {
      bookingForm.hidden = false;
      bookingConfirm.hidden = true;
    }
  });

  let lastBookingSmsText = '';
  const bkCopyBtn = document.getElementById('bk-copy-btn');
  if (bkCopyBtn) {
    bkCopyBtn.addEventListener('click', () => {
      if (lastBookingSmsText) {
        copyWithFeedback(lastBookingSmsText, bkCopyBtn, 'Copy Message Text');
      }
    });
  }

  if (bookingForm) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const err = document.getElementById('bk-error');
      const name = document.getElementById('bk-name').value.trim();
      const phone = document.getElementById('bk-phone').value.trim();
      const email = document.getElementById('bk-email').value.trim();
      const agree = document.getElementById('bk-agree').checked;

      if (!name || !phone || !email || !agree) {
        err.textContent = 'Please complete your name, phone, email, and confirm the 72-hour deposit policy.';
        err.hidden = false;
        return;
      }
      err.hidden = true;

      const svc = serviceSelect.value;
      const day = dayInput.value;
      const win = document.getElementById('bk-window').value;
      const notes = document.getElementById('bk-notes').value.trim();

      const summary = `${name} (${phone}) — ${svc} on ${day}, ${win}.`;
      document.getElementById('bk-summary-text').textContent = summary;

      lastBookingSmsText = `Hi Katerina! I'd like to book: ${svc}. Preferred time: ${day} (${win}). Name: ${name}, Email: ${email}.${notes ? ' Notes: ' + notes : ''}`;
      document.getElementById('bk-sms-link').href = buildSmsHref(STUDIO_SMS, lastBookingSmsText);

      bookingForm.hidden = true;
      bookingConfirm.hidden = false;
    });
  }

  // Owner notes modal
  const notesModal = document.getElementById('owner-notes-modal');
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-open-notes]') && notesModal) {
      notesModal.classList.add('open');
      notesModal.setAttribute('aria-hidden', 'false');
    } else if (
      notesModal &&
      (e.target.closest('[data-close-notes]') || e.target === notesModal)
    ) {
      notesModal.classList.remove('open');
      notesModal.setAttribute('aria-hidden', 'true');
    }
  });

  // 3. Gallery Category Filtering & Lightbox
  const filterBtns = document.querySelectorAll('[data-filter]');
  const galleryItems = document.querySelectorAll('[data-category]');
  if (filterBtns.length && galleryItems.length) {
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.getAttribute('data-filter');
        filterBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-pressed', String(active));
        });
        galleryItems.forEach((item) => {
          const match = cat === 'all' || item.getAttribute('data-category') === cat;
          item.hidden = !match;
        });
      });
    });
  }

  const lightbox = document.getElementById('gallery-lightbox');
  const lbImg = document.getElementById('lb-img');
  const lbCap = document.getElementById('lb-caption');
  if (lightbox && lbImg && lbCap) {
    document.addEventListener('click', (e) => {
      const thumb = e.target.closest('[data-lightbox-src]');
      if (thumb) {
        lbImg.src = thumb.getAttribute('data-lightbox-src');
        lbImg.alt = thumb.getAttribute('data-lightbox-alt') || '';
        lbCap.textContent = thumb.getAttribute('data-lightbox-caption') || '';
        lightbox.classList.add('open');
        lightbox.setAttribute('aria-hidden', 'false');
      } else if (e.target.closest('[data-close-lightbox]') || e.target === lightbox) {
        lightbox.classList.remove('open');
        lightbox.setAttribute('aria-hidden', 'true');
      }
    });
  }

  // 4. Pre-Appointment Readiness Checker (prep-and-forms.html)
  const checker = document.getElementById('readiness-checker');
  const readinessOut = document.getElementById('readiness-output');
  if (checker && readinessOut) {
    const updateReadiness = () => {
      const checked = [...checker.querySelectorAll('input[type="checkbox"]:checked')];
      if (checked.length === 0) {
        readinessOut.classList.remove('caution');
        readinessOut.innerHTML = `
          <h3>Ready to Schedule</h3>
          <p>Based on your selections, no common waiting periods or contraindications apply.</p>
          <button type="button" class="btn btn-primary btn-sm" data-book-service="Free Aesthetics Consultation">Book Appointment</button>`;
        return;
      }
      const guidance = checked
        .map((c) => `<li><strong>${c.dataset.label}:</strong> ${c.dataset.wait}</li>`)
        .join('');
      readinessOut.classList.add('caution');
      readinessOut.innerHTML = `
        <h3>Timing Note Before Booking</h3>
        <p>Please review the waiting periods or medical clearance notes below before reserving your date:</p>
        <ul style="padding-left:18px;margin:0 0 12px;">${guidance}</ul>
        <a href="sms:+19192102025" class="btn btn-secondary btn-sm">Text Katerina to Plan Your Timing</a>`;
    };
    checker.addEventListener('change', updateReadiness);
    updateReadiness();
  }

  // 5. Care Guide Tabs (prep-and-forms.html)
  const tabBtns = document.querySelectorAll('[data-tab-target]');
  const tabPanels = document.querySelectorAll('[data-tab-panel]');
  if (tabBtns.length && tabPanels.length) {
    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-tab-target');
        tabBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-selected', String(active));
        });
        tabPanels.forEach((p) => {
          p.hidden = p.getAttribute('data-tab-panel') !== target;
        });
      });
    });
  }

  // 6. FAQ Accordion
  document.querySelectorAll('[data-faq-trigger]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      const panel = document.getElementById(btn.getAttribute('aria-controls'));
      btn.setAttribute('aria-expanded', String(!expanded));
      const icon = btn.querySelector('.faq-icon');
      if (icon) icon.textContent = expanded ? '+' : '−';
      if (panel) panel.hidden = expanded;
    });
  });

  // 7. Online Client Intake Form (prep-and-forms.html)
  const intakeForm = document.getElementById('intake-form');
  const intakeDone = document.getElementById('intake-done');
  const intakeDate = document.getElementById('in-date');
  if (intakeDate) {
    intakeDate.value = new Date().toISOString().split('T')[0];
  }
  if (intakeForm && intakeDone) {
    intakeForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const err = document.getElementById('intake-error');
      const fullName = document.getElementById('in-name').value.trim();
      const phone = document.getElementById('in-phone').value.trim();
      const service = document.getElementById('in-service').value;
      const consent = document.getElementById('in-consent').checked;
      const sig = document.getElementById('in-signature').value.trim();

      if (!fullName || !phone || !consent || !sig) {
        err.textContent = 'Please fill in your full name, phone, consent acknowledgement, and typed signature.';
        err.hidden = false;
        return;
      }
      err.hidden = true;
      document.getElementById('intake-summary').textContent =
        `Completed for ${fullName} (${phone}) — ${service}. Signed: "${sig}".`;
      let lastIntakeSmsText = `Hi Katerina, I completed my online intake & consent form for ${service}. Name: ${fullName}, Phone: ${phone}.`;
      document.getElementById('intake-sms-btn').href = buildSmsHref(STUDIO_SMS, lastIntakeSmsText);
      const intakeCopyBtn = document.getElementById('intake-copy-btn');
      if (intakeCopyBtn) {
        intakeCopyBtn.onclick = () =>
          copyWithFeedback(lastIntakeSmsText, intakeCopyBtn, 'Copy Text');
      }
      intakeDone.hidden = false;
      intakeDone.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }

  // Escape closes open drawers/modals
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    closeBooking();
    if (notesModal) {
      notesModal.classList.remove('open');
      notesModal.setAttribute('aria-hidden', 'true');
    }
    if (lightbox) {
      lightbox.classList.remove('open');
      lightbox.setAttribute('aria-hidden', 'true');
    }
  });
})();
