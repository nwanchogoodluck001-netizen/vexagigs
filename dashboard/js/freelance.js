
    document.addEventListener('DOMContentLoaded', () => {
      // =====================================================
      // 1. THEME SYSTEM (persisted in localStorage: vexagigs-theme)
      // =====================================================
      const htmlEl = document.documentElement;
      const themeToggleBtn = document.getElementById('themeToggleBtn');
      const sunIcon = document.getElementById('sunIcon');
      const moonIcon = document.getElementById('moonIcon');

      function applyTheme(theme) {
        htmlEl.setAttribute('data-theme', theme);
        localStorage.setItem('vexagigs-theme', theme);
        const isDark = theme === 'dark';
        sunIcon.classList.toggle('hidden', !isDark);
        moonIcon.classList.toggle('hidden', isDark);
        themeToggleBtn.setAttribute('aria-label', isDark ? 'Switch to Cream Light Mode' : 'Switch to Royal Purple Dark Mode');
      }
      applyTheme(localStorage.getItem('vexagigs-theme') || 'light');
      themeToggleBtn.addEventListener('click', () => {
        applyTheme(htmlEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
      });

      // Mobile Drawer & Notifications
      const drawer = document.getElementById('mobileDrawer');
      const backdrop = document.getElementById('mobileDrawerBackdrop');
      document.getElementById('openDrawerBtn').addEventListener('click', () => {
        drawer.classList.remove('-translate-x-full');
        backdrop.classList.remove('hidden');
      });
      const closeDrawer = () => {
        drawer.classList.add('-translate-x-full');
        backdrop.classList.add('hidden');
      };
      document.getElementById('closeDrawerBtn').addEventListener('click', closeDrawer);
      backdrop.addEventListener('click', closeDrawer);

      const notifBtn = document.getElementById('notifBtn');
      const notifDropdown = document.getElementById('notifDropdown');
      notifBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isHidden = notifDropdown.classList.toggle('hidden');
        notifBtn.setAttribute('aria-expanded', String(!isHidden));
      });
      document.addEventListener('click', () => {
        notifDropdown.classList.add('hidden');
        notifBtn.setAttribute('aria-expanded', 'false');
      });

      // =====================================================
      // 2. STRUCTURED GIGS DATA ARRAY
      //    (Replace with REST API / Firebase fetch in production)
      // =====================================================
      const freelanceGigs = [
        {
          id: 'gig-001',
          client: 'Jordan Vincent',
          initials: 'JV',
          title: 'High retention short form ad script advertisement on Lexi',
          category: 'Research',
          payout: 10.00,
          hoursLeft: 48,
          mobileFriendly: true,
          postedOrder: 6,
          brief: 'Research Lexi audience hooks and draft a concise, high-retention short-form ad script framework tailored for mobile viewers.',
          deliverables: [
            'Audience pain-point summary (3–5 bullet points)',
            '3 opening hook variations under 4 seconds each',
            'Clean 30-second ad script structured in a shared doc'
          ]
        },
        {
          id: 'gig-002',
          client: 'VANCE',
          initials: 'VA',
          title: 'LEXI BUSINESS LOGO',
          category: 'Graphic Design',
          payout: 50.00,
          hoursLeft: 72,
          mobileFriendly: true,
          postedOrder: 5,
          brief: 'Create a sharp, modern business logo concept for Lexi with clean typography and versatile light/dark lockups ready for web and social profiles.',
          deliverables: [
            'Primary wordmark + icon emblem',
            'Light and dark background PNG exports',
            'Editable Figma or Canva source link'
          ]
        },
        {
          id: 'gig-003',
          client: 'Michael Sterling',
          initials: 'MS',
          title: 'Explainer Video Script for Mobile DeFi Onboarding',
          category: 'Write Script',
          payout: 22.00,
          hoursLeft: 24,
          mobileFriendly: true,
          postedOrder: 4,
          brief: 'Write a clear 60-second voiceover script guiding new users through mobile wallet setup, security backups, and their first dashboard action.',
          deliverables: [
            'Timestamped 60-second voiceover script',
            'On-screen visual cue column',
            'Closing CTA line tailored for mobile users'
          ]
        },
        {
          id: 'gig-004',
          client: 'Sarah Jenkins',
          initials: 'SJ',
          title: 'Competitive Analysis: High-Performance Vector Databases',
          category: 'Research',
          payout: 35.00,
          hoursLeft: 48,
          mobileFriendly: true,
          postedOrder: 3,
          brief: 'Compile a side-by-side comparison of 4 leading vector database providers covering pricing tiers, latency notes, and developer adoption.',
          deliverables: [
            'Structured comparison matrix (Google Sheet or Notion)',
            'Summary of key differentiators per provider',
            'Citation links to official documentation'
          ]
        },
        {
          id: 'gig-005',
          client: 'Jone Smith',
          initials: 'JS',
          title: 'Hero Banner & Social Promo Graphics for Web3 Wallet',
          category: 'Graphic Design',
          payout: 28.00,
          hoursLeft: 36,
          mobileFriendly: true,
          postedOrder: 2,
          brief: 'Design a cohesive promo kit featuring one desktop hero banner and two vertical social announcement graphics aligned to a modern dark palette.',
          deliverables: [
            '1 desktop hero banner (1440×600px)',
            '2 social promo graphics (1080×1350px)',
            'Shareable Figma or Canva link'
          ]
        },
        {
          id: 'gig-006',
          client: 'Clara Vance',
          initials: 'CV',
          title: 'UGC Product Showcase Reel Script (60s Vertical)',
          category: 'Video & Social',
          payout: 40.00,
          hoursLeft: 18,
          mobileFriendly: true,
          postedOrder: 1,
          brief: 'Craft a natural, creator-ready 60-second vertical reel script designed for TikTok and Instagram Reels showcasing key product benefits.',
          deliverables: [
            'Full conversational dialogue script',
            'Shot list for simple phone filming',
            'Caption + hashtag pairing'
          ]
        }
      ];

      // =====================================================
      // 3. STATE & LOCALSTORAGE PERSISTENCE
      // =====================================================
      const STORAGE_APPLIED = 'vexagigs_applied_jobs';
      const STORAGE_SUBMITTED = 'vexagigs_submitted_jobs';

      let appliedIds = JSON.parse(localStorage.getItem(STORAGE_APPLIED) || '[]');
      let submittedIds = JSON.parse(localStorage.getItem(STORAGE_SUBMITTED) || '[]');

      let activeTab = 'available';
      let activeCategory = 'All';
      let searchQuery = '';
      let sortBy = 'newest';
      let activeSubmitGigId = null;
      let attachedFile = null;

      function saveState() {
        localStorage.setItem(STORAGE_APPLIED, JSON.stringify(appliedIds));
        localStorage.setItem(STORAGE_SUBMITTED, JSON.stringify(submittedIds));
      }

      /**
       * Updates the 3 Freelance Summary KPI Cards.
       * @param {{ totalIncome?: number, jobsDone?: number, jobsPending?: number } | null} backendStats
       *        Pass live stats from your REST API / Firebase listener once connected.
       */
      function updateFreelanceKPIs(backendStats = null) {
        const incomeEl = document.getElementById('kpiFreelanceIncome');
        const doneEl = document.getElementById('kpiJobsDone');
        const pendingEl = document.getElementById('kpiJobsPending');
        if (!incomeEl || !doneEl || !pendingEl) return;

        if (backendStats) {
          incomeEl.textContent = `$${Number(backendStats.totalIncome || 0).toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
          })}`;
          doneEl.textContent = String(Number(backendStats.jobsDone || 0));
          pendingEl.textContent = String(Number(backendStats.jobsPending || 0));
          return;
        }

        const pendingIds = new Set([...appliedIds, ...submittedIds]);
        incomeEl.textContent = '$0.00';
        doneEl.textContent = '0';
        pendingEl.textContent = String(pendingIds.size);
      }

      // =====================================================
      // 4. TOAST HELPER
      // =====================================================
      const toastContainer = document.getElementById('toastContainer');
      function showToast(message, tone = 'success') {
        const toast = document.createElement('div');
        const dotColor = tone === 'success' ? 'bg-[#10B981]' : 'bg-[#F7C927]';
        toast.className = 'toast-in surface-elevated flex items-center gap-2.5 rounded-2xl px-4 py-3 text-xs font-bold shadow-xl';
        toast.style.color = 'var(--text-primary)';
        toast.innerHTML = `<span class="h-2.5 w-2.5 shrink-0 rounded-full ${dotColor}"></span><span>${message}</span>`;
        toastContainer.appendChild(toast);
        setTimeout(() => {
          toast.style.opacity = '0';
          toast.style.transition = 'opacity 0.25s ease';
          setTimeout(() => toast.remove(), 260);
        }, 3000);
      }

      // =====================================================
      // 5. FILTERING, COUNTS & CARD RENDERING
      // =====================================================
      const jobsGrid = document.getElementById('jobsGrid');
      const emptyState = document.getElementById('emptyState');
      const liveCountPill = document.getElementById('liveCountPill');

      function updateTabCounts() {
        const availableCount = freelanceGigs.filter(g => !submittedIds.includes(g.id)).length;
        const appliedCount = freelanceGigs.filter(g => appliedIds.includes(g.id) && !submittedIds.includes(g.id)).length;
        const submittedCount = freelanceGigs.filter(g => submittedIds.includes(g.id)).length;

        document.getElementById('count-available').textContent = `(${availableCount})`;
        document.getElementById('count-applied').textContent = `(${appliedCount})`;
        document.getElementById('count-submitted').textContent = `(${submittedCount})`;

        updateFreelanceKPIs();
      }

      function getFilteredGigs() {
        let list = freelanceGigs.filter(g => {
          if (activeTab === 'available') return !submittedIds.includes(g.id);
          if (activeTab === 'applied') return appliedIds.includes(g.id) && !submittedIds.includes(g.id);
          if (activeTab === 'submitted') return submittedIds.includes(g.id);
          return true;
        });

        if (activeCategory === 'Mobile-Only') {
          list = list.filter(g => g.mobileFriendly);
        } else if (activeCategory !== 'All') {
          list = list.filter(g => g.category === activeCategory);
        }

        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          list = list.filter(g =>
            g.title.toLowerCase().includes(q) ||
            g.client.toLowerCase().includes(q) ||
            g.category.toLowerCase().includes(q)
          );
        }

        if (sortBy === 'payout') list.sort((a, b) => b.payout - a.payout);
        else if (sortBy === 'ending') list.sort((a, b) => a.hoursLeft - b.hoursLeft);
        else list.sort((a, b) => b.postedOrder - a.postedOrder);

        return list;
      }

      function renderGigs() {
        updateTabCounts();
        const gigs = getFilteredGigs();
        liveCountPill.textContent = `${gigs.length} ${gigs.length === 1 ? 'gig' : 'gigs'} shown`;

        if (!gigs.length) {
          jobsGrid.innerHTML = '';
          emptyState.classList.remove('hidden');
          return;
        }
        emptyState.classList.add('hidden');

        jobsGrid.innerHTML = gigs.map(gig => {
          const isApplied = appliedIds.includes(gig.id);
          const isSubmitted = submittedIds.includes(gig.id);
          const isUrgent = gig.hoursLeft <= 24;
          const timerClasses = isUrgent
            ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30'
            : 'border border-[var(--border-subtle)] text-[var(--text-secondary)]';

          return `
            <article class="job-card flex h-full flex-col rounded-3xl p-5 sm:p-6">
              <!-- Top Meta Bar -->
              <div class="flex items-start justify-between gap-3">
                <div class="flex min-w-0 items-center gap-3">
                  <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#240859] font-display text-xs font-extrabold text-[#F7C927] ring-2 ring-[#F7C927]/25">
                    ${gig.initials}
                  </div>
                  <div class="min-w-0">
                    <div class="flex items-center gap-1.5">
                      <span class="truncate font-display text-sm font-bold" style="color: var(--text-primary);">${gig.client}</span>
                      <svg class="h-4 w-4 shrink-0 text-[#10B981]" viewBox="0 0 24 24" fill="currentColor" aria-label="Verified Client">
                        <path d="M12 2 9.2 3.8 5.9 4 4.8 7.1 2.2 9.2l.6 3.3-.6 3.3 2.6 2.1L5.9 21l3.3.2L12 23l2.8-1.8 3.3-.2 1.1-3.1 2.6-2.1-.6-3.3.6-3.3-2.6-2.1L18.1 4l-3.3-.2L12 2Zm-1.1 14.2-3.3-3.3 1.4-1.4 1.9 1.9 4.5-4.5 1.4 1.4-5.9 5.9Z"/>
                      </svg>
                    </div>
                    <span class="text-[11px] font-medium" style="color: var(--text-muted);">Verified Client</span>
                  </div>
                </div>

                <!-- Countdown Pill -->
                <span class="inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold tabular-nums ${timerClasses}">
                  <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                  ${gig.hoursLeft}h left
                </span>
              </div>

              <!-- Primary Content Zone -->
              <div class="mt-5 flex-1">
                <button
                  type="button"
                  data-open-detail="${gig.id}"
                  class="line-clamp-2 text-left font-display text-lg font-extrabold leading-snug transition-colors hover:text-[#7C3AED] focus:outline-none focus-visible:underline"
                  style="color: var(--text-primary);"
                >
                  ${gig.title}
                </button>
                <p class="line-clamp-2 mt-2 text-sm leading-relaxed" style="color: var(--text-muted);">
                  ${gig.brief}
                </p>

                <!-- Tag Row -->
                <div class="mt-4 flex flex-wrap items-center gap-2">
                  <span class="rounded-full bg-[#240859]/10 px-3 py-1 text-[11px] font-bold" style="color: var(--text-primary); border: 1px solid var(--border-subtle);">
                    ${gig.category}
                  </span>
                  ${gig.mobileFriendly ? `
                    <span class="inline-flex items-center gap-1 rounded-full bg-[#10B981]/12 px-2.5 py-1 text-[11px] font-semibold text-[#10B981]">
                      <svg class="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect width="14" height="20" x="5" y="2" rx="2"/><path d="M12 18h.01"/></svg>
                      Phone &amp; Data Friendly
                    </span>
                  ` : ''}
                </div>
              </div>

              <!-- Anchored Footer Dock -->
              <div class="mt-6 flex items-end justify-between gap-3 border-t pt-4" style="border-color: var(--border-subtle);">
                <div>
                  <span class="block text-[10px] font-bold uppercase tracking-widest" style="color: var(--text-muted);">PAYOUT</span>
                  <span class="font-display text-2xl font-extrabold tabular-nums" style="color: var(--payout-color);">$${gig.payout.toFixed(2)}</span>
                </div>

                <div class="flex items-center gap-2">
                  ${isSubmitted ? `
                    <span class="inline-flex items-center gap-1.5 rounded-xl bg-[#10B981]/15 px-3.5 py-2 text-xs font-bold text-[#10B981]">
                      Submitted &check;
                    </span>
                  ` : `
                    <button
                      type="button"
                      data-apply-gig="${gig.id}"
                      class="btn-tonal rounded-xl px-3.5 py-2 text-xs font-bold ${isApplied ? 'ring-1 ring-[#10B981] text-[#10B981]' : ''}"
                    >
                      ${isApplied ? 'Applied &check;' : 'Apply'}
                    </button>
                    <button
                      type="button"
                      data-submit-gig="${gig.id}"
                      class="btn-primary rounded-xl px-3.5 py-2 text-xs font-bold"
                    >
                      Submit Job
                    </button>
                  `}
                </div>
              </div>
            </article>
          `;
        }).join('');

        // Bind card actions
        jobsGrid.querySelectorAll('[data-open-detail]').forEach(btn => {
          btn.addEventListener('click', () => openDetailModal(btn.dataset.openDetail));
        });
        jobsGrid.querySelectorAll('[data-apply-gig]').forEach(btn => {
          btn.addEventListener('click', () => handleApply(btn.dataset.applyGig));
        });
        jobsGrid.querySelectorAll('[data-submit-gig]').forEach(btn => {
          btn.addEventListener('click', () => openSubmitModal(btn.dataset.submitGig));
        });
      }

      function handleApply(gigId) {
        const gig = freelanceGigs.find(g => g.id === gigId);
        if (!gig) return;
        if (!appliedIds.includes(gigId)) {
          appliedIds.push(gigId);
          saveState();
          showToast(`Applied to "${gig.title}"`);
        } else {
          showToast('Already applied — ready when you submit!', 'info');
        }
        renderGigs();
      }

      // =====================================================
      // 6. JOB DETAIL MODAL
      // =====================================================
      const detailModal = document.getElementById('detailModal');
      const detailModalBody = document.getElementById('detailModalBody');

      function openDetailModal(gigId) {
        const gig = freelanceGigs.find(g => g.id === gigId);
        if (!gig) return;
        const isApplied = appliedIds.includes(gig.id);
        const isSubmitted = submittedIds.includes(gig.id);

        detailModalBody.innerHTML = `
          <div class="flex items-center gap-3">
            <div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#240859] font-display text-sm font-extrabold text-[#F7C927]">
              ${gig.initials}
            </div>
            <div>
              <div class="flex items-center gap-1.5">
                <span class="font-display text-sm font-bold" style="color: var(--text-primary);">${gig.client}</span>
                <span class="rounded-full bg-[#10B981]/15 px-2 py-0.5 text-[10px] font-bold text-[#10B981]">Verified Client</span>
              </div>
              <p class="text-xs font-medium tabular-nums" style="color: var(--text-muted);">${gig.category} &bull; ${gig.hoursLeft}h remaining</p>
            </div>
          </div>

          <h2 id="detailModalTitle" class="mt-5 font-display text-2xl font-extrabold leading-snug" style="color: var(--text-primary);">
            ${gig.title}
          </h2>
          <p class="mt-3 text-sm leading-relaxed" style="color: var(--text-secondary);">
            ${gig.brief}
          </p>

          <div class="mt-6 rounded-2xl border p-4" style="border-color: var(--border-subtle); background-color: var(--hover-bg);">
            <h3 class="text-xs font-bold uppercase tracking-wider" style="color: var(--text-primary);">Deliverables Checklist</h3>
            <ul class="mt-3 space-y-2">
              ${gig.deliverables.map(item => `
                <li class="flex items-start gap-2.5 text-sm" style="color: var(--text-secondary);">
                  <svg class="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                  <span>${item}</span>
                </li>
              `).join('')}
            </ul>
          </div>

          <div class="mt-6 flex flex-wrap items-center justify-between gap-4 border-t pt-5" style="border-color: var(--border-subtle);">
            <div>
              <span class="block text-[10px] font-bold uppercase tracking-widest" style="color: var(--text-muted);">PAYOUT</span>
              <span class="font-display text-2xl font-extrabold tabular-nums" style="color: var(--payout-color);">$${gig.payout.toFixed(2)}</span>
            </div>
            <div class="flex items-center gap-2.5">
              ${isSubmitted ? `
                <span class="rounded-xl bg-[#10B981]/15 px-4 py-2.5 text-xs font-bold text-[#10B981]">Submitted for Review &check;</span>
              ` : `
                <button type="button" id="modalApplyBtn" class="btn-tonal rounded-xl px-4 py-2.5 text-xs font-bold">
                  ${isApplied ? 'Applied &check;' : 'Apply'}
                </button>
                <button type="button" id="modalSubmitBtn" class="btn-primary rounded-xl px-5 py-2.5 text-xs font-bold">
                  Submit Job
                </button>
              `}
            </div>
          </div>
        `;

        const modalApplyBtn = document.getElementById('modalApplyBtn');
        const modalSubmitBtn = document.getElementById('modalSubmitBtn');
        if (modalApplyBtn) {
          modalApplyBtn.addEventListener('click', () => {
            handleApply(gig.id);
            closeDetailModal();
          });
        }
        if (modalSubmitBtn) {
          modalSubmitBtn.addEventListener('click', () => {
            closeDetailModal();
            openSubmitModal(gig.id);
          });
        }

        detailModal.classList.remove('hidden');
        detailModal.classList.add('flex');
      }

      function closeDetailModal() {
        detailModal.classList.add('hidden');
        detailModal.classList.remove('flex');
      }
      document.getElementById('closeDetailModal').addEventListener('click', closeDetailModal);
      detailModal.addEventListener('click', (e) => { if (e.target === detailModal) closeDetailModal(); });

      // =====================================================
      // 7. SUBMIT JOB MODAL + DRAG & DROP FILE UPLOAD
      // =====================================================
      const submitModal = document.getElementById('submitModal');
      const submitJobForm = document.getElementById('submitJobForm');
      const submitJobSubtitle = document.getElementById('submitJobSubtitle');
      const uploadDropzone = document.getElementById('uploadDropzone');
      const fileInput = document.getElementById('fileInput');
      const filePreviewPill = document.getElementById('filePreviewPill');
      const filePreviewName = document.getElementById('filePreviewName');
      const confirmSubmitBtn = document.getElementById('confirmSubmitBtn');

      function openSubmitModal(gigId) {
        const gig = freelanceGigs.find(g => g.id === gigId);
        if (!gig) return;
        activeSubmitGigId = gigId;
        submitJobSubtitle.textContent = `${gig.title} — $${gig.payout.toFixed(2)} USD`;
        submitJobForm.reset();
        clearAttachedFile();
        submitModal.classList.remove('hidden');
        submitModal.classList.add('flex');
      }

      function closeSubmitModal() {
        submitModal.classList.add('hidden');
        submitModal.classList.remove('flex');
        activeSubmitGigId = null;
      }

      document.getElementById('closeSubmitModal').addEventListener('click', closeSubmitModal);
      submitModal.addEventListener('click', (e) => { if (e.target === submitModal) closeSubmitModal(); });

      function clearAttachedFile() {
        attachedFile = null;
        fileInput.value = '';
        filePreviewPill.classList.add('hidden');
        filePreviewPill.classList.remove('flex');
      }

      function handleSelectedFile(file) {
        if (!file) return;
        const allowed = ['pdf', 'png', 'jpg', 'jpeg', 'zip'];
        const ext = file.name.split('.').pop().toLowerCase();
        if (!allowed.includes(ext)) {
          showToast('Unsupported file type. Use .pdf, .png, .jpg, or .zip', 'info');
          return;
        }
        if (file.size > 10 * 1024 * 1024) {
          showToast('File must be 10MB or smaller.', 'info');
          return;
        }
        attachedFile = file;
        filePreviewName.textContent = `${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)`;
        filePreviewPill.classList.remove('hidden');
        filePreviewPill.classList.add('flex');
      }

      uploadDropzone.addEventListener('click', () => fileInput.click());
      uploadDropzone.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInput.click(); }
      });
      fileInput.addEventListener('change', (e) => handleSelectedFile(e.target.files[0]));
      ['dragenter', 'dragover'].forEach(ev => {
        uploadDropzone.addEventListener(ev, (e) => { e.preventDefault(); uploadDropzone.classList.add('is-dragover'); });
      });
      ['dragleave', 'drop'].forEach(ev => {
        uploadDropzone.addEventListener(ev, (e) => { e.preventDefault(); uploadDropzone.classList.remove('is-dragover'); });
      });
      uploadDropzone.addEventListener('drop', (e) => handleSelectedFile(e.dataTransfer.files[0]));
      document.getElementById('removeFileBtn').addEventListener('click', clearAttachedFile);

      submitJobForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!activeSubmitGigId) return;

        confirmSubmitBtn.disabled = true;
        confirmSubmitBtn.innerHTML = `<span class="spinner h-4 w-4 rounded-full border-2 border-current border-t-transparent"></span><span>Submitting...</span>`;

        setTimeout(() => {
          if (!appliedIds.includes(activeSubmitGigId)) appliedIds.push(activeSubmitGigId);
          if (!submittedIds.includes(activeSubmitGigId)) submittedIds.push(activeSubmitGigId);
          saveState();

          confirmSubmitBtn.disabled = false;
          confirmSubmitBtn.innerHTML = `<span>Submit Work for Review &rarr;</span>`;
          closeSubmitModal();
          renderGigs();
          showToast('Work submitted for review! Check the Submitted tab.');
        }, 900);
      });

      // =====================================================
      // 8. FILTER & KEYBOARD CONTROLS
      // =====================================================
      document.querySelectorAll('.status-tab').forEach(tab => {
        tab.addEventListener('click', () => {
          activeTab = tab.dataset.statusTab;
          document.querySelectorAll('.status-tab').forEach(t => {
            const isSel = t === tab;
            t.setAttribute('aria-selected', String(isSel));
            if (isSel) {
              t.style.backgroundColor = 'var(--bg-pill-active)';
              t.style.color = 'var(--text-pill-active)';
              t.classList.add('font-bold');
              t.classList.remove('font-semibold');
            } else {
              t.style.backgroundColor = 'transparent';
              t.style.color = 'var(--text-secondary)';
              t.classList.remove('font-bold');
              t.classList.add('font-semibold');
            }
          });
          renderGigs();
        });
      });

      document.querySelectorAll('.cat-pill').forEach(pill => {
        pill.addEventListener('click', () => {
          activeCategory = pill.dataset.category;
          document.querySelectorAll('.cat-pill').forEach(p => {
            const isSel = p === pill;
            if (isSel) {
              p.style.backgroundColor = 'var(--bg-pill-active)';
              p.style.color = 'var(--text-pill-active)';
              p.classList.remove('surface-elevated', 'font-semibold');
              p.classList.add('font-bold');
            } else {
              p.style.backgroundColor = 'var(--bg-surface-elevated)';
              p.style.color = 'var(--text-secondary)';
              p.classList.add('surface-elevated', 'font-semibold');
              p.classList.remove('font-bold');
            }
          });
          renderGigs();
        });
      });

      document.getElementById('searchInput').addEventListener('input', (e) => {
        searchQuery = e.target.value;
        renderGigs();
      });

      document.getElementById('sortSelect').addEventListener('change', (e) => {
        sortBy = e.target.value;
        renderGigs();
      });

      document.getElementById('resetFiltersBtn').addEventListener('click', () => {
        activeTab = 'available';
        activeCategory = 'All';
        searchQuery = '';
        sortBy = 'newest';
        document.getElementById('searchInput').value = '';
        document.getElementById('sortSelect').value = 'newest';
        document.querySelector('[data-status-tab="available"]').click();
        document.querySelector('[data-category="All"]').click();
      });

      // Esc key closes any open modal
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          closeDetailModal();
          closeSubmitModal();
          closeDrawer();
        }
      });

      // Initial render
      renderGigs();
    });
