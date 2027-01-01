
    /**
     * Backend-ready ad campaigns array.
     * Kept strictly EMPTY by default (zero hardcoded demo campaigns or fake balances).
     *
     * Expected campaign shape when fetched from Firebase / REST API:
     * {
     *   id: string,
     *   title: string,
     *   brandName: string,
     *   brandInitials?: string,
     *   format: string,                 // e.g. 'Video Ad', 'Brand Trailer'
     *   category: 'Video Ads' | 'Brand Trailers' | 'App Previews' | 'Short Clips',
     *   watchFocus: string,
     *   durationSeconds: number,        // e.g. 30
     *   reward: number,                 // USD payout
     *   thumbnailUrl?: string,
     *   videoUrl?: string,              // Direct MP4 URL
     *   verificationQuestion?: {
     *     prompt: string,
     *     options: string[],
     *     correctIndex: number
     *   },
     *   status?: 'available' | 'watched' | 'pending'
     * }
     */
    let adCampaigns = [];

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
        const isHidden = notifDropdown.classList.toggle('hidden');
        notifBtn.setAttribute('aria-expanded', String(!isHidden));
      });
      profileBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        notifDropdown.classList.add('hidden');
        const isHidden = profileDropdown.classList.toggle('hidden');
        profileBtn.setAttribute('aria-expanded', String(!isHidden));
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
      const STORAGE_WATCHED = 'vexagigs_ads_watched';
      let watchedIds = JSON.parse(localStorage.getItem(STORAGE_WATCHED) || '[]');

      let activeTab = 'available';
      let activeCategory = 'All';
      let searchQuery = '';

      let activeCampaign = null;
      let countdownInterval = null;
      let remainingSeconds = 0;
      let selectedAnswerIndex = null;

      function formatDuration(sec) {
        const s = Math.max(0, Math.round(Number(sec || 0)));
        const mins = Math.floor(s / 60);
        const rem = s % 60;
        return `${mins}:${String(rem).padStart(2, '0')}`;
      }

      function getCampaignStatus(c) {
        if (watchedIds.includes(c.id)) return c.status === 'watched' ? 'watched' : 'pending';
        return c.status || 'available';
      }

      // =====================================================
      // 4. BACKEND-READY GLOBAL HOOK: updateAdsKPIs
      // =====================================================
      // TODO: Connect Firebase/API listener to pass live totals here
      function updateAdsKPIs({ totalIncome = 0, adsDone = null, adsActive = null } = {}) {
        const incomeEl = document.getElementById('kpiAdsIncome');
        const doneEl = document.getElementById('kpiAdsDone');
        const activeEl = document.getElementById('kpiAdsActive');

        if (incomeEl) {
          incomeEl.textContent = `$${Number(totalIncome).toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
          })}`;
        }
        if (doneEl) {
          doneEl.textContent = String(adsDone !== null ? Number(adsDone) : watchedIds.length);
        }
        if (activeEl) {
          const derivedActive = adCampaigns.filter(c => getCampaignStatus(c) === 'available').length;
          activeEl.textContent = String(adsActive !== null ? Number(adsActive) : derivedActive);
        }
      }

      // =====================================================
      // 5. BACKEND-READY GLOBAL HOOK: renderCampaigns
      // =====================================================
      const campaignsGrid = document.getElementById('campaignsGrid');
      const emptyState = document.getElementById('emptyState');
      const emptyStateTitle = document.getElementById('emptyStateTitle');
      const emptyStateDesc = document.getElementById('emptyStateDesc');
      const resetFiltersBtn = document.getElementById('resetFiltersBtn');
      const liveCampaignCount = document.getElementById('liveCampaignCount');

      // TODO: Connect Firebase/API fetch endpoint to populate adCampaigns and call renderCampaigns()
      function renderCampaigns(campaigns = adCampaigns) {
        if (campaigns !== adCampaigns) adCampaigns = campaigns;

        const availCount = adCampaigns.filter(c => getCampaignStatus(c) === 'available').length;
        const watchedCount = adCampaigns.filter(c => getCampaignStatus(c) === 'watched').length;
        const pendingCount = adCampaigns.filter(c => getCampaignStatus(c) === 'pending').length;

        document.getElementById('tabCountAvailable').textContent = `(${availCount})`;
        document.getElementById('tabCountWatched').textContent = `(${watchedCount})`;
        document.getElementById('tabCountPending').textContent = `(${pendingCount})`;
        liveCampaignCount.textContent = `${availCount} ${availCount === 1 ? 'Campaign' : 'Campaigns'}`;

        const filtered = adCampaigns.filter(c => {
          const matchesStatus = getCampaignStatus(c) === activeTab;
          const matchesCat = activeCategory === 'All' || c.category === activeCategory;
          const q = searchQuery.trim().toLowerCase();
          const matchesQuery = !q ||
            (c.title || '').toLowerCase().includes(q) ||
            (c.brandName || '').toLowerCase().includes(q) ||
            (c.format || '').toLowerCase().includes(q);
          return matchesStatus && matchesCat && matchesQuery;
        });

        if (!filtered.length) {
          campaignsGrid.innerHTML = '';
          emptyState.classList.remove('hidden');

          const hasFilters = activeCategory !== 'All' || searchQuery.trim().length > 0 || activeTab !== 'available';
          if (adCampaigns.length > 0 && hasFilters) {
            emptyStateTitle.textContent = 'No campaigns match your current filters';
            emptyStateDesc.textContent = 'Try switching status tabs, clearing your search, or choosing another category.';
            resetFiltersBtn.classList.remove('hidden');
          } else {
            emptyStateTitle.textContent = 'No ad campaigns live right now';
            emptyStateDesc.textContent = 'New brand streams will appear here automatically once published.';
            resetFiltersBtn.classList.add('hidden');
          }
          return;
        }

        emptyState.classList.add('hidden');

        campaignsGrid.innerHTML = filtered.map(c => {
          const status = getCampaignStatus(c);
          const initials = c.brandInitials || (c.brandName || 'VX').slice(0, 2).toUpperCase();
          const thumbStyle = c.thumbnailUrl
            ? `background-image: url('${c.thumbnailUrl}'); background-size: cover; background-position: center;`
            : `background: linear-gradient(135deg, #240859 0%, #5B21B6 100%);`;

          let actionHtml = `
            <button
              type="button"
              data-watch-id="${c.id}"
              class="rounded-xl bg-[#240859] px-4 py-2 text-xs font-bold text-[#F7C927] transition-transform hover:-translate-y-0.5 dark:bg-[#F7C927] dark:text-[#1D0A45]"
            >
              Watch &amp; Earn
            </button>
          `;
          if (status === 'pending') {
            actionHtml = `<span class="rounded-xl bg-[#F7C927]/20 px-3.5 py-2 text-xs font-bold text-[#1D0A45] dark:text-[#F7C927]">Pending Credit</span>`;
          } else if (status === 'watched') {
            actionHtml = `<span class="rounded-xl bg-[#10B981]/15 px-3.5 py-2 text-xs font-bold text-[#10B981]">Watched &check;</span>`;
          }

          return `
            <article class="campaign-card flex h-full flex-col overflow-hidden rounded-3xl border border-[#240859]/12 bg-[#FFF9DC] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-white/10 dark:bg-[#240859]">
              <!-- Top 16:9 Thumbnail Preview Area -->
              <div class="relative aspect-video w-full overflow-hidden" style="${thumbStyle}">
                <div class="absolute inset-0 bg-gradient-to-t from-[#150436]/80 via-[#150436]/25 to-transparent"></div>
                <button
                  type="button"
                  data-watch-id="${c.id}"
                  aria-label="Play ${c.title}"
                  class="play-circle absolute top-1/2 left-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-white/20 text-white backdrop-blur-md hover:bg-[#F7C927] hover:text-[#1D0A45]"
                >
                  <svg class="h-5 w-5 translate-x-0.5" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>
                </button>
                <span class="absolute bottom-3 left-3 rounded-full bg-[#150436]/80 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur-md">
                  ${c.format || c.category}
                </span>
                <span class="absolute bottom-3 right-3 rounded-full bg-[#150436]/80 px-2.5 py-1 text-[10px] font-bold text-[#F7C927] tabular-nums backdrop-blur-md">
                  ${formatDuration(c.durationSeconds || 30)}
                </span>
              </div>

              <!-- Meta Zone -->
              <div class="flex flex-1 flex-col p-5">
                <div class="flex items-center gap-2.5">
                  <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#240859] font-display text-[11px] font-extrabold text-[#F7C927] dark:bg-[#F7C927] dark:text-[#1D0A45]">
                    ${initials}
                  </span>
                  <div class="flex min-w-0 items-center gap-1">
                    <span class="truncate text-xs font-bold text-[#1D0A45] dark:text-white">${c.brandName || 'Partner Brand'}</span>
                    <svg class="h-3.5 w-3.5 shrink-0 text-[#10B981]" viewBox="0 0 24 24" fill="currentColor" aria-label="Verified Brand">
                      <path d="M12 2 9.2 3.8 5.9 4 4.8 7.1 2.2 9.2l.6 3.3-.6 3.3 2.6 2.1L5.9 21l3.3.2L12 23l2.8-1.8 3.3-.2 1.1-3.1 2.6-2.1-.6-3.3.6-3.3-2.6-2.1L18.1 4l-3.3-.2L12 2Zm-1.1 14.2-3.3-3.3 1.4-1.4 1.9 1.9 4.5-4.5 1.4 1.4-5.9 5.9Z"/>
                    </svg>
                  </div>
                </div>

                <h3 class="line-clamp-2 mt-3 font-display text-base font-extrabold leading-snug text-[#1D0A45] dark:text-white">
                  ${c.title}
                </h3>
                <p class="line-clamp-2 mt-1.5 text-xs leading-relaxed text-[#3A2A66]/80 dark:text-[#EAE4FA]/75">
                  ${c.watchFocus || 'Watch the full campaign preview to verify your view.'}
                </p>

                <!-- Anchored Footer Dock -->
                <div class="mt-auto pt-4">
                  <div class="flex items-end justify-between gap-3 border-t border-[#240859]/10 pt-4 dark:border-white/10">
                    <div>
                      <span class="block text-[10px] font-bold uppercase tracking-widest text-[#3A2A66]/65 dark:text-[#EAE4FA]/60">REWARD</span>
                      <span class="font-display text-2xl font-extrabold tabular-nums text-[#10B981]">$${Number(c.reward || 0).toFixed(2)}</span>
                    </div>
                    ${actionHtml}
                  </div>
                </div>
              </div>
            </article>
          `;
        }).join('');

        campaignsGrid.querySelectorAll('[data-watch-id]').forEach(btn => {
          btn.addEventListener('click', () => openAdPlayer(btn.dataset.watchId));
        });
      }

      // =====================================================
      // 6. INTERACTIVE AD PLAYER & VERIFICATION MODAL
      // =====================================================
      const playerModal = document.getElementById('adPlayerModal');
      const playerVideo = document.getElementById('playerVideo');
      const videoPlaceholder = document.getElementById('videoPlaceholder');
      const countdownBadge = document.getElementById('countdownBadge');
      const countdownDot = document.getElementById('countdownDot');
      const watchProgressBar = document.getElementById('watchProgressBar');
      const watchProgressPct = document.getElementById('watchProgressPct');
      const watchProgressLabel = document.getElementById('watchProgressLabel');
      const verificationBox = document.getElementById('verificationBox');
      const verificationQuestionText = document.getElementById('verificationQuestionText');
      const verificationOptions = document.getElementById('verificationOptions');
      const claimRewardBtn = document.getElementById('claimRewardBtn');
      const claimHint = document.getElementById('claimHint');

      function updateClaimState() {
        if (!activeCampaign) return;
        const timerDone = remainingSeconds <= 0;
        const hasQ = Boolean(activeCampaign.verificationQuestion && Array.isArray(activeCampaign.verificationQuestion.options));
        const qAnswered = !hasQ || selectedAnswerIndex !== null;

        claimRewardBtn.disabled = !(timerDone && qAnswered);

        if (timerDone && hasQ && !qAnswered) {
          claimHint.textContent = 'Select an answer above to unlock your reward.';
        } else if (timerDone && qAnswered) {
          claimHint.textContent = 'Verification complete — ready to claim!';
          claimRewardBtn.classList.add('bg-[#10B981]', 'text-white');
        } else {
          claimHint.textContent = 'Complete the required watch time to unlock your reward.';
          claimRewardBtn.classList.remove('bg-[#10B981]', 'text-white');
        }
      }

      // TODO: Connect Firebase/API view tracking & payout verification here
      function openAdPlayer(campaignId) {
        const campaign = adCampaigns.find(c => c.id === campaignId);
        if (!campaign) return;

        activeCampaign = campaign;
        selectedAnswerIndex = null;
        const totalSec = Math.max(5, Number(campaign.durationSeconds || 30));
        remainingSeconds = totalSec;

        document.getElementById('playerBrandName').textContent = campaign.brandName || 'Partner Brand';
        document.getElementById('playerRewardPill').textContent = `$${Number(campaign.reward || 0).toFixed(2)}`;
        document.getElementById('playerCampaignTitle').textContent = campaign.title;

        // Setup video or placeholder
        if (campaign.videoUrl) {
          playerVideo.src = campaign.videoUrl;
          playerVideo.classList.remove('hidden');
          videoPlaceholder.classList.add('hidden');
          videoPlaceholder.classList.remove('flex');
          playerVideo.play().catch(() => {});
        } else {
          playerVideo.pause();
          playerVideo.removeAttribute('src');
          playerVideo.classList.add('hidden');
          videoPlaceholder.classList.remove('hidden');
          videoPlaceholder.classList.add('flex');
        }

        // Reset progress UI
        countdownBadge.textContent = `${formatDuration(remainingSeconds)} remaining`;
        countdownDot.className = 'h-2 w-2 rounded-full bg-[#F7C927]';
        watchProgressBar.style.width = '0%';
        watchProgressPct.textContent = '0%';
        watchProgressLabel.textContent = 'Watching campaign...';
        verificationBox.classList.add('hidden');
        verificationOptions.innerHTML = '';

        updateClaimState();

        playerModal.classList.remove('hidden');
        playerModal.classList.add('flex');

        if (countdownInterval) clearInterval(countdownInterval);
        countdownInterval = setInterval(() => {
          remainingSeconds = Math.max(0, remainingSeconds - 1);
          const elapsed = totalSec - remainingSeconds;
          const pct = Math.min(100, Math.round((elapsed / totalSec) * 100));

          countdownBadge.textContent = remainingSeconds > 0
            ? `${formatDuration(remainingSeconds)} remaining`
            : 'Watch complete';
          watchProgressBar.style.width = `${pct}%`;
          watchProgressPct.textContent = `${pct}%`;

          if (remainingSeconds <= 0) {
            clearInterval(countdownInterval);
            countdownInterval = null;
            countdownDot.className = 'h-2 w-2 rounded-full bg-[#10B981]';
            watchProgressLabel.textContent = 'Required watch time completed';

            if (campaign.verificationQuestion && Array.isArray(campaign.verificationQuestion.options)) {
              verificationQuestionText.textContent = campaign.verificationQuestion.prompt || 'Confirm what you saw in this campaign:';
              verificationOptions.innerHTML = campaign.verificationQuestion.options.map((opt, idx) => `
                <button
                  type="button"
                  data-opt-idx="${idx}"
                  class="verify-opt w-full rounded-xl border border-[#240859]/12 bg-[#FFF9DC]/60 px-4 py-2.5 text-left text-xs font-semibold text-[#1D0A45] transition-colors hover:border-[#F7C927] dark:border-white/10 dark:bg-[#240859] dark:text-white"
                >
                  ${opt}
                </button>
              `).join('');
              verificationBox.classList.remove('hidden');

              verificationOptions.querySelectorAll('.verify-opt').forEach(btn => {
                btn.addEventListener('click', () => {
                  selectedAnswerIndex = Number(btn.dataset.optIdx);
                  verificationOptions.querySelectorAll('.verify-opt').forEach(b => {
                    const isSel = b === btn;
                    b.classList.toggle('border-[#10B981]', isSel);
                    b.classList.toggle('bg-[#10B981]/15', isSel);
                  });
                  updateClaimState();
                });
              });
            }

            updateClaimState();
          }
        }, 1000);
      }

      function closeAdPlayer() {
        if (countdownInterval) {
          clearInterval(countdownInterval);
          countdownInterval = null;
        }
        playerVideo.pause();
        playerModal.classList.add('hidden');
        playerModal.classList.remove('flex');
        activeCampaign = null;
      }

      document.getElementById('closePlayerBtn').addEventListener('click', closeAdPlayer);
      playerModal.addEventListener('click', (e) => { if (e.target === playerModal) closeAdPlayer(); });

      // Claim Reward handler
      claimRewardBtn.addEventListener('click', () => {
        if (!activeCampaign || claimRewardBtn.disabled) return;

        // Validate optional engagement question if correctIndex provided
        const vq = activeCampaign.verificationQuestion;
        if (vq && typeof vq.correctIndex === 'number' && selectedAnswerIndex !== vq.correctIndex) {
          showToast('That answer did not match. Please try again.', 'error');
          return;
        }

        if (!watchedIds.includes(activeCampaign.id)) {
          watchedIds.push(activeCampaign.id);
          localStorage.setItem(STORAGE_WATCHED, JSON.stringify(watchedIds));
        }

        // TODO: Connect Firebase/API payout credit endpoint here
        const rewardAmt = Number(activeCampaign.reward || 0).toFixed(2);
        closeAdPlayer();
        updateAdsKPIs();
        renderCampaigns(adCampaigns);
        showToast(`Verified! $${rewardAmt} reward queued for credit.`);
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
          renderCampaigns(adCampaigns);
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
          renderCampaigns(adCampaigns);
        });
      });

      document.getElementById('searchInput').addEventListener('input', (e) => {
        searchQuery = e.target.value;
        renderCampaigns(adCampaigns);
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
          closeAdPlayer();
          closeDrawer();
        }
      });

      // Expose Backend-Ready Global Hooks
      window.renderCampaigns = renderCampaigns;
      window.openAdPlayer = openAdPlayer;
      window.updateAdsKPIs = updateAdsKPIs;

      // Initial clean empty-state render
      updateAdsKPIs({ totalIncome: 0, adsDone: 0, adsActive: 0 });
      renderCampaigns(adCampaigns);
    });
