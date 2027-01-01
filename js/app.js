
    document.addEventListener('DOMContentLoaded', () => {
      // 1. Initial Preloader (~1.8s) then reveal page & initialize AOS
      const preloader = document.getElementById('intro-preloader');
      const preloaderBar = document.getElementById('preloader-bar');
      const preloaderPct = document.getElementById('preloader-pct');

      function initAOS() {
        if (window.AOS) {
          AOS.init({ duration: 700, once: true, offset: 50, easing: 'ease-out-cubic' });
          AOS.refresh();
        }
      }

      if (preloader && preloaderBar && preloaderPct) {
        let p = 0;
        const interval = setInterval(() => {
          p = Math.min(100, p + 5);
          preloaderBar.style.width = `${p}%`;
          preloaderPct.textContent = `${p}%`;
          if (p >= 100) {
            clearInterval(interval);
            setTimeout(() => {
              preloader.classList.add('is-hidden');
              initAOS();
            }, 180);
          }
        }, 80);
      } else {
        initAOS();
      }

      // Dynamic copyright year
      document.getElementById('year').textContent = new Date().getFullYear();

      // 2. Scroll Progress Bar
      const scrollBar = document.getElementById('scroll-progress');
      window.addEventListener('scroll', () => {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
        scrollBar.style.width = `${pct}%`;
      }, { passive: true });

      // 3. Mobile Drawer
      const menuBtn = document.getElementById('mobile-menu-btn');
      const drawer = document.getElementById('mobile-drawer');
      menuBtn.addEventListener('click', () => {
        const isOpen = !drawer.classList.toggle('hidden');
        menuBtn.setAttribute('aria-expanded', String(isOpen));
      });
      drawer.querySelectorAll('.mobile-link').forEach(link => {
        link.addEventListener('click', () => {
          drawer.classList.add('hidden');
          menuBtn.setAttribute('aria-expanded', 'false');
        });
      });

      // 4. "6 Ways to Earn" Data & Matrix (strictly Script Writing)
      const tracksData = [
        {
          id: 'freelance', code: '01', category: 'skills',
          title: 'Vexa Freelance',
          tagline: 'Find jobs, complete verified tasks, and get rewarded.',
          summary: 'Connect directly with clients needing skilled digital execution. Browse briefs, accept matching work, submit deliverables, and earn once approved.',
          steps: ['Find a Job', 'Review Details', 'Accept the Job', 'Complete & Submit', 'Get Rewarded'],
          image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=900&q=80'
        },
        {
          id: 'dropshipping', code: '02', category: 'commerce',
          title: 'Vexa Dropshipping',
          tagline: 'Sell products online with zero physical inventory.',
          summary: 'Showcase curated affordable products, attract buyers, receive orders, and earn profit margins without owning or stocking items yourself.',
          steps: ['Showcase Products', 'Attract Buyers', 'Receive Orders', 'Earn Profit'],
          image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=900&q=80'
        },
        {
          id: 'script-writing', code: '03', category: 'skills',
          title: 'Vexa Script Writing',
          tagline: 'Turn storytelling, scripts & social media into income.',
          summary: 'Craft compelling scripts, videos, and digital assets tailored for distribution across WhatsApp, Facebook, TikTok, and Snapchat.',
          steps: ['Draft Script', 'Produce Media', 'Post to Socials', 'Claim Reward'],
          image: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=900&q=80'
        },
        {
          id: 'adverts', code: '04', category: 'engagement',
          title: 'Vexa Adverts Stream',
          tagline: 'Turn everyday screen time into verified rewards.',
          summary: 'Explore available campaign advertisements, watch and engage as required, and claim rewards for your attention.',
          steps: ['Explore Ads', 'Watch & Like', 'Complete Check', 'Claim Earnings'],
          image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80'
        },
        {
          id: 'test-hub', code: '05', category: 'engagement',
          title: 'App/Web Test Hub',
          tagline: 'Download apps, review sites, and earn feedback rewards.',
          summary: 'Test listed mobile apps and websites, rate your experience honestly, write a concise review, and submit to unlock earnings.',
          steps: ['Choose App/Site', 'Download', 'Rate It', 'Write Review', 'Submit & Earn'],
          image: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=900&q=80'
        },
        {
          id: 'trading', code: '06', category: 'commerce',
          title: 'Stock/Forex Trading',
          tagline: 'Monitor global markets and execute trading strategies.',
          summary: 'Access the VexaGigs market workspace to track stocks and forex movements while applying disciplined trading strategies.',
          steps: ['Monitor Markets', 'Plan Strategy', 'Execute Trades', 'Track Growth'],
          image: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=900&q=80'
        }
      ];

      let activeFilter = 'all';
      let activeTrackId = 'freelance';
      const tracksGrid = document.getElementById('tracks-grid');
      const inspectorContent = document.getElementById('inspector-content');
      const filterBtns = document.querySelectorAll('.filter-btn');

      function renderInspector(track) {
        if (!inspectorContent || !track) return;
        inspectorContent.innerHTML = `
          <div class="panel-fade">
            <div class="overflow-hidden rounded-2xl border border-[#240859]/10 aspect-[16/9] mb-5 bg-[#1B0544]">
              <img src="${track.image}" alt="${track.title}" class="h-full w-full object-cover" onerror="this.src='https://placehold.co/800x450/1B0544/F7C927?text=${encodeURIComponent(track.title)}';" />
            </div>
            <div class="flex items-center justify-between gap-4">
              <span class="rounded-full bg-[#240859] px-3 py-1 text-xs font-bold text-[#F7C927] tabular-nums">Track ${track.code}</span>
              <span class="text-xs font-semibold uppercase tracking-wider text-[#3A2A66]">${track.category}</span>
            </div>
            <h3 class="mt-3 font-display text-2xl font-extrabold text-[#1D0A45]">${track.title}</h3>
            <p class="mt-2 text-sm leading-relaxed text-[#3A2A66]">${track.summary}</p>
            <div class="mt-5">
              <p class="text-xs font-bold uppercase tracking-widest text-[#240859]">Workflow Steps</p>
              <ol class="mt-2.5 flex flex-wrap gap-2">
                ${track.steps.map((step, i) => `
                  <li class="inline-flex items-center gap-1.5 rounded-xl border border-[#240859]/15 bg-[#FFF9DC] px-3 py-1.5 text-xs font-semibold text-[#1D0A45]">
                    <span class="font-bold text-[#240859] tabular-nums">${i + 1}.</span> ${step}
                  </li>
                `).join('')}
              </ol>
            </div>
            <button type="button" data-open-apply data-track-prefill="${track.title}" class="mt-6 w-full rounded-full bg-[#240859] py-3 text-sm font-bold text-[#F7C927] transition-colors hover:bg-[#2E0C6E]">
              Apply for Talent &mdash; ${track.title}
            </button>
          </div>
        `;
        bindApplyTriggers();
      }

      function renderTracksGrid() {
        const filtered = activeFilter === 'all' ? tracksData : tracksData.filter(t => t.category === activeFilter);
        if (!filtered.some(t => t.id === activeTrackId) && filtered.length) {
          activeTrackId = filtered[0].id;
        }
        tracksGrid.innerHTML = filtered.map(track => {
          const isActive = track.id === activeTrackId;
          return `
            <button type="button" data-track-id="${track.id}" class="track-card text-left rounded-2xl border p-5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#240859] ${isActive ? 'is-active' : 'border-[#240859]/12 bg-[#FFF9DC] hover:border-[#240859]/40'}">
              <div class="flex items-center justify-between">
                <span class="font-display text-sm font-extrabold tabular-nums ${isActive ? 'text-[#F7C927]' : 'text-[#240859]'}">${track.code}</span>
                <span class="text-xs font-semibold ${isActive ? 'text-[#F7C927]' : 'text-[#3A2A66]'}">&rarr;</span>
              </div>
              <h3 class="mt-3 font-display text-lg font-bold ${isActive ? 'text-white' : 'text-[#1D0A45]'}">${track.title}</h3>
              <p class="mt-1.5 text-xs leading-relaxed ${isActive ? 'text-[#EAE4FA]/85' : 'text-[#3A2A66]'}">${track.tagline}</p>
            </button>
          `;
        }).join('');

        tracksGrid.querySelectorAll('[data-track-id]').forEach(btn => {
          btn.addEventListener('click', () => {
            activeTrackId = btn.dataset.trackId;
            renderTracksGrid();
          });
        });
        renderInspector(tracksData.find(t => t.id === activeTrackId));
      }

      filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          activeFilter = btn.dataset.filter;
          filterBtns.forEach(b => {
            b.classList.remove('bg-[#240859]', 'text-[#F7C927]', 'font-bold');
            b.classList.add('text-[#3A2A66]', 'font-semibold');
          });
          btn.classList.add('bg-[#240859]', 'text-[#F7C927]', 'font-bold');
          btn.classList.remove('text-[#3A2A66]', 'font-semibold');
          renderTracksGrid();
        });
      });

      // 5. Interactive 5-Step Workflow Stepper
      const workflowSteps = [
        { step: '01', label: 'Apply / Find a Job', badge: 'Discovery', title: 'Browse verified global briefs', desc: 'Explore active assignments tailored to your skills across design, writing, operations, and digital support.' },
        { step: '02', label: 'Review Details', badge: 'Transparency', title: 'Check requirements & payout upfront', desc: 'Read scope, delivery deadlines, and clear approval criteria before committing your time.' },
        { step: '03', label: 'Accept the Job', badge: 'Assignment', title: 'Lock in your active task slot', desc: 'Claim the brief inside your VexaGigs workspace with a dedicated submission checklist.' },
        { step: '04', label: 'Complete & Submit', badge: 'Execution', title: 'Deliver clean work on schedule', desc: 'Upload your completed deliverable directly for US branch quality verification.' },
        { step: '05', label: 'Get Rewarded', badge: 'Payout', title: 'Receive approved earnings', desc: 'Once verified, funds credit to your balance for smooth cross-border withdrawal.' }
      ];
      let activeStepIdx = 0;
      const stepperButtons = document.getElementById('stepper-buttons');
      const stepperPreview = document.getElementById('stepper-preview');

      function renderStepper() {
        stepperButtons.innerHTML = workflowSteps.map((ws, i) => `
          <button type="button" data-step-idx="${i}" class="stepper-btn rounded-xl border px-3.5 py-3 text-left text-xs font-bold transition-all ${i === activeStepIdx ? 'is-active' : 'border-[#240859]/15 bg-white text-[#1D0A45] hover:border-[#240859]/50'}">
            <span class="block text-[10px] opacity-75 tabular-nums">STEP ${ws.step}</span>
            <span class="mt-0.5 block truncate">${ws.label}</span>
          </button>
        `).join('');
        const current = workflowSteps[activeStepIdx];
        stepperPreview.innerHTML = `
          <div class="panel-fade flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div class="max-w-xl">
              <span class="inline-flex items-center gap-2 rounded-full bg-[#FBF0B8] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#240859]">${current.badge}</span>
              <h3 class="mt-3 font-display text-xl font-extrabold text-[#1D0A45]">${current.title}</h3>
              <p class="mt-1.5 text-sm leading-relaxed text-[#3A2A66]">${current.desc}</p>
            </div>
            <div class="shrink-0 flex items-center gap-3">
              <span class="font-display text-4xl font-extrabold text-[#240859]/15 tabular-nums">${current.step}</span>
              <button type="button" data-open-apply data-track-prefill="Vexa Freelance" class="rounded-full bg-[#240859] px-5 py-2.5 text-xs font-bold text-[#F7C927] hover:bg-[#2E0C6E] transition-colors">
                Apply for Talent
              </button>
            </div>
          </div>
        `;
        stepperButtons.querySelectorAll('[data-step-idx]').forEach(btn => {
          btn.addEventListener('click', () => { activeStepIdx = Number(btn.dataset.stepIdx); renderStepper(); });
        });
        bindApplyTriggers();
      }

      // 6. 7-Slide Editorial Showcase Carousel
      const slides = [
        { code: '01', eyebrow: 'Platform Overview', title: 'What VexaGigs Is', body: 'An innovative digital platform combining skills, business opportunities, and income generation—plus product reselling—in one structured workspace.', pills: ['Skills & Services', 'Business Opportunities', 'Product Reselling'] },
        { code: '02', eyebrow: 'Track 01', title: 'Vexa Freelance', body: 'Turn your abilities into consistent rewards through a clear five-step workflow: Find a Job, Review Details, Accept the Job, Complete & Submit, and Get Rewarded.', pills: ['Find a Job', 'Submit Work', 'Get Rewarded'] },
        { code: '03', eyebrow: 'Track 02', title: 'Vexa Dropshipping', body: 'Sell products online without owning or stocking physical inventory. Showcase curated products, receive customer orders, and earn profit from successful sales.', pills: ['Zero Stock', 'Curated Products', 'Margin Earnings'] },
        { code: '04', eyebrow: 'Track 03', title: 'Vexa Script Writing', body: 'Turn storytelling into income by crafting engaging scripts, videos, and digital assets—then share them across WhatsApp, Facebook, TikTok, and Snapchat.', pills: ['Script Writing', 'Video Assets', 'Social Sharing'] },
        { code: '05', eyebrow: 'Track 04', title: 'Vexa Adverts Stream', body: 'Make everyday screen time more rewarding. Explore available advertisements, watch and engage with them as required, and claim rewards.', pills: ['Watch', 'Like', 'Claim Earnings'] },
        { code: '06', eyebrow: 'Track 05', title: 'App & Website Test-Hub', body: 'Download apps or visit listed websites, rate your experience, write a short honest review, and submit your feedback to earn rewards.', pills: ['Download', 'Rate It', 'Write a Review'] },
        { code: '07', eyebrow: 'Track 06', title: 'Stock & Forex Trading', body: 'Explore global financial markets inside the VexaGigs trading workspace. Monitor market movements and apply disciplined trading strategies.', pills: ['Stocks', 'Forex', 'Market Tracking'] }
      ];

      let currentSlide = 0;
      let autoPlayPct = 0;
      let isPaused = false;
      const slideVisual = document.getElementById('slide-visual');
      const slideCaption = document.getElementById('slide-caption');
      const slideCounter = document.getElementById('slide-counter');
      const slideProgress = document.getElementById('slide-progress');
      const slideDots = document.getElementById('slide-dots');
      const autoPlayBar = document.getElementById('autoplay-bar');
      const stage = document.getElementById('carousel-stage');

      function renderSlide() {
        const s = slides[currentSlide];
        slideCounter.textContent = `${String(currentSlide + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
        slideProgress.style.width = `${((currentSlide + 1) / slides.length) * 100}%`;
        slideVisual.innerHTML = `
          <div class="panel-fade">
            <span class="inline-block rounded-full border border-[#F7C927]/40 bg-[#F7C927]/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#F7C927]">${s.eyebrow}</span>
            <h3 class="mt-6 font-display text-3xl font-extrabold text-white sm:text-4xl">${s.title}</h3>
          </div>
          <p class="mt-8 font-display text-6xl font-extrabold text-white/10 tabular-nums">${s.code}</p>
        `;
        slideCaption.innerHTML = `
          <div class="panel-fade">
            <p class="text-base leading-relaxed text-[#3A2A66] sm:text-lg">${s.body}</p>
            <div class="mt-7 flex flex-wrap gap-2">
              ${s.pills.map(p => `<span class="rounded-xl border border-[#240859]/15 bg-white px-3.5 py-2 text-xs font-semibold text-[#1D0A45]">${p}</span>`).join('')}
            </div>
          </div>
        `;
        slideDots.innerHTML = slides.map((_, idx) => `
          <button type="button" data-slide-idx="${idx}" aria-label="Go to slide ${idx + 1}" class="h-2.5 rounded-full transition-all ${idx === currentSlide ? 'w-8 bg-[#240859]' : 'w-2.5 bg-[#240859]/25 hover:bg-[#240859]/50'}"></button>
        `).join('');
        slideDots.querySelectorAll('[data-slide-idx]').forEach(dot => {
          dot.addEventListener('click', () => { currentSlide = Number(dot.dataset.slideIdx); autoPlayPct = 0; renderSlide(); });
        });
      }

      document.getElementById('slide-prev').addEventListener('click', () => { currentSlide = (currentSlide - 1 + slides.length) % slides.length; autoPlayPct = 0; renderSlide(); });
      document.getElementById('slide-next').addEventListener('click', () => { currentSlide = (currentSlide + 1) % slides.length; autoPlayPct = 0; renderSlide(); });
      stage.addEventListener('mouseenter', () => isPaused = true);
      stage.addEventListener('mouseleave', () => isPaused = false);
      stage.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight') { currentSlide = (currentSlide + 1) % slides.length; autoPlayPct = 0; renderSlide(); }
        if (e.key === 'ArrowLeft') { currentSlide = (currentSlide - 1 + slides.length) % slides.length; autoPlayPct = 0; renderSlide(); }
      });

      let touchStartX = 0;
      stage.addEventListener('touchstart', e => touchStartX = e.changedTouches[0].screenX, { passive: true });
      stage.addEventListener('touchend', e => {
        const diff = e.changedTouches[0].screenX - touchStartX;
        if (Math.abs(diff) > 40) {
          currentSlide = diff < 0 ? (currentSlide + 1) % slides.length : (currentSlide - 1 + slides.length) % slides.length;
          autoPlayPct = 0;
          renderSlide();
        }
      }, { passive: true });

      setInterval(() => {
        if (isPaused) return;
        autoPlayPct += 2;
        autoPlayBar.style.width = `${autoPlayPct}%`;
        if (autoPlayPct >= 100) {
          autoPlayPct = 0;
          currentSlide = (currentSlide + 1) % slides.length;
          renderSlide();
        }
      }, 100);

      // 7. Apply for Talent Modal + Multi-Stage Registration Loading Overlay
      const applyModal = document.getElementById('apply-modal');
      const trackSelect = document.getElementById('applicant-track');
      const regOverlay = document.getElementById('registration-overlay');
      const regStatus = document.getElementById('reg-status');
      const regSub = document.getElementById('reg-sub');
      const regBar = document.getElementById('reg-bar');
      const regPct = document.getElementById('reg-pct');
      const regDoneBtn = document.getElementById('reg-done-btn');

      function openApplyModal(prefill) {
        if (prefill && trackSelect) trackSelect.value = prefill;
        applyModal.classList.remove('hidden');
        applyModal.classList.add('flex');
      }
      function closeApplyModal() {
        applyModal.classList.add('hidden');
        applyModal.classList.remove('flex');
      }
      function bindApplyTriggers() {
        document.querySelectorAll('[data-open-apply]').forEach(btn => {
          btn.onclick = () => openApplyModal(btn.dataset.trackPrefill);
        });
      }
      document.getElementById('close-apply-modal').addEventListener('click', closeApplyModal);
      applyModal.addEventListener('click', e => { if (e.target === applyModal) closeApplyModal(); });

      function runRegistrationFlow() {
        closeApplyModal();
        regOverlay.classList.remove('hidden');
        regOverlay.classList.add('flex');
        regDoneBtn.classList.add('hidden');
        regBar.style.width = '0%';
        regPct.textContent = '0%';

        const stages = [
          { at: 15, text: 'Submitting your talent profile...', sub: 'Validating your information' },
          { at: 45, text: 'Connecting to VexaGigs US Branch...', sub: 'Routing to global onboarding' },
          { at: 78, text: 'Finalizing workspace setup...', sub: 'Enabling your selected earning tracks' },
          { at: 100, text: 'Application received — redirecting...', sub: 'Welcome to VexaGigs!' }
        ];
        let progress = 0;
        const timer = setInterval(() => {
          progress = Math.min(100, progress + 4);
          regBar.style.width = `${progress}%`;
          regPct.textContent = `${progress}%`;
          const stageMatch = stages.filter(s => progress >= s.at).pop();
          if (stageMatch) {
            regStatus.textContent = stageMatch.text;
            regSub.textContent = stageMatch.sub;
          }
          if (progress >= 100) {
            clearInterval(timer);
            regDoneBtn.classList.remove('hidden');
          }
        }, 120);
      }

      regDoneBtn.addEventListener('click', () => {
        regOverlay.classList.add('hidden');
        regOverlay.classList.remove('flex');
        document.getElementById('apply-form').reset();
        document.getElementById('footer-waitlist-form').reset();
      });

      document.getElementById('apply-form').addEventListener('submit', e => {
        e.preventDefault();
        runRegistrationFlow();
      });
      document.getElementById('footer-waitlist-form').addEventListener('submit', e => {
        e.preventDefault();
        runRegistrationFlow();
      });

      // Initialize interactive components
      renderTracksGrid();
      renderStepper();
      renderSlide();
      bindApplyTriggers();
    });
