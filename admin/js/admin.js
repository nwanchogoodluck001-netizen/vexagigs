
    /**
     * Central backend-ready admin state.
     * All arrays start strictly EMPTY (zero hardcoded fake users, payments, or jobs).
     * // TODO: Connect Firebase/API listeners to hydrate window.adminState and call renderAllTables().
     */
    const adminState = {
      stats: { totalUsers: 0 },
      gatewayConfig: { fee: {}, charge: {} },
      globalRates: {},
      feePayments: [],
      chargePayments: [],
      freelanceJobs: [],
      jobApplications: [],
      scriptJobs: [],
      scriptSubmissions: [],
      scenarios: [],
      scenarioReplies: [],
      payoutRequests: [],
      adsJobs: [],
      adSubmissions: [],
      testsJobs: [],
      testReports: [],
      signals: []
    };

    document.addEventListener('DOMContentLoaded', () => {
      // =====================================================
      // 0. INITIALIZE ALL DOM REFERENCES FIRST (Zero TDZ Errors)
      // =====================================================
      const sidebar = document.getElementById('sidebar');
      const mobileBackdrop = document.getElementById('mobileBackdrop');
      const openSidebarBtn = document.getElementById('openSidebarBtn');
      const closeSidebarBtn = document.getElementById('closeSidebarBtn');
      const pageTitle = document.getElementById('pageTitle');
      const globalSearch = document.getElementById('globalSearch');
      const toastContainer = document.getElementById('toastContainer');

      const receiptModal = document.getElementById('receiptModal');
      const receiptModalImg = document.getElementById('receiptModalImg');
      const receiptModalEmpty = document.getElementById('receiptModalEmpty');
      const closeReceiptModal = document.getElementById('closeReceiptModal');

      const logoutModal = document.getElementById('logoutModal');
      const cancelLogoutBtn = document.getElementById('cancelLogoutBtn');
      const confirmLogoutBtn = document.getElementById('confirmLogoutBtn');

      let searchTerm = '';

      // =====================================================
      // 1. HELPERS: TOAST, STATUS PILL, EMPTY ROW, FORMAT
      // =====================================================
      function showToast(msg) {
        const el = document.createElement('div');
        el.className = 'animate-in rounded-lg border border-[#0A0A0A] bg-[#0A0A0A] px-4 py-2.5 text-xs font-semibold text-white shadow-lg';
        el.textContent = msg;
        toastContainer.appendChild(el);
        setTimeout(() => {
          el.style.opacity = '0';
          el.style.transition = 'opacity 0.2s ease';
          setTimeout(() => el.remove(), 220);
        }, 2800);
      }

      const fmtUSD = (n) => `$${Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

      function statusPill(status = 'Pending') {
        const s = String(status);
        if (s === 'Approved' || s === 'Paid' || s === 'Win') {
          return `<span class="inline-flex rounded-full bg-[#0A0A0A] px-2.5 py-0.5 text-[10px] font-bold text-white">${s}</span>`;
        }
        if (s === 'Rejected' || s === 'Loss') {
          return `<span class="inline-flex rounded-full border border-[#A3A3A3] bg-[#F5F5F5] px-2.5 py-0.5 text-[10px] font-bold text-[#525252] line-through">${s}</span>`;
        }
        return `<span class="inline-flex rounded-full border border-[#0A0A0A] bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#0A0A0A]">${s}</span>`;
      }

      function emptyRow(cols, text = 'No records yet.') {
        return `<tr><td colspan="${cols}" class="py-10 text-center text-xs text-[#A3A3A3]">${text}</td></tr>`;
      }

      function matchesSearch(obj) {
        if (!searchTerm) return true;
        return JSON.stringify(obj).toLowerCase().includes(searchTerm);
      }

      // =====================================================
      // 2. SPA NAVIGATION & MOBILE DRAWER
      // =====================================================
      const sectionLabels = {
        overview: 'Admin Overview',
        payments: 'Payment Verification',
        freelance: 'Freelance',
        applications: 'Job Applications',
        scripts: 'Script Writing',
        scenariox: 'ScenarioX',
        payouts: 'Payouts',
        ads: 'Advert Stream',
        tests: 'App / Web Test',
        signals: 'Trading Signals',
        settings: 'Settings & Security'
      };

      const closeSidebar = () => {
        sidebar.classList.add('-translate-x-full');
        mobileBackdrop.classList.add('hidden');
      };

      openSidebarBtn.addEventListener('click', () => {
        sidebar.classList.remove('-translate-x-full');
        mobileBackdrop.classList.remove('hidden');
      });
      closeSidebarBtn.addEventListener('click', closeSidebar);
      mobileBackdrop.addEventListener('click', closeSidebar);

      document.querySelectorAll('.nav-item').forEach(btn => {
        btn.addEventListener('click', () => {
          const target = btn.dataset.nav;
          document.querySelectorAll('.admin-section').forEach(sec => sec.classList.remove('is-active'));
          const activeSec = document.getElementById(`sec-${target}`);
          if (activeSec) activeSec.classList.add('is-active');

          document.querySelectorAll('.nav-item').forEach(b => {
            const isActive = b === btn;
            b.className = isActive
              ? 'nav-item flex w-full items-center gap-2.5 rounded-lg bg-[#0A0A0A] px-3 py-2 text-left text-xs font-semibold text-white transition-colors'
              : 'nav-item flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-[#525252] transition-colors hover:bg-[#F5F5F5] hover:text-[#0A0A0A]';
          });

          pageTitle.textContent = sectionLabels[target] || 'Admin';
          closeSidebar();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      });

      globalSearch.addEventListener('input', (e) => {
        searchTerm = e.target.value.trim().toLowerCase();
        renderAllTables();
      });

      // =====================================================
      // 3. MODALS: RECEIPT PREVIEW & LOGOUT
      // =====================================================
      function openReceiptModal(url = '') {
        if (url) {
          receiptModalImg.src = url;
          receiptModalImg.classList.remove('hidden');
          receiptModalEmpty.classList.add('hidden');
        } else {
          receiptModalImg.src = '';
          receiptModalImg.classList.add('hidden');
          receiptModalEmpty.classList.remove('hidden');
        }
        receiptModal.classList.remove('hidden');
        receiptModal.classList.add('flex');
      }

      const hideReceiptModal = () => {
        receiptModal.classList.add('hidden');
        receiptModal.classList.remove('flex');
      };
      closeReceiptModal.addEventListener('click', hideReceiptModal);
      receiptModal.addEventListener('click', (e) => { if (e.target === receiptModal) hideReceiptModal(); });

      const hideLogoutModal = () => {
        logoutModal.classList.add('hidden');
        logoutModal.classList.remove('flex');
      };
      document.querySelectorAll('[data-open-logout]').forEach(b => b.addEventListener('click', () => {
        closeSidebar();
        logoutModal.classList.remove('hidden');
        logoutModal.classList.add('flex');
      }));
      cancelLogoutBtn.addEventListener('click', hideLogoutModal);
      logoutModal.addEventListener('click', (e) => { if (e.target === logoutModal) hideLogoutModal(); });
      confirmLogoutBtn.addEventListener('click', () => {
        // TODO: Connect Firebase signOut() / clear admin session tokens
        hideLogoutModal();
        showToast('Logged out of Admin Console');
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          hideReceiptModal();
          hideLogoutModal();
          closeSidebar();
        }
      });

      // =====================================================
      // 4. MASTER RENDER FUNCTION (All KPIs & Tables)
      // =====================================================
      function renderAllTables() {
        // Overview KPIs
        const paidFeeCount = adminState.feePayments.filter(x => x.status === 'Approved').length;
        const paidChargeCount = adminState.chargePayments.filter(x => x.status === 'Approved').length;
        const pendingVerifs =
          adminState.feePayments.filter(x => x.status === 'Pending').length +
          adminState.chargePayments.filter(x => x.status === 'Pending').length;
        const disbursed = adminState.payoutRequests
          .filter(x => x.status === 'Approved' || x.status === 'Paid')
          .reduce((a, b) => a + Number(b.amount || 0), 0);
        const liveJobs =
          adminState.freelanceJobs.length +
          adminState.scriptJobs.length +
          adminState.adsJobs.length +
          adminState.testsJobs.length;

        document.getElementById('kpiTotalUsers').textContent = String(adminState.stats.totalUsers || 0);
        document.getElementById('kpiPaidFee').textContent = String(paidFeeCount);
        document.getElementById('kpiPaidCharge').textContent = String(paidChargeCount);
        document.getElementById('kpiPendingVerif').textContent = String(pendingVerifs);
        document.getElementById('kpiDisbursed').textContent = fmtUSD(disbursed);
        document.getElementById('kpiLiveJobs').textContent = String(liveJobs);

        // Payment Verification Tables
        const renderPaymentRows = (list, key, tbodyId) => {
          const rows = list.filter(matchesSearch);
          document.getElementById(tbodyId).innerHTML = rows.length
            ? rows.map((r, i) => `
              <tr>
                <td class="py-3 pr-3 font-semibold text-[#0A0A0A]">${r.userName || '—'}</td>
                <td class="py-3 pr-3 font-bold tabular-nums">${r.amount || '—'}</td>
                <td class="py-3 pr-3 text-[#525252]">${r.bank || '—'}</td>
                <td class="py-3 pr-3 text-[#525252]">${r.senderName || '—'}</td>
                <td class="py-3 pr-3"><button type="button" data-receipt="${r.receiptUrl || ''}" class="rounded-md border border-[#E5E5E5] px-2.5 py-1 text-[11px] font-semibold hover:bg-[#0A0A0A] hover:text-white">View</button></td>
                <td class="py-3 pr-3 tabular-nums text-[#525252]">${r.date || '—'}</td>
                <td class="py-3 pr-3">${statusPill(r.status)}</td>
                <td class="py-3 text-right whitespace-nowrap space-x-1">
                  <button type="button" data-act="approve" data-list="${key}" data-idx="${i}" class="rounded-md bg-[#0A0A0A] px-2.5 py-1 text-[10px] font-bold text-white hover:bg-[#262626]">Approve</button>
                  <button type="button" data-act="reject" data-list="${key}" data-idx="${i}" class="rounded-md border border-[#E5E5E5] px-2.5 py-1 text-[10px] font-bold text-[#525252] hover:bg-[#F5F5F5]">Reject</button>
                </td>
              </tr>`).join('')
            : emptyRow(8, 'No payment verification requests yet.');
        };
        renderPaymentRows(adminState.feePayments, 'feePayments', 'feePaymentsBody');
        renderPaymentRows(adminState.chargePayments, 'chargePayments', 'chargePaymentsBody');

        // Freelance
        document.getElementById('kpiFreelanceCount').textContent = String(adminState.freelanceJobs.length);
        document.getElementById('kpiFreelanceBudget').textContent = fmtUSD(adminState.freelanceJobs.reduce((a, b) => a + Number(b.reward || 0), 0));
        const flRows = adminState.freelanceJobs.filter(matchesSearch);
        document.getElementById('freelanceJobsBody').innerHTML = flRows.length
          ? flRows.map((j, i) => `
            <tr>
              <td class="py-3 pr-3 font-semibold text-[#0A0A0A]">${j.title}</td>
              <td class="py-3 pr-3 text-[#525252]">${j.poster}</td>
              <td class="py-3 pr-3"><span class="rounded-full border border-[#E5E5E5] px-2.5 py-0.5 text-[10px] font-semibold">${j.category}</span></td>
              <td class="py-3 pr-3 text-[#525252]">${j.delivery}</td>
              <td class="py-3 pr-3 font-bold tabular-nums">${fmtUSD(j.reward)}</td>
              <td class="py-3 text-right"><button type="button" data-del="freelanceJobs" data-idx="${i}" class="rounded-md border border-[#E5E5E5] px-2.5 py-1 text-[10px] font-bold text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white">Delete</button></td>
            </tr>`).join('')
          : emptyRow(6, 'No freelance jobs published yet.');

        // Job Applications
        document.getElementById('kpiAppsTotal').textContent = String(adminState.jobApplications.length);
        document.getElementById('kpiAppsPending').textContent = String(adminState.jobApplications.filter(x => x.status === 'Pending').length);
        document.getElementById('kpiAppsApproved').textContent = String(adminState.jobApplications.filter(x => x.status === 'Approved').length);
        const appRows = adminState.jobApplications.filter(matchesSearch);
        document.getElementById('jobApplicationsBody').innerHTML = appRows.length
          ? appRows.map((a, i) => `
            <tr>
              <td class="py-3 pr-3 font-semibold">${a.userName}</td>
              <td class="py-3 pr-3">${a.jobTitle} <span class="text-[#A3A3A3]">(${a.category || ''})</span></td>
              <td class="py-3 pr-3 text-[#525252]">${a.proof || '—'}</td>
              <td class="py-3 pr-3 tabular-nums text-[#525252]">${a.date || '—'}</td>
              <td class="py-3 pr-3">${statusPill(a.status)}</td>
              <td class="py-3 text-right whitespace-nowrap space-x-1">
                <button type="button" data-act="approve" data-list="jobApplications" data-idx="${i}" class="rounded-md bg-[#0A0A0A] px-2.5 py-1 text-[10px] font-bold text-white">Approve</button>
                <button type="button" data-act="reject" data-list="jobApplications" data-idx="${i}" class="rounded-md border border-[#E5E5E5] px-2.5 py-1 text-[10px] font-bold text-[#525252]">Reject</button>
              </td>
            </tr>`).join('')
          : emptyRow(6, 'No member job applications yet.');

        // Script Writing
        document.getElementById('kpiScriptsCount').textContent = String(adminState.scriptJobs.length);
        document.getElementById('kpiScriptsBudget').textContent = fmtUSD(adminState.scriptJobs.reduce((a, b) => a + Number(b.reward || 0), 0));
        const scRows = adminState.scriptJobs.filter(matchesSearch);
        document.getElementById('scriptJobsBody').innerHTML = scRows.length
          ? scRows.map((j, i) => `
            <tr>
              <td class="py-3 pr-3 font-semibold">${j.title}</td>
              <td class="py-3 pr-3 text-[#525252]">${j.poster}</td>
              <td class="py-3 pr-3"><span class="rounded-full border border-[#E5E5E5] px-2.5 py-0.5 text-[10px] font-semibold">${j.category}</span></td>
              <td class="py-3 pr-3 text-[#525252]">${j.delivery}</td>
              <td class="py-3 pr-3 font-bold tabular-nums">${fmtUSD(j.reward)}</td>
              <td class="py-3 text-right"><button type="button" data-del="scriptJobs" data-idx="${i}" class="rounded-md border border-[#E5E5E5] px-2.5 py-1 text-[10px] font-bold hover:bg-[#0A0A0A] hover:text-white">Delete</button></td>
            </tr>`).join('')
          : emptyRow(6, 'No script writing jobs uploaded yet.');

        const scSubRows = adminState.scriptSubmissions.filter(matchesSearch);
        document.getElementById('scriptSubmissionsBody').innerHTML = scSubRows.length
          ? scSubRows.map((s, i) => `
            <tr>
              <td class="py-3 pr-3 font-semibold">${s.userName}</td>
              <td class="py-3 pr-3">${s.jobTitle}</td>
              <td class="py-3 pr-3 text-[#525252]">${s.link || '—'}</td>
              <td class="py-3 pr-3 tabular-nums text-[#525252]">${s.date || '—'}</td>
              <td class="py-3 pr-3">${statusPill(s.status)}</td>
              <td class="py-3 text-right whitespace-nowrap space-x-1">
                <button type="button" data-act="approve" data-list="scriptSubmissions" data-idx="${i}" class="rounded-md bg-[#0A0A0A] px-2.5 py-1 text-[10px] font-bold text-white">Approve</button>
                <button type="button" data-act="reject" data-list="scriptSubmissions" data-idx="${i}" class="rounded-md border border-[#E5E5E5] px-2.5 py-1 text-[10px] font-bold text-[#525252]">Reject</button>
              </td>
            </tr>`).join('')
          : emptyRow(6, 'No submitted scripts yet.');

        // ScenarioX
        document.getElementById('kpiScenariosTotal').textContent = String(adminState.scenarios.length);
        document.getElementById('kpiScenarioReplies').textContent = String(adminState.scenarioReplies.length);
        document.getElementById('kpiScenarioPending').textContent = String(adminState.scenarioReplies.filter(x => x.status === 'Pending').length);
        const sxRows = adminState.scenarioReplies.filter(matchesSearch);
        document.getElementById('scenarioRepliesBody').innerHTML = sxRows.length
          ? sxRows.map((r, i) => `
            <tr>
              <td class="py-3 pr-3 font-semibold">${r.userName}</td>
              <td class="py-3 pr-3">${r.scenarioTitle}</td>
              <td class="py-3 pr-3 text-[#525252]">${r.reply || '—'}</td>
              <td class="py-3 pr-3 tabular-nums text-[#525252]">${r.date || '—'}</td>
              <td class="py-3 pr-3">${statusPill(r.status)}</td>
              <td class="py-3 text-right whitespace-nowrap space-x-1">
                <button type="button" data-act="approve" data-list="scenarioReplies" data-idx="${i}" class="rounded-md bg-[#0A0A0A] px-2.5 py-1 text-[10px] font-bold text-white">Approve</button>
                <button type="button" data-act="reject" data-list="scenarioReplies" data-idx="${i}" class="rounded-md border border-[#E5E5E5] px-2.5 py-1 text-[10px] font-bold text-[#525252]">Reject</button>
              </td>
            </tr>`).join('')
          : emptyRow(6, 'No ScenarioX user replies yet.');

        // Payouts
        const pReq = adminState.payoutRequests.reduce((a, b) => a + Number(b.amount || 0), 0);
        const pPaid = adminState.payoutRequests.filter(x => x.status === 'Approved' || x.status === 'Paid').reduce((a, b) => a + Number(b.amount || 0), 0);
        const pPend = adminState.payoutRequests.filter(x => x.status === 'Pending').reduce((a, b) => a + Number(b.amount || 0), 0);
        const pPart = adminState.payoutRequests.filter(x => x.source === 'Partnership').reduce((a, b) => a + Number(b.amount || 0), 0);
        document.getElementById('kpiPayoutsReq').textContent = fmtUSD(pReq);
        document.getElementById('kpiPayoutsPaid').textContent = fmtUSD(pPaid);
        document.getElementById('kpiPayoutsPending').textContent = fmtUSD(pPend);
        document.getElementById('kpiPayoutsPartner').textContent = fmtUSD(pPart);
        const pyRows = adminState.payoutRequests.filter(matchesSearch);
        document.getElementById('payoutRequestsBody').innerHTML = pyRows.length
          ? pyRows.map((p, i) => `
            <tr>
              <td class="py-3 pr-3 font-semibold">${p.userName}</td>
              <td class="py-3 pr-3">${p.source || 'Company Income'}</td>
              <td class="py-3 pr-3 font-bold tabular-nums">${fmtUSD(p.amount)}</td>
              <td class="py-3 pr-3 text-[#525252]">${p.method || ''} &bull; ${p.accountDetails || '—'}</td>
              <td class="py-3 pr-3 tabular-nums text-[#525252]">${p.date || '—'}</td>
              <td class="py-3 pr-3">${statusPill(p.status)}</td>
              <td class="py-3 text-right whitespace-nowrap space-x-1">
                <button type="button" data-act="approve" data-list="payoutRequests" data-idx="${i}" class="rounded-md bg-[#0A0A0A] px-2.5 py-1 text-[10px] font-bold text-white">Approve</button>
                <button type="button" data-act="reject" data-list="payoutRequests" data-idx="${i}" class="rounded-md border border-[#E5E5E5] px-2.5 py-1 text-[10px] font-bold text-[#525252]">Reject</button>
              </td>
            </tr>`).join('')
          : emptyRow(7, 'No payout requests yet.');

        // Advert Stream
        document.getElementById('kpiAdsCount').textContent = String(adminState.adsJobs.length);
        document.getElementById('kpiAdsBudget').textContent = fmtUSD(adminState.adsJobs.reduce((a, b) => a + Number(b.reward || 0), 0));
        const adRows = adminState.adsJobs.filter(matchesSearch);
        document.getElementById('adsJobsBody').innerHTML = adRows.length
          ? adRows.map((a, i) => `
            <tr>
              <td class="py-3 pr-3 font-semibold">${a.title}</td>
              <td class="py-3 pr-3 text-[#525252]">${a.brand}</td>
              <td class="py-3 pr-3"><span class="rounded-full border border-[#E5E5E5] px-2.5 py-0.5 text-[10px] font-semibold">${a.category}</span></td>
              <td class="py-3 pr-3 text-[#525252]">${a.duration}</td>
              <td class="py-3 pr-3 font-bold tabular-nums">${fmtUSD(a.reward)}</td>
              <td class="py-3 text-right"><button type="button" data-del="adsJobs" data-idx="${i}" class="rounded-md border border-[#E5E5E5] px-2.5 py-1 text-[10px] font-bold hover:bg-[#0A0A0A] hover:text-white">Delete</button></td>
            </tr>`).join('')
          : emptyRow(6, 'No ads uploaded yet.');

        const adSubRows = adminState.adSubmissions.filter(matchesSearch);
        document.getElementById('adSubmissionsBody').innerHTML = adSubRows.length
          ? adSubRows.map((s, i) => `
            <tr>
              <td class="py-3 pr-3 font-semibold">${s.userName}</td>
              <td class="py-3 pr-3">${s.adTitle}</td>
              <td class="py-3 pr-3 text-[#525252]">${s.proof || '—'}</td>
              <td class="py-3 pr-3 tabular-nums text-[#525252]">${s.date || '—'}</td>
              <td class="py-3 pr-3">${statusPill(s.status)}</td>
              <td class="py-3 text-right whitespace-nowrap space-x-1">
                <button type="button" data-act="approve" data-list="adSubmissions" data-idx="${i}" class="rounded-md bg-[#0A0A0A] px-2.5 py-1 text-[10px] font-bold text-white">Approve</button>
                <button type="button" data-act="reject" data-list="adSubmissions" data-idx="${i}" class="rounded-md border border-[#E5E5E5] px-2.5 py-1 text-[10px] font-bold text-[#525252]">Reject</button>
              </td>
            </tr>`).join('')
          : emptyRow(6, 'No submitted ad reviews yet.');

        // App / Web Test
        document.getElementById('kpiTestsCount').textContent = String(adminState.testsJobs.length);
        document.getElementById('kpiTestsBudget').textContent = fmtUSD(adminState.testsJobs.reduce((a, b) => a + Number(b.reward || 0), 0));
        const tsRows = adminState.testsJobs.filter(matchesSearch);
        document.getElementById('testsJobsBody').innerHTML = tsRows.length
          ? tsRows.map((t, i) => `
            <tr>
              <td class="py-3 pr-3 font-semibold">${t.title}</td>
              <td class="py-3 pr-3 text-[#525252]">${t.brand}</td>
              <td class="py-3 pr-3"><span class="rounded-full border border-[#E5E5E5] px-2.5 py-0.5 text-[10px] font-semibold">${t.category}</span></td>
              <td class="py-3 pr-3 text-[#525252]">${t.duration}</td>
              <td class="py-3 pr-3 font-bold tabular-nums">${fmtUSD(t.reward)}</td>
              <td class="py-3 text-right"><button type="button" data-del="testsJobs" data-idx="${i}" class="rounded-md border border-[#E5E5E5] px-2.5 py-1 text-[10px] font-bold hover:bg-[#0A0A0A] hover:text-white">Delete</button></td>
            </tr>`).join('')
          : emptyRow(6, 'No app/web tests uploaded yet.');

        const tsRepRows = adminState.testReports.filter(matchesSearch);
        document.getElementById('testReportsBody').innerHTML = tsRepRows.length
          ? tsRepRows.map((r, i) => `
            <tr>
              <td class="py-3 pr-3 font-semibold">${r.userName}</td>
              <td class="py-3 pr-3">${r.testTitle}</td>
              <td class="py-3 pr-3 text-[#525252]">${r.summary || '—'}</td>
              <td class="py-3 pr-3">${r.evidenceUrl ? `<button type="button" data-receipt="${r.evidenceUrl}" class="rounded-md border border-[#E5E5E5] px-2 py-0.5 text-[10px] font-semibold">View</button>` : '—'}</td>
              <td class="py-3 pr-3 tabular-nums text-[#525252]">${r.date || '—'}</td>
              <td class="py-3 pr-3">${statusPill(r.status)}</td>
              <td class="py-3 text-right whitespace-nowrap space-x-1">
                <button type="button" data-act="approve" data-list="testReports" data-idx="${i}" class="rounded-md bg-[#0A0A0A] px-2.5 py-1 text-[10px] font-bold text-white">Approve</button>
                <button type="button" data-act="reject" data-list="testReports" data-idx="${i}" class="rounded-md border border-[#E5E5E5] px-2.5 py-1 text-[10px] font-bold text-[#525252]">Reject</button>
              </td>
            </tr>`).join('')
          : emptyRow(7, 'No submitted test reports yet.');

        // Trading Signals
        const activeSigs = adminState.signals.filter(s => s.status === 'Active').length;
        const winSigs = adminState.signals.filter(s => s.status === 'Win').length;
        const lossSigs = adminState.signals.filter(s => s.status === 'Loss').length;
        document.getElementById('kpiSignalsActive').textContent = String(activeSigs);
        document.getElementById('kpiSignalsClosed').textContent = `${winSigs}W / ${lossSigs}L`;
        const capVal = Number(document.getElementById('rateTradingCapital').value || 100);
        document.getElementById('kpiSignalsCapital').textContent = fmtUSD(capVal);

        const sigRows = adminState.signals.filter(matchesSearch);
        document.getElementById('signalsTableBody').innerHTML = sigRows.length
          ? sigRows.map((s, i) => `
            <tr>
              <td class="py-3 pr-3 font-display font-bold">${s.pair}</td>
              <td class="py-3 pr-3"><span class="rounded-full ${s.direction === 'BUY' ? 'bg-[#0A0A0A] text-white' : 'border border-[#0A0A0A] text-[#0A0A0A]'} px-2.5 py-0.5 text-[10px] font-bold">${s.direction}</span></td>
              <td class="py-3 pr-3 tabular-nums text-[#525252]">E: ${s.entry} / TP: ${s.tp} / SL: ${s.sl}</td>
              <td class="py-3 pr-3">${s.tf}</td>
              <td class="py-3 pr-3">${statusPill(s.status)}</td>
              <td class="py-3 text-right whitespace-nowrap space-x-1">
                <button type="button" data-sig-status="Win" data-idx="${i}" class="rounded-md bg-[#0A0A0A] px-2 py-1 text-[10px] font-bold text-white">Win</button>
                <button type="button" data-sig-status="Loss" data-idx="${i}" class="rounded-md border border-[#E5E5E5] px-2 py-1 text-[10px] font-bold text-[#525252]">Loss</button>
                <button type="button" data-del="signals" data-idx="${i}" class="rounded-md border border-[#E5E5E5] px-2 py-1 text-[10px] font-bold text-[#0A0A0A]">Delete</button>
              </td>
            </tr>`).join('')
          : emptyRow(6, 'No trading signals published yet.');
      }

      // =====================================================
      // 5. EVENT DELEGATION (Approve, Reject, Delete, Receipt, Approve All)
      // =====================================================
      document.addEventListener('click', (e) => {
        const receiptBtn = e.target.closest('[data-receipt]');
        if (receiptBtn) {
          openReceiptModal(receiptBtn.dataset.receipt);
          return;
        }

        const actBtn = e.target.closest('[data-act]');
        if (actBtn) {
          const listKey = actBtn.dataset.list;
          const idx = Number(actBtn.dataset.idx);
          const nextStatus = actBtn.dataset.act === 'approve' ? 'Approved' : 'Rejected';
          if (adminState[listKey] && adminState[listKey][idx]) {
            adminState[listKey][idx].status = nextStatus;
            // TODO: Connect Firebase/API status update endpoint here
            renderAllTables();
            showToast(`Marked as ${nextStatus}`);
          }
          return;
        }

        const approveAllBtn = e.target.closest('[data-approve-all]');
        if (approveAllBtn) {
          const listKey = approveAllBtn.dataset.approveAll;
          if (adminState[listKey]) {
            let count = 0;
            adminState[listKey].forEach(item => {
              if (item.status === 'Pending' || !item.status) {
                item.status = 'Approved';
                count++;
              }
            });
            // TODO: Connect Firebase/API bulk approve endpoint here
            renderAllTables();
            showToast(count ? `Approved ${count} pending record(s)` : 'No pending records to approve');
          }
          return;
        }

        const delBtn = e.target.closest('[data-del]');
        if (delBtn) {
          const listKey = delBtn.dataset.del;
          const idx = Number(delBtn.dataset.idx);
          if (adminState[listKey]) {
            adminState[listKey].splice(idx, 1);
            // TODO: Connect Firebase/API delete endpoint here
            renderAllTables();
            showToast('Record deleted');
          }
          return;
        }

        const sigStatusBtn = e.target.closest('[data-sig-status]');
        if (sigStatusBtn) {
          const idx = Number(sigStatusBtn.dataset.idx);
          if (adminState.signals[idx]) {
            adminState.signals[idx].status = sigStatusBtn.dataset.sigStatus;
            // TODO: Connect Firebase/API signal result endpoint here
            renderAllTables();
            showToast(`Signal marked as ${sigStatusBtn.dataset.sigStatus}`);
          }
        }
      });

      // =====================================================
      // 6. FORM SUBMISSIONS
      // =====================================================
      // Payment Gateway Configs
      document.getElementById('feeConfigForm').addEventListener('submit', (e) => {
        e.preventDefault();
        adminState.gatewayConfig.fee = {
          bankName: document.getElementById('feeCfgBank').value.trim(),
          accountName: document.getElementById('feeCfgAccName').value.trim(),
          accountNumber: document.getElementById('feeCfgAccNum').value.trim(),
          amountNGN: document.getElementById('feeCfgAmount').value,
          rate: document.getElementById('feeCfgRate').value,
          warningText: document.getElementById('feeCfgWarning').value.trim()
        };
        // TODO: Connect Firebase/API gateway config save endpoint
        showToast('Employee Onboarding Fee config saved');
      });

      document.getElementById('chargeConfigForm').addEventListener('submit', (e) => {
        e.preventDefault();
        adminState.gatewayConfig.charge = {
          bankName: document.getElementById('chgCfgBank').value.trim(),
          accountName: document.getElementById('chgCfgAccName').value.trim(),
          accountNumber: document.getElementById('chgCfgAccNum').value.trim(),
          amount: document.getElementById('chgCfgAmount').value.trim(),
          rate: document.getElementById('chgCfgRate').value,
          warningText: document.getElementById('chgCfgWarning').value.trim()
        };
        // TODO: Connect Firebase/API charge config save endpoint
        showToast('Tax & Bank Charges config saved');
      });

      document.getElementById('globalRatesForm').addEventListener('submit', (e) => {
        e.preventDefault();
        adminState.globalRates = {
          freelanceBase: document.getElementById('rateFreelanceBase').value,
          freelanceMax: document.getElementById('rateFreelanceMax').value,
          script: document.getElementById('rateScript').value,
          scenarioX: document.getElementById('rateScenarioX').value,
          ads: document.getElementById('rateAds').value,
          test: document.getElementById('rateTest').value,
          tradingCapital: document.getElementById('rateTradingCapital').value,
          tradingSplit: document.getElementById('rateTradingSplit').value,
          partnerPct: document.getElementById('ratePartnerPct').value,
          minWithdraw: document.getElementById('rateMinWithdraw').value
        };
        // TODO: Connect Firebase/API global rates save endpoint
        renderAllTables();
        showToast('Global earnings & pricing rates saved');
      });

      // Freelance Publish
      document.getElementById('freelanceForm').addEventListener('submit', (e) => {
        e.preventDefault();
        adminState.freelanceJobs.unshift({
          poster: document.getElementById('flPoster').value.trim(),
          category: document.getElementById('flCategory').value,
          reward: Number(document.getElementById('flReward').value || 0),
          delivery: document.getElementById('flDelivery').value.trim(),
          title: document.getElementById('flTitle').value.trim(),
          desc: document.getElementById('flDesc').value.trim()
        });
        // TODO: Connect Firebase/API publish freelance job endpoint
        e.target.reset();
        renderAllTables();
        showToast('Freelance job published');
      });

      // Script Writing Publish
      document.getElementById('scriptForm').addEventListener('submit', (e) => {
        e.preventDefault();
        adminState.scriptJobs.unshift({
          poster: document.getElementById('scPoster').value.trim(),
          category: document.getElementById('scCategory').value,
          reward: Number(document.getElementById('scReward').value || 0),
          delivery: document.getElementById('scDelivery').value.trim(),
          title: document.getElementById('scTitle').value.trim(),
          desc: document.getElementById('scDesc').value.trim()
        });
        // TODO: Connect Firebase/API publish script job endpoint
        e.target.reset();
        renderAllTables();
        showToast('Script writing job published');
      });

      // ScenarioX Save
      document.getElementById('scenarioForm').addEventListener('submit', (e) => {
        e.preventDefault();
        adminState.scenarios.unshift({
          title: document.getElementById('sxTitle').value.trim(),
          tag: document.getElementById('sxTag').value.trim(),
          reward: Number(document.getElementById('sxReward').value || 0),
          deadline: document.getElementById('sxDeadline').value.trim(),
          prompt: document.getElementById('sxPrompt').value.trim()
        });
        // TODO: Connect Firebase/API upload ScenarioX endpoint
        e.target.reset();
        renderAllTables();
        showToast('ScenarioX uploaded & saved');
      });

      // Advert Stream Publish
      document.getElementById('adForm').addEventListener('submit', (e) => {
        e.preventDefault();
        adminState.adsJobs.unshift({
          brand: document.getElementById('adBrand').value.trim(),
          category: document.getElementById('adCategory').value,
          reward: Number(document.getElementById('adReward').value || 0),
          duration: document.getElementById('adDuration').value.trim(),
          title: document.getElementById('adTitle').value.trim(),
          videoUrl: document.getElementById('adVideoUrl').value.trim(),
          verifyQ: document.getElementById('adVerifyQ').value.trim(),
          desc: document.getElementById('adDesc').value.trim()
        });
        // TODO: Connect Firebase/API publish ad endpoint
        e.target.reset();
        renderAllTables();
        showToast('Ad campaign published');
      });

      // App / Web Test Publish
      document.getElementById('testForm').addEventListener('submit', (e) => {
        e.preventDefault();
        adminState.testsJobs.unshift({
          brand: document.getElementById('tsBrand').value.trim(),
          category: document.getElementById('tsCategory').value,
          reward: Number(document.getElementById('tsReward').value || 0),
          duration: document.getElementById('tsDuration').value.trim(),
          title: document.getElementById('tsTitle').value.trim(),
          targetUrl: document.getElementById('tsUrl').value.trim(),
          desc: document.getElementById('tsDesc').value.trim()
        });
        // TODO: Connect Firebase/API publish test mission endpoint
        e.target.reset();
        renderAllTables();
        showToast('App/Web test published');
      });

      // Trading Signal Publish
      document.getElementById('signalForm').addEventListener('submit', (e) => {
        e.preventDefault();
        adminState.signals.unshift({
          pair: document.getElementById('sigPair').value,
          direction: document.getElementById('sigDir').value,
          tf: document.getElementById('sigTf').value,
          entry: document.getElementById('sigEntry').value.trim(),
          tp: document.getElementById('sigTP').value.trim(),
          sl: document.getElementById('sigSL').value.trim(),
          note: document.getElementById('sigNote').value.trim(),
          status: 'Active'
        });
        // TODO: Connect Firebase/API publish signal endpoint
        e.target.reset();
        renderAllTables();
        showToast('Company trading signal published');
      });

      // Settings & Security Forms + Toggles
      document.getElementById('adminProfileForm').addEventListener('submit', (e) => {
        e.preventDefault();
        // TODO: Connect Firebase/API admin profile update endpoint
        showToast('Admin profile saved');
      });

      document.getElementById('adminPwForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const np = document.getElementById('admNewPw').value;
        const cp = document.getElementById('admConfPw').value;
        if (!np || np !== cp) {
          showToast('New passwords must match');
          return;
        }
        // TODO: Connect Firebase Auth updatePassword() endpoint
        e.target.reset();
        showToast('Admin password updated');
      });

      document.querySelectorAll('[data-toggle-pw]').forEach(btn => {
        btn.addEventListener('click', () => {
          const inp = document.getElementById(btn.dataset.togglePw);
          if (!inp) return;
          const isPw = inp.type === 'password';
          inp.type = isPw ? 'text' : 'password';
          btn.textContent = isPw ? 'Hide' : 'Show';
        });
      });

      const toggleSwitchVisual = (btn, on) => {
        btn.setAttribute('aria-checked', String(on));
        btn.classList.toggle('bg-[#0A0A0A]', on);
        btn.classList.toggle('bg-[#D4D4D4]', !on);
        const thumb = btn.querySelector('.switch-thumb');
        if (thumb) thumb.classList.toggle('translate-x-5', on);
      };

      const maintBtn = document.getElementById('maintenanceToggle');
      let maintOn = false;
      maintBtn.addEventListener('click', () => {
        maintOn = !maintOn;
        toggleSwitchVisual(maintBtn, maintOn);
        showToast(maintOn ? 'Maintenance Mode enabled' : 'Maintenance Mode disabled');
      });

      document.querySelectorAll('.adm-notif-toggle').forEach(btn => {
        btn.addEventListener('click', () => {
          const next = btn.getAttribute('aria-checked') !== 'true';
          toggleSwitchVisual(btn, next);
        });
      });

      // Expose Global Backend-Ready Hooks
      window.adminState = adminState;
      window.renderAllTables = renderAllTables;
      window.openReceiptModal = openReceiptModal;

      // Initial clean empty-state render
      renderAllTables();
    });
