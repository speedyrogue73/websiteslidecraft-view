/**
 * SlideCraft Studio - Shop & Marketplace JavaScript (shop.js)
 * Dynamic Catalog, Filters, Search, Sorting, and Gallery Modal
 */
document.addEventListener("DOMContentLoaded", () => {
  // ==========================================
  // 4. DYNAMIC SHOP CATALOG, GOAL FILTERS & LIGHTBOX GALLERY
  // ==========================================
  const shopContainer = document.getElementById('shop-slider-container');
  const pagination = document.getElementById("pagination");
  const emptyState = document.getElementById("empty-shop-state");
  const resultsBadge = document.getElementById("results-count-badge");
  const galleryModal = document.getElementById("template-gallery-lightbox");

  if (shopContainer) {
    let allTemplatesData = [];

    const defaultShopTemplates = [];

async function loadShopTemplates(searchQuery = '') {
      try {
        const url = searchQuery
          ? `/shop/api/templates/?search=${encodeURIComponent(searchQuery)}`
          : '/shop/api/templates/';
        const res = await fetch(url);
        if (res.ok) {
          const fetched = await res.json();
          if (Array.isArray(fetched)) {
            allTemplatesData = fetched;
          }
        }
      } catch (err) {
        console.warn('Could not load shop templates from API, using fallback', err);
      }

      if (!searchQuery && (!allTemplatesData || allTemplatesData.length === 0)) {
        allTemplatesData = defaultShopTemplates;
      }

      renderShopItems(allTemplatesData);
      initShopFilteringAndSorting();
    }

    function renderShopItems(templates) {
      if (!templates || templates.length === 0) {
        shopContainer.innerHTML = '';
        if (emptyState) emptyState.style.display = 'block';
        if (resultsBadge) resultsBadge.textContent = '۰ قالب یافت شد';
        return;
      }

      if (emptyState) emptyState.style.display = 'none';

      shopContainer.innerHTML = templates.map(item => {
        const discountPercent = item.price && item.discountPrice
          ? Math.round(((item.price - item.discountPrice) / item.price) * 100)
          : 0;
        const finalPrice = item.discountPrice || item.price || 120000;
        const rating = item.rating || 4.9;
        const sales = item.sales || 24;

        const categoryLabels = {
          'Academic': 'دانشگاهی و دفاع',
          'business': 'شرکتی و پچ‌دک',
          'educational': 'آموزشی',
          'infographic': 'اینفوگرافیک'
        };

        const displayCategory = categoryLabels[item.category] || item.category || 'پاورپوینت';

        return `
          <div class="slider-item" 
               data-id="${item.id}"
               data-category="${item.category}" 
               data-type="${item.type || 'presentation'}" 
               data-slides="${item.slides}"
               data-price="${finalPrice}"
               data-sales="${sales}"
               data-rating="${rating}">
            <article class="portfolio-item shop-card-redesign" aria-label="${item.title}">
              <div class="item-thumbnail-wrapper">
                <img src="${item.coverImage}" class="item-thumbnail" alt="${item.title} - قالب پاورپوینت اختصاصی اسلایدکرفت" width="600" height="380" loading="lazy" decoding="async">
                
                <div class="badge-group" role="group" aria-label="مشخصات قالب">
                  <span class="badge type-badge">${(item.type || 'pptx').toUpperCase()}</span>
                  <span class="badge slides-badge">${item.slides.toLocaleString('fa-IR')} اسلاید</span>
                  ${discountPercent > 0 ? `<span class="badge discount-badge">${discountPercent.toLocaleString('fa-IR')}% تخفیف</span>` : ''}
                </div>

                <button type="button" class="quick-preview-btn" data-template-id="${item.id}" aria-label="مشاهده سریع اسلایدهای ${item.title}">
                  مشاهده اسلایدها
                </button>
              </div>

              <div class="content-wrapper">
                <div class="item-meta">
                  <span class="item-tag">${displayCategory}</span>
                  <span class="item-rating" aria-label="امتیاز ${rating.toLocaleString('fa-IR')} از ۵">${rating.toLocaleString('fa-IR')} ★</span>
                </div>

                <h3 class="item-title">${item.title}</h3>
                <p class="item-description">${item.description || ''}</p>

                ${item.features ? `
                <div class="card-features-row" role="list" aria-label="ویژگی‌های برجسته">
                  ${item.features.slice(0, 3).map(f => `<span class="feature-pill" role="listitem">• ${f}</span>`).join('')}
                </div>` : ''}

                <div class="item-footer">
                  <div class="price-container">
                    ${discountPercent > 0 ? `<span class="old-price">${item.price.toLocaleString('fa-IR')}</span>` : ''}
                    <span class="item-format final-price">
                      ${finalPrice.toLocaleString('fa-IR')} <small>تومان</small>
                    </span>
                  </div>
                  
                  <div class="card-btn-group">
                    <button type="button" class="btn-shop-preview" data-template-id="${item.id}" aria-label="پیش‌نمایش سریع اسلایدهای ${item.title}" title="پیش‌نمایش سریع">
                      نمایش
                    </button>
                    <a class="btn-shop" href="/template-detail/?id=${item.id}" aria-label="مشاهده جزئیات کامل و دانلود قالب ${item.title}">جزئیات ←</a>
                  </div>
                </div>
              </div>
            </article>
          </div>
        `;
      }).join('');

      attachQuickPreviewListeners();
    }

    function attachQuickPreviewListeners() {
      document.querySelectorAll('.quick-preview-btn, .btn-shop-preview').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          const id = btn.dataset.templateId;
          const template = allTemplatesData.find(t => String(t.id) === String(id));
          if (template) {
            openTemplateGalleryModal(template);
          }
        });
      });
    }

    function initShopFilteringAndSorting() {
      const itemsPerPage = 6;
      let currentPage = 1;
      let filters = { category: "all", goal: "all", type: "all", slides: "all", search: "" };
      let currentSort = "newest";

      // Goal Chips & Category Param
      const urlParams = new URLSearchParams(window.location.search);
      const catParam = urlParams.get('category');
      if (catParam) {
        filters.category = catParam;
        filters.goal = catParam;
        updateActiveButtons('.goal-chip', 'goal', catParam);
        updateActiveButtons('.filter-group .filter-btn', 'filter', catParam);
      }

      // Goal Chips Click
      document.querySelectorAll('.goal-chip').forEach(chip => {
        chip.addEventListener('click', () => {
          document.querySelectorAll('.goal-chip').forEach(c => {
            c.classList.remove('active');
            c.setAttribute('aria-pressed', 'false');
          });
          chip.classList.add('active');
          chip.setAttribute('aria-pressed', 'true');
          const goal = chip.dataset.goal;
          filters.goal = goal;
          filters.category = goal;

          // Also sync sidebar buttons
          document.querySelectorAll('.filters-card .filter-btn').forEach(b => {
            const isMatch = b.dataset.filter === goal;
            b.classList.toggle('active', isMatch);
            b.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
          });

          applyFiltersAndSort();
        });
      });

      // Search Input & Clear
      const searchInput = document.getElementById('shop-search-input');
      const clearSearchBtn = document.getElementById('clear-search-btn');

      if (searchInput) {
        const urlSearch = new URLSearchParams(window.location.search).get('search') || '';
        if (urlSearch && !searchInput.value) searchInput.value = urlSearch;
        if (searchInput.value.trim()) {
          filters.search = searchInput.value.trim().toLowerCase();
          if (clearSearchBtn) clearSearchBtn.style.display = 'block';
          applyFiltersAndSort();
        }

        let searchTimer = null;
        searchInput.addEventListener('input', () => {
          const q = searchInput.value.trim();
          filters.search = q.toLowerCase();
          if (clearSearchBtn) clearSearchBtn.style.display = filters.search ? 'block' : 'none';
          clearTimeout(searchTimer);
          searchTimer = setTimeout(async () => {
            try {
              const url = q ? `/shop/api/templates/?search=${encodeURIComponent(q)}` : '/shop/api/templates/';
              const res = await fetch(url);
              if (res.ok) {
                allTemplatesData = await res.json();
                renderShopItems(allTemplatesData);
              }
            } catch (err) { }
            applyFiltersAndSort();
          }, 220);
        });
      }

      if (clearSearchBtn) {
        clearSearchBtn.addEventListener('click', async () => {
          if (searchInput) searchInput.value = '';
          filters.search = '';
          clearSearchBtn.style.display = 'none';
          try {
            const res = await fetch('/shop/api/templates/');
            if (res.ok) {
              allTemplatesData = await res.json();
              renderShopItems(allTemplatesData);
            }
          } catch (err) { }
          applyFiltersAndSort();
        });
      }

      // Sort Select & Custom Dropdown Handler
      const sortSelect = document.getElementById('shop-sort-select');
      const customDropdown = document.getElementById('custom-sort-dropdown');
      const sortTrigger = document.getElementById('sort-dropdown-trigger');

      if (customDropdown && sortTrigger) {
        sortTrigger.addEventListener('click', (e) => {
          e.stopPropagation();
          const isOpen = customDropdown.classList.contains('is-open');
          customDropdown.classList.toggle('is-open', !isOpen);
          sortTrigger.setAttribute('aria-expanded', !isOpen);
        });

        document.querySelectorAll('#custom-sort-dropdown .dropdown-option-item').forEach(opt => {
          opt.addEventListener('click', (e) => {
            e.stopPropagation();
            const val = opt.dataset.value;
            const text = opt.textContent;

            document.querySelectorAll('#custom-sort-dropdown .dropdown-option-item').forEach(o => {
              o.classList.remove('active');
              o.setAttribute('aria-selected', 'false');
            });
            opt.classList.add('active');
            opt.setAttribute('aria-selected', 'true');

            const labelEl = customDropdown.querySelector('.dropdown-selected-label');
            if (labelEl) labelEl.textContent = text;
            sortTrigger.setAttribute('aria-label', `مرتب‌سازی قالب‌ها بر اساس: ${text}`);

            customDropdown.classList.remove('is-open');
            sortTrigger.setAttribute('aria-expanded', 'false');

            if (sortSelect) {
              sortSelect.value = val;
            }
            currentSort = val;
            applyFiltersAndSort();
          });
        });

        document.addEventListener('click', (e) => {
          if (!customDropdown.contains(e.target)) {
            customDropdown.classList.remove('is-open');
            sortTrigger.setAttribute('aria-expanded', 'false');
          }
        });
      } else if (sortSelect) {
        sortSelect.addEventListener('change', () => {
          currentSort = sortSelect.value;
          applyFiltersAndSort();
        });
      }

      // Sidebar Filter Buttons
      document.querySelectorAll(".filters-card .filter-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          const groupLabel = btn.closest(".filter-group").querySelector("label").innerText;
          btn.parentElement.querySelectorAll(".filter-btn").forEach(b => {
            b.classList.remove("active");
            b.setAttribute('aria-pressed', 'false');
          });
          btn.classList.add("active");
          btn.setAttribute('aria-pressed', 'true');

          if (groupLabel.includes("دسته‌بندی") || groupLabel.includes("موضوع")) {
            filters.category = btn.dataset.filter;
            filters.goal = btn.dataset.filter;
            document.querySelectorAll('.goal-chip').forEach(c => {
              const isMatch = c.dataset.goal === btn.dataset.filter;
              c.classList.toggle('active', isMatch);
              c.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
            });
          }
          if (groupLabel.includes("فرمت")) filters.type = btn.dataset.filter;
          applyFiltersAndSort();
        });
      });

      // Slide count Radio buttons
      document.querySelectorAll(".filters-card .radio").forEach(btn => {
        btn.addEventListener("click", () => {
          btn.parentElement.querySelectorAll(".radio").forEach(b => {
            b.classList.remove("active");
            b.setAttribute('aria-pressed', 'false');
          });
          btn.classList.add("active");
          btn.setAttribute('aria-pressed', 'true');
          filters.slides = btn.dataset.filter;
          applyFiltersAndSort();
        });
      });

      // Reset All Filters
      const resetBtn = document.getElementById('reset-all-filters-btn');
      const emptyResetBtn = document.getElementById('empty-reset-btn');

      function resetAllFilters() {
        filters = { category: "all", goal: "all", type: "all", slides: "all", search: "" };
        if (searchInput) searchInput.value = '';
        if (clearSearchBtn) clearSearchBtn.style.display = 'none';

        document.querySelectorAll('.goal-chip').forEach(c => {
          const isAll = c.dataset.goal === 'all';
          c.classList.toggle('active', isAll);
          c.setAttribute('aria-pressed', isAll ? 'true' : 'false');
        });
        document.querySelectorAll('.filter-btn').forEach(b => {
          const isAll = b.dataset.filter === 'all';
          b.classList.toggle('active', isAll);
          b.setAttribute('aria-pressed', isAll ? 'true' : 'false');
        });
        document.querySelectorAll('.radio').forEach(r => {
          const isAll = r.dataset.filter === 'all';
          r.classList.toggle('active', isAll);
          r.setAttribute('aria-pressed', isAll ? 'true' : 'false');
        });

        applyFiltersAndSort();
      }

      if (resetBtn) resetBtn.addEventListener('click', resetAllFilters);
      if (emptyResetBtn) emptyResetBtn.addEventListener('click', resetAllFilters);

      function updateActiveButtons(selector, dataKey, val) {
        document.querySelectorAll(selector).forEach(b => {
          const isActive = b.dataset[dataKey] === val;
          b.classList.toggle('active', isActive);
          b.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        });
      }

      function applyFiltersAndSort() {
        const itemNodes = [...shopContainer.querySelectorAll(".slider-item")];

        let visibleCount = 0;

        itemNodes.forEach(item => {
          const categoryMatch = filters.category === "all" || filters.category === item.dataset.category;
          const typeMatch = filters.type === "all" || filters.type === item.dataset.type;

          const slidesNum = parseInt(item.dataset.slides) || 0;
          let slidesMatch = true;
          if (filters.slides === '15-less') slidesMatch = slidesNum < 15;
          if (filters.slides === '15-25') slidesMatch = slidesNum >= 15 && slidesNum <= 25;
          if (filters.slides === '25-more') slidesMatch = slidesNum > 25;

          const titleText = (item.querySelector('.item-title')?.textContent || '').toLowerCase();
          const descText = (item.querySelector('.item-description')?.textContent || '').toLowerCase();
          const searchMatch = !filters.search || titleText.includes(filters.search) || descText.includes(filters.search);

          const isVisible = categoryMatch && typeMatch && slidesMatch && searchMatch;
          item.classList.toggle("hidden-final", !isVisible);
          if (isVisible) visibleCount++;
        });

        // Sorting visible items
        const sortedItems = itemNodes.sort((a, b) => {
          if (currentSort === 'price-asc') return parseFloat(a.dataset.price) - parseFloat(b.dataset.price);
          if (currentSort === 'price-desc') return parseFloat(b.dataset.price) - parseFloat(a.dataset.price);
          if (currentSort === 'popular') return parseFloat(b.dataset.sales) - parseFloat(a.dataset.sales);
          return parseInt(b.dataset.id) - parseInt(a.dataset.id); // newest default
        });

        sortedItems.forEach(item => shopContainer.appendChild(item));

        if (resultsBadge) {
          resultsBadge.textContent = `${visibleCount.toLocaleString('fa-IR')} قالب یافت شد`;
        }

        if (emptyState) {
          emptyState.style.display = visibleCount === 0 ? 'block' : 'none';
        }

        currentPage = 1;
        updatePagination();
        showPage(currentPage);
      }

      function showPage(page) {
        const itemNodes = [...shopContainer.querySelectorAll(".slider-item")];
        const visible = itemNodes.filter(i => !i.classList.contains("hidden-final"));
        const start = (page - 1) * itemsPerPage;
        const end = start + itemsPerPage;
        itemNodes.forEach(i => i.style.display = "none");
        visible.forEach((item, index) => {
          if (index >= start && index < end) item.style.display = "block";
        });
      }

      function updatePagination() {
        if (!pagination) return;
        const itemNodes = [...shopContainer.querySelectorAll(".slider-item")];
        const visible = itemNodes.filter(i => !i.classList.contains("hidden-final"));
        const pages = Math.ceil(visible.length / itemsPerPage);
        pagination.innerHTML = "";
        if (pages <= 1) return;

        for (let i = 1; i <= pages; i++) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.textContent = i.toLocaleString('fa-IR');
          btn.setAttribute('aria-label', `صفحه ${i.toLocaleString('fa-IR')}`);
          if (i === currentPage) {
            btn.classList.add("active");
            btn.setAttribute('aria-current', 'page');
          }
          btn.onclick = () => {
            currentPage = i;
            showPage(i);
            updatePagination();
            const mainContainer = document.getElementById('shop-slider-container');
            if (mainContainer) mainContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
          };
          pagination.appendChild(btn);
        }
      }

      applyFiltersAndSort();
    }

    // ==========================================
    // LIGHTBOX GALLERY MODAL LOGIC
    // ==========================================
    function openTemplateGalleryModal(template) {
      if (!galleryModal) return;

      const mainImg = document.getElementById('modal-slide-img');
      const counterBadge = document.getElementById('modal-slide-counter');
      const thumbsContainer = document.getElementById('modal-thumbnails-strip');
      const modalTitle = document.getElementById('modal-template-title');
      const modalDesc = document.getElementById('modal-template-desc');
      const typeBadge = document.getElementById('modal-type-badge');
      const slidesBadge = document.getElementById('modal-slides-badge');
      const ratingBadge = document.getElementById('modal-rating-badge');
      const featuresList = document.getElementById('modal-features-list');
      const oldPriceEl = document.getElementById('modal-old-price');
      const currentPriceEl = document.getElementById('modal-current-price');
      const telegramBtn = document.getElementById('modal-telegram-btn');
      const detailLink = document.getElementById('modal-detail-link');

      const slidePrevBtn = document.getElementById('modal-slide-prev');
      const slideNextBtn = document.getElementById('modal-slide-next');
      const thumbPrevBtn = document.getElementById('modal-thumb-prev');
      const thumbNextBtn = document.getElementById('modal-thumb-next');

      // Populate text, badges, and detail link
      if (modalTitle) modalTitle.textContent = template.title || 'قالب پاورپوینت اسلایدکرفت';
      if (modalDesc) modalDesc.textContent = template.description || 'قالب اختصاصی و استاندارد اسلایدکرفت با انیمیشن‌های کاربردی و قابلیت ویرایش ۱۰۰٪ لایه‌باز.';
      if (typeBadge) typeBadge.textContent = template.type ? template.type.toUpperCase() : 'PPTX';
      if (slidesBadge) slidesBadge.textContent = `${(template.slides || 20).toLocaleString('fa-IR')} اسلاید`;
      if (ratingBadge) ratingBadge.textContent = `★ ${(template.rating || 4.9).toLocaleString('fa-IR')}`;

      if (detailLink) {
        detailLink.href = `/template-detail/?id=${template.id}`;
        detailLink.setAttribute('aria-label', `مشاهده صفحه جزئیات کامل و خرید قالب ${template.title || ''}`);
        detailLink.onclick = (e) => {
          e.preventDefault();
          window.location.href = `/template-detail/?id=${template.id}`;
        };
      }

      if (featuresList) {
        const feats = template.features && template.features.length > 0
          ? template.features
          : ['نسبت تصویر استاندارد عریض ۱۶:۹', 'انیمیشن‌های روان و کاربردی', 'فونت استاندارد و پالت‌های رنگی هماهنگ', 'شامل فایل‌های PPTX و راهنمای ویرایش'];
        featuresList.innerHTML = feats.map(f => `<li>${f}</li>`).join('');
      }

      // Handle Prices & Telegram Order
      const basePrice = template.price || 129000;
      const customPrice = basePrice + 150000;
      const oldPrice = template.oldPrice;

      function renderModalPrices(isCustom) {
        const p = isCustom ? customPrice : basePrice;
        if (currentPriceEl) currentPriceEl.textContent = `${p.toLocaleString('fa-IR')} تومان`;
        if (oldPriceEl) {
          if (oldPrice && !isCustom) {
            oldPriceEl.textContent = `${oldPrice.toLocaleString('fa-IR')} تومان`;
            oldPriceEl.style.display = 'inline';
          } else {
            oldPriceEl.style.display = 'none';
          }
        }
        if (telegramBtn) {
          const optTitle = isCustom ? 'قالب + جای‌گذاری متن توسط طراح' : 'دانلود فایل خام قالب';
          const msg = encodeURIComponent(`سلام، درخواست سفارش "${template.title}" (کد ${template.id}) با حالت "${optTitle}" به مبلغ ${p.toLocaleString('fa-IR')} تومان دارم.`);
          telegramBtn.href = `https://t.me/SlideCraft_Admin?text=${msg}`;
        }
      }

      const radioOptions = galleryModal.querySelectorAll('input[name="modal-order-option"]');
      radioOptions.forEach(radio => {
        radio.checked = radio.value === 'raw';
        radio.onchange = () => {
          galleryModal.querySelectorAll('.modal-purchase-options .option-card').forEach(c => c.classList.remove('active'));
          const parentCard = radio.closest('.option-card');
          if (parentCard) parentCard.classList.add('active');
          renderModalPrices(radio.value === 'custom');
        };
      });
      galleryModal.querySelectorAll('.modal-purchase-options .option-card').forEach(c => {
        c.classList.toggle('active', c.id === 'option-raw');
      });
      renderModalPrices(false);

      const images = (template.gallery && template.gallery.length > 0)
        ? template.gallery
        : [template.coverImage, '/static/images/slogan.webp', '/static/images/679ba168-e731-4e60-9a25-d19c484c6483.webp'];

      let activeIndex = 0;

      function updateActiveSlide(index) {
        if (index < 0) index = images.length - 1;
        if (index >= images.length) index = 0;
        activeIndex = index;

        if (mainImg) {
          mainImg.style.opacity = '0.4';
          mainImg.style.transform = 'scale(0.98)';
          setTimeout(() => {
            mainImg.src = images[activeIndex];
            mainImg.alt = `اسلاید شماره ${(activeIndex + 1).toLocaleString('fa-IR')} از قالب ${template.title}`;
            mainImg.style.opacity = '1';
            mainImg.style.transform = 'scale(1)';
          }, 120);
        }
        if (counterBadge) {
          counterBadge.textContent = `اسلاید ${(activeIndex + 1).toLocaleString('fa-IR')} از ${images.length.toLocaleString('fa-IR')}`;
        }
        if (thumbsContainer) {
          thumbsContainer.querySelectorAll('.thumb-item').forEach((t, i) => {
            const isActive = i === activeIndex;
            t.classList.toggle('active', isActive);
            t.setAttribute('aria-selected', isActive ? 'true' : 'false');
            if (isActive) {
              t.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
            }
          });
        }
      }

      if (slidePrevBtn) {
        slidePrevBtn.onclick = (e) => {
          e.preventDefault();
          updateActiveSlide(activeIndex + 1); // in RTL prev is next index
        };
      }

      if (slideNextBtn) {
        slideNextBtn.onclick = (e) => {
          e.preventDefault();
          updateActiveSlide(activeIndex - 1); // in RTL next is prev index
        };
      }

      if (thumbPrevBtn && thumbsContainer) {
        thumbPrevBtn.onclick = () => {
          thumbsContainer.scrollBy({ left: 160, behavior: 'smooth' });
        };
      }

      if (thumbNextBtn && thumbsContainer) {
        thumbNextBtn.onclick = () => {
          thumbsContainer.scrollBy({ left: -160, behavior: 'smooth' });
        };
      }

      if (thumbsContainer) {
        thumbsContainer.innerHTML = images.map((img, i) => `
          <button type="button" class="thumb-item ${i === 0 ? 'active' : ''}" data-index="${i}" aria-label="پیش‌نمایش اسلاید ${(i + 1).toLocaleString('fa-IR')}" aria-selected="${i === 0 ? 'true' : 'false'}">
            <img src="${img}" alt="ریزتصویر اسلاید ${(i + 1).toLocaleString('fa-IR')}" loading="lazy">
            <span class="thumb-slide-num">${(i + 1).toLocaleString('fa-IR')}</span>
          </button>
        `).join('');

        thumbsContainer.querySelectorAll('.thumb-item').forEach(btn => {
          btn.addEventListener('click', () => {
            const idx = parseInt(btn.dataset.index, 10);
            updateActiveSlide(idx);
          });
        });
      }

      updateActiveSlide(0);

      galleryModal.classList.add('is-open');
      galleryModal.setAttribute('aria-hidden', 'false');
    }

    function closeTemplateGalleryModal() {
      if (galleryModal) {
        galleryModal.classList.remove('is-open');
        galleryModal.setAttribute('aria-hidden', 'true');
      }
    }

    const modalCloseBtn = document.getElementById('lightbox-gallery-close');
    const modalBackdrop = document.getElementById('lightbox-gallery-backdrop');
    if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeTemplateGalleryModal);
    if (modalBackdrop) modalBackdrop.addEventListener('click', closeTemplateGalleryModal);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && galleryModal && galleryModal.classList.contains('is-open')) {
        closeTemplateGalleryModal();
      }
    });

    loadShopTemplates();
  }
});
