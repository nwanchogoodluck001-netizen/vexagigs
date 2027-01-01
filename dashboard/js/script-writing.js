
    /**
     * Backend-ready script briefs array.
     * Kept strictly EMPTY by default (zero hardcoded demo briefs or fake balances).
     *
     * Expected brief shape when fetched from Firebase / REST API:
     * {
     *   id: string,
     *   title: string,
     *   brand: string,
     *   niche: string,
     *   category: 'YouTube Long-Form' | 'TikTok / Reels' | 'Product Ads' | 'Explainer' | 'Podcast',
     *   format: string,
     *   summary: string,
     *   duration: string,
     *   targetWords: number,
     *   tone: string,
     *   payout: number,
     *   hoursLeft: number,
     *   hookRequirement: string,
     *   talkingPoints: string[],
     *   status?: 'open' | 'progress' | 'submitted'
     * }
     */
    const scriptBriefs = [];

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
      // 3. LOCALSTORAGE PERSISTENCE & STATE
      // =====================================================
      const STORAGE_DRAFTS = 'vexagigs_script_drafts';
      const STORAGE_STATUS = 'vexagigs_script_statuses';

      let savedDrafts = JSON.parse(localStorage.getItem(STORAGE_DRAFTS) || '{}');
      let savedStatuses = JSON.parse(localStorage.getItem(STORAGE_STATUS) || '{}');

      let activeTab = 'open';
      let activeCategory = 'All';
      let searchQuery = '';
      let activeBriefId = null;

      function getBriefStatus(brief) {
        return savedStatuses[brief.id] || brief.status || 'open';
      }

      function countWords(text) {
        const trimmed = (text || '').trim();
        return trimmed ? trimmed.split(/\s+/).length : 0;
      }

      function formatSpokenTime(words) {
        const totalSeconds = Math.round((words / 150) * 60);
        const mins = Math.floor(totalSeconds / 60);
        const secs = totalSeconds % 60;
        return `${mins}:${String(secs).padStart(2, '0')}`;
      }

      // =====================================================
      // 4. BACKEND-READY GLOBAL HOOK: updateScriptKPIs
      // =====================================================
      function updateScriptKPIs({ totalIncome = 0, scriptsDone = 0, scriptsPending = null } = {}) {
        const incomeEl = document.getElementById('kpiScriptIncome');
        const doneEl = document.getElementById('kpiScriptsDone');
        const pendingEl = document.getElementById('kpiScriptsPending');

        if (incomeEl) {
          incomeEl.textContent = `$${Number(totalIncome).toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
          })}`;
        }
        if (doneEl) {
          doneEl.textContent = String(Number(scriptsDone));
        }
        if (pendingEl) {
          const derivedPending = Object.values(savedStatuses).filter(s => s === 'progress' || s === 'submitted').length;
          pendingEl.textContent = String(scriptsPending !== null ? Number(scriptsPending) : derivedPending);
        }
      }

      // =====================================================
      // 5. BACKEND-READY GLOBAL HOOK: renderBriefs
      // =====================================================
      const briefsGrid = document.getElementById('briefsGrid');
      const emptyState = document.getElementById('emptyState');
      const emptyStateTitle = document.getElementById('emptyStateTitle');
      const emptyStateDesc = document.getElementById('emptyStateDesc');
      const resetFiltersBtn = document.getElementById('resetFiltersBtn');
      const liveBriefCount = document.getElementById('liveBriefCount');

      function renderBriefs(briefs = scriptBriefs) {
        // Tab counts
        const openCount = briefs.filter(b => getBriefStatus(b) === 'open').length;
        const progressCount = briefs.filter(b => getBriefStatus(b) === 'progress').length;
        const submittedCount = briefs.filter(b => getBriefStatus(b) === 'submitted').length;

        document.getElementById('tabCountOpen').textContent = `(${openCount})`;
        document.getElementById('tabCountProgress').textContent = `(${progressCount})`;
        document.getElementById('tabCountSubmitted').textContent = `(${submittedCount})`;
        liveBriefCount.textContent = `${openCount} ${openCount === 1 ? 'Brief' : 'Briefs'}`;

        // Apply active filters
        const filtered = briefs.filter(b => {
          const matchesStatus = getBriefStatus(b) === activeTab;
          const matchesCategory = activeCategory === 'All' || b.category === activeCategory;
          const q = searchQuery.trim().toLowerCase();
          const matchesSearch = !q ||
            (b.title || '').toLowerCase().includes(q) ||
            (b.brand || '').toLowerCase().includes(q) ||
            (b.niche || '').toLowerCase().includes(q);
          return matchesStatus && matchesCategory && matchesSearch;
        });

        if (!filtered.length) {
          briefsGrid.innerHTML = '';
          emptyState.classList.remove('hidden');

          const hasFilters = activeCategory !== 'All' || searchQuery.trim().length > 0 || activeTab !== 'open';
          if (briefs.length > 0 && hasFilters) {
            emptyStateTitle.textContent = 'No briefs match your current filters';
            emptyStateDesc.textContent = 'Try clearing your search, switching tabs, or choosing another category.';
            resetFiltersBtn.classList.remove('hidden');
          } else {
            emptyStateTitle.textContent = 'No script briefs available right now';
            emptyStateDesc.textContent = 'New client script assignments will appear here once published.';
            resetFiltersBtn.classList.add('hidden');
          }
          return;
        }

        emptyState.classList.add('hidden');

        briefsGrid.innerHTML = filtered.map(b => {
          const status = getBriefStatus(b);
          const isUrgent = Number(b.hoursLeft || 48) < 24;
          const timerClass = isUrgent
            ? 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30'
            : 'bg-[#240859]/6 text-[#3A2A66] dark:bg-white/10 dark:text-[#EAE4FA]';
          const btnLabel = status === 'open' ? 'Claim Brief' : status === 'progress' ? 'Open Editor' : 'View Script';

          return `
            <article class="flex h-full flex-col rounded-3xl border border-[#240859]/12 bg-[#FFF9DC] p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#240859]/25 hover:shadow-md dark:border-white/10 dark:bg-[#240859] dark:hover:border-white/25">
              <!-- Top Meta Row -->
              <div class="flex items-center justify-between gap-2">
                <span class="rounded-full bg-[#240859]/10 px-3 py-1 text-[11px] font-bold text-[#1D0A45] dark:bg-white/10 dark:text-[#F7C927]">
                  ${b.format || b.category}
                </span>
                <span class="inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold tabular-nums ${timerClass}">
                  <svg class="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                  ${b.hoursLeft || 48}h left
                </span>
              </div>

              <!-- Title & Summary -->
              <div class="mt-4 flex-1">
                <h3 class="line-clamp-2 font-display text-lg font-extrabold leading-snug text-[#1D0A45] dark:text-white">
                  ${b.title}
                </h3>
                <p class="line-clamp-2 mt-2 text-sm leading-relaxed text-[#3A2A66]/80 dark:text-[#EAE4FA]/75">
                  ${b.summary || ''}
                </p>

                <!-- Specs Strip -->
                <div class="mt-4 flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                  <span class="rounded-lg bg-white px-2.5 py-1 text-[#1D0A45] dark:bg-[#1B0544] dark:text-[#EAE4FA]">${b.duration || '60s'}</span>
                  <span class="rounded-lg bg-white px-2.5 py-1 text-[#1D0A45] tabular-nums dark:bg-[#1B0544] dark:text-[#EAE4FA]">${b.targetWords || 150} words</span>
                  <span class="rounded-lg bg-[#9E7CF4]/20 px-2.5 py-1 text-[#240859] dark:text-[#C4B5FD]">${b.tone || 'Engaging'}</span>
                </div>
              </div>

              <!-- Anchored Footer -->
              <div class="mt-5 flex items-end justify-between gap-3 border-t border-[#240859]/10 pt-4 dark:border-white/10">
                <div>
                  <span class="block text-[10px] font-bold uppercase tracking-widest text-[#3A2A66]/65 dark:text-[#EAE4FA]/60">PAYOUT</span>
                  <span class="font-display text-2xl font-extrabold tabular-nums text-[#10B981]">$${Number(b.payout || 0).toFixed(2)}</span>
                </div>
                <button
                  type="button"
                  data-open-editor="${b.id}"
                  class="rounded-xl bg-[#240859] px-4 py-2 text-xs font-bold text-[#F7C927] transition-transform hover:-translate-y-0.5 dark:bg-[#F7C927] dark:text-[#1D0A45]"
                >
                  ${btnLabel}
                </button>
              </div>
            </article>
          `;
        }).join('');

        briefsGrid.querySelectorAll('[data-open-editor]').forEach(btn => {
          btn.addEventListener('click', () => openScriptEditor(btn.dataset.openEditor));
        });
      }

      // =====================================================
      // 6. INTERACTIVE SCRIPT EDITOR MODAL
      // =====================================================
      const editorModal = document.getElementById('scriptEditorModal');
      const scriptTextarea = document.getElementById('scriptTextarea');
      const editorTelemetry = document.getElementById('editorTelemetry');
      const editorTargetStatus = document.getElementById('editorTargetStatus');
      const submitScriptBtn = document.getElementById('submitScriptBtn');

      function updateTelemetry() {
        const text = scriptTextarea.value;
        const words = countWords(text);
        const chars = text.length;
        const spoken = formatSpokenTime(words);
        editorTelemetry.textContent = `${words} ${words === 1 ? 'word' : 'words'} • ${chars} chars • ~${spoken} spoken`;

        const brief = scriptBriefs.find(b => b.id === activeBriefId);
        const minWords = brief ? Math.max(25, Number(brief.minWords || Math.floor((brief.targetWords || 100) * 0.5))) : 25;
        if (words >= minWords) {
          editorTargetStatus.textContent = `Minimum met (${minWords} words)`;
          editorTargetStatus.className = 'text-[11px] font-bold text-[#10B981]';
        } else {
          editorTargetStatus.textContent = `${minWords - words} more words to meet minimum`;
          editorTargetStatus.className = 'text-[11px] font-bold text-[#9E7CF4]';
        }
      }

      function openScriptEditor(briefId) {
        const brief = scriptBriefs.find(b => b.id === briefId);
        if (!brief) return;

        activeBriefId = brief.id;
        // Mark as claimed / in progress when opened if currently open
        if (getBriefStatus(brief) === 'open') {
          savedStatuses[brief.id] = 'progress';
          localStorage.setItem(STORAGE_STATUS, JSON.stringify(savedStatuses));
          updateScriptKPIs();
          renderBriefs(scriptBriefs);
        }

        document.getElementById('editorFormatBadge').textContent = brief.format || brief.category;
        document.getElementById('editorPayoutBadge').textContent = `$${Number(brief.payout || 0).toFixed(2)}`;
        document.getElementById('editorBriefTitle').textContent = brief.title;
        document.getElementById('editorToneChip').textContent = `Tone: ${brief.tone || 'Engaging'}`;
        document.getElementById('editorDurationChip').textContent = `Duration: ${brief.duration || '60s'}`;
        const minWords = Math.max(25, Number(brief.minWords || Math.floor((brief.targetWords || 100) * 0.5)));
        document.getElementById('editorMinWordsChip').textContent = `Min Words: ${minWords}`;
        document.getElementById('editorHookReq').textContent = brief.hookRequirement || brief.summary || '';

        const pointsEl = document.getElementById('editorTalkingPoints');
        const points = Array.isArray(brief.talkingPoints) ? brief.talkingPoints : [];
        pointsEl.innerHTML = points.map(p => `<li>${p}</li>`).join('');

        scriptTextarea.value = savedDrafts[brief.id] || '';
        updateTelemetry();

        editorModal.classList.remove('hidden');
        editorModal.classList.add('flex');
        scriptTextarea.focus();
      }

      function closeScriptEditor() {
        editorModal.classList.add('hidden');
        editorModal.classList.remove('flex');
        activeBriefId = null;
      }

      document.getElementById('closeEditorBtn').addEventListener('click', closeScriptEditor);
      editorModal.addEventListener('click', (e) => { if (e.target === editorModal) closeScriptEditor(); });

      // Collapsible brief reference bar
      const toggleBriefRefBtn = document.getElementById('toggleBriefRefBtn');
      const briefRefContent = document.getElementById('briefRefContent');
      const briefRefChevron = document.getElementById('briefRefChevron');
      toggleBriefRefBtn.addEventListener('click', () => {
        const isHidden = briefRefContent.classList.toggle('hidden');
        toggleBriefRefBtn.setAttribute('aria-expanded', String(!isHidden));
        briefRefChevron.classList.toggle('rotate-180', isHidden);
      });

      // Quick structure insert chips (inserts at cursor position)
      document.querySelectorAll('.insert-chip').forEach(chip => {
        chip.addEventListener('click', () => {
          const marker = chip.dataset.insert.replace(/\\n/g, '\n');
          const start = scriptTextarea.selectionStart;
          const end = scriptTextarea.selectionEnd;
          const value = scriptTextarea.value;
          scriptTextarea.value = value.slice(0, start) + marker + value.slice(end);
          const nextPos = start + marker.length;
          scriptTextarea.selectionStart = scriptTextarea.selectionEnd = nextPos;
          scriptTextarea.focus();
          updateTelemetry();
        });
      });

      scriptTextarea.addEventListener('input', updateTelemetry);

      // Save Draft (persisted under vexagigs_script_drafts)
      document.getElementById('saveDraftBtn').addEventListener('click', () => {
        if (!activeBriefId) return;
        savedDrafts[activeBriefId] = scriptTextarea.value;
        localStorage.setItem(STORAGE_DRAFTS, JSON.stringify(savedDrafts));
        // TODO: Connect Firebase/API draft sync endpoint here
        showToast('Draft saved locally!');
      });

      // Submit Script
      submitScriptBtn.addEventListener('click', () => {
        if (!activeBriefId) return;
        const brief = scriptBriefs.find(b => b.id === activeBriefId);
        const minWords = brief ? Math.max(25, Number(brief.minWords || Math.floor((brief.targetWords || 100) * 0.5))) : 25;
        const words = countWords(scriptTextarea.value);

        if (words < minWords) {
          showToast(`Please write at least ${minWords} words before submitting.`, 'error');
          scriptTextarea.focus();
          return;
        }

        submitScriptBtn.disabled = true;
        submitScriptBtn.innerHTML = `<span class="spinner h-4 w-4 rounded-full border-2 border-current border-t-transparent"></span><span>Submitting...</span>`;

        // TODO: Connect Firebase/API final script submission endpoint here
        setTimeout(() => {
          savedDrafts[activeBriefId] = scriptTextarea.value;
          savedStatuses[activeBriefId] = 'submitted';
          localStorage.setItem(STORAGE_DRAFTS, JSON.stringify(savedDrafts));
          localStorage.setItem(STORAGE_STATUS, JSON.stringify(savedStatuses));

          submitScriptBtn.disabled = false;
          submitScriptBtn.innerHTML = `<span>Submit Script &rarr;</span>`;
          closeScriptEditor();
          updateScriptKPIs();
          renderBriefs(scriptBriefs);
          showToast('Script submitted for editorial review!');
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
          renderBriefs(scriptBriefs);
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
          renderBriefs(scriptBriefs);
        });
      });

      document.getElementById('searchInput').addEventListener('input', (e) => {
        searchQuery = e.target.value;
        renderBriefs(scriptBriefs);
      });

      resetFiltersBtn.addEventListener('click', () => {
        activeTab = 'open';
        activeCategory = 'All';
        searchQuery = '';
        document.getElementById('searchInput').value = '';
        document.querySelector('[data-status-tab="open"]').click();
        document.querySelector('[data-category="All"]').click();
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          closeScriptEditor();
          closeDrawer();
        }
      });

      // Expose Backend-Ready Global Hooks
      // TODO: Connect Firebase/API fetch endpoint to populate scriptBriefs and call renderBriefs()
      window.renderBriefs = renderBriefs;
      window.openScriptEditor = openScriptEditor;
      window.updateScriptKPIs = updateScriptKPIs;

      // Initial clean empty-state render
      updateScriptKPIs({ totalIncome: 0, scriptsDone: 0, scriptsPending: 0 });
      renderBriefs(scriptBriefs);
    });
