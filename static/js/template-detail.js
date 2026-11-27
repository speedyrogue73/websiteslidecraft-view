/**
 * SlideCraft Studio - Single Template Detail JavaScript (template-detail.js)
 * Template data loading, thumbnails, tabs, reviews, and detail gallery modal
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
  const templateId = urlParams.get('id') || '1';
  if (typeof window.openLightbox === 'function') {
    window.openLightbox(mainImg ? mainImg.src : '', detailTitle ? detailTitle.textContent : '', templateId);
  }
};


// ==========================================
// SINGLE TEMPLATE DETAIL PAGE LOGIC
// ==========================================
(function initSingleTemplateDetail() {
  function runInit() {
    const detailTitle = document.getElementById('detail-title');
    if (!detailTitle) return;

    const urlParams = new URLSearchParams(window.location.search);
    const templateId = urlParams.get('id') || '1';

    const fallbackTemplates = [];

async function loadTemplateDetail() {
      let template = null;
      try {
        let res = await fetch(`/shop/api/templates/${templateId}/`);
        if (res.ok) {
          template = await res.json();
        } else {
          res = await fetch('/shop/api/templates/');
          if (res.ok) {
            const all = await res.json();
            template = all.find(t => String(t.id) === String(templateId));
          }
        }
      } catch (e) {
        console.warn('Could not fetch template from API, using fallback data', e);
      }

      if (!template) {
        template = fallbackTemplates.find(t => String(t.id) === String(templateId)) || fallbackTemplates[0];
      }

      if (template) {
        document.title = `${template.title} | اسلایدکرفت`;

        const breadcrumbTitle = document.getElementById('breadcrumb-title');
        const detailDesc = document.getElementById('detail-description');
        const detailPrice = document.getElementById('detail-price');
        const detailOldPrice = document.getElementById('detail-old-price');
        const mainImg = document.getElementById('main-detail-img');
        const slidesCountSpec = document.getElementById('spec-slides-count');
        const slidesBadge = document.getElementById('detail-slides-badge');
        const categoryBadge = document.getElementById('detail-category-badge');
        const ratingBadge = document.getElementById('detail-rating-badge');
        const thumbnailsContainer = document.getElementById('detail-thumbnails-strip');
        const buyBtn = document.getElementById('detail-buy-btn');
        const featuresList = document.getElementById('detail-features-list');

        if (breadcrumbTitle) breadcrumbTitle.textContent = template.title;
        if (detailTitle) detailTitle.textContent = template.title;
        if (detailDesc) detailDesc.textContent = template.description || 'قالب آماده پاورپوینت اختصاصی اسلایدکرفت با بهترین کیفیت بصری، انیمیشن‌های روان و فایل قابل ویرایش.';
        if (detailPrice) detailPrice.textContent = (template.discountPrice || template.price || 120000).toLocaleString('fa-IR');
        const targetImgSrc = template.coverImage || template.image || '/static/images/679ba168-e731-4e60-9a25-d19c484c6483.webp';
        if (mainImg && !mainImg.src.endsWith(targetImgSrc)) {
          mainImg.src = targetImgSrc;
        }
        if (slidesCountSpec) slidesCountSpec.textContent = `${template.slides || 20} اسلاید`;
        if (slidesBadge) slidesBadge.textContent = `${template.slides || 20} اسلاید`;
        if (categoryBadge) {
          const catMap = {
            'Academic': 'دانشگاهی و دفاع',
            'business': 'پچ‌دک و شرکتی',
            'educational': 'آموزشی و وبینار',
            'infographic': 'اینفوگرافیک و چارت'
          };
          categoryBadge.textContent = catMap[template.category] || template.category || 'عمومی';
        }
        if (ratingBadge) ratingBadge.textContent = `★ ${template.rating || 4.9} (${template.sales || 24} نظر)`;

        if (buyBtn) {
          buyBtn.href = `/contact/?template=${encodeURIComponent(template.title)}`;
        }

        if (featuresList && template.features && template.features.length > 0) {
          featuresList.innerHTML = template.features.map(f => `<li>${f}</li>`).join('');
        }

        const gallery = (template.gallery && template.gallery.length > 0)
          ? template.gallery
          : [template.coverImage || '/static/images/slogan.webp', '/static/images/portfolio-cover2.webp', '/static/images/portfolio-cover3.webp', '/static/images/679ba168-e731-4e60-9a25-d19c484c6483.webp'];

        window.currentTemplateGallery = gallery;

        if (thumbnailsContainer) {
          if (gallery.length <= 4) {
            thumbnailsContainer.innerHTML = gallery.map((imgSrc, i) => `
              <div class="thumb-item ${i === 0 ? 'active' : ''}" data-src="${imgSrc}" data-index="${i}" onclick="window.selectSlideIndex(${i})">
                <img src="${imgSrc}" alt="اسلاید ${i + 1}">
                <span class="thumb-num">${(i + 1).toLocaleString('fa-IR')}</span>
              </div>
            `).join('');
          } else {
            const firstThree = gallery.slice(0, 3);
            const remainingCount = gallery.length - 3;
            const fourthImg = gallery[3] || gallery[0];

            const htmlFirstThree = firstThree.map((imgSrc, i) => `
              <div class="thumb-item ${i === 0 ? 'active' : ''}" data-src="${imgSrc}" data-index="${i}" onclick="window.selectSlideIndex(${i})">
                <img src="${imgSrc}" alt="اسلاید ${i + 1}">
                <span class="thumb-num">${(i + 1).toLocaleString('fa-IR')}</span>
              </div>
            `).join('');

            const htmlMoreSlot = `
              <div class="thumb-item thumb-more-item" onclick="window.triggerSlideLightbox()" title="مشاهده تمامی ${gallery.length.toLocaleString('fa-IR')} اسلاید">
                <img src="${fourthImg}" alt="اسلایدهای بیشتر">
                <div class="thumb-more-overlay">
                  <span class="plus-sign">+${remainingCount.toLocaleString('fa-IR')}</span>
                  <span class="more-text">اسلاید دیگر</span>
                </div>
              </div>
            `;

            thumbnailsContainer.innerHTML = htmlFirstThree + htmlMoreSlot;
          }
        }

        window.updateSlideCounter(0, gallery.length);
      }
    }

    async function loadHomeArticles() {
      const container = document.getElementById('articles-grid-container');
      if (!container) return;
      try {
        const res = await fetch('/api/articles/');
        if (!res.ok) return;
        const articles = await res.json();
        if (!articles || articles.length === 0) return;

        const topArticles = articles.slice(0, 3);
        container.innerHTML = topArticles.map(item => `
          <article class="article-card" data-id="${item.id}">
            <div class="article-thumb-wrap">
              <a href="/article-detail/?id=${item.id}" aria-label="${item.title}">
                <img src="${item.image || '/static/images/slogan.webp'}" alt="${item.title}" class="article-thumb" width="400" height="225" loading="lazy" decoding="async">
              </a>
              <span class="article-category">${item.categoryLabel || 'آموزش'}</span>
            </div>
            <div class="article-body">
              <div class="article-meta">
                <span class="article-date">
                  <svg aria-hidden="true" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                  ${item.date || 'اردیبهشت ۱۴۰۳'}
                </span>
                <span class="article-read-time">
                  <svg aria-hidden="true" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                  ${item.readTime || '۴ دقیقه'} مطالعه
                </span>
              </div>
              <h3 class="article-heading">
                <a href="/article-detail/?id=${item.id}">${item.title}</a>
              </h3>
              <p class="article-excerpt">
                ${item.excerpt || ''}
              </p>
              <div class="article-footer">
                <a href="/article-detail/?id=${item.id}" class="article-btn">
                  <span>مطالعه مقاله کامل</span>
                  <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
                </a>
              </div>
            </div>
          </article>
        `).join('');
      } catch (err) {
        // Silently keeps static SEO markup if json-server is offline
      }
    }

    loadTemplateDetail();
    loadHomeArticles();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', runInit);
  } else {
    runInit();
  }
})();

// GLOBAL DELEGATED CLICK LISTENER FOR TEMPLATE DETAIL TABS AND INTERACTIONS
document.addEventListener('click', (e) => {
  // 1. Tab Buttons Click
  const tabBtn = e.target.closest('.details-tabs-container .tab-btn');
  if (tabBtn) {
    e.preventDefault();
    const container = tabBtn.closest('.details-tabs-container');
    if (container) {
      container.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      tabBtn.classList.add('active');

      const tabKey = tabBtn.dataset.tab;
      container.querySelectorAll('.tab-content-panel').forEach(panel => {
        panel.style.display = 'none';
      });

      const targetPanel = document.getElementById(`tab-panel-${tabKey}`);
      if (targetPanel) {
        targetPanel.style.display = 'block';
      }
    }
    return;
  }

  // 7. Helpful Review Voting Click (Tab 3)
  const likeBtn = e.target.closest('.btn-like-review');
  if (likeBtn) {
    e.preventDefault();
    let count = parseInt(likeBtn.dataset.count || '10', 10);
    const isLiked = likeBtn.classList.contains('liked');

    if (isLiked) {
      count--;
      likeBtn.classList.remove('liked');
    } else {
      count++;
      likeBtn.classList.add('liked');
    }

    likeBtn.dataset.count = String(count);
    const span = likeBtn.querySelector('.like-count');
    if (span) span.textContent = count.toLocaleString('fa-IR');
    return;
  }
});

