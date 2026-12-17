(function () {
  // Mobile nav toggle
  const toggle = document.querySelector('[data-mobile-toggle]');
  const nav = document.querySelector('[data-nav-links]');
  if (toggle && nav) {
    toggle.addEventListener('click', () => nav.classList.toggle('open'));
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => nav.classList.remove('open')));
  }

  // FAQ accordion
  document.querySelectorAll('.faq-q').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      if (item) item.classList.toggle('open');
    });
  });

  // Appointment WhatsApp / Direct Form handler
  const form = document.querySelector('[data-booking-form]');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (form.querySelector('[name="patient_name"]')?.value || '').trim();
      const phone = (form.querySelector('[name="patient_phone"]')?.value || '').trim();
      const chamber = (form.querySelector('[name="chamber"]')?.value || '').trim();
      const problem = (form.querySelector('[name="problem"]')?.value || '').trim();
      const docName = form.getAttribute('data-doctor') || 'Doctor';
      const waTarget = form.getAttribute('data-wa') || '';
      const fallbackPhone = form.getAttribute('data-phone') || '';

      const msg = `Assalamu Alaikum, I would like to book an appointment with ${docName}.\nName: ${name}\nPhone: ${phone}\nPreferred Chamber: ${chamber}\nHealth Concern: ${problem}`;
      const statusEl = form.querySelector('[data-booking-status]');

      let cleanNum = '';
      if (waTarget && waTarget.includes('wa.me/')) {
        const m = waTarget.match(/wa\.me\/(\d+)/);
        if (m) cleanNum = m[1];
      } else if (fallbackPhone) {
        let digits = fallbackPhone.replace(/\D/g, '');
        if (digits.startsWith('01') && digits.length === 11) digits = '88' + digits;
        if (digits.length >= 11) cleanNum = digits;
      }

      if (cleanNum) {
        window.open(`https://wa.me/${cleanNum}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
        if (statusEl) {
          statusEl.textContent = 'WhatsApp appointment message opened! You can also call the chamber directly.';
          statusEl.style.color = '#86efac';
        }
      } else {
        if (statusEl) {
          statusEl.textContent = 'Appointment request noted. Please call the chamber hotline shown below to confirm your serial.';
          statusEl.style.color = '#fde68a';
        }
      }
    });
  }
})();
