
    document.addEventListener('DOMContentLoaded', () => {
      // =====================================================
      // 1. THEME SYSTEM (Cream Light <-> Royal Purple Dark)
      // =====================================================
      const htmlEl = document.documentElement;
      const themeToggleBtn = document.getElementById('themeToggleBtn');
      const sunIcon = document.getElementById('sunIcon');
      const moonIcon = document.getElementById('moonIcon');

      function applyTheme(theme) {
        htmlEl.setAttribute('data-theme', theme);
        localStorage.setItem('vexagigs_theme', theme);
        const isDark = theme === 'dark';
        sunIcon.classList.toggle('hidden', !isDark);
        moonIcon.classList.toggle('hidden', isDark);
        themeToggleBtn.setAttribute('aria-label', isDark ? 'Switch to Cream Light Mode' : 'Switch to Royal Purple Dark Mode');
      }
      applyTheme(localStorage.getItem('vexagigs_theme') || 'light');
      themeToggleBtn.addEventListener('click', () => {
        applyTheme(htmlEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
      });

      // =====================================================
      // 2. TIME-AWARE GREETING
      // =====================================================
      const hour = new Date().getHours();
      const greetingEl = document.getElementById('greetingText');
      greetingEl.textContent = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

      // =====================================================
      // 3. MOBILE DRAWER & HEADER DROPDOWNS
      // =====================================================
      const drawer = document.getElementById('mobileDrawer');
      const backdrop = document.getElementById('mobileDrawerBackdrop');
      const openDrawer = () => {
        drawer.classList.remove('-translate-x-full');
        backdrop.classList.remove('hidden');
      };
      const closeDrawer = () => {
        drawer.classList.add('-translate-x-full');
        backdrop.classList.add('hidden');
      };
      document.getElementById('openDrawerBtn').addEventListener('click', openDrawer);
      document.getElementById('closeDrawerBtn').addEventListener('click', closeDrawer);
      backdrop.addEventListener('click', closeDrawer);

      const notifBtn = document.getElementById('notifBtn');
      const notifDropdown = document.getElementById('notifDropdown');
      const profileBtn = document.getElementById('profileBtn');
      const profileDropdown = document.getElementById('profileDropdown');

      notifBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        profileDropdown.classList.add('hidden');
        notifDropdown.classList.toggle('hidden');
      });
      profileBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        notifDropdown.classList.add('hidden');
        profileDropdown.classList.toggle('hidden');
      });
      document.addEventListener('click', () => {
        notifDropdown.classList.add('hidden');
        profileDropdown.classList.add('hidden');
      });

      // =====================================================
      // 4. WELCOME POP-UP MODAL (sessionStorage)
      // =====================================================
      const welcomeModal = document.getElementById('welcomeModal');
      const dontShowAgain = document.getElementById('dontShowAgain');
      if (sessionStorage.getItem('vexagigs_welcome_dismissed') !== 'true') {
        welcomeModal.classList.remove('hidden');
        welcomeModal.classList.add('flex');
      }
      document.getElementById('welcomeDismissBtn').addEventListener('click', () => {
        if (dontShowAgain.checked) {
          sessionStorage.setItem('vexagigs_welcome_dismissed', 'true');
        }
        welcomeModal.classList.add('hidden');
        welcomeModal.classList.remove('flex');
      });

      // =====================================================
      // 5. STACKED SIGNATURE INCOME CARD SLIDESHOW (7 Cards)
      // =====================================================
      const incomeCards = [
        { key: 'total', title: 'Total Income', backDigits: '•••• •••• •••• 7216', frontDigits: '•••• •••• •••• 4364', cta: 'Payout', href: 'wallet.html' },
        { key: 'freelance', title: 'Freelance Income', backDigits: '•••• •••• •••• 8821', frontDigits: '•••• •••• •••• 1940', cta: 'View Track', href: 'freelance.html' },
        { key: 'scenariox', title: 'ScenarioX Income', backDigits: '•••• •••• •••• 5014', frontDigits: '•••• •••• •••• 3312', cta: 'View Track', href: 'dropshipping.html' },
        { key: 'script', title: 'Script Income', backDigits: '•••• •••• •••• 6190', frontDigits: '•••• •••• •••• 7745', cta: 'View Track', href: 'script-writing.html' },
        { key: 'advert', title: 'Advert Income', backDigits: '•••• •••• •••• 2408', frontDigits: '•••• •••• •••• 9183', cta: 'View Track', href: 'ads-stream.html' },
        { key: 'appweb', title: 'App/Web Income', backDigits: '•••• •••• •••• 3765', frontDigits: '•••• •••• •••• 6029', cta: 'View Track', href: 'test-hub.html' },
        { key: 'trading', title: 'Trading Income', backDigits: '•••• •••• •••• 9452', frontDigits: '•••• •••• •••• 1158', cta: 'View Track', href: 'trading.html' }
      ];

      const carousel = document.getElementById('incomeCarousel');
      const dotsWrap = document.getElementById('carouselDots');

      carousel.innerHTML = incomeCards.map(c => `
        <article class="income-slide vexa-card-stack">
          <!-- Peeking Gold Backing Rim -->
          <div class="vexa-card-backing">
            <span class="inline-flex h-5 w-8 items-center justify-center rounded-md bg-[#1D0A45] text-[10px] font-black text-[#F7C927]">VX</span>
            <span class="text-xs font-bold tracking-widest tabular-nums">${c.backDigits}</span>
          </div>

          <!-- Foreground Violet-to-Royal-Purple Card -->
          <div class="vexa-card-front">
            <div class="flex items-center justify-between">
              <span class="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-xs font-bold text-[#F7C927]">$</span>
              <span class="text-xs font-semibold tracking-widest text-white/85 tabular-nums">${c.frontDigits}</span>
            </div>

            <div class="my-3 flex items-end justify-between gap-4">
              <div>
                <p class="text-xs font-medium text-white/75">${c.title}</p>
                <p class="mt-0.5 font-display text-3xl font-extrabold tracking-tight text-white tabular-nums" data-balance="${c.key}">$0.00</p>
              </div>
              <div class="text-right">
                <p class="text-[10px] uppercase tracking-wider text-white/65">Exp. Date</p>
                <p class="text-xs font-bold text-white tabular-nums">08/28</p>
              </div>
            </div>

            <div class="pb-1">
              <p class="text-[10px] uppercase tracking-wider text-white/65">Name</p>
              <p class="font-display text-sm font-bold text-white" data-user-name>Guzy</p>
            </div>

            <!-- Distinctive Notched Bottom-Right Cutout Pill Button -->
            <div class="card-notch-wrap">
              <a href="${c.href}" class="card-notch-btn">
                <span class="card-notch-plus">+</span>
                <span>${c.cta}</span>
              </a>
            </div>
          </div>
        </article>
      `).join('');

      dotsWrap.innerHTML = incomeCards.map((_, i) => `
        <button type="button" data-dot="${i}" aria-label="Slide to ${incomeCards[i].title}" class="h-2 rounded-full transition-all ${i === 0 ? 'w-7 bg-[#240859]' : 'w-2 bg-[#240859]/25'}"></button>
      `).join('');

      function updateDots(activeIdx) {
        dotsWrap.querySelectorAll('[data-dot]').forEach((dot, i) => {
          const isDark = htmlEl.getAttribute('data-theme') === 'dark';
          if (i === activeIdx) {
            dot.className = `h-2 w-7 rounded-full transition-all ${isDark ? 'bg-[#F7C927]' : 'bg-[#240859]'}`;
          } else {
            dot.className = `h-2 w-2 rounded-full transition-all ${isDark ? 'bg-white/25' : 'bg-[#240859]/25'}`;
          }
        });
      }

      const slideStepWidth = () => (carousel.querySelector('.income-slide')?.offsetWidth || 400) + 20;
      document.getElementById('slidePrevBtn').addEventListener('click', () => carousel.scrollBy({ left: -slideStepWidth(), behavior: 'smooth' }));
      document.getElementById('slideNextBtn').addEventListener('click', () => carousel.scrollBy({ left: slideStepWidth(), behavior: 'smooth' }));

      dotsWrap.querySelectorAll('[data-dot]').forEach(dot => {
        dot.addEventListener('click', () => {
          carousel.scrollTo({ left: Number(dot.dataset.dot) * slideStepWidth(), behavior: 'smooth' });
        });
      });

      carousel.addEventListener('scroll', () => {
        const idx = Math.round(carousel.scrollLeft / slideStepWidth());
        updateDots(Math.min(incomeCards.length - 1, Math.max(0, idx)));
      }, { passive: true });

      // =====================================================
      // 6. COMPANY TESTIMONY HUB (80 Unique Global Entries)
      // =====================================================
      const testimonies = [
        { name: 'Chidinma Okafor', country: 'Nigeria', flag: '🇳🇬', company: 'Northstar Media US', amount: '$140' },
        { name: 'Kwame Mensah', country: 'Ghana', flag: '🇬🇭', company: 'Apex Digital LLC', amount: '$210' },
        { name: 'Amina Hassan', country: 'Kenya', flag: '🇰🇪', company: 'BluePeak Ventures', amount: '$95' },
        { name: 'Thabo Mokoena', country: 'South Africa', flag: '🇿🇦', company: 'Crestline Labs', amount: '$320' },
        { name: 'Marcus Bennett', country: 'United States', flag: '🇺🇸', company: 'Horizon Commerce', amount: '$450' },
        { name: 'Sophie Carter', country: 'United Kingdom', flag: '🇬🇧', company: 'Summit Retail US', amount: '$185' },
        { name: 'Jean-Paul Uwimana', country: 'Rwanda', flag: '🇷🇼', company: 'Vanguard Ops Inc.', amount: '$115' },
        { name: 'Liam Thompson', country: 'Canada', flag: '🇨🇦', company: 'ClearPath Digital', amount: '$275' },
        { name: 'Fatima Al-Mansoor', country: 'Egypt', flag: '🇪🇬', company: 'Redwood Analytics', amount: '$160' },
        { name: 'Priya Nair', country: 'India', flag: '🇮🇳', company: 'SignalWorks US', amount: '$230' },
        { name: 'Mateo Silva', country: 'Brazil', flag: '🇧🇷', company: 'Orbit Cloud LLC', amount: '$125' },
        { name: 'Jessa Santos', country: 'Philippines', flag: '🇵🇭', company: 'Harbor Media Group', amount: '$190' },
        { name: 'Samuel Adeyemi', country: 'Nigeria', flag: '🇳🇬', company: 'Keystone Systems', amount: '$300' },
        { name: 'Grace Otieno', country: 'Kenya', flag: '🇰🇪', company: 'Bridgewater Labs', amount: '$85' },
        { name: 'Kojo Boateng', country: 'Ghana', flag: '🇬🇭', company: 'Ironclad Media', amount: '$175' },
        { name: 'Lerato Dlamini', country: 'South Africa', flag: '🇿🇦', company: 'Silverline US', amount: '$260' },
        { name: 'David Namanya', country: 'Uganda', flag: '🇺🇬', company: 'Meridian Partners', amount: '$100' },
        { name: 'Baraka Mwangi', country: 'Tanzania', flag: '🇹🇿', company: 'Vertex Studio US', amount: '$130' },
        { name: 'Ngozi Eze', country: 'Nigeria', flag: '🇳🇬', company: 'Elevate Commerce', amount: '$240' },
        { name: 'Daniel Kofi', country: 'Ghana', flag: '🇬🇭', company: 'Atlas Freight US', amount: '$155' },
        { name: 'Olivia Wright', country: 'United Kingdom', flag: '🇬🇧', company: 'Westgate Media', amount: '$295' },
        { name: 'Noah Brooks', country: 'United States', flag: '🇺🇸', company: 'Kinetic Growth', amount: '$380' },
        { name: 'Chloe Martin', country: 'Canada', flag: '🇨🇦', company: 'Brightleaf Tech', amount: '$145' },
        { name: 'Arjun Patel', country: 'India', flag: '🇮🇳', company: 'Foundry Digital', amount: '$205' },
        { name: 'Camila Rocha', country: 'Brazil', flag: '🇧🇷', company: 'Coastal Ads LLC', amount: '$110' },
        { name: 'Mark Villanueva', country: 'Philippines', flag: '🇵🇭', company: 'Beacon App Hub', amount: '$90' },
        { name: 'Tunde Bakare', country: 'Nigeria', flag: '🇳🇬', company: 'Pinnacle Scripts', amount: '$225' },
        { name: 'Esther Wanjiku', country: 'Kenya', flag: '🇰🇪', company: 'TrueNorth Retail', amount: '$135' },
        { name: 'Yaw Asante', country: 'Ghana', flag: '🇬🇭', company: 'Summit Pulse US', amount: '$165' },
        { name: 'Sipho Ndlovu', country: 'South Africa', flag: '🇿🇦', company: 'Corewave Media', amount: '$285' },
        { name: 'Claudine Mukamana', country: 'Rwanda', flag: '🇷🇼', company: 'Evergreen Commerce', amount: '$120' },
        { name: 'Hassan Omar', country: 'Egypt', flag: '🇪🇬', company: 'Skyline Ventures', amount: '$250' },
        { name: 'Ibrahim Ssebugwawo', country: 'Uganda', flag: '🇺🇬', company: 'PrimeEdge Digital', amount: '$105' },
        { name: 'Neema Juma', country: 'Tanzania', flag: '🇹🇿', company: 'Vector Ads US', amount: '$150' },
        { name: 'Kemi Adebayo', country: 'Nigeria', flag: '🇳🇬', company: 'Cloudline LLC', amount: '$310' },
        { name: 'Brian Kimani', country: 'Kenya', flag: '🇰🇪', company: 'Oakridge Labs', amount: '$170' },
        { name: 'Abena Osei', country: 'Ghana', flag: '🇬🇭', company: 'Momentum Retail', amount: '$195' },
        { name: 'Zandi Khumalo', country: 'South Africa', flag: '🇿🇦', company: 'Clearview Media', amount: '$220' },
        { name: 'Ethan Foster', country: 'United States', flag: '🇺🇸', company: 'Northbridge US', amount: '$410' },
        { name: 'Amelia Hughes', country: 'United Kingdom', flag: '🇬🇧', company: 'Sterling Digital', amount: '$270' },
        { name: 'Lucas Tremblay', country: 'Canada', flag: '🇨🇦', company: 'MaplePeak Tech', amount: '$160' },
        { name: 'Rohan Sharma', country: 'India', flag: '🇮🇳', company: 'Axis Content US', amount: '$180' },
        { name: 'Lucas Almeida', country: 'Brazil', flag: '🇧🇷', company: 'PrimeFlow Ads', amount: '$140' },
        { name: 'Angelica Reyes', country: 'Philippines', flag: '🇵🇭', company: 'PulseTest Labs', amount: '$95' },
        { name: 'Femi Ogunleye', country: 'Nigeria', flag: '🇳🇬', company: 'Harbor Scripts', amount: '$265' },
        { name: 'Mercy Cherono', country: 'Kenya', flag: '🇰🇪', company: 'Cedar Commerce', amount: '$115' },
        { name: 'Ebo Quaye', country: 'Ghana', flag: '🇬🇭', company: 'Titan Digital US', amount: '$200' },
        { name: 'Kagiso Molefe', country: 'South Africa', flag: '🇿🇦', company: 'Redstone Markets', amount: '$340' },
        { name: 'Eric Habimana', country: 'Rwanda', flag: '🇷🇼', company: 'SwiftTask LLC', amount: '$100' },
        { name: 'Salma Ibrahim', country: 'Egypt', flag: '🇪🇬', company: 'Lumen Studios US', amount: '$215' },
        { name: 'Sarah Nabirye', country: 'Uganda', flag: '🇺🇬', company: 'DirectScale US', amount: '$125' },
        { name: 'Joseph Mushi', country: 'Tanzania', flag: '🇹🇿', company: 'Metro Ads Group', amount: '$145' },
        { name: 'Uche Nnadi', country: 'Nigeria', flag: '🇳🇬', company: 'Silverbridge US', amount: '$280' },
        { name: 'Faith Mutua', country: 'Kenya', flag: '🇰🇪', company: 'BrightSpark Hub', amount: '$130' },
        { name: 'Nana Darko', country: 'Ghana', flag: '🇬🇭', company: 'Apex Scripts LLC', amount: '$165' },
        { name: 'Ayanda Zulu', country: 'South Africa', flag: '🇿🇦', company: 'Summit Markets', amount: '$305' },
        { name: 'Mason Clark', country: 'United States', flag: '🇺🇸', company: 'Veridian Group', amount: '$490' },
        { name: 'Charlotte Evans', country: 'United Kingdom', flag: '🇬🇧', company: 'Thames Digital US', amount: '$235' },
        { name: 'Jack Wilson', country: 'Canada', flag: '🇨🇦', company: 'Pacific Commerce', amount: '$190' },
        { name: 'Ananya Verma', country: 'India', flag: '🇮🇳', company: 'NovaTest Hub', amount: '$155' },
        { name: 'Beatriz Costa', country: 'Brazil', flag: '🇧🇷', company: 'Solis Media US', amount: '$175' },
        { name: 'Rafael Cruz', country: 'Philippines', flag: '🇵🇭', company: 'Streamline Ads', amount: '$110' },
        { name: 'Bola Adesina', country: 'Nigeria', flag: '🇳🇬', company: 'Vanguard Scripts', amount: '$245' },
        { name: 'Kevin Ochieng', country: 'Kenya', flag: '🇰🇪', company: 'Fieldwork US LLC', amount: '$160' },
        { name: 'Priscilla Tetteh', country: 'Ghana', flag: '🇬🇭', company: 'Goldline Retail', amount: '$185' },
        { name: 'Mpho Sithole', country: 'South Africa', flag: '🇿🇦', company: 'Pinnacle Trade', amount: '$360' },
        { name: 'Patrick Niyonzima', country: 'Rwanda', flag: '🇷🇼', company: 'AlphaTest Labs', amount: '$95' },
        { name: 'Youssef Nabil', country: 'Egypt', flag: '🇪🇬', company: 'Delta Commerce', amount: '$220' },
        { name: 'Moses Okello', country: 'Uganda', flag: '🇺🇬', company: 'Summit Task Hub', amount: '$135' },
        { name: 'Amina Salim', country: 'Tanzania', flag: '🇹🇿', company: 'Clearline Media', amount: '$120' },
        { name: 'Seyi Balogun', country: 'Nigeria', flag: '🇳🇬', company: 'Keystone Ads US', amount: '$295' },
        { name: 'Diana Njeri', country: 'Kenya', flag: '🇰🇪', company: 'FirstChoice US', amount: '$150' },
        { name: 'Richard Frimpong', country: 'Ghana', flag: '🇬🇭', company: 'Metro Scripts', amount: '$170' },
        { name: 'Bongani Mahlangu', country: 'South Africa', flag: '🇿🇦', company: 'Broadview Labs', amount: '$275' },
        { name: 'Logan Rivera', country: 'United States', flag: '🇺🇸', company: 'Catalyst Digital', amount: '$420' },
        { name: 'Emily Patel', country: 'United Kingdom', flag: '🇬🇧', company: 'Northgate Media', amount: '$205' },
        { name: 'Hannah Lee', country: 'Canada', flag: '🇨🇦', company: 'TrueScale US', amount: '$195' },
        { name: 'Vikram Singh', country: 'India', flag: '🇮🇳', company: 'EdgeMarket LLC', amount: '$240' },
        { name: 'Gabriel Souza', country: 'Brazil', flag: '🇧🇷', company: 'Riverfront Ads', amount: '$130' },
        { name: 'Clarissa Mendoza', country: 'Philippines', flag: '🇵🇭', company: 'GlobalTest Hub', amount: '$115' }
      ];

      const feedEl = document.getElementById('testimonyFeed');
      let feedIndex = 0;
      let feedPaused = false;

      function buildFeedRow(entry, isNew = false) {
        const row = document.createElement('div');
        row.className = `surface-elevated flex items-center justify-between gap-3 rounded-2xl px-4 py-3 ${isNew ? 'feed-row-new' : ''}`;
        row.innerHTML = `
          <div class="flex min-w-0 items-center gap-3">
            <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#240859]/10 text-lg" aria-hidden="true">${entry.flag}</span>
            <div class="min-w-0">
              <p class="truncate font-display text-sm font-bold" style="color: var(--text-primary);">
                ${entry.name} <span class="text-xs font-medium" style="color: var(--text-muted);">&bull; ${entry.country}</span>
              </p>
              <p class="truncate text-xs" style="color: var(--text-muted);">via ${entry.company} &bull; just now</p>
            </div>
          </div>
          <span class="shrink-0 rounded-full bg-[#F7C927]/20 px-3 py-1 text-xs font-extrabold tabular-nums" style="color: var(--text-primary);">
            Just withdrew ${entry.amount}
          </span>
        `;
        return row;
      }

      // Seed initial 6 rows
      for (let i = 0; i < 6; i++) {
        feedEl.appendChild(buildFeedRow(testimonies[feedIndex % testimonies.length], false));
        feedIndex++;
      }

      // Pause on hover so users can read
      feedEl.addEventListener('mouseenter', () => { feedPaused = true; });
      feedEl.addEventListener('mouseleave', () => { feedPaused = false; });

      // Pop in a new entry smoothly every ~3.2s
      setInterval(() => {
        if (feedPaused) return;
        const entry = testimonies[feedIndex % testimonies.length];
        feedIndex++;
        feedEl.prepend(buildFeedRow(entry, true));
        while (feedEl.children.length > 20) {
          feedEl.removeChild(feedEl.lastElementChild);
        }
      }, 3200);
    });
