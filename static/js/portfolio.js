/**
 * SlideCraft Studio - Portfolio Page JavaScript (portfolio.js)
 * 3D Showcase, Swiper, Canvas Particles, Timeline, Comments, Lightbox
 */

// ==========================================
// GLOBAL TEMPLATE DETAIL HELPERS (TOP-LEVEL)
// ==========================================
window.lightboxGallery = [];
window.lightboxCurrentIndex = 0;

window.openLightbox = function (imgSrc, titleText, templateId) {
  const lightbox = document.getElementById('slide-lightbox');
  if (!lightbox) return;

  if (window.currentTemplateGallery && window.currentTemplateGallery.length > 0) {
    window.lightboxGallery = [...window.currentTemplateGallery];
  } else {
    const thumbs = Array.from(document.querySelectorAll('#detail-thumbnails-strip .thumb-item'));
    if (thumbs.length > 0) {
      window.lightboxGallery = thumbs.map(t => t.dataset.src || t.querySelector('img')?.src).filter(Boolean);
    }
  }

  if (!window.lightboxGallery || window.lightboxGallery.length === 0) {
    const mainImg = document.getElementById('main-detail-img');
    const currentSrc = imgSrc || (mainImg ? mainImg.src : '/static/images/slogan.webp');
    window.lightboxGallery = [
      currentSrc,
      '/static/images/portfolio-cover2.webp',
      '/static/images/portfolio-cover3.webp',
      '/static/images/679ba168-e731-4e60-9a25-d19c484c6483.webp'
    ];
  }

  const mainImg = document.getElementById('main-detail-img');
  const currentSrc = mainImg ? mainImg.src : '';
  let activeIdx = window.lightboxGallery.findIndex(src => src === currentSrc || (currentSrc && currentSrc.endsWith(src)) || (src && src.endsWith(currentSrc)));
  if (activeIdx < 0) activeIdx = 0;
  window.lightboxCurrentIndex = activeIdx;

  const stripContainer = document.getElementById('lightbox-thumbnails-container');
  if (stripContainer && window.lightboxGallery.length > 0) {
    stripContainer.innerHTML = window.lightboxGallery.map((src, i) => `
      <div class="lb-thumb-item ${i === window.lightboxCurrentIndex ? 'active' : ''}" onclick="window.selectLightboxSlide(${i})">
        <img src="${src}" alt="اسلاید ${i + 1}">
        <span class="lb-thumb-num">${(i + 1).toLocaleString('fa-IR')}</span>
      </div>
    `).join('');
  }

  const gridItems = document.getElementById('lightbox-all-grid-items');
  if (gridItems && window.lightboxGallery.length > 0) {
    gridItems.innerHTML = window.lightboxGallery.map((src, i) => `
      <div class="lb-grid-card ${i === window.lightboxCurrentIndex ? 'active' : ''}" onclick="window.selectLightboxSlide(${i}); window.toggleLightboxGrid(false);">
        <img src="${src}" alt="اسلاید ${i + 1}">
        <span class="card-num">اسلاید ${(i + 1).toLocaleString('fa-IR')}</span>
      </div>
    `).join('');
    const gridHeaderTitle = document.querySelector('.all-grid-header h3');
    if (gridHeaderTitle) {
      gridHeaderTitle.textContent = `تمامی اسلایدهای این قالب (${window.lightboxGallery.length.toLocaleString('fa-IR')} اسلاید)`;
    }
  }

  window.updateLightboxView();
  lightbox.classList.add('is-open');
  lightbox.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
};

window.updateLightboxView = function () {
  const lightboxImg = document.getElementById('lightbox-img');
  const counterBadge = document.getElementById('lightbox-counter-badge');
  const stripItems = document.querySelectorAll('#lightbox-thumbnails-container .lb-thumb-item');
  const gridCards = document.querySelectorAll('#lightbox-all-grid-items .lb-grid-card');

  if (lightboxImg && window.lightboxGallery.length > 0) {
    const src = window.lightboxGallery[window.lightboxCurrentIndex];
    if (src) lightboxImg.src = src;
  }

  if (counterBadge && window.lightboxGallery.length > 0) {
    counterBadge.textContent = `${(window.lightboxCurrentIndex + 1).toLocaleString('fa-IR')} / ${(window.lightboxGallery.length).toLocaleString('fa-IR')}`;
  }

  if (stripItems) {
    stripItems.forEach((item, idx) => {
      const isActive = idx === window.lightboxCurrentIndex;
      item.classList.toggle('active', isActive);
      if (isActive) {
        item.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    });
  }

  if (gridCards) {
    gridCards.forEach((card, idx) => {
      card.classList.toggle('active', idx === window.lightboxCurrentIndex);
    });
  }
};

window.scrollLightboxThumbnails = function (delta) {
  const container = document.getElementById('lightbox-thumbnails-container');
  if (container) {
    container.scrollBy({ left: delta, behavior: 'smooth' });
  }
};

window.navigateLightbox = function (direction) {
  if (!window.lightboxGallery || window.lightboxGallery.length === 0) return;
  let newIdx = window.lightboxCurrentIndex + direction;
  if (newIdx < 0) newIdx = window.lightboxGallery.length - 1;
  if (newIdx >= window.lightboxGallery.length) newIdx = 0;
  window.lightboxCurrentIndex = newIdx;
  window.updateLightboxView();
};

window.selectLightboxSlide = function (idx) {
  if (!window.lightboxGallery || idx < 0 || idx >= window.lightboxGallery.length) return;
  window.lightboxCurrentIndex = idx;
  window.updateLightboxView();
};

window.toggleLightboxGrid = function (forceState) {
  const overlay = document.getElementById('lightbox-all-grid-overlay');
  if (!overlay) return;
  if (typeof forceState === 'boolean') {
    overlay.style.display = forceState ? 'flex' : 'none';
  } else {
    overlay.style.display = (overlay.style.display === 'none' || !overlay.style.display) ? 'flex' : 'none';
  }
};

window.closeLightbox = function () {
  const lightbox = document.getElementById('slide-lightbox');
  if (lightbox) {
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  const overlay = document.getElementById('lightbox-all-grid-overlay');
  if (overlay) overlay.style.display = 'none';
};

window.switchDetailTab = function (tabKey, btnEl) {
  document.querySelectorAll('.details-tabs-container .tab-btn').forEach(b => {
    b.classList.remove('active');
    b.setAttribute('aria-selected', 'false');
  });
  if (btnEl) {
    btnEl.classList.add('active');
    btnEl.setAttribute('aria-selected', 'true');
  }

  document.querySelectorAll('.details-tabs-container .tab-content-panel').forEach(panel => {
    panel.style.display = 'none';
  });

  const targetPanel = document.getElementById(`tab-panel-${tabKey}`);
  if (targetPanel) {
    targetPanel.style.display = 'block';
  }
};

window.toggleAccordionStep = function (headerBtn) {
  if (!headerBtn) return;
  const item = headerBtn.closest('.accordion-item');
  if (!item) return;

  const container = item.closest('.manual-steps-accordion') || document;
  const isCurrentlyOpen = item.classList.contains('open');

  // Close all accordion steps in the section
  container.querySelectorAll('.accordion-item').forEach(acc => {
    acc.classList.remove('open');
    const hBtn = acc.querySelector('.accordion-header');
    if (hBtn) hBtn.setAttribute('aria-expanded', 'false');
    const accIcon = acc.querySelector('.acc-icon');
    if (accIcon) accIcon.textContent = '+';
  });

  // Open the clicked step if it was closed
  if (!isCurrentlyOpen) {
    item.classList.add('open');
    headerBtn.setAttribute('aria-expanded', 'true');
    const icon = headerBtn.querySelector('.acc-icon');
    if (icon) icon.textContent = '−';
  }
};

window.updateSlideCounter = function (idx, total) {
  const counterBadge = document.getElementById('slide-counter-badge');
  if (counterBadge) {
    counterBadge.textContent = `${(idx + 1).toLocaleString('fa-IR')} / ${(total || 4).toLocaleString('fa-IR')}`;
  }
};

window.selectSlideIndex = function (newIdx) {
  const thumbs = document.querySelectorAll('#detail-thumbnails-strip .thumb-item:not(.thumb-more-item)');
  if (!thumbs || thumbs.length === 0) return;

  const gallery = window.currentTemplateGallery || [];
  const total = gallery.length > 0 ? gallery.length : thumbs.length;

  let targetIdx = Number(newIdx);
  if (isNaN(targetIdx)) targetIdx = 0;
  if (targetIdx < 0) targetIdx = total - 1;
  if (targetIdx >= total) targetIdx = 0;

  thumbs.forEach((t, i) => {
    t.classList.toggle('active', i === targetIdx);
  });

  const mainImg = document.getElementById('main-detail-img');
  if (mainImg) {
    let newSrc = '';
    if (gallery.length > 0 && gallery[targetIdx]) {
      newSrc = gallery[targetIdx];
    } else if (thumbs[targetIdx]) {
      newSrc = thumbs[targetIdx].dataset.src || (thumbs[targetIdx].querySelector('img') ? thumbs[targetIdx].querySelector('img').src : '');
    }
    if (newSrc) {
      mainImg.src = newSrc;
    }
  }

  window.updateSlideCounter(targetIdx, total);
};

window.navigateSlide = function (direction) {
  const thumbs = Array.from(document.querySelectorAll('#detail-thumbnails-strip .thumb-item:not(.thumb-more-item)'));
  const gallery = window.currentTemplateGallery || [];
  const total = gallery.length > 0 ? gallery.length : (thumbs.length || 4);

  let activeIdx = thumbs.findIndex(t => t.classList.contains('active'));
  if (activeIdx < 0) activeIdx = 0;

  let newIdx = activeIdx + direction;
  if (newIdx < 0) newIdx = total - 1;
  if (newIdx >= total) newIdx = 0;

  window.selectSlideIndex(newIdx);
};

window.triggerSlideLightbox = function () {
  const mainImg = document.getElementById('main-detail-img');
  const detailTitle = document.getElementById('detail-title');
  const urlParams = new URLSearchParams(window.location.search);
  const templateId = urlParams.get('id') || '101';
  if (typeof window.openLightbox === 'function') {
    window.openLightbox(mainImg ? mainImg.src : '', detailTitle ? detailTitle.textContent : '', templateId);
  }
};


document.addEventListener("DOMContentLoaded", () => {

  // ==========================================
  // 2. HERO SWIPER SLIDER
  // ==========================================
  if (typeof Swiper !== 'undefined' && document.querySelector('.mySwiper')) {
    new Swiper(".mySwiper", {
      loop: false,
      rewind: true,
      speed: 700,
      autoplay: {
        delay: 3500,
        disableOnInteraction: false,
        pauseOnMouseEnter: true
      },
      pagination: {
        el: ".mySwiper .swiper-pagination",
        clickable: true
      },
      navigation: {
        nextEl: ".mySwiper .swiper-button-next",
        prevEl: ".mySwiper .swiper-button-prev"
      },
      keyboard: {
        enabled: true
      },
      grabCursor: true
    });
  }

  // ==========================================
  // 3. DYNAMIC 3D PORTFOLIO SWIPER (JSON Server)
  // ==========================================
  const portfolioWrapper = document.getElementById('portfolio-3d-wrapper');
  if (portfolioWrapper && typeof Swiper !== 'undefined') {
    let premiumSwiper = null;

    const fallbackPortfolioSlides = [
      { id: 1, title: "طراحی پایان‌نامه ارشد", image: "/static/images/679ba168-e731-4e60-9a25-d19c484c6483.webp" },
      { id: 2, title: "ارائه بیزنسی و شرکتی", image: "/static/images/portfolio-cover2.webp" },
      { id: 3, title: "پاورپوینت کارگاه آموزشی", image: "/static/images/portfolio-cover3.webp" },
      { id: 4, title: "پچ‌دک استارتاپ و سرمایه‌گذاری", image: "/static/images/slogan.webp" },
      { id: 5, title: "طراحی اینفوگرافیک تخصصی", image: "/static/images/679ba168-e731-4e60-9a25-d19c484c6483.webp" },
      { id: 6, title: "ارائه سمینار دکتری", image: "/static/images/portfolio-cover2.webp" },
      { id: 7, title: "گزارش سالانه سازمانی", image: "/static/images/portfolio-cover3.webp" },
      { id: 8, title: "پاورپوینت پزشکی و داروسازی", image: "/static/images/slogan.webp" }
    ];

    function renderSlides(items) {
      if (!portfolioWrapper || !items || items.length === 0) return;
      // Ensure sufficient slides for infinite 3D coverflow loop
      const safeItems = items.length < 12 ? [...items, ...items] : items;
      portfolioWrapper.innerHTML = safeItems.map((item, idx) => `
        <div class="swiper-slide" data-id="${item.id || idx}" data-category="${item.category || ''}">
          <img loading="lazy" src="${item.image}" alt="${item.title}">
          <div class="slide-overlay"><h3>${item.title}</h3></div>
        </div>
      `).join('');
    }

    function init3DSwiper() {
      if (premiumSwiper) {
        try { premiumSwiper.destroy(true, true); } catch (e) { }
      }

      // If wrapper is empty, load fallback slides first
      if (portfolioWrapper.children.length === 0) {
        renderSlides(fallbackPortfolioSlides);
      }

      premiumSwiper = new Swiper('.swiper-3d-premium', {
        effect: 'coverflow',
        grabCursor: true,
        centeredSlides: true,
        slidesPerView: 'auto',
        loop: true,
        loopedSlides: 6,
        speed: 650,
        observer: true,
        observeParents: true,
        coverflowEffect: {
          rotate: 25,
          stretch: 0,
          depth: 220,
          modifier: 1,
          slideShadows: true
        },
        breakpoints: {
          320: { coverflowEffect: { rotate: 20, depth: 140, slideShadows: true } },
          481: { coverflowEffect: { rotate: 25, depth: 180, slideShadows: true } },
          769: { coverflowEffect: { rotate: 25, depth: 220, slideShadows: true } },
          1025: { coverflowEffect: { rotate: 28, depth: 260, slideShadows: true } }
        },
        autoplay: {
          delay: 3200,
          disableOnInteraction: false,
          pauseOnMouseEnter: true
        },
        navigation: {
          nextEl: '.premium-next',
          prevEl: '.premium-prev',
        }
      });
    }

    async function loadPortfolioSlides() {
      // First render fallback immediately so UI is always visible
      renderSlides(fallbackPortfolioSlides);
      init3DSwiper();

      try {
        const res = await fetch('/api/portfolio/');
        if (res.ok) {
          const items = await res.json();
          if (items && items.length > 0) {
            renderSlides(items);
            init3DSwiper();
          }
        }
      } catch (err) {
        // Fallback already rendered and initialized cleanly
      }
    }

    loadPortfolioSlides();
  }

  // Dynamic Showcase Videos Fetch
  const showcaseWrapper = document.getElementById('showcase-videos-wrapper');
  if (showcaseWrapper) {
    async function loadShowcaseVideos() {
      try {
        const res = { ok: false };
        if (res.ok) {
          const videos = await res.json();
          if (videos && videos.length > 0) {
            showcaseWrapper.innerHTML = videos.map(v => `
              <section class="premium-block ${v.reverse ? 'reverse' : ''}" data-animate>
                <div class="text-side">
                  <h2>${v.title}</h2>
                  <p>${v.description}</p>
                </div>
                <div class="video-side neon-border">
                  <video src="${v.videoSrc}" poster="${v.posterSrc}" width="1280" height="720" preload="metadata" controls></video>
                </div>
              </section>
            `).join('');
          }
        }
      } catch (e) { }
    }
    loadShowcaseVideos();
  }

  // Dynamic Packages Fetch
  const packagesWrapper = document.getElementById('packages-dynamic-wrapper');
  if (packagesWrapper) {
    async function loadPackages() {
      try {
        const res = { ok: false };
        if (res.ok) {
          const pkgs = await res.json();
          if (pkgs && pkgs.length > 0) {
            packagesWrapper.innerHTML = pkgs.map(p => `
              <article class="choice-card ${p.primary ? 'custom-card' : 'template-card'}">
                ${p.badge ? `<div class="card-badge">${p.badge}</div>` : ''}
                <div class="card-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
                    <line x1="8" y1="21" x2="16" y2="21"></line>
                  </svg>
                </div>
                <h3>${p.title}</h3>
                <p>${p.description}</p>
                <ul class="choice-features">
                  ${(p.features || []).map(f => `<li>✔ ${f}</li>`).join('')}
                </ul>
                <a href="${p.btnLink || '/contact/'}" class="choice-btn ${p.primary ? 'primary-btn' : 'outline-btn'}">${p.btnText || 'ثبت سفارش'}</a>
              </article>
            `).join('');
          }
        }
      } catch (e) { }
    }
    loadPackages();
  }

  // Dynamic Pricing Plans on Portfolio Page
  const pricingGrid = document.querySelector('.pricing-grid');
  if (pricingGrid) {
    async function loadDynamicPricingPlans() {
      try {
        const res = { ok: false };
        if (res.ok) {
          const plans = await res.json();
          if (plans && plans.length > 0) {
            pricingGrid.innerHTML = plans.map(p => `
              <article class="pricing-card ${p.theme || 'theme-modern'} ${p.featured ? 'featured' : ''}">
                <div class="pricing-header">
                  <h3>${p.title}</h3>
                  <p>${p.deliveryTime || 'تحویل ۷ روز | یک مرتبه ویرایش رایگان'}</p>
                </div>
                <div class="pricing-price">
                  <span class="price-number">${p.priceFormatted || (p.price ? Number(p.price).toLocaleString('fa-IR') : '۱۰۰/۰۰۰')}</span>
                  <span class="price-currency">تومان</span>
                  <span class="price-unit">${p.unit || 'به ازای هر اسلاید'}</span>
                </div>
                <ul class="pricing-features">
                  ${(p.features || []).map(f => `<li><span>${f}</span> <i class="icon-check"></i></li>`).join('')}
                </ul>
                <div class="pricing-footer">
                  <a href="/contact/" class="pricing-btn">اکنون سفارش دهید!</a>
                </div>
              </article>
            `).join('');
          }
        }
      } catch (e) { }
    }
    loadDynamicPricingPlans();
  }

  // ==========================================
  // SMART CANVAS PARTICLES BACKGROUND ANIMATION
  // ==========================================
  const canvas = document.getElementById("bg");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    let dots = [];
    const mouse = { x: null, y: null, radius: 130 };

    class Dot {
      constructor(x, y) {
        this.x = x || Math.random() * canvas.width;
        this.y = y || Math.random() * canvas.height;
        this.vx = (Math.random() - 0.5) * 0.7;
        this.vy = (Math.random() - 0.5) * 0.7;
        this.r = 2.2;
      }
      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(210, 71, 38, 0.45)";
        ctx.fill();
      }
      update() {
        this.x += this.vx;
        this.y += this.vy;
        if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
        if (this.y < 0 || this.y > canvas.height) this.vy *= -1;

        if (mouse.x !== null && mouse.y !== null) {
          const dx = mouse.x - this.x;
          const dy = mouse.y - this.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < mouse.radius) {
            const force = (mouse.radius - dist) / mouse.radius;
            this.x -= (dx / dist) * force * 2.5;
            this.y -= (dy / dist) * force * 2.5;
          }
        }
      }
    }

    function resizeCanvas() {
      const oldW = canvas.width || window.innerWidth;
      const oldH = canvas.height || window.innerHeight;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;

      dots.forEach(d => {
        d.x *= (canvas.width / oldW);
        d.y *= (canvas.height / oldH);
      });

      const targetCount = Math.floor((canvas.width * canvas.height) / 14000);
      while (dots.length < targetCount) dots.push(new Dot());
      if (dots.length > targetCount) dots.length = targetCount;
    }

    window.addEventListener("resize", resizeCanvas);
    window.addEventListener("mousemove", e => { mouse.x = e.clientX; mouse.y = e.clientY; });
    window.addEventListener("mouseout", () => { mouse.x = null; mouse.y = null; });
    resizeCanvas();

    function animateParticles() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < dots.length; i++) {
        dots[i].update();
        dots[i].draw();
        for (let j = i + 1; j < dots.length; j++) {
          const dx = dots[i].x - dots[j].x;
          const dy = dots[i].y - dots[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 110) {
            ctx.strokeStyle = `rgba(210, 71, 38, ${0.25 * (1 - dist / 110)})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(dots[i].x, dots[i].y);
            ctx.lineTo(dots[j].x, dots[j].y);
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(animateParticles);
    }
    animateParticles();
  }

  // ==========================================
  // TIMELINE STEP INTERACTIVE ENERGY ANIMATION
  // ==========================================
  const timelineSteps = document.querySelectorAll('.timeline-step');
  if (timelineSteps.length > 0) {
    timelineSteps.forEach((step, idx) => {
      const triggerNextStep = () => {
        if (!step.classList.contains('unlocked')) return;
        const nextStep = timelineSteps[idx + 1];
        if (nextStep && !nextStep.classList.contains('unlocked') && !step.classList.contains('firing')) {
          step.classList.add('firing');
          setTimeout(() => {
            step.classList.add('energy-hit');
            nextStep.classList.add('unlocked');
          }, 350);
        }
      };
      step.addEventListener('mouseenter', triggerNextStep);
      step.addEventListener('click', triggerNextStep);
    });
  }

  // Dynamic Site Settings (Live sync with Admin Panel)
  async function loadGlobalSiteSettings() {
    try {
      let settings = null;
      try {
        const res = { ok: false };
        if (res.ok) settings = await res.json();
      } catch (e) { }

      if (!settings) {
        const cached = localStorage.getItem('slidecraft_site_settings');
        if (cached) settings = JSON.parse(cached);
      }

      if (!settings) return;

      // Update Contact Elements across all pages
      if (settings.contact) {
        document.querySelectorAll('a[href^="https://wa.me"]').forEach(el => {
          if (settings.contact.whatsapp) el.href = settings.contact.whatsapp;
        });
        document.querySelectorAll('a[href^="https://t.me"]').forEach(el => {
          if (settings.contact.telegram) el.href = settings.contact.telegram;
          if (settings.contact.telegramId && el.textContent.includes('@')) {
            el.textContent = `تلگرام: ${settings.contact.telegramId}`;
          }
        });
        document.querySelectorAll('a[href^="mailto:"]').forEach(el => {
          if (settings.contact.email) {
            el.href = `mailto:${settings.contact.email}`;
            if (el.textContent.includes('ایمیل')) el.textContent = `ایمیل: ${settings.contact.email}`;
          }
        });
      }

      // Update Page Headers if matching page
      if (settings.pages) {
        const heroTitle = document.getElementById('portfolio-page-title');
        if (heroTitle && settings.pages.portfolio) {
          if (settings.pages.portfolio.title) heroTitle.textContent = settings.pages.portfolio.title;
          const heroSub = heroTitle.nextElementSibling;
          if (heroSub && settings.pages.portfolio.subtitle) heroSub.textContent = settings.pages.portfolio.subtitle;
        }
      }
    } catch (err) { }
  }
  loadGlobalSiteSettings();



  // ==========================================
  // 3.4 UNIFIED DYNAMIC FAQ SHOWCASE SYSTEM (BY PAGE)
  // ==========================================
  const toFaDigits = (n) => String(n).replace(/[0-9]/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);

  const defaultPageFaqs = {
    home: [
      { id: 1, page: 'home', question: 'چرا سفارش پاورپوینت بدهیم؟', answer: 'پاورپوینت حرفه‌ای باعث انتقال واضح‌تر مفاهیم، افزایش تمرکز مخاطب و ارتقای کیفیت ارائه در دانشگاه و جلسات می‌شود. با یک ساختار استاندارد و طراحی چشم‌نواز، شانس موفقیت ارائه شما چند برابر خواهد شد.' },
      { id: 2, page: 'home', question: 'قیمت انجام پاورپوینت چگونه محاسبه می‌شود؟', answer: 'قیمت نهایی بر اساس تعداد اسلاید، سطح طراحی (اقتصادی، نقره‌ای، VIP)، زبان ارائه و مهلت تحویل محاسبه می‌شود. در صفحه تماس با ما می‌توانید از ماشین حساب آنلاین استفاده کنید.' },
      { id: 3, page: 'home', question: 'چگونه در انجام سفارش پاورپوینت اعتماد کنیم؟', answer: 'اسلایدکرفت بیش از ۵۰۰ نمونه‌کار موفق ثبت‌شده دارد. شما می‌توانید پیش‌نمایش پروژه‌ها را به همراه ویدیو بررسی کرده و قبل از تسویه نهایی، نمونه فایل طراحی شده را تایید فرمایید.' },
      { id: 4, page: 'home', question: 'سفارش ساختن پاورپوینت چگونه انجام می‌شود؟', answer: 'کافیست فایل متنی، مقاله یا سناریوی خود را از طریق فرم سفارش یا تلگرام برای ما ارسال کنید. پس از تعیین جزئیات و تایید شما، طراحی بلافاصله آغاز می‌شود.' },
      { id: 5, page: 'home', question: 'زمان تحویل چگونه است؟ آیا تحویل فوری دارید؟', answer: 'زمان تحویل معمولی بین ۲ الی ۴ روز کاری است. برای پروژه‌های اضطراری و دفاع پایان‌نامه، امکان تحویل فوری زیر ۲۴ ساعت با هماهنگی مستقیم با تیم پشتیبانی میسر است.' },
      { id: 6, page: 'home', question: 'هزینه سفارش پاورپوینت چقدر است؟', answer: 'هزینه پایه برای هر اسلاید از بسته‌های اقتصادی شروع شده و برای بسته‌های VIP دفاع پایان‌نامه و دک شرکتی متناسب با امکانات انتخابی محاسبه می‌شود. تمام قیمت‌ها شفاف در بخش سفارش درج شده است.' },
      { id: 7, page: 'home', question: 'طراحی توسط طراحان واقعی انجام می‌شود یا هوش مصنوعی؟', answer: '۱۰۰٪ پروژه‌های اسلایدکرفت توسط طراحان و گرافیست‌های ارشد و با تسلط کامل بر اصول ارائه و سناریونویسی انجام می‌شود؛ از قالب‌های تکراری یا هوش مصنوعی غیرقابل‌ویرایش استفاده نمی‌شود.' }
    ],
    portfolio: [
      { id: 8, page: 'portfolio', question: 'آیا نمونه کارهای نمایش داده شده پروژه‌های واقعی هستند؟', answer: 'بله، تمامی اسلایدهای نمایش داده شده در این بخش از پروژه‌های تحویل شده به دانشجویان، اساتید و شرکت‌های معتبر هستند و با حفظ محرمانگی اطلاعات درج شده‌اند.' },
      { id: 9, page: 'portfolio', question: 'آیا امکان سفارشی‌سازی سبک نمونه‌کارها برای رشته یا حوزه کاری ما وجود دارد؟', answer: 'بله، هر پروژه متناسب با هویت سازمانی، موضوع رشته دانشگاهی یا استانداردهای رویداد شما شخصی‌سازی شده و از پالت رنگی و عناصر گرافیکی اختصاصی بهره می‌برد.' },
      { id: 10, page: 'portfolio', question: 'فایل نهایی در چه قالبی ارائه می‌شود و آیا قابل ویرایش است؟', answer: 'فایل نهایی به صورت نسخه کاملاً لایه‌باز PPTX همراه با فایل PDF و تمام فونت‌های استفاده‌شده تحویل داده می‌شود تا امکان هرگونه ویرایش بعدی برای شما فراهم باشد.' },
      { id: 11, page: 'portfolio', question: 'تفاوت بین پلن‌های پی دی اف (pdf)، پرزنتیشن و دفاع چیست؟', answer: 'پلن دفاع مناسب اسلایدهای آکادمیک و پایان‌نامه با چارت و دیاگرام است؛ پلن پرزنتیشن با طراحی اختصاصی و اسمارت‌آرت مناسب ارائه‌های کاری است؛ و پلن پی دی اف شامل انیمیشن و سبک پرزی پیشرفته است.' }
    ],
    contact: [
      { id: 12, page: 'contact', question: 'نحوه تحویل فایل‌ها و امکان ویرایش چگونه است؟', answer: 'فایل‌های نهایی به صورت فایل لایه‌باز PPTX (پاورپوینت قابل ویرایش) به همراه نسخه PDF تحویل داده می‌شوند تا بتوانید متون یا فونت‌ها را به راحتی ادیت کنید.' },
      { id: 13, page: 'contact', question: 'آیا امکان تحویل سفارش اضطراری زیر ۲۴ ساعت وجود دارد؟', answer: 'بله، برای سفارش‌های اضطراری و دفاع فوری می‌توانید از طریق تلگرام یا فرم تماس با کارشناسان ما هماهنگ کنید تا در اولویت فوق‌العاده طراحی قرار گیرد.' },
      { id: 14, page: 'contact', question: 'آیا اطلاعات پایان‌نامه و پروژه‌های شرکتی محرمانه می‌ماند؟', answer: '۱۰۰٪. اسلایدکرفت حفظ کامل محرمانگی تمام فایل‌های علمی، پروپوزال‌ها و اطلاعات تجاری مشتریان را به عنوان اصلی‌ترین تعهد کاری خود تضمین می‌نماید.' }
    ]
  };

  function getPageScope() {
    const path = window.location.pathname.toLowerCase();
    if (path.includes('portfolio')) return 'portfolio';
    if (path.includes('contact')) return 'contact';
    if (path.includes('shop')) return 'shop';
    if (path.includes('about')) return 'about';
    return 'home';
  }

  async function initUnifiedFaqSystem() {
    const faqContainers = document.querySelectorAll('.faq-split-container');
    if (faqContainers.length === 0) return;

    const pageScope = getPageScope();
    let remoteFaqs = null;

    try {
      const res = await fetch('/api/faqs/');
      if (res.ok) {
        const allFaqs = await res.json();
        if (Array.isArray(allFaqs) && allFaqs.length > 0) {
          localStorage.setItem('slidecraft_cached_faqs', JSON.stringify(allFaqs));
          remoteFaqs = allFaqs.filter(f => f.page === pageScope || f.page === 'all' || !f.page);
        }
      }
    } catch (e) { }

    if (!remoteFaqs || remoteFaqs.length === 0) {
      try {
        const cached = localStorage.getItem('slidecraft_cached_faqs');
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 0) {
            remoteFaqs = parsed.filter(f => f.page === pageScope || f.page === 'all' || !f.page);
          }
        }
      } catch (e) { }
    }

    if (!remoteFaqs || remoteFaqs.length === 0) {
      remoteFaqs = defaultPageFaqs[pageScope] || defaultPageFaqs.home;
    }

    faqContainers.forEach(container => {
      if (remoteFaqs && remoteFaqs.length > 0) {
        container.innerHTML = `
          <div class="faq-nav-list" role="tablist" aria-label="لیست سوالات متداول">
            ${remoteFaqs.map((f, i) => `
              <button type="button" class="faq-nav-item ${i === 0 ? 'active' : ''}" role="tab" aria-selected="${i === 0 ? 'true' : 'false'}" data-index="${i}">
                <div class="faq-item-row">
                  <span class="faq-item-num">${toFaDigits(i < 9 ? '0' + (i + 1) : (i + 1))}</span>
                  <span class="q">${f.question}</span>
                  <span class="faq-item-arrow" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
                  </span>
                </div>
                <div class="faq-inline-answer">${f.answer}</div>
              </button>
            `).join('')}
          </div>

          <div class="faq-display-card" role="tabpanel">
            <div class="faq-card-top">
              <span class="faq-topic-tag">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
                پاسخ اختصاصی اسلایدکرفت
              </span>
              <span class="faq-counter-badge">سوال ۱ از ${toFaDigits(remoteFaqs.length)}</span>
            </div>
            
            <div class="faq-answer-body">
              <h3 class="faq-active-title">${remoteFaqs[0].question}</h3>
              <p class="faq-active-desc">${remoteFaqs[0].answer}</p>
            </div>
          </div>
        `;
      }

      // Bind Accordion and Split UI click listeners
      const navButtons = container.querySelectorAll('.faq-nav-item');
      const titleEl = container.querySelector('.faq-active-title');
      const descEl = container.querySelector('.faq-active-desc');
      const badgeEl = container.querySelector('.faq-counter-badge');
      const answerBody = container.querySelector('.faq-answer-body');

      navButtons.forEach((btn, idx) => {
        btn.addEventListener('click', () => {
          const isAlreadyActive = btn.classList.contains('active');
          if (window.innerWidth <= 960 && isAlreadyActive) {
            btn.classList.remove('active');
            btn.setAttribute('aria-selected', 'false');
            return;
          }

          navButtons.forEach(b => {
            b.classList.remove('active');
            b.setAttribute('aria-selected', 'false');
          });
          btn.classList.add('active');
          btn.setAttribute('aria-selected', 'true');

          const qText = btn.querySelector('.q') ? btn.querySelector('.q').textContent : (btn.getAttribute('data-question') || '');
          const aText = btn.querySelector('.faq-inline-answer') ? btn.querySelector('.faq-inline-answer').textContent : (btn.getAttribute('data-answer') || '');

          if (badgeEl) badgeEl.textContent = `سوال ${toFaDigits(idx + 1)} از ${toFaDigits(navButtons.length)}`;
          if (titleEl && qText) titleEl.textContent = qText;
          if (descEl && aText) descEl.textContent = aText;

          if (answerBody) {
            answerBody.classList.remove('faq-anim-in');
            void answerBody.offsetWidth; // trigger reflow
            answerBody.classList.add('faq-anim-in');
          }
        });
      });
    });
  }

  initUnifiedFaqSystem();


  // ==========================================
  // 3.5 LIGHTBOX POPUP SYSTEM
  // ==========================================
  const lightbox = document.getElementById('slide-lightbox');
  if (lightbox) {
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxTitle = document.getElementById('lightbox-title');
    const lightboxCta = lightbox.querySelector('.lightbox-cta');
    const closeBtn = lightbox.querySelector('.lightbox-close');
    const backdrop = lightbox.querySelector('.lightbox-backdrop');

    if (closeBtn) closeBtn.addEventListener('click', () => window.closeLightbox && window.closeLightbox());
    if (backdrop) backdrop.addEventListener('click', () => window.closeLightbox && window.closeLightbox());
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lightbox.classList.contains('is-open')) {
        if (typeof window.closeLightbox === 'function') window.closeLightbox();
      }
    });

    document.addEventListener('click', (e) => {
      const slide = e.target.closest('.swiper-3d-premium .swiper-slide');
      if (slide) {
        const img = slide.querySelector('img');
        const title = slide.querySelector('h3');
        const templateId = slide.dataset.id || slide.dataset.templateId;
        if (img && typeof window.openLightbox === 'function') {
          window.openLightbox(img.src, title ? title.textContent : '', templateId);
        }
      }
    });
  }


  // ==========================================
  // ==========================================
  // 8. COMMENTS UI HELPERS (Char Counter, Star Picker, Reply Toggle)
  // ==========================================
  const commentForm = document.getElementById('comment-form') || document.querySelector('.comment-form');
  const commentsList = document.querySelector('.comments-list');
  const MAX_COMMENT_CHARS = 500;

  // Live Character Counter Setup
  const commentTextarea = document.getElementById('comment-text') || (commentForm && commentForm.querySelector('textarea'));
  const charBadge = document.getElementById('char-count-badge') || (commentForm && commentForm.querySelector('.comment-char-counter'));

  if (commentTextarea && charBadge) {
    commentTextarea.setAttribute('maxlength', String(MAX_COMMENT_CHARS));
    function updateCounter() {
      const len = commentTextarea.value.length;
      charBadge.textContent = `${len.toLocaleString('fa-IR')} / ${MAX_COMMENT_CHARS.toLocaleString('fa-IR')} کاراکتر`;
      charBadge.classList.toggle('warning', len >= 420 && len < MAX_COMMENT_CHARS);
      charBadge.classList.toggle('limit-reached', len >= MAX_COMMENT_CHARS);
    }
    commentTextarea.addEventListener('input', updateCounter);
    commentTextarea.addEventListener('keyup', updateCounter);
    updateCounter();
  }

  // Interactive Star Rating Picker (RTL Support)
  const starContainer = document.getElementById('star-rating-input');
  const ratingHiddenInput = document.getElementById('comment-rating');
  if (starContainer && ratingHiddenInput) {
    const stars = Array.from(starContainer.querySelectorAll('.star-btn'));
    stars.forEach(star => {
      star.addEventListener('click', function () {
        const val = parseInt(this.dataset.value) || 5;
        ratingHiddenInput.value = val;
        stars.forEach(s => {
          const sVal = parseInt(s.dataset.value) || 1;
          s.classList.toggle('active', sVal <= val);
        });
      });
    });
  }

  if (commentsList) {
    commentsList.addEventListener('click', function (e) {
      const replyToggleBtn = e.target.closest('.reply-btn');
      if (replyToggleBtn) {
        const commentId = replyToggleBtn.dataset.commentId;
        const replyDrawer = document.getElementById(`reply-form-${commentId}`);
        if (replyDrawer) {
          const isOpen = replyDrawer.classList.toggle('is-active');
          if (isOpen) {
            const replyInput = replyDrawer.querySelector('textarea, input[type="text"]');
            if (replyInput) replyInput.focus();
          }
        }
        return;
      }

      const toggleRepliesBtn = e.target.closest('.toggle-replies-btn');
      if (toggleRepliesBtn) {
        const parentId = toggleRepliesBtn.dataset.toggleId;
        const wrapper = document.getElementById(`replies-wrapper-${parentId}`);
        if (wrapper) {
          const isExpanded = wrapper.classList.toggle('is-expanded');
          const count = wrapper.children.length;
          toggleRepliesBtn.innerHTML = isExpanded
            ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="18 15 12 9 6 15"></polyline></svg> بستن پاسخ‌ها`
            : `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"></polyline></svg> مشاهده پاسخ‌ها (${count})`;
        }
      }
    });
  }
  // ==========================================
  // 9. PROGRESS BARS
  // ==========================================
  document.querySelectorAll(".timeline-progress-bar").forEach(bar => {
    const val = bar.getAttribute("data-progress");
    if (val) {
      setTimeout(() => { bar.style.width = val + "%"; }, 300);
    }
  });


});
