
    /**
     * Backend-ready test missions array.
     * Kept strictly EMPTY by default (zero hardcoded demo tests or fake balances).
     *
     * Expected mission shape when loaded from Firebase / REST API:
     * {
     *   id: string,
     *   title: string,
     *   brandName: string,
     *   brandInitials?: string,
     *   platform: 'Web App' | 'Android' | 'iOS',
     *   category: 'Web Apps' | 'Android' | 'iOS' | 'UI/UX Review' | 'Bug Bounty',
     *   scopeSummary: string,
     *   duration: string,               // e.g. '15 mins' or '48h left'
     *   deviceReq: string,              // e.g. 'Android 12+ or Chrome Mobile'
     *   targetUrl: string,
     *   requirements: string[],         // e.g. ['Screen Recording', 'Bug Report']
     *   checklist: string[],            // numbered steps for the tester
     *   reward: number,
     *   status?: 'available' | 'claimed' | 'submitted'
     * }
     */
    let testMissions = [];

    document.addEventListener('DOMContentLoaded', () => {
      // =====================================================
      // 1. DUAL THEME SYSTEM (persisted via vexagigs-theme)
      // =====================================================
      const htmlEl = document.documentElement;
      const themeToggleBtn = document.getElementById('themeToggleBtn');
      const sunIcon = document.getElementById('sunIcon');
      const moonIcon = document.getElementById('moonIcon');

      function applyTheme(theme) {
        const isDark = theme === 'dark';
        htmlEl.classList.toggle('dark', isDark);
        htmlEl.classList.toggle('light', !isDark);
        localStorage.setItem('vexagigs-theme', theme);
        sunIcon.classList.toggle('hidden', !isDark);
        moonIcon.classList.toggle('hidden', isDark);
        themeToggleBtn.setAttribute('aria-label', isDark ? 'Switch to Cream Light Mode' : 'Switch to Royal Purple Dark Mode');
      }

      applyTheme(localStorage.getItem('vexagigs-theme') || 'light');
      themeToggleBtn.addEventListener('click', () => {
        applyTheme(htmlEl.classList.contains('dark') ? 'light' : 'dark');
      });

      // Mobile Drawer & Notifications Dropdown
      const drawer = document.getElementById('mobileDrawer');
      const backdrop = document.getElementById('mobileDrawerBackdrop');
      const closeDrawer = () => {
        drawer.classList.add('-translate-x-full');
        backdrop.classList.add('hidden');
      };
      document.getElementById('openDrawerBtn').addEventListener('click', () => {
        drawer.classList.remove('-translate-x-full');
        backdrop.classList.remove('hidden');
      });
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
      // 2. TOAST HELPER
      // =====================================================
      const toastContainer = document.getElementById('toastContainer');
      function showToast(message, tone = 'success') {
        const toast = document.createElement('div');
        const dotColor = tone === 'success' ? 'bg-[#10B981]' : tone === 'error' ? 'bg-rose-500' : 'bg-[#F7C927]';
        toast.className = 'toast-in flex items-center gap-2.5 rounded-2xl border border-[#240859]/12 bg-white px-4 py-3 text-xs font-bold text-[#1D0A45] shadow-xl dark:border-white/10 dark:bg-[#240859] dark:text-white';
        toast.innerHTML = `<span class="h-2.5 w-2.5 shrink-0 rounded-full ${dotColor}"></span><span>${message}</span>`;
        toastContainer.appendChild(toast);
        setTimeout(() => {
          toast.style.opacity = '0';
          toast.style.transition = 'opacity 0.25s ease';
          setTimeout(() => toast.remove(), 260);
        }, 3000);
      }

      // =====================================================
      // 3. STATE & LOCALSTORAGE PERSISTENCE
      // =====================================================
      const STORAGE_DRAFTS = 'vexagigs_test_drafts';
      const STORAGE_STATUS = 'vexagigs_test_statuses';

      let savedDrafts = JSON.parse(localStorage.getItem(STORAGE_DRAFTS) || '{}');
      let savedStatuses = JSON.parse(localStorage.getItem(STORAGE_STATUS) || '{}');

      let activeTab = 'available';
      let activeCategory = 'All';
      let searchQuery = '';
      let activeMission = null;
      let selectedSeverity = 'No Bugs';
      let checkedSteps = [];
      let attachedEvidenceFile = null;

      function getMissionStatus(mission) {
        return savedStatuses[mission.id] || mission.status || 'available';
      }

      // =====================================================
      // 4. BACKEND-READY GLOBAL HOOK: updateTestKPIs
      // =====================================================
      // TODO: Connect Firebase/API listener to pass live totals here
      function updateTestKPIs({ totalIncome = 0, testsDone = 0, testsPending = null } = {}) {
        const incomeEl = document.getElementById('kpiTestIncome');
        const doneEl = document.getElementById('kpiTestsDone');
        const pendingEl = document.getElementById('kpiTestsPending');

        if (incomeEl) {
          incomeEl.textContent = `$${Number(totalIncome).toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
          })}`;
        }
        if (doneEl) {
          doneEl.textContent = String(Number(testsDone));
        }
        if (pendingEl) {
          const derivedPending = Object.values(savedStatuses).filter(s => s === 'claimed' || s === 'submitted').length;
          pendingEl.textContent = String(testsPending !== null ? Number(testsPending) : derivedPending);
        }
      }

      // =====================================================
      // 5. BACKEND-READY GLOBAL HOOK: renderTestMissions
      // =====================================================
      const missionsGrid = document.getElementById('missionsGrid');
      const emptyState = document.getElementById('emptyState');
      const emptyStateTitle = document.getElementById('emptyStateTitle');
      const emptyStateDesc = document.getElementById('emptyStateDesc');
      const resetFiltersBtn = document.getElementById('resetFiltersBtn');
      const liveMissionCount = document.getElementById('liveMissionCount');

      // TODO: Connect Firebase/API fetch endpoint to populate testMissions and call renderTestMissions()
      function renderTestMissions(missions = testMissions) {
        if (missions !== testMissions) testMissions = missions;

        const availCount = testMissions.filter(m => getMissionStatus(m) === 'available').length;
        const claimedCount = testMissions.filter(m => getMissionStatus(m) === 'claimed').length;
        const submittedCount = testMissions.filter(m => getMissionStatus(m) === 'submitted').length;

        document.getElementById('tabCountAvailable').textContent = `(${availCount})`;
        document.getElementById('tabCountClaimed').textContent = `(${claimedCount})`;
        document.getElementById('tabCountSubmitted').textContent = `(${submittedCount})`;
        liveMissionCount.textContent = `${availCount} ${availCount === 1 ? 'Test' : 'Tests'}`;

        const filtered = testMissions.filter(m => {
          const matchesStatus = getMissionStatus(m) === activeTab;
          const matchesCat = activeCategory === 'All' || m.category === activeCategory;
          const q = searchQuery.trim().toLowerCase();
          const matchesQuery = !q ||
            (m.title || '').toLowerCase().includes(q) ||
            (m.brandName || '').toLowerCase().includes(q) ||
            (m.platform || '').toLowerCase().includes(q);
          return matchesStatus && matchesCat && matchesQuery;
        });

        if (!filtered.length) {
          missionsGrid.innerHTML = '';
          emptyState.classList.remove('hidden');

          const hasFilters = activeCategory !== 'All' || searchQuery.trim().length > 0 || activeTab !== 'available';
          if (testMissions.length > 0 && hasFilters) {
            emptyStateTitle.textContent = 'No test missions match your filters';
            emptyStateDesc.textContent = 'Try clearing your search, switching tabs, or selecting another platform.';
            resetFiltersBtn.classList.remove('hidden');
          } else {
            emptyStateTitle.textContent = 'No app or web tests live right now';
            emptyStateDesc.textContent = 'New QA and usability missions will appear here automatically once published.';
            resetFiltersBtn.classList.add('hidden');
          }
          return;
        }

        emptyState.classList.add('hidden');

        missionsGrid.innerHTML = filtered.map(m => {
          const status = getMissionStatus(m);
          const initials = m.brandInitials || (m.brandName || 'QA').slice(0, 2).toUpperCase();
          const reqs = Array.isArray(m.requirements) ? m.requirements : [];

          let actionBtn = `
            <button type="button" data-open-test="${m.id}" class="rounded-xl bg-[#240859] px-4 py-2 text-xs font-bold text-[#F7C927] transition-transform hover:-translate-y-0.5 dark:bg-[#F7C927] dark:text-[#1D0A45]">
              Start Test
            </button>
          `;
          if (status === 'claimed') {
            actionBtn = `
              <button type="button" data-open-test="${m.id}" class="rounded-xl bg-[#240859] px-4 py-2 text-xs font-bold text-[#F7C927] transition-transform hover:-translate-y-0.5 dark:bg-[#F7C927] dark:text-[#1D0A45]">
                Submit Report
              </button>
            `;
          } else if (status === 'submitted') {
            actionBtn = `<span class="rounded-xl bg-[#10B981]/15 px-3.5 py-2 text-xs font-bold text-[#10B981]">Submitted &check;</span>`;
          }

          return `
            <article class="flex h-full flex-col rounded-3xl border border-[#240859]/12 bg-[#FFF9DC] p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-white/10 dark:bg-[#240859]">
              <!-- Top Meta Row -->
              <div class="flex items-center justify-between gap-2">
                <span class="rounded-full bg-[#240859]/10 px-3 py-1 text-[11px] font-bold text-[#1D0A45] dark:bg-white/10 dark:text-[#F7C927]">
                  ${m.platform || m.category}
                </span>
                <span class="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#240859]/6 px-2.5 py-1 text-[11px] font-bold text-[#3A2A66] tabular-nums dark:bg-white/10 dark:text-[#EAE4FA]">
                  <svg class="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                  ${m.duration || '15 mins'}
                </span>
              </div>

              <!-- Content Zone -->
              <div class="mt-4 flex-1">
                <div class="flex items-center gap-2.5">
                  <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#240859] font-display text-[11px] font-extrabold text-[#F7C927] dark:bg-[#F7C927] dark:text-[#1D0A45]">
                    ${initials}
                  </span>
                  <div class="flex min-w-0 items-center gap-1">
                    <span class="truncate text-xs font-bold text-[#1D0A45] dark:text-white">${m.brandName || 'Partner Product'}</span>
                    <svg class="h-3.5 w-3.5 shrink-0 text-[#10B981]" viewBox="0 0 24 24" fill="currentColor" aria-label="Verified Product">
                      <path d="M12 2 9.2 3.8 5.9 4 4.8 7.1 2.2 9.2l.6 3.3-.6 3.3 2.6 2.1L5.9 21l3.3.2L12 23l2.8-1.8 3.3-.2 1.1-3.1 2.6-2.1-.6-3.3.6-3.3-2.6-2.1L18.1 4l-3.3-.2L12 2Zm-1.1 14.2-3.3-3.3 1.4-1.4 1.9 1.9 4.5-4.5 1.4 1.4-5.9 5.9Z"/>
                    </svg>
                  </div>
                </div>

                <h3 class="line-clamp-2 mt-3 font-display text-lg font-extrabold leading-snug text-[#1D0A45] dark:text-white">
                  ${m.title}
                </h3>
                <p class="line-clamp-2 mt-1.5 text-sm leading-relaxed text-[#3A2A66]/80 dark:text-[#EAE4FA]/75">
                  ${m.scopeSummary || ''}
                </p>

                ${reqs.length ? `
                  <div class="mt-4 flex flex-wrap gap-1.5">
                    ${reqs.map(r => `<span class="rounded-lg bg-white px-2.5 py-1 text-[11px] font-semibold text-[#1D0A45] dark:bg-[#1B0544] dark:text-[#EAE4FA]">${r}</span>`).join('')}
                  </div>
                ` : ''}
              </div>

              <!-- Anchored Footer Dock -->
              <div class="mt-5 flex items-end justify-between gap-3 border-t border-[#240859]/10 pt-4 dark:border-white/10">
                <div>
                  <span class="block text-[10px] font-bold uppercase tracking-widest text-[#3A2A66]/65 dark:text-[#EAE4FA]/60">REWARD</span>
                  <span class="font-display text-2xl font-extrabold tabular-nums text-[#10B981]">$${Number(m.reward || 0).toFixed(2)}</span>
                </div>
                ${actionBtn}
              </div>
            </article>
          `;
        }).join('');

        missionsGrid.querySelectorAll('[data-open-test]').forEach(btn => {
          btn.addEventListener('click', () => openTestModal(btn.dataset.openTest));
        });
      }

      // =====================================================
      // 6. INTERACTIVE TEST REPORT MODAL
      // =====================================================
      const modal = document.getElementById('testReportModal');
      const checklistContainer = document.getElementById('checklistContainer');
      const checklistProgressText = document.getElementById('checklistProgressText');
      const feedbackSummary = document.getElementById('feedbackSummary');
      const feedbackCharCount = document.getElementById('feedbackCharCount');
      const evidenceUrl = document.getElementById('evidenceUrl');
      const submitReportBtn = document.getElementById('submitReportBtn');

      function updateChecklistCounter() {
        const total = activeMission && Array.isArray(activeMission.checklist) ? activeMission.checklist.length : 0;
        const done = checkedSteps.filter(Boolean).length;
        checklistProgressText.textContent = `${done} / ${total} steps done`;
      }

      function updateFeedbackCount() {
        const len = feedbackSummary.value.trim().length;
        feedbackCharCount.textContent = `${len} / 25 min`;
        feedbackCharCount.className = len >= 25
          ? 'text-[11px] font-bold tabular-nums text-[#10B981]'
          : 'text-[11px] font-bold tabular-nums text-[#3A2A66]/70 dark:text-[#EAE4FA]/65';
      }

      function applySeverityUI(val) {
        selectedSeverity = val;
        document.querySelectorAll('.severity-pill').forEach(btn => {
          const isSel = btn.dataset.severity === val;
          btn.setAttribute('aria-checked', String(isSel));
          if (isSel) {
            if (val === 'No Bugs') {
              btn.className = 'severity-pill rounded-full border border-[#10B981] bg-[#10B981]/15 px-4 py-1.5 text-xs font-bold text-[#10B981] ring-1 ring-[#10B981] transition-all';
            } else if (val === 'Minor Issue') {
              btn.className = 'severity-pill rounded-full border border-[#F7C927] bg-[#F7C927]/20 px-4 py-1.5 text-xs font-bold text-[#1D0A45] ring-1 ring-[#F7C927] dark:text-[#F7C927] transition-all';
            } else {
              btn.className = 'severity-pill rounded-full border border-rose-500 bg-rose-500/15 px-4 py-1.5 text-xs font-bold text-rose-600 ring-1 ring-rose-500 dark:text-rose-400 transition-all';
            }
          } else {
            btn.className = 'severity-pill rounded-full border border-[#240859]/15 bg-white px-4 py-1.5 text-xs font-semibold text-[#3A2A66] transition-all dark:border-white/15 dark:bg-[#1B0544] dark:text-[#EAE4FA]';
          }
        });
      }

      function openTestModal(missionId) {
        const mission = testMissions.find(m => m.id === missionId);
        if (!mission) return;

        activeMission = mission;
        if (getMissionStatus(mission) === 'available') {
          savedStatuses[mission.id] = 'claimed';
          localStorage.setItem(STORAGE_STATUS, JSON.stringify(savedStatuses));
          updateTestKPIs();
          renderTestMissions(testMissions);
        }

        const draft = savedDrafts[mission.id] || {};
        document.getElementById('modalBrandName').textContent = mission.brandName || 'Partner Product';
        document.getElementById('modalPlatformBadge').textContent = mission.platform || mission.category;
        document.getElementById('modalRewardPill').textContent = `$${Number(mission.reward || 0).toFixed(2)}`;
        document.getElementById('modalMissionTitle').textContent = mission.title;
        document.getElementById('modalDeviceReq').textContent = `Device: ${mission.deviceReq || 'Any modern browser'}`;

        const targetLink = document.getElementById('modalTargetUrl');
        targetLink.href = mission.targetUrl || '#';

        const steps = Array.isArray(mission.checklist) ? mission.checklist : [];
        checkedSteps = Array.isArray(draft.checkedSteps) && draft.checkedSteps.length === steps.length
          ? draft.checkedSteps
          : steps.map(() => false);

        checklistContainer.innerHTML = steps.length
          ? steps.map((step, idx) => `
              <label class="flex cursor-pointer items-start gap-2.5 rounded-xl bg-white/80 px-3 py-2 text-xs text-[#1D0A45] dark:bg-[#240859] dark:text-[#EAE4FA]">
                <input type="checkbox" data-step-idx="${idx}" ${checkedSteps[idx] ? 'checked' : ''} class="mt-0.5 h-4 w-4 shrink-0 rounded accent-[#240859] dark:accent-[#F7C927]" />
                <span><strong class="mr-1">${idx + 1}.</strong>${step}</span>
              </label>
            `).join('')
          : '<p class="text-xs text-[#3A2A66]/70 dark:text-[#EAE4FA]/65">No checklist steps specified.</p>';

        checklistContainer.querySelectorAll('[data-step-idx]').forEach(cb => {
          cb.addEventListener('change', () => {
            checkedSteps[Number(cb.dataset.stepIdx)] = cb.checked;
            updateChecklistCounter();
          });
        });

        applySeverityUI(draft.severity || 'No Bugs');
        feedbackSummary.value = draft.notes || '';
        evidenceUrl.value = draft.link || '';
        clearEvidenceFile();
        updateChecklistCounter();
        updateFeedbackCount();

        modal.classList.remove('hidden');
        modal.classList.add('flex');
      }

      function closeTestModal() {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
        activeMission = null;
      }

      document.getElementById('closeTestModalBtn').addEventListener('click', closeTestModal);
      modal.addEventListener('click', (e) => { if (e.target === modal) closeTestModal(); });

      // Collapsible brief toggle
      const toggleBriefBtn = document.getElementById('toggleBriefBtn');
      const briefBody = document.getElementById('briefBody');
      const briefChevron = document.getElementById('briefChevron');
      toggleBriefBtn.addEventListener('click', () => {
        const hidden = briefBody.classList.toggle('hidden');
        toggleBriefBtn.setAttribute('aria-expanded', String(!hidden));
        briefChevron.classList.toggle('rotate-180', hidden);
      });

      document.querySelectorAll('.severity-pill').forEach(btn => {
        btn.addEventListener('click', () => applySeverityUI(btn.dataset.severity));
      });

      feedbackSummary.addEventListener('input', updateFeedbackCount);

      // Evidence Drag & Drop Upload
      const dropzone = document.getElementById('evidenceDropzone');
      const fileInput = document.getElementById('evidenceFileInput');
      const previewPill = document.getElementById('evidencePreviewPill');
      const fileNameEl = document.getElementById('evidenceFileName');

      function clearEvidenceFile() {
        attachedEvidenceFile = null;
        fileInput.value = '';
        previewPill.classList.add('hidden');
        previewPill.classList.remove('flex');
      }

      function handleEvidenceFile(file) {
        if (!file) return;
        const allowed = ['png', 'jpg', 'jpeg', 'pdf'];
        const ext = file.name.split('.').pop().toLowerCase();
        if (!allowed.includes(ext)) {
          showToast('Use .png, .jpg, or .pdf evidence files.', 'error');
          return;
        }
        if (file.size > 10 * 1024 * 1024) {
          showToast('File exceeds the 10MB limit.', 'error');
          return;
        }
        attachedEvidenceFile = file;
        fileNameEl.textContent = `${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)`;
        previewPill.classList.remove('hidden');
        previewPill.classList.add('flex');
      }

      dropzone.addEventListener('click', () => fileInput.click());
      dropzone.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInput.click(); }
      });
      fileInput.addEventListener('change', (e) => handleEvidenceFile(e.target.files[0]));
      ['dragenter', 'dragover'].forEach(ev => dropzone.addEventListener(ev, (e) => { e.preventDefault(); dropzone.classList.add('is-dragover'); }));
      ['dragleave', 'drop'].forEach(ev => dropzone.addEventListener(ev, (e) => { e.preventDefault(); dropzone.classList.remove('is-dragover'); }));
      dropzone.addEventListener('drop', (e) => handleEvidenceFile(e.dataTransfer.files[0]));
      document.getElementById('removeEvidenceBtn').addEventListener('click', clearEvidenceFile);

      // Save Progress (persisted under vexagigs_test_drafts)
      document.getElementById('saveProgressBtn').addEventListener('click', () => {
        if (!activeMission) return;
        savedDrafts[activeMission.id] = {
          checkedSteps,
          severity: selectedSeverity,
          notes: feedbackSummary.value,
          link: evidenceUrl.value
        };
        localStorage.setItem(STORAGE_DRAFTS, JSON.stringify(savedDrafts));
        // TODO: Connect Firebase/API draft sync endpoint here
        showToast('Progress saved locally!');
      });

      // Submit Test Report
      submitReportBtn.addEventListener('click', () => {
        if (!activeMission) return;
        if (feedbackSummary.value.trim().length < 25) {
          showToast('Please write at least 25 characters in your feedback summary.', 'error');
          feedbackSummary.focus();
          return;
        }

        submitReportBtn.disabled = true;
        submitReportBtn.innerHTML = `<span class="spinner h-4 w-4 rounded-full border-2 border-current border-t-transparent"></span><span>Submitting...</span>`;

        // TODO: Connect Firebase/API screenshot upload & report submission endpoint here
        setTimeout(() => {
          savedDrafts[activeMission.id] = {
            checkedSteps,
            severity: selectedSeverity,
            notes: feedbackSummary.value,
            link: evidenceUrl.value
          };
          savedStatuses[activeMission.id] = 'submitted';
          localStorage.setItem(STORAGE_DRAFTS, JSON.stringify(savedDrafts));
          localStorage.setItem(STORAGE_STATUS, JSON.stringify(savedStatuses));

          submitReportBtn.disabled = false;
          submitReportBtn.innerHTML = `<span>Submit Test Report &rarr;</span>`;
          closeTestModal();
          updateTestKPIs();
          renderTestMissions(testMissions);
          showToast('QA report submitted for review!');
        }, 700);
      });

      // =====================================================
      // 7. FILTERS, SEARCH & KEYBOARD ACCESSIBILITY
      // =====================================================
      document.querySelectorAll('.status-tab').forEach(tab => {
        tab.addEventListener('click', () => {
          activeTab = tab.dataset.statusTab;
          document.querySelectorAll('.status-tab').forEach(t => {
            const selected = t === tab;
            t.setAttribute('aria-selected', String(selected));
            t.className = selected
              ? 'status-tab whitespace-nowrap rounded-xl bg-[#240859] px-4 py-2 text-xs font-bold text-[#F7C927] transition-all dark:bg-[#F7C927] dark:text-[#1D0A45]'
              : 'status-tab whitespace-nowrap rounded-xl px-4 py-2 text-xs font-semibold text-[#3A2A66] transition-all hover:text-[#1D0A45] dark:text-[#EAE4FA]/80 dark:hover:text-white';
          });
          renderTestMissions(testMissions);
        });
      });

      document.querySelectorAll('.cat-pill').forEach(pill => {
        pill.addEventListener('click', () => {
          activeCategory = pill.dataset.category;
          document.querySelectorAll('.cat-pill').forEach(p => {
            const selected = p === pill;
            p.className = selected
              ? 'cat-pill shrink-0 whitespace-nowrap rounded-full bg-[#240859] px-4 py-1.5 text-xs font-bold text-[#F7C927] transition-all dark:bg-[#F7C927] dark:text-[#1D0A45]'
              : 'cat-pill shrink-0 whitespace-nowrap rounded-full border border-[#240859]/12 bg-white px-4 py-1.5 text-xs font-semibold text-[#3A2A66] transition-all hover:border-[#240859]/30 dark:border-white/10 dark:bg-[#1B0544] dark:text-[#EAE4FA]/85 dark:hover:border-white/25';
          });
          renderTestMissions(testMissions);
        });
      });

      document.getElementById('searchInput').addEventListener('input', (e) => {
        searchQuery = e.target.value;
        renderTestMissions(testMissions);
      });

      resetFiltersBtn.addEventListener('click', () => {
        activeTab = 'available';
        activeCategory = 'All';
        searchQuery = '';
        document.getElementById('searchInput').value = '';
        document.querySelector('[data-status-tab="available"]').click();
        document.querySelector('[data-category="All"]').click();
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          closeTestModal();
          closeDrawer();
        }
      });

      // Expose Backend-Ready Global Hooks
      window.renderTestMissions = renderTestMissions;
      window.openTestModal = openTestModal;
      window.updateTestKPIs = updateTestKPIs;

      // Initial clean empty-state render
      updateTestKPIs({ totalIncome: 0, testsDone: 0, testsPending: 0 });
      renderTestMissions(testMissions);
    });
