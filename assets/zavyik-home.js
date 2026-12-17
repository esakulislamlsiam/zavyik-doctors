(function () {
  const doctors = window.ZAVYIK_DOCTORS || [];
  const grid = document.getElementById('doctors-grid');
  const searchInput = document.getElementById('doc-search');
  const pillsContainer = document.getElementById('specialty-pills');
  const countEl = document.getElementById('results-count');
  const modal = document.getElementById('preview-modal');
  const iframe = document.getElementById('preview-iframe');
  const frameWrap = document.getElementById('preview-frame-wrap');
  const modalTitle = document.getElementById('preview-doc-name');
  const modalSpec = document.getElementById('preview-doc-spec');
  const modalOpenFull = document.getElementById('preview-open-full');
  const modalOrigLink = document.getElementById('preview-open-orig');
  const btnPrev = document.getElementById('preview-prev');
  const btnNext = document.getElementById('preview-next');
  const btnClose = document.getElementById('preview-close');

  let activeSpec = 'ALL';
  let filteredList = doctors.slice();
  let currentModalIdx = 0;

  // Build specialty counts
  const specCounts = {};
  doctors.forEach(d => {
    specCounts[d.specialty_bn] = (specCounts[d.specialty_bn] || 0) + 1;
  });

  if (pillsContainer) {
    const specs = Object.keys(specCounts);
    let html = `<button class="spec-pill active" data-spec="ALL" type="button">সবগুলো (${doctors.length})</button>`;
    specs.forEach(sp => {
      html += `<button class="spec-pill" data-spec="${escapeHtml(sp)}" type="button">${escapeHtml(sp)} (${specCounts[sp]})</button>`;
    });
    pillsContainer.innerHTML = html;

    pillsContainer.querySelectorAll('.spec-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        pillsContainer.querySelectorAll('.spec-pill').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeSpec = btn.getAttribute('data-spec');
        applyFilters();
      });
    });
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, m => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[m]);
  }

  function renderGrid(list) {
    if (!grid) return;
    if (countEl) {
      countEl.textContent = `দেখানো হচ্ছে ${list.length}টি ওয়েবসাইট (মোট ${doctors.length})`;
    }
    if (!list.length) {
      grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:48px;background:#fff;border-radius:16px;border:1px solid #e2e8f0;">কোনো ডাক্তার পাওয়া যায়নি। অনুগ্রহ করে অন্য নাম বা বিশেষত্ব দিয়ে খুঁজুন।</div>';
      return;
    }

    const cardsHtml = list.map((d, idx) => {
      const avatarHtml = d.portrait
        ? `<img src="./${escapeHtml(d.portrait)}" alt="${escapeHtml(d.name)}" loading="lazy" onerror="this.remove();">`
        : '';
      const phoneTxt = d.phones && d.phones.length ? `📞 ${escapeHtml(d.phones[0])}` : '✓ চেম্বার তথ্য';
      return `
      <article class="doc-card">
        <div class="doc-card-top">
          <span class="doc-num">#${String(d.no).padStart(3, '0')}</span>
          <span class="doc-ux-mark">✦ আমাদের নিজস্ব UI/UX</span>
        </div>
        <div class="doc-profile-row">
          <div class="doc-avatar">${avatarHtml}${!d.portrait ? escapeHtml(d.initials) : ''}</div>
          <div class="doc-info">
            <h3>${escapeHtml(d.name)}</h3>
            <div class="doc-spec-line">${escapeHtml(d.specialty_bn)} &bull; ${escapeHtml(d.specialty_en)}</div>
            <div class="doc-domain">${escapeHtml(d.domain)}</div>
          </div>
        </div>
        <div class="doc-meta-chips">
          <span>${phoneTxt}</span>
          <span>🏥 ${d.chambers_count || 1} চেম্বার</span>
          <span>🩺 ${d.services_count || 4}+ সার্ভিস</span>
        </div>
        <div class="doc-card-actions">
          <button class="btn btn-primary btn-sm" type="button" data-preview-no="${d.no}">👁️ লাইভ প্রিভিউ</button>
          <a class="btn btn-outline btn-sm" href="${escapeHtml(d.preview_url)}" target="_blank" rel="noopener">↗ ফুল সাইট</a>
        </div>
      </article>`;
    }).join('');

    grid.innerHTML = cardsHtml;
    grid.querySelectorAll('[data-preview-no]').forEach(btn => {
      btn.addEventListener('click', () => {
        const no = parseInt(btn.getAttribute('data-preview-no'), 10);
        openPreviewByNo(no);
      });
    });
  }

  function applyFilters() {
    const q = (searchInput ? searchInput.value : '').trim().toLowerCase();
    filteredList = doctors.filter(d => {
      const matchSpec = activeSpec === 'ALL' || d.specialty_bn === activeSpec;
      if (!matchSpec) return false;
      if (!q) return true;
      const hay = `${d.no} ${d.name} ${d.specialty_bn} ${d.specialty_en} ${d.domain} ${d.designation || ''} ${(d.phones || []).join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
    renderGrid(filteredList);
  }

  if (searchInput) {
    searchInput.addEventListener('input', applyFilters);
  }

  function openPreviewByNo(no) {
    const idxInFiltered = filteredList.findIndex(d => d.no === no);
    if (idxInFiltered >= 0) {
      currentModalIdx = idxInFiltered;
    } else {
      filteredList = doctors.slice();
      currentModalIdx = filteredList.findIndex(d => d.no === no);
    }
    showModalAt(currentModalIdx);
  }

  function showModalAt(idx) {
    if (!modal || !filteredList.length) return;
    if (idx < 0) idx = filteredList.length - 1;
    if (idx >= filteredList.length) idx = 0;
    currentModalIdx = idx;
    const d = filteredList[idx];
    modalTitle.textContent = `#${String(d.no).padStart(3, '0')} — ${d.name}`;
    modalSpec.textContent = `${d.specialty_bn} • Zavyik Signature UI/UX`;
    iframe.src = d.preview_url;
    modalOpenFull.href = d.preview_url;
    modalOrigLink.href = d.original_url;
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove('open');
    iframe.src = 'about:blank';
    document.body.style.overflow = '';
  }

  if (btnClose) btnClose.addEventListener('click', closeModal);
  if (btnPrev) btnPrev.addEventListener('click', () => showModalAt(currentModalIdx - 1));
  if (btnNext) btnNext.addEventListener('click', () => showModalAt(currentModalIdx + 1));

  document.querySelectorAll('[data-vp]').forEach(vpBtn => {
    vpBtn.addEventListener('click', () => {
      document.querySelectorAll('[data-vp]').forEach(b => b.classList.remove('active'));
      vpBtn.classList.add('active');
      const w = vpBtn.getAttribute('data-vp');
      if (frameWrap) frameWrap.style.width = w;
    });
  });

  document.addEventListener('keydown', (e) => {
    if (!modal || !modal.classList.contains('open')) return;
    if (e.key === 'Escape') closeModal();
    if (e.key === 'ArrowLeft') showModalAt(currentModalIdx - 1);
    if (e.key === 'ArrowRight') showModalAt(currentModalIdx + 1);
  });

  // Spotlight quick preview triggers
  document.querySelectorAll('[data-spotlight-no]').forEach(el => {
    el.addEventListener('click', () => {
      const no = parseInt(el.getAttribute('data-spotlight-no'), 10);
      openPreviewByNo(no);
    });
  });

  // Bengali sales contact form (WhatsApp/Alert)
  const salesForm = document.getElementById('zavyik-sales-form');
  if (salesForm) {
    salesForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const docName = salesForm.querySelector('[name="doc_name"]').value.trim();
      const spec = salesForm.querySelector('[name="doc_spec"]').value.trim();
      const phone = salesForm.querySelector('[name="doc_phone"]').value.trim();
      const msgEl = document.getElementById('sales-form-status');
      msgEl.textContent = `ধন্যবাদ ${docName}! আপনার তথ্য (${spec} — ${phone}) সংরক্ষণ করা হয়েছে। Zavyik টিম শীঘ্রই আপনার সাথে যোগাযোগ করবে।`;
      msgEl.style.color = '#047857';
      salesForm.reset();
    });
  }

  // Initial render
  applyFilters();
})();
