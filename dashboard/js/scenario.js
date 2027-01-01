
    /**
     * Backend-ready ScenarioX threads array.
     * Kept intentionally empty by default so NO fake/demo conversations appear.
     *
     * Expected thread shape when loaded from Firebase / REST API:
     * {
     *   id: string,
     *   clientName: string,
     *   initials: string,
     *   topic: string,
     *   tone: string,
     *   sla: string,
     *   reward: number,
     *   status: 'Open' | 'In Review' | 'Completed',
     *   workflow: 'draft' | 'submitted' | 'approved',
     *   messages: Array<{ sender: 'client' | 'user', text: string, timestamp: string }>
     * }
     */
    const scenarioThreads = [];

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

      // Mobile Drawer & Header Dropdowns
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
      const profileBtn = document.getElementById('profileBtn');
      const profileDropdown = document.getElementById('profileDropdown');

      notifBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        profileDropdown.classList.add('hidden');
        const hidden = notifDropdown.classList.toggle('hidden');
        notifBtn.setAttribute('aria-expanded', String(!hidden));
      });
      profileBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        notifDropdown.classList.add('hidden');
        const hidden = profileDropdown.classList.toggle('hidden');
        profileBtn.setAttribute('aria-expanded', String(!hidden));
      });
      document.addEventListener('click', () => {
        notifDropdown.classList.add('hidden');
        profileDropdown.classList.add('hidden');
        notifBtn.setAttribute('aria-expanded', 'false');
        profileBtn.setAttribute('aria-expanded', 'false');
      });

      // =====================================================
      // 2. TOAST HELPER
      // =====================================================
      const toastContainer = document.getElementById('toastContainer');
      function showToast(message, tone = 'success') {
        const toast = document.createElement('div');
        const dot = tone === 'success' ? 'bg-[#10B981]' : tone === 'error' ? 'bg-rose-500' : 'bg-[#F7C927]';
        toast.className = 'toast-in surface-elevated flex items-center gap-2.5 rounded-2xl px-4 py-3 text-xs font-bold shadow-xl';
        toast.style.color = 'var(--text-primary)';
        toast.innerHTML = `<span class="h-2.5 w-2.5 shrink-0 rounded-full ${dot}"></span><span>${message}</span>`;
        toastContainer.appendChild(toast);
        setTimeout(() => {
          toast.style.opacity = '0';
          toast.style.transition = 'opacity 0.25s ease';
          setTimeout(() => toast.remove(), 260);
        }, 3200);
      }

      // =====================================================
      // 3. SCENARIOX WORKSPACE STATE & DOM REFS
      // =====================================================
      let activeFilter = 'All';
      let searchQuery = '';
      let selectedThreadId = null;

      const queuePane = document.getElementById('scenarioQueuePane');
      const chatPane = document.getElementById('scenarioChatPane');
      const queueListEl = document.getElementById('scenarioQueueList');
      const headerQueueCount = document.getElementById('headerQueueCount');
      const sidebarQueueCount = document.getElementById('sidebarQueueCount');
      const threadAvatar = document.getElementById('threadAvatar');
      const threadClientName = document.getElementById('threadClientName');
      const threadStatusPill = document.getElementById('threadStatusPill');
      const threadMeta = document.getElementById('threadMeta');
      const threadReward = document.getElementById('threadReward');
      const chatViewport = document.getElementById('chatViewport');
      const replyForm = document.getElementById('replyComposerForm');
      const replyTextarea = document.getElementById('replyTextarea');
      const charCounter = document.getElementById('charCounter');
      const submitReplyBtn = document.getElementById('submitReplyBtn');
      const wfMetaScore = document.getElementById('wfMetaScore');

      function updateWorkflowStrip(stage = 'none') {
        const steps = {
          draft: document.getElementById('wfStepDraft'),
          submitted: document.getElementById('wfStepReview'),
          approved: document.getElementById('wfStepApproved')
        };
        Object.values(steps).forEach(el => {
          el.style.backgroundColor = 'transparent';
          el.style.color = 'var(--text-muted)';
        });
        if (stage === 'draft') {
          steps.draft.style.backgroundColor = 'rgba(247, 201, 39, 0.22)';
          steps.draft.style.color = 'var(--text-primary)';
        } else if (stage === 'submitted') {
          steps.submitted.style.backgroundColor = 'rgba(158, 124, 244, 0.22)';
          steps.submitted.style.color = 'var(--text-primary)';
        } else if (stage === 'approved') {
          steps.approved.style.backgroundColor = 'rgba(16, 185, 129, 0.18)';
          steps.approved.style.color = '#10B981';
        }
      }

      function updateComposerState() {
        const len = replyTextarea.value.trim().length;
        charCounter.textContent = `${len} / 25 min`;
        wfMetaScore.textContent = `${len} chars`;
        const meetsMin = len >= 25;
        charCounter.style.color = meetsMin ? '#10B981' : 'var(--text-muted)';
        submitReplyBtn.disabled = !selectedThreadId || !meetsMin;
      }

      // Auto-expand textarea
      replyTextarea.addEventListener('input', () => {
        replyTextarea.style.height = 'auto';
        replyTextarea.style.height = `${Math.min(replyTextarea.scrollHeight, 144)}px`;
        updateComposerState();
      });

      // Quick-insert tone helper chips
      document.querySelectorAll('.snippet-chip').forEach(chip => {
        chip.addEventListener('click', () => {
          const snippet = chip.dataset.snippet || '';
          const current = replyTextarea.value;
          replyTextarea.value = current && !current.endsWith(' ') ? `${current} ${snippet}` : `${current}${snippet}`;
          replyTextarea.focus();
          replyTextarea.dispatchEvent(new Event('input'));
        });
      });

      // Status pill helper
      function styleStatusPill(status) {
        if (status === 'Completed' || status === 'Approved') {
          return 'bg-[#10B981]/15 text-[#10B981]';
        }
        if (status === 'In Review') {
          return 'bg-[#9E7CF4]/20 text-[#9E7CF4]';
        }
        return 'bg-[#F7C927]/20 text-[#1D0A45] dark:text-[#F7C927]';
      }

      /**
       * Global Hook: Updates the two ScenarioX KPI Cards.
       * @param {{ totalIncome?: number, totalDone?: number }} stats
       */
      window.updateScenarioKPIs = function ({ totalIncome = 0, totalDone = 0 } = {}) {
        const incomeEl = document.getElementById('kpiScenarioIncome');
        const doneEl = document.getElementById('kpiScenarioDone');
        if (incomeEl) {
          incomeEl.textContent = `$${Number(totalIncome).toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
          })}`;
        }
        if (doneEl) {
          doneEl.textContent = String(Number(totalDone));
        }
      };

      /**
       * Global Hook: Renders the ScenarioX chat queue list.
       * @param {Array} threads
       */
      window.renderQueue = function (threads = scenarioThreads) {
        const filtered = threads.filter(t => {
          const matchesStatus = activeFilter === 'All' || t.status === activeFilter;
          const q = searchQuery.trim().toLowerCase();
          const matchesSearch = !q ||
            (t.clientName || '').toLowerCase().includes(q) ||
            (t.topic || '').toLowerCase().includes(q);
          return matchesStatus && matchesSearch;
        });

        const countText = `${threads.length} ${threads.length === 1 ? 'Thread' : 'Threads'}`;
        headerQueueCount.textContent = countText;
        sidebarQueueCount.textContent = countText;

        if (!filtered.length) {
          queueListEl.innerHTML = `
            <div class="flex h-full min-h-[200px] flex-col items-center justify-center px-4 py-10 text-center">
              <div class="flex h-12 w-12 items-center justify-center rounded-2xl" style="background-color: var(--hover-bg); color: var(--text-primary);">
                <svg class="h-6 w-6 opacity-75" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
              </div>
              <p class="mt-3 font-display text-sm font-bold" style="color: var(--text-primary);">No scenarios assigned yet</p>
              <p class="mt-1 text-xs leading-relaxed" style="color: var(--text-muted);">
                New client chat questions will appear here automatically once live.
              </p>
            </div>
          `;
          return;
        }

        queueListEl.innerHTML = filtered.map(t => {
          const isSelected = t.id === selectedThreadId;
          const dotColor = t.status === 'Completed' ? 'bg-[#10B981]' : t.status === 'In Review' ? 'bg-[#9E7CF4]' : 'bg-[#F7C927]';
          return `
            <button
              type="button"
              data-thread-id="${t.id}"
              class="queue-item w-full rounded-2xl p-3 text-left ${isSelected ? 'is-selected' : ''}"
            >
              <div class="flex items-start justify-between gap-2.5">
                <div class="flex min-w-0 items-center gap-2.5">
                  <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#240859] font-display text-[11px] font-extrabold text-[#F7C927]">
                    ${t.initials || (t.clientName || 'SX').slice(0, 2).toUpperCase()}
                  </div>
                  <div class="min-w-0">
                    <div class="flex items-center gap-1.5">
                      <span class="h-1.5 w-1.5 shrink-0 rounded-full ${dotColor}"></span>
                      <span class="truncate font-display text-xs font-bold" style="color: var(--text-primary);">${t.clientName}</span>
                    </div>
                    <p class="truncate text-[11px]" style="color: var(--text-muted);">${t.topic || 'Chat Question'}</p>
                  </div>
                </div>
                <div class="shrink-0 text-right">
                  <span class="block font-display text-xs font-extrabold tabular-nums" style="color: var(--payout-color);">$${Number(t.reward || 0).toFixed(2)}</span>
                  <span class="mt-0.5 inline-block rounded-md px-1.5 py-0.5 text-[10px] font-semibold" style="background-color: var(--hover-bg); color: var(--text-muted);">${t.sla || '24h SLA'}</span>
                </div>
              </div>
            </button>
          `;
        }).join('');

        queueListEl.querySelectorAll('[data-thread-id]').forEach(btn => {
          btn.addEventListener('click', () => window.selectThread(btn.dataset.threadId));
        });
      };

      /**
       * Global Hook: Selects a thread and renders its header, workflow state, and messages.
       * @param {string} threadId
       */
      window.selectThread = function (threadId) {
        const thread = scenarioThreads.find(t => t.id === threadId);
        if (!thread) return;

        selectedThreadId = thread.id;
        window.renderQueue(scenarioThreads);

        threadAvatar.textContent = thread.initials || (thread.clientName || 'SX').slice(0, 2).toUpperCase();
        threadClientName.textContent = thread.clientName;
        threadMeta.textContent = `${thread.topic || 'Chat Question'} • Tone: ${thread.tone || 'Helpful'}`;
        threadReward.textContent = `$${Number(thread.reward || 0).toFixed(2)}`;

        threadStatusPill.textContent = thread.status;
        threadStatusPill.className = `shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${styleStatusPill(thread.status)}`;
        threadStatusPill.classList.remove('hidden');

        updateWorkflowStrip(thread.workflow || 'draft');

        const messages = Array.isArray(thread.messages) ? thread.messages : [];
        chatViewport.innerHTML = messages.map(m => {
          const isUser = m.sender === 'user';
          if (isUser) {
            return `
              <div class="flex justify-end">
                <div class="max-w-[82%] rounded-2xl rounded-br-md bg-[#240859] px-4 py-3 text-white shadow-md">
                  <p class="text-sm leading-relaxed">${m.text}</p>
                  <span class="mt-1.5 block text-right text-[10px] text-white/65 tabular-nums">${m.timestamp || ''}</span>
                </div>
              </div>
            `;
          }
          return `
            <div class="flex justify-start">
              <div class="surface-elevated max-w-[82%] rounded-2xl rounded-bl-md px-4 py-3 shadow-sm">
                <p class="text-sm leading-relaxed" style="color: var(--text-primary);">${m.text}</p>
                <span class="mt-1.5 block text-[10px] tabular-nums" style="color: var(--text-muted);">${m.timestamp || ''}</span>
              </div>
            </div>
          `;
        }).join('');
        chatViewport.scrollTop = chatViewport.scrollHeight;

        // On mobile, smoothly scroll the chat pane into view when a thread is selected
        if (window.innerWidth < 1024 && chatPane) {
          chatPane.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }

        updateComposerState();
      };

      // Mobile Back to Queue toggle (scrolls cleanly back up to queue)
      document.getElementById('backToQueueBtn').addEventListener('click', () => {
        if (queuePane) {
          queuePane.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });

      // Queue filter pills
      document.querySelectorAll('.queue-filter').forEach(btn => {
        btn.addEventListener('click', () => {
          activeFilter = btn.dataset.queueFilter;
          document.querySelectorAll('.queue-filter').forEach(b => {
            const isSel = b === btn;
            b.setAttribute('aria-selected', String(isSel));
            if (isSel) {
              b.style.backgroundColor = 'var(--bg-pill-active)';
              b.style.color = 'var(--text-pill-active)';
              b.classList.remove('surface-elevated', 'font-semibold');
              b.classList.add('font-bold');
            } else {
              b.style.backgroundColor = 'var(--bg-surface-elevated)';
              b.style.color = 'var(--text-secondary)';
              b.classList.add('surface-elevated', 'font-semibold');
              b.classList.remove('font-bold');
            }
          });
          window.renderQueue(scenarioThreads);
        });
      });

      // Queue search
      document.getElementById('queueSearchInput').addEventListener('input', (e) => {
        searchQuery = e.target.value;
        window.renderQueue(scenarioThreads);
      });

      // Reply Submission Handler
      replyForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = replyTextarea.value.trim();

        if (!selectedThreadId) {
          showToast('Select a chat scenario from the queue first.', 'error');
          return;
        }
        if (text.length < 25) {
          showToast('Reply must be at least 25 characters.', 'error');
          return;
        }

        submitReplyBtn.disabled = true;
        submitReplyBtn.innerHTML = `<span class="spinner h-4 w-4 rounded-full border-2 border-current border-t-transparent"></span><span>Submitting...</span>`;

        // TODO: Connect Firebase / REST API submit endpoint here
        setTimeout(() => {
          const thread = scenarioThreads.find(t => t.id === selectedThreadId);
          if (thread) {
            thread.messages.push({
              sender: 'user',
              text,
              timestamp: new Date().toISOString().slice(0, 16).replace('T', ' ')
            });
            thread.status = 'In Review';
            thread.workflow = 'submitted';
            window.selectThread(thread.id);
          }

          replyTextarea.value = '';
          replyTextarea.style.height = 'auto';
          submitReplyBtn.innerHTML = `
            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
            <span>Submit Reply</span>
          `;
          updateComposerState();
          showToast('Reply submitted for quality review!');
        }, 700);
      });

      // Close mobile drawer on Escape
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeDrawer();
      });

      // Initial clean empty-state render
      window.updateScenarioKPIs({ totalIncome: 0, totalDone: 0 });
      window.renderQueue(scenarioThreads);
      updateWorkflowStrip('none');
      updateComposerState();
    });
