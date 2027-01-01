
    /**
     * Backend-ready state arrays.
     * Signals & Trade History start strictly EMPTY by default.
     * TODO: Connect Firebase / REST API for live prices, signals, and history syncing.
     */
    let companySignals = [];
    let tradeHistory = [];

    let marketPairs = [
      { symbol: 'EUR/USD', badge: 'EU', type: 'Forex', price: '1.0842', change: '+0.18%', positive: true, decimals: 4, base: 1.0842 },
      { symbol: 'GBP/USD', badge: 'GU', type: 'Forex', price: '1.2675', change: '+0.12%', positive: true, decimals: 4, base: 1.2675 },
      { symbol: 'USD/JPY', badge: 'UJ', type: 'Forex', price: '154.38', change: '-0.09%', positive: false, decimals: 2, base: 154.38 },
      { symbol: 'XAU/USD', badge: 'AU', type: 'Forex', price: '2642.50', change: '+0.44%', positive: true, decimals: 2, base: 2642.50 },
      { symbol: 'BTC/USD', badge: 'BT', type: 'Crypto', price: '94210.00', change: '+1.62%', positive: true, decimals: 2, base: 94210 },
      { symbol: 'ETH/USD', badge: 'ET', type: 'Crypto', price: '3384.20', change: '-0.35%', positive: false, decimals: 2, base: 3384.20 },
      { symbol: 'SOL/USD', badge: 'SL', type: 'Crypto', price: '198.45', change: '+2.14%', positive: true, decimals: 2, base: 198.45 }
    ];

    document.addEventListener('DOMContentLoaded', () => {
      // =====================================================
      // 0. CHART & WORKSPACE DOM INITIALIZATION (Must precede applyTheme)
      // =====================================================
      const canvas = document.getElementById('tradingChart');
      const ctx = canvas ? canvas.getContext('2d') : null;
      const tooltip = document.getElementById('chartTooltip');

      let availableCapital = 100.00;
      let selectedPair = marketPairs[0];
      let selectedTimeframe = '1H';
      let activeMarketTab = 'All';
      let activeHistoryTab = 'All';
      let activeOrderDirection = 'BUY';
      let candleData = [];
      let hoverIndex = -1;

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
        drawChart();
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
      const avatarBtn = document.getElementById('avatarBtn');
      const avatarDropdown = document.getElementById('avatarDropdown');

      notifBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        avatarDropdown.classList.add('hidden');
        avatarBtn.setAttribute('aria-expanded', 'false');
        const hidden = notifDropdown.classList.toggle('hidden');
        notifBtn.setAttribute('aria-expanded', String(!hidden));
      });
      avatarBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        notifDropdown.classList.add('hidden');
        notifBtn.setAttribute('aria-expanded', 'false');
        const hidden = avatarDropdown.classList.toggle('hidden');
        avatarBtn.setAttribute('aria-expanded', String(!hidden));
      });
      document.addEventListener('click', () => {
        notifDropdown.classList.add('hidden');
        notifBtn.setAttribute('aria-expanded', 'false');
        avatarDropdown.classList.add('hidden');
        avatarBtn.setAttribute('aria-expanded', 'false');
      });

      // =====================================================
      // 2. TOAST HELPER
      // =====================================================
      const toastContainer = document.getElementById('toastContainer');
      function showToast(message, tone = 'success') {
        const toast = document.createElement('div');
        const dotColor = tone === 'success' ? 'bg-[#10B981]' : tone === 'error' ? 'bg-[#F43F5E]' : 'bg-[#F7C927]';
        toast.className = 'toast-in flex items-center gap-2.5 rounded-2xl border border-[#240859]/12 bg-white px-4 py-3 text-xs font-bold text-[#1D0A45] shadow-xl dark:border-white/10 dark:bg-[#240859] dark:text-white';
        toast.innerHTML = `<span class="h-2.5 w-2.5 shrink-0 rounded-full ${dotColor}"></span><span>${message}</span>`;
        toastContainer.appendChild(toast);
        setTimeout(() => {
          toast.style.opacity = '0';
          toast.style.transition = 'opacity 0.25s ease';
          setTimeout(() => toast.remove(), 260);
        }, 3200);
      }

      // =====================================================
      // 3. ENTRY POP-UP MODAL (sessionStorage)
      // =====================================================
      const tradingIntroModal = document.getElementById('tradingIntroModal');
      const dontShowIntro = document.getElementById('dontShowTradingIntro');

      function dismissIntroModal() {
        if (dontShowIntro.checked) {
          sessionStorage.setItem('vexagigs_trading_modal_dismissed', 'true');
        }
        tradingIntroModal.classList.add('hidden');
        tradingIntroModal.classList.remove('flex');
      }

      if (sessionStorage.getItem('vexagigs_trading_modal_dismissed') !== 'true') {
        tradingIntroModal.classList.remove('hidden');
        tradingIntroModal.classList.add('flex');
      }

      document.getElementById('startTradingBtn').addEventListener('click', dismissIntroModal);
      document.getElementById('closeIntroModalBtn').addEventListener('click', dismissIntroModal);
      tradingIntroModal.addEventListener('click', (e) => {
        if (e.target === tradingIntroModal) dismissIntroModal();
      });

      // =====================================================
      // 4. RESPONSIVE HTML5 CANVAS CANDLESTICK CHART
      // =====================================================
      function generateCandles(pair, tf) {
        const seedBase = pair.symbol.split('').reduce((a, c) => a + c.charCodeAt(0), 0) + tf.charCodeAt(0);
        let seed = seedBase * 9301 + 49297;
        const rand = () => {
          seed = (seed * 9301 + 49297) % 233280;
          return seed / 233280;
        };

        const count = 42;
        const vol = pair.base * (tf === '15m' ? 0.0018 : tf === '1H' ? 0.0035 : tf === '4H' ? 0.006 : 0.01);
        let price = pair.base * 0.992;
        const out = [];
        for (let i = 0; i < count; i++) {
          const open = price;
          const delta = (rand() - 0.48) * vol;
          const close = open + delta;
          const high = Math.max(open, close) + rand() * vol * 0.55;
          const low = Math.min(open, close) - rand() * vol * 0.55;
          out.push({ open, high, low, close });
          price = close;
        }
        return out;
      }

      function drawChart() {
        if (!canvas || !ctx || !candleData.length) return;
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.parentElement.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const w = rect.width;
        const h = rect.height;
        const padTop = 22;
        const padBottom = 26;
        const padLeft = 14;
        const padRight = 64;
        const plotW = w - padLeft - padRight;
        const plotH = h - padTop - padBottom;

        const isDark = htmlEl.classList.contains('dark');
        const gridColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(36,8,89,0.08)';
        const labelColor = isDark ? 'rgba(234,228,250,0.68)' : 'rgba(58,42,102,0.72)';

        const minLow = Math.min(...candleData.map(c => c.low));
        const maxHigh = Math.max(...candleData.map(c => c.high));
        const range = maxHigh - minLow || 1;

        const yFor = (val) => padTop + (1 - (val - minLow) / range) * plotH;

        ctx.clearRect(0, 0, w, h);

        // Horizontal grid & price labels
        ctx.font = '600 10px Inter, system-ui, sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        for (let i = 0; i <= 4; i++) {
          const val = minLow + (range / 4) * i;
          const y = yFor(val);
          ctx.strokeStyle = gridColor;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(padLeft, y);
          ctx.lineTo(w - padRight, y);
          ctx.stroke();

          ctx.fillStyle = labelColor;
          ctx.fillText(val.toFixed(selectedPair.decimals), w - padRight + 8, y);
        }

        // Candlesticks
        const step = plotW / candleData.length;
        const bodyW = Math.max(3, Math.min(12, step * 0.6));

        candleData.forEach((c, idx) => {
          const xCenter = padLeft + idx * step + step / 2;
          const bullish = c.close >= c.open;
          const color = bullish ? '#10B981' : '#F43F5E';

          // Wick
          ctx.strokeStyle = color;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(xCenter, yFor(c.high));
          ctx.lineTo(xCenter, yFor(c.low));
          ctx.stroke();

          // Body
          const yOpen = yFor(c.open);
          const yClose = yFor(c.close);
          const top = Math.min(yOpen, yClose);
          const bodyH = Math.max(2, Math.abs(yClose - yOpen));
          ctx.fillStyle = color;
          ctx.fillRect(xCenter - bodyW / 2, top, bodyW, bodyH);
        });

        // Crosshair hover guide
        if (hoverIndex >= 0 && hoverIndex < candleData.length) {
          const c = candleData[hoverIndex];
          const xCenter = padLeft + hoverIndex * step + step / 2;
          ctx.save();
          ctx.strokeStyle = isDark ? 'rgba(247,201,39,0.55)' : 'rgba(36,8,89,0.35)';
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(xCenter, padTop);
          ctx.lineTo(xCenter, h - padBottom);
          ctx.stroke();
          ctx.restore();

          tooltip.classList.remove('hidden');
          const d = selectedPair.decimals;
          tooltip.innerHTML = `${selectedPair.symbol} &bull; O: ${c.open.toFixed(d)} &nbsp;H: ${c.high.toFixed(d)} &nbsp;L: ${c.low.toFixed(d)} &nbsp;C: ${c.close.toFixed(d)}`;
        } else {
          tooltip.classList.add('hidden');
        }
      }

      canvas.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left - 14;
        const plotW = rect.width - 14 - 64;
        const idx = Math.floor((x / plotW) * candleData.length);
        hoverIndex = idx >= 0 && idx < candleData.length ? idx : -1;
        drawChart();
      });
      canvas.addEventListener('mouseleave', () => {
        hoverIndex = -1;
        drawChart();
      });
      window.addEventListener('resize', drawChart);

      function selectPair(symbol) {
        const pair = marketPairs.find(p => p.symbol === symbol);
        if (!pair) return;
        selectedPair = pair;
        document.getElementById('chartPairBadge').textContent = pair.badge;
        document.getElementById('chartPairTitle').textContent = pair.symbol;
        document.getElementById('chartMarketType').textContent = pair.type;
        document.getElementById('chartLivePrice').textContent = pair.price;
        const changeEl = document.getElementById('chartPriceChange');
        changeEl.textContent = pair.change;
        changeEl.className = `text-xs font-bold tabular-nums ${pair.positive ? 'text-[#10B981]' : 'text-[#F43F5E]'}`;

        candleData = generateCandles(pair, selectedTimeframe);
        drawChart();
        renderPairs(marketPairs);
      }

      // Timeframe pill clicks
      document.querySelectorAll('.tf-pill').forEach(btn => {
        btn.addEventListener('click', () => {
          selectedTimeframe = btn.dataset.tf;
          document.querySelectorAll('.tf-pill').forEach(b => {
            const isSel = b === btn;
            b.className = isSel
              ? 'tf-pill rounded-lg bg-[#240859] px-2.5 py-1 text-[11px] font-bold text-[#F7C927] transition-all dark:bg-[#F7C927] dark:text-[#1D0A45]'
              : 'tf-pill rounded-lg px-2.5 py-1 text-[11px] font-semibold text-[#3A2A66] transition-all dark:text-[#EAE4FA]/80';
          });
          candleData = generateCandles(selectedPair, selectedTimeframe);
          drawChart();
        });
      });

      // =====================================================
      // 6. BACKEND-READY GLOBAL HOOKS
      // =====================================================
      // TODO: Connect Firebase/API listener for live KPI updates
      function updateTradingKPIs({ totalIncome = 0, companyCapital = 100, wins = 0, losses = 0 } = {}) {
        availableCapital = Number(companyCapital);
        document.getElementById('kpiTradingIncome').textContent = `$${Number(totalIncome).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        document.getElementById('kpiCompanyMoney').textContent = `$${availableCapital.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        document.getElementById('kpiTotalTrades').textContent = String(Number(wins) + Number(losses));
        document.getElementById('kpiWinsPill').textContent = `${Number(wins)}W`;
        document.getElementById('kpiLossesPill').textContent = `${Number(losses)}L`;
      }

      // TODO: Connect Firebase/API feed for live prices
      function renderPairs(pairs = marketPairs) {
        if (pairs !== marketPairs) marketPairs = pairs;
        const container = document.getElementById('pairsList');
        const filtered = marketPairs.filter(p => activeMarketTab === 'All' || p.type === activeMarketTab);

        container.innerHTML = filtered.map(p => {
          const isSelected = p.symbol === selectedPair.symbol;
          return `
            <div
              data-select-pair="${p.symbol}"
              class="flex cursor-pointer flex-wrap items-center justify-between gap-3 rounded-2xl border px-3.5 py-3 transition-all ${
                isSelected
                  ? 'border-[#F7C927] bg-white shadow-sm dark:bg-[#1B0544]'
                  : 'border-[#240859]/10 bg-white/70 hover:border-[#240859]/25 dark:border-white/10 dark:bg-[#1B0544]/50 dark:hover:border-white/25'
              }"
            >
              <div class="flex items-center gap-3 min-w-[140px]">
                <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#240859] font-display text-[11px] font-extrabold text-[#F7C927] dark:bg-[#F7C927] dark:text-[#1D0A45]">${p.badge}</span>
                <div>
                  <div class="flex items-center gap-1.5">
                    <span class="font-display text-sm font-extrabold text-[#1D0A45] dark:text-white">${p.symbol}</span>
                    <span class="rounded-full bg-[#240859]/8 px-2 py-0.5 text-[10px] font-bold text-[#3A2A66] dark:bg-white/10 dark:text-[#EAE4FA]/80">${p.type}</span>
                  </div>
                  <span class="text-xs font-semibold tabular-nums text-[#3A2A66] dark:text-[#EAE4FA]/75">${p.price} <span class="${p.positive ? 'text-[#10B981]' : 'text-[#F43F5E]'}">${p.change}</span></span>
                </div>
              </div>

              <div class="flex items-center gap-2">
                <button type="button" data-trade-pair="${p.symbol}" data-trade-dir="BUY" class="rounded-xl bg-[#10B981] px-3.5 py-1.5 text-xs font-bold text-white transition-colors hover:bg-emerald-600">Buy</button>
                <button type="button" data-trade-pair="${p.symbol}" data-trade-dir="SELL" class="rounded-xl bg-[#F43F5E] px-3.5 py-1.5 text-xs font-bold text-white transition-colors hover:bg-rose-600">Sell</button>
              </div>
            </div>
          `;
        }).join('');

        container.querySelectorAll('[data-select-pair]').forEach(row => {
          row.addEventListener('click', (e) => {
            if (e.target.closest('[data-trade-pair]')) return;
            selectPair(row.dataset.selectPair);
          });
        });

        container.querySelectorAll('[data-trade-pair]').forEach(btn => {
          btn.addEventListener('click', () => {
            selectPair(btn.dataset.tradePair);
            openOrderModal(btn.dataset.tradePair, btn.dataset.tradeDir);
          });
        });
      }

      // TODO: Connect Firebase/API push updates for Company Signals
      function renderSignals(signals = companySignals) {
        if (signals !== companySignals) companySignals = signals;
        const container = document.getElementById('signalsFeed');

        if (!companySignals.length) {
          container.innerHTML = `
            <div class="flex h-full min-h-[260px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#240859]/20 px-5 py-10 text-center dark:border-white/15">
              <div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#240859]/8 text-[#240859] dark:bg-white/10 dark:text-[#F7C927]">
                <svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
              </div>
              <p class="mt-3 font-display text-sm font-bold text-[#1D0A45] dark:text-white">No active signals right now.</p>
              <p class="mt-1 text-xs leading-relaxed text-[#3A2A66]/75 dark:text-[#EAE4FA]/65">
                New company trade signals will appear here when published.
              </p>
            </div>
          `;
          return;
        }

        container.innerHTML = companySignals.map((sig, idx) => {
          const isBuy = (sig.direction || 'BUY').toUpperCase() === 'BUY';
          return `
            <div class="rounded-2xl border border-[#240859]/12 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1B0544]">
              <div class="flex items-center justify-between gap-2">
                <div class="flex items-center gap-2">
                  <span class="font-display text-sm font-extrabold text-[#1D0A45] dark:text-white">${sig.pair}</span>
                  <span class="rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${isBuy ? 'bg-[#10B981]/15 text-[#10B981]' : 'bg-[#F43F5E]/15 text-[#F43F5E]'}">${isBuy ? 'BUY' : 'SELL'}</span>
                </div>
                <span class="text-[10px] font-medium text-[#3A2A66]/70 dark:text-[#EAE4FA]/60">${sig.timestamp || 'Just now'}</span>
              </div>

              <div class="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-[#FFF9DC]/70 p-2.5 text-center dark:bg-[#240859]/70">
                <div>
                  <span class="block text-[9px] font-bold uppercase text-[#3A2A66]/65 dark:text-[#EAE4FA]/60">Entry</span>
                  <span class="text-xs font-extrabold tabular-nums text-[#1D0A45] dark:text-white">${sig.entry}</span>
                </div>
                <div>
                  <span class="block text-[9px] font-bold uppercase text-[#10B981]">TP</span>
                  <span class="text-xs font-extrabold tabular-nums text-[#10B981]">${sig.tp}</span>
                </div>
                <div>
                  <span class="block text-[9px] font-bold uppercase text-[#F43F5E]">SL</span>
                  <span class="text-xs font-extrabold tabular-nums text-[#F43F5E]">${sig.sl}</span>
                </div>
              </div>

              <button
                type="button"
                data-follow-idx="${idx}"
                class="mt-3 w-full rounded-xl bg-[#240859] py-2 text-xs font-bold text-[#F7C927] transition-transform hover:-translate-y-0.5 dark:bg-[#F7C927] dark:text-[#1D0A45]"
              >
                Follow Signal &rarr;
              </button>
            </div>
          `;
        }).join('');

        container.querySelectorAll('[data-follow-idx]').forEach(btn => {
          btn.addEventListener('click', () => {
            const sig = companySignals[Number(btn.dataset.followIdx)];
            if (!sig) return;
            selectPair(sig.pair);
            openOrderModal(sig.pair, (sig.direction || 'BUY').toUpperCase(), sig.tp, sig.sl);
          });
        });
      }

      // TODO: Connect Firebase/API sync for Trading History
      function renderTradeHistory(history = tradeHistory) {
        if (history !== tradeHistory) tradeHistory = history;
        const tbody = document.getElementById('tradeHistoryBody');
        const filtered = tradeHistory.filter(t => activeHistoryTab === 'All' || t.result === activeHistoryTab);

        if (!filtered.length) {
          tbody.innerHTML = `
            <tr>
              <td colspan="8" class="py-12 text-center text-sm text-[#3A2A66]/75 dark:text-[#EAE4FA]/65">
                No trades recorded yet. Select a pair or follow a company signal to place your first trade.
              </td>
            </tr>
          `;
          return;
        }

        tbody.innerHTML = filtered.map(t => {
          const isBuy = (t.type || 'BUY').toUpperCase() === 'BUY';
          let resultBadge = 'bg-[#F7C927]/20 text-[#1D0A45] dark:text-[#F7C927]';
          if (t.result === 'Win') resultBadge = 'bg-[#10B981]/15 text-[#10B981]';
          if (t.result === 'Loss') resultBadge = 'bg-[#F43F5E]/15 text-[#F43F5E]';

          return `
            <tr>
              <td class="py-3 pr-4 font-display font-bold text-[#1D0A45] dark:text-white">${t.pair}</td>
              <td class="py-3 pr-4"><span class="rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${isBuy ? 'bg-[#10B981]/15 text-[#10B981]' : 'bg-[#F43F5E]/15 text-[#F43F5E]'}">${t.type}</span></td>
              <td class="py-3 pr-4 tabular-nums text-[#3A2A66] dark:text-[#EAE4FA]/85">${t.entryExit || '—'}</td>
              <td class="py-3 pr-4 font-semibold tabular-nums text-[#1D0A45] dark:text-white">$${Number(t.amount || 0).toFixed(2)}</td>
              <td class="py-3 pr-4"><span class="rounded-full px-2.5 py-0.5 text-[10px] font-bold ${resultBadge}">${t.result}</span></td>
              <td class="py-3 pr-4 font-bold tabular-nums ${Number(t.pnl || 0) >= 0 ? 'text-[#10B981]' : 'text-[#F43F5E]'}">${t.pnlDisplay || '$0.00'}</td>
              <td class="py-3 pr-4 font-bold tabular-nums text-[#1D0A45] dark:text-[#F7C927]">${t.shareDisplay || '$0.00'}</td>
              <td class="py-3 text-[#3A2A66]/75 dark:text-[#EAE4FA]/65 tabular-nums">${t.time || '—'}</td>
            </tr>
          `;
        }).join('');
      }

      // =====================================================
      // 7. ORDER EXECUTION MODAL
      // =====================================================
      const orderModal = document.getElementById('orderModal');
      const orderForm = document.getElementById('orderForm');
      const orderAmount = document.getElementById('orderAmount');
      const orderTP = document.getElementById('orderTP');
      const orderSL = document.getElementById('orderSL');

      function openOrderModal(pairSymbol, direction = 'BUY', tpVal = '', slVal = '') {
        const pair = marketPairs.find(p => p.symbol === pairSymbol) || selectedPair;
        activeOrderDirection = direction;

        const badge = document.getElementById('orderDirectionBadge');
        badge.textContent = `${direction} ORDER`;
        badge.className = direction === 'BUY'
          ? 'inline-flex rounded-full bg-[#10B981]/15 px-3 py-1 text-[11px] font-extrabold text-[#10B981]'
          : 'inline-flex rounded-full bg-[#F43F5E]/15 px-3 py-1 text-[11px] font-extrabold text-[#F43F5E]';

        document.getElementById('orderModalTitle').textContent = pair.symbol;
        document.getElementById('orderPriceSubtitle').textContent = `Market Price: ${pair.price} • Available: $${availableCapital.toFixed(2)}`;
        orderAmount.max = String(availableCapital);
        orderTP.value = tpVal || '';
        orderSL.value = slVal || '';

        orderModal.classList.remove('hidden');
        orderModal.classList.add('flex');
        orderAmount.focus();
      }

      function closeOrderModal() {
        orderModal.classList.add('hidden');
        orderModal.classList.remove('flex');
      }

      document.getElementById('chartBuyBtn').addEventListener('click', () => openOrderModal(selectedPair.symbol, 'BUY'));
      document.getElementById('chartSellBtn').addEventListener('click', () => openOrderModal(selectedPair.symbol, 'SELL'));
      document.getElementById('closeOrderModalBtn').addEventListener('click', closeOrderModal);
      orderModal.addEventListener('click', (e) => { if (e.target === orderModal) closeOrderModal(); });

      // TODO: Connect Firebase/API order execution endpoint here
      orderForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const amt = Number(orderAmount.value);
        if (!amt || amt <= 0) {
          showToast('Enter a valid trade amount.', 'error');
          return;
        }
        if (amt > availableCapital) {
          showToast(`Insufficient company capital ($${availableCapital.toFixed(2)} available).`, 'error');
          return;
        }

        tradeHistory.unshift({
          pair: selectedPair.symbol,
          type: activeOrderDirection,
          entryExit: `${selectedPair.price} / —`,
          amount: amt,
          result: 'Open',
          pnl: 0,
          pnlDisplay: 'Pending',
          shareDisplay: '—',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        });

        availableCapital = Math.max(0, availableCapital - amt);
        document.getElementById('kpiCompanyMoney').textContent = `$${availableCapital.toFixed(2)}`;
        document.getElementById('kpiTotalTrades').textContent = String(tradeHistory.length);

        closeOrderModal();
        renderTradeHistory(tradeHistory);
        showToast(`${activeOrderDirection} order placed on ${selectedPair.symbol} ($${amt.toFixed(2)})`);
      });

      // Filter tabs for Markets & History
      document.querySelectorAll('.market-tab').forEach(tab => {
        tab.addEventListener('click', () => {
          activeMarketTab = tab.dataset.marketTab;
          document.querySelectorAll('.market-tab').forEach(t => {
            const sel = t === tab;
            t.setAttribute('aria-selected', String(sel));
            t.className = sel
              ? 'market-tab whitespace-nowrap rounded-lg bg-[#240859] px-3.5 py-1.5 text-xs font-bold text-[#F7C927] transition-all dark:bg-[#F7C927] dark:text-[#1D0A45]'
              : 'market-tab whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-semibold text-[#3A2A66] transition-all dark:text-[#EAE4FA]/80';
          });
          renderPairs(marketPairs);
        });
      });

      document.querySelectorAll('.history-tab').forEach(tab => {
        tab.addEventListener('click', () => {
          activeHistoryTab = tab.dataset.historyTab;
          document.querySelectorAll('.history-tab').forEach(t => {
            const sel = t === tab;
            t.setAttribute('aria-selected', String(sel));
            t.className = sel
              ? 'history-tab whitespace-nowrap rounded-lg bg-[#240859] px-3.5 py-1.5 text-xs font-bold text-[#F7C927] transition-all dark:bg-[#F7C927] dark:text-[#1D0A45]'
              : 'history-tab whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-semibold text-[#3A2A66] transition-all dark:text-[#EAE4FA]/80';
          });
          renderTradeHistory(tradeHistory);
        });
      });

      // Escape closes modals / drawer
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          closeOrderModal();
          closeDrawer();
          if (!tradingIntroModal.classList.contains('hidden')) {
            dismissIntroModal();
          }
        }
      });

      // Expose Global Backend-Ready Hooks
      window.renderPairs = renderPairs;
      window.renderSignals = renderSignals;
      window.renderTradeHistory = renderTradeHistory;
      window.updateTradingKPIs = updateTradingKPIs;

      // Initial render
      updateTradingKPIs({ totalIncome: 0, companyCapital: 100, wins: 0, losses: 0 });
      candleData = generateCandles(selectedPair, selectedTimeframe);
      drawChart();
      renderPairs(marketPairs);
      renderSignals(companySignals);
      renderTradeHistory(tradeHistory);
    });
