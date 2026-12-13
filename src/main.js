/* ==========================================================================
   Gana Design — Main Application Entry (Native Vite ES Module)
   Smart Image Fallback + Skeleton, Portfolio Search & Mini Case Study,
   F99-Style Blog Reader + Dynamic Article SEO, Pricing, FAQ & Formspree CRO
   ========================================================================== */

import './styles/tokens.css';
import './styles/base.css';
import './styles/main.css';

import {
  FALLBACK_IMAGE,
  FEATURED_PROJECT_IDS,
  PORTFOLIO_BY_CATEGORY,
  PORTFOLIO_CATEGORIES,
} from './data/portfolioData.js';
import { BLOG_ARTICLES } from './data/blogData.js';
import { SEO_ROUTES, normalizeRoutePath } from './data/routesData.js';
import {
  VAULT_CATEGORIES,
  VAULT_PAYMENT_CONFIG,
  buildVietQrUrl,
} from './data/vault2tbData.js';

document.documentElement.classList.add('js-ready');

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const metaDescEl = document.querySelector('meta[name="description"]');
const canonicalEl = document.querySelector('link[rel="canonical"]');
const ogUrlEl = document.querySelector('meta[property="og:url"]');
const ogTitleEl = document.querySelector('meta[property="og:title"]');
const ogDescEl = document.querySelector('meta[property="og:description"]');
const twTitleEl = document.querySelector('meta[name="twitter:title"]');
const twDescEl = document.querySelector('meta[name="twitter:description"]');
const toastEl = document.getElementById('gana-toast');

let toastTimer = null;
function showToast(message) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove('is-visible');
  }, 3600);
}

async function copyAndOpenZalo(text, toastMessage) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
    }
  } catch {
    // Fallback ignored if browser blocks clipboard without gesture
  }
  showToast(toastMessage);
  window.open('https://zalo.me/0902979699', '_blank', 'noopener,noreferrer');
}

/* --------------------------------------------------------------------------
   1. Helpers: Vietnamese Normalization & Smart Image Skeleton + onError
   -------------------------------------------------------------------------- */
function normalizeVi(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim();
}

function attachSmartImage(img, skeletonContainer) {
  if (!img) return;
  const wrap = skeletonContainer || img.closest('.img-skeleton');

  const markLoaded = () => {
    if (wrap) wrap.classList.add('is-loaded');
  };

  img.addEventListener('load', markLoaded);
  img.addEventListener('error', () => {
    if (img.dataset.fallbackApplied === '1') {
      markLoaded();
      return;
    }
    img.dataset.fallbackApplied = '1';
    img.src = FALLBACK_IMAGE;
    img.alt = img.alt || 'Mẫu thiết kế Gana Design';
    markLoaded();
  });

  if (img.complete) {
    if (img.naturalWidth > 0) {
      markLoaded();
    } else if (img.dataset.fallbackApplied !== '1') {
      img.dataset.fallbackApplied = '1';
      img.src = FALLBACK_IMAGE;
      markLoaded();
    }
  }
}

document.querySelectorAll('.img-skeleton img').forEach((img) => attachSmartImage(img));

/* --------------------------------------------------------------------------
   2. DOM References
   -------------------------------------------------------------------------- */
const header = document.getElementById('site-header');
const menuToggle = document.getElementById('menu-toggle');
const mobileNav = document.getElementById('mobile-nav');
const backToTopBtn = document.getElementById('back-to-top');
const navLinks = Array.from(document.querySelectorAll('[data-nav-link]'));

// Portfolio controls
const portfolioTabs = Array.from(document.querySelectorAll('[data-portfolio-tab]'));
const portfolioSearchInput = document.getElementById('portfolio-search-input');
const portfolioSearchClear = document.getElementById('portfolio-search-clear');
const portfolioGrid = document.getElementById('portfolio-grid');
const portfolioStatus = document.getElementById('portfolio-status');
const loadMoreBtn = document.getElementById('portfolio-load-more');

// Mini Case Study Lightbox
const lightbox = document.getElementById('lightbox-modal');
const lightboxImgWrap = document.getElementById('lightbox-img-wrap');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxCounter = document.getElementById('lightbox-counter');
const lightboxPrev = document.getElementById('lightbox-prev');
const lightboxNext = document.getElementById('lightbox-next');
const lightboxClose = document.getElementById('lightbox-close');
const csCategory = document.getElementById('casestudy-category');
const csTitle = document.getElementById('casestudy-title');
const csSector = document.getElementById('casestudy-sector');
const csDeliverables = document.getElementById('casestudy-deliverables');
const csSolution = document.getElementById('casestudy-solution');
const csOrderBtn = document.getElementById('casestudy-order-btn');
const csSaveBtn = document.getElementById('casestudy-save-btn');
const csSaveLabel = document.getElementById('casestudy-save-label');

// Client Moodboard Wishlist
const moodboardBar = document.getElementById('moodboard-bar');
const moodboardThumbs = document.getElementById('moodboard-thumbs');
const moodboardCountText = document.getElementById('moodboard-count-text');
const moodboardToggleBtn = document.getElementById('moodboard-toggle-btn');
const moodboardDrawer = document.getElementById('moodboard-drawer');
const moodboardDrawerList = document.getElementById('moodboard-drawer-list');
const moodboardClearBtn = document.getElementById('moodboard-clear-btn');
const moodboardQuoteBtn = document.getElementById('moodboard-quote-btn');
const moodboardZaloBtn = document.getElementById('moodboard-zalo-btn');

// Interactive Quote Calculator
const calcItemBtns = Array.from(document.querySelectorAll('[data-calc-item]'));
const calcTierBtns = Array.from(document.querySelectorAll('[data-calc-tier]'));
const calcSpeedBtns = Array.from(document.querySelectorAll('[data-calc-speed]'));
const calcPriceRangeEl = document.getElementById('calc-price-range');
const calcBundleBadgeEl = document.getElementById('calc-bundle-badge');
const calcSummaryItemsEl = document.getElementById('calc-summary-items');
const calcSummaryTierEl = document.getElementById('calc-summary-tier');
const calcSummaryTimeEl = document.getElementById('calc-summary-time');
const calcToFormBtn = document.getElementById('calc-to-form-btn');
const calcToZaloBtn = document.getElementById('calc-to-zalo-btn');

// Multi-Page Route Banner Slot
const routeBannerSlot = document.getElementById('route-banner-slot');

// Blog & Article Reader
const blogTabs = Array.from(document.querySelectorAll('[data-blog-tab]'));
const blogGrid = document.getElementById('blog-grid');
const articleModal = document.getElementById('article-modal');
const articleDialog = document.getElementById('article-dialog');
const articleClose = document.getElementById('article-close');
const articleCoverWrap = document.getElementById('article-cover-wrap');
const articleCover = document.getElementById('article-cover');
const articleTag = document.getElementById('article-tag');
const articleAuthor = document.getElementById('article-author');
const articleDate = document.getElementById('article-date');
const articleReadTime = document.getElementById('article-readtime');
const articleTitle = document.getElementById('article-title');
const articleLead = document.getElementById('article-lead');
const articleTocList = document.getElementById('article-toc-list');
const articleCallout = document.getElementById('article-callout');
const articleBody = document.getElementById('article-body');
const articleQuoteBtn = document.getElementById('article-quote-btn');
const articleRelatedGrid = document.getElementById('article-related-grid');

// Contact Form
const contactForm = document.getElementById('contact-form');
const formStatus = document.getElementById('form-status');
const formSubmitBtn = document.getElementById('form-submit-btn');
const contactNameInput = document.getElementById('contact-name');
const serviceSelect = document.getElementById('contact-service');
const messageTextarea = document.getElementById('contact-message');

/* --------------------------------------------------------------------------
   3. Portfolio Indexing & State
   -------------------------------------------------------------------------- */
const PAGE_SIZE = 12;
const allItemsMap = new Map();
const categoryLists = {
  logo: PORTFOLIO_BY_CATEGORY.logo || [],
  poster: PORTFOLIO_BY_CATEGORY.poster || [],
  brochure: PORTFOLIO_BY_CATEGORY.brochure || [],
  packaging: PORTFOLIO_BY_CATEGORY.packaging || [],
  other: PORTFOLIO_BY_CATEGORY.other || [],
};

Object.values(categoryLists).forEach((list) => {
  list.forEach((item) => {
    item._searchText = normalizeVi(`${item.title} ${item.sector} ${item.categoryLabel} ${item.solution}`);
    allItemsMap.set(item.id, item);
  });
});

const featuredSet = new Set(FEATURED_PROJECT_IDS);
const featuredItems = FEATURED_PROJECT_IDS.map((id) => allItemsMap.get(id)).filter(Boolean);
const remainingItems = [];
const catOrder = ['logo', 'packaging', 'brochure', 'poster', 'other'];
const maxLen = Math.max(...catOrder.map((k) => categoryLists[k].length));
for (let i = 0; i < maxLen; i += 1) {
  catOrder.forEach((key) => {
    const item = categoryLists[key][i];
    if (item && !featuredSet.has(item.id)) remainingItems.push(item);
  });
}
categoryLists.all = [...featuredItems, ...remainingItems];

const MOODBOARD_STORAGE_KEY = 'gana_moodboard_v1';

function loadSavedIds() {
  try {
    const raw = window.localStorage.getItem(MOODBOARD_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id) => allItemsMap.has(id));
  } catch {
    return [];
  }
}

const state = {
  currentRoute: normalizeRoutePath(window.location.pathname),
  activeCategory: 'all',
  searchQuery: '',
  visibleCount: PAGE_SIZE,
  filteredList: categoryLists.all,
  lightboxItems: categoryLists.all,
  lightboxIndex: 0,
  activeBlogCategory: 'all',
  currentArticle: null,
  lastTriggerEl: null,
  savedIds: loadSavedIds(),
  moodboardExpanded: false,
};

function persistMoodboard() {
  try {
    window.localStorage.setItem(MOODBOARD_STORAGE_KEY, JSON.stringify(state.savedIds));
  } catch {
    // Ignore private browsing storage quota errors
  }
}

function isProjectSaved(id) {
  return state.savedIds.includes(id);
}

function syncCaseStudySaveBtn(item) {
  if (!csSaveBtn || !csSaveLabel || !item) return;
  const saved = isProjectSaved(item.id);
  csSaveBtn.classList.toggle('is-saved', saved);
  csSaveBtn.setAttribute('aria-pressed', String(saved));
  csSaveLabel.textContent = saved ? 'Đã lưu trong mẫu yêu thích' : 'Lưu vào mẫu yêu thích';
}

function renderMoodboardBar() {
  if (!moodboardBar) return;
  const savedItems = state.savedIds.map((id) => allItemsMap.get(id)).filter(Boolean);
  const count = savedItems.length;

  moodboardBar.classList.toggle('is-visible', count > 0);
  moodboardBar.setAttribute('aria-hidden', String(count === 0));

  if (count === 0) {
    state.moodboardExpanded = false;
    if (moodboardDrawer) moodboardDrawer.hidden = true;
    if (moodboardToggleBtn) moodboardToggleBtn.setAttribute('aria-expanded', 'false');
    return;
  }

  if (moodboardCountText) {
    moodboardCountText.textContent = `Đã chọn ${count} mẫu tham khảo`;
  }

  if (moodboardThumbs) {
    moodboardThumbs.innerHTML = '';
    savedItems.slice(0, 3).forEach((item) => {
      const img = document.createElement('img');
      img.src = item.src;
      img.alt = '';
      img.width = 34;
      img.height = 34;
      attachSmartImage(img);
      moodboardThumbs.appendChild(img);
    });
  }

  if (moodboardDrawerList) {
    moodboardDrawerList.innerHTML = '';
    savedItems.forEach((item) => {
      const chip = document.createElement('div');
      chip.className = 'moodboard-chip';

      const thumb = document.createElement('img');
      thumb.src = item.src;
      thumb.alt = item.title;
      thumb.width = 38;
      thumb.height = 30;
      attachSmartImage(thumb);

      const textWrap = document.createElement('div');
      textWrap.className = 'moodboard-chip__text';
      textWrap.innerHTML = `<p class="moodboard-chip__title">${item.title}</p><p class="moodboard-chip__cat">${item.categoryLabel} • ${item.id}</p>`;

      const rmBtn = document.createElement('button');
      rmBtn.type = 'button';
      rmBtn.className = 'moodboard-chip__rm';
      rmBtn.dataset.removeSaved = item.id;
      rmBtn.setAttribute('aria-label', `Bỏ lưu ${item.title}`);
      rmBtn.textContent = '×';

      chip.append(thumb, textWrap, rmBtn);
      moodboardDrawerList.appendChild(chip);
    });
  }

  if (moodboardDrawer) {
    moodboardDrawer.hidden = !state.moodboardExpanded;
  }
  if (moodboardToggleBtn) {
    moodboardToggleBtn.setAttribute('aria-expanded', String(state.moodboardExpanded));
    moodboardToggleBtn.textContent = state.moodboardExpanded ? 'Thu gọn' : 'Xem danh sách';
  }
}

function toggleSaveProject(projectId) {
  if (!allItemsMap.has(projectId)) return;
  const idx = state.savedIds.indexOf(projectId);
  const item = allItemsMap.get(projectId);
  if (idx >= 0) {
    state.savedIds.splice(idx, 1);
    showToast(`Đã bỏ lưu “${item.title}”`);
  } else {
    state.savedIds.push(projectId);
    showToast(`Đã lưu “${item.title}” vào bộ mẫu yêu thích (${state.savedIds.length})`);
  }
  persistMoodboard();

  // Sync any visible heart button in portfolio grid
  document.querySelectorAll(`[data-toggle-save="${projectId}"]`).forEach((btn) => {
    const saved = isProjectSaved(projectId);
    btn.classList.toggle('is-saved', saved);
    btn.setAttribute('aria-pressed', String(saved));
    btn.setAttribute('aria-label', saved ? `Bỏ lưu ${item.title}` : `Lưu mẫu ${item.title}`);
  });

  if (lightbox && lightbox.classList.contains('is-open')) {
    const activeItem = state.lightboxItems[state.lightboxIndex];
    if (activeItem) syncCaseStudySaveBtn(activeItem);
  }
  renderMoodboardBar();
}

function buildMoodboardMessage() {
  const savedItems = state.savedIds.map((id) => allItemsMap.get(id)).filter(Boolean);
  const lines = savedItems.map(
    (item, i) => `${i + 1}. ${item.title} (${item.categoryLabel} – Mã: ${item.id})`
  );
  return `Chào Gana Design, mình muốn nhận báo giá cho bộ ${savedItems.length} mẫu tham khảo đã lưu:\n${lines.join('\n')}`;
}

/* --------------------------------------------------------------------------
   4. Sticky Header, Scrollspy, Back-to-Top & Mobile Menu
   -------------------------------------------------------------------------- */
const observedSections = Array.from(
  document.querySelectorAll(
    'section[id="trang-chu"], section[id="dich-vu"], section[id="du-an"], section[id="bang-gia"], section[id="quy-trinh"], section[id="danh-gia"], section[id="blog"], section[id="faq"], section[id="lien-he"]'
  )
);

function handleScroll() {
  const y = window.scrollY || window.pageYOffset;
  if (header) header.classList.toggle('is-scrolled', y > 16);
  if (backToTopBtn) backToTopBtn.classList.toggle('is-visible', y > 480);
}

window.addEventListener('scroll', handleScroll, { passive: true });
handleScroll();

if ('IntersectionObserver' in window && observedSections.length) {
  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        navLinks.forEach((link) => {
          link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
        });
      });
    },
    { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
  );
  observedSections.forEach((sec) => navObserver.observe(sec));
}

if (backToTopBtn) {
  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  });
}

function setMobileMenu(open) {
  if (!menuToggle || !mobileNav) return;
  menuToggle.setAttribute('aria-expanded', String(open));
  mobileNav.classList.toggle('is-open', open);
  mobileNav.setAttribute('aria-hidden', String(!open));
  document.body.classList.toggle('no-scroll', open);
}

if (menuToggle && mobileNav) {
  menuToggle.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    setMobileMenu(!isOpen);
  });

  mobileNav.addEventListener('click', (event) => {
    if (event.target === mobileNav || event.target.closest('a')) {
      setMobileMenu(false);
    }
  });
}

/* --------------------------------------------------------------------------
   5. Smooth Jump to Contact Form with Pre-filled Context (CRO Helper)
   -------------------------------------------------------------------------- */
function jumpToQuoteForm({ service, message }) {
  if (service && serviceSelect) {
    const hasOption = Array.from(serviceSelect.options).some((opt) => opt.value === service);
    if (hasOption) serviceSelect.value = service;
  }
  if (message && messageTextarea) {
    messageTextarea.value = message;
  }
  const contactSection = document.getElementById('lien-he');
  if (contactSection) {
    contactSection.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  }
  if (contactNameInput) {
    setTimeout(() => contactNameInput.focus({ preventScroll: true }), 420);
  }
}

/* --------------------------------------------------------------------------
   6. Portfolio Rendering, Quick Search & Category Filtering
   -------------------------------------------------------------------------- */
function getFilteredPortfolio() {
  const baseList = categoryLists[state.activeCategory] || categoryLists.all;
  const q = normalizeVi(state.searchQuery);
  if (!q) return baseList;
  const tokens = q.split(/\s+/).filter(Boolean);
  return baseList.filter((item) => tokens.every((tok) => item._searchText.includes(tok)));
}

function createPortfolioCard(item, indexInList) {
  const article = document.createElement('article');
  article.className = 'portfolio-card';

  const saved = isProjectSaved(item.id);
  const heartBtn = document.createElement('button');
  heartBtn.type = 'button';
  heartBtn.className = `portfolio-card__heart${saved ? ' is-saved' : ''}`;
  heartBtn.dataset.toggleSave = item.id;
  heartBtn.setAttribute('aria-pressed', String(saved));
  heartBtn.setAttribute('aria-label', saved ? `Bỏ lưu ${item.title}` : `Lưu mẫu ${item.title}`);
  heartBtn.title = saved ? 'Bỏ lưu mẫu' : 'Lưu mẫu yêu thích';
  heartBtn.innerHTML =
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>';

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'portfolio-card__trigger';
  trigger.dataset.openLightbox = String(indexInList);
  trigger.setAttribute('aria-label', `Xem chi tiết ${item.title}`);

  const media = document.createElement('div');
  media.className = 'portfolio-card__media img-skeleton';

  const img = document.createElement('img');
  img.src = item.src;
  img.alt = item.alt;
  img.width = item.width;
  img.height = item.height;
  img.loading = 'lazy';
  img.decoding = 'async';
  img.className = 'portfolio-card__img';
  attachSmartImage(img, media);

  const zoomBadge = document.createElement('span');
  zoomBadge.className = 'portfolio-card__zoom';
  zoomBadge.setAttribute('aria-hidden', 'true');
  zoomBadge.innerHTML =
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>';

  media.append(img, zoomBadge);

  const meta = document.createElement('div');
  meta.className = 'portfolio-card__meta';

  const title = document.createElement('h3');
  title.className = 'portfolio-card__title';
  title.textContent = item.title;

  const sub = document.createElement('div');
  sub.className = 'portfolio-card__sub';

  const sector = document.createElement('span');
  sector.className = 'portfolio-card__sector';
  sector.textContent = item.sector;

  const cat = document.createElement('span');
  cat.className = 'portfolio-card__cat';
  cat.textContent = item.categoryLabel;

  sub.append(sector, cat);
  meta.append(title, sub);
  trigger.append(media, meta);
  article.append(heartBtn, trigger);
  return article;
}

function renderPortfolio() {
  if (!portfolioGrid) return;
  state.filteredList = getFilteredPortfolio();
  const visibleItems = state.filteredList.slice(0, state.visibleCount);

  portfolioGrid.innerHTML = '';

  if (visibleItems.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'portfolio-empty';
    empty.innerHTML = `
      <p class="portfolio-empty__title">Chưa tìm thấy dự án khớp từ khóa “${state.searchQuery.replace(/[<>&"]/g, '')}”</p>
      <p class="portfolio-empty__desc">Thử tìm theo lĩnh vực phổ biến như <strong>F&amp;B</strong>, <strong>Dược phẩm</strong>, <strong>Du lịch</strong>, <strong>Bán lẻ</strong> hoặc xem toàn bộ 165 dự án.</p>
      <button type="button" class="btn btn--secondary btn--sm" id="portfolio-reset-btn">Xem lại tất cả dự án</button>
    `;
    portfolioGrid.appendChild(empty);
    const resetBtn = empty.querySelector('#portfolio-reset-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        state.searchQuery = '';
        if (portfolioSearchInput) portfolioSearchInput.value = '';
        if (portfolioSearchClear) portfolioSearchClear.hidden = true;
        selectPortfolioCategory('all');
      });
    }
  } else {
    const fragment = document.createDocumentFragment();
    visibleItems.forEach((item, index) => {
      fragment.appendChild(createPortfolioCard(item, index));
    });
    portfolioGrid.appendChild(fragment);
  }

  if (portfolioStatus) {
    if (state.searchQuery.trim()) {
      portfolioStatus.textContent = `Tìm thấy ${state.filteredList.length} dự án phù hợp với “${state.searchQuery.trim()}”`;
    } else {
      portfolioStatus.textContent = `Đang hiển thị ${visibleItems.length} / ${state.filteredList.length} dự án`;
    }
  }

  if (loadMoreBtn) {
    const remaining = state.filteredList.length - visibleItems.length;
    if (remaining > 0) {
      loadMoreBtn.hidden = false;
      loadMoreBtn.textContent = `Xem thêm dự án (còn ${remaining} mẫu)`;
    } else {
      loadMoreBtn.hidden = true;
    }
  }
}

function selectPortfolioCategory(categoryKey) {
  if (!categoryLists[categoryKey]) return;
  state.activeCategory = categoryKey;
  state.visibleCount = PAGE_SIZE;

  portfolioTabs.forEach((tab) => {
    tab.setAttribute('aria-selected', String(tab.dataset.portfolioTab === categoryKey));
  });

  renderPortfolio();
}

portfolioTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    selectPortfolioCategory(tab.dataset.portfolioTab);
  });
});

if (portfolioSearchInput) {
  portfolioSearchInput.addEventListener('input', (event) => {
    state.searchQuery = event.target.value;
    state.visibleCount = PAGE_SIZE;
    if (portfolioSearchClear) {
      portfolioSearchClear.hidden = state.searchQuery.length === 0;
    }
    renderPortfolio();
  });
}

if (portfolioSearchClear) {
  portfolioSearchClear.addEventListener('click', () => {
    state.searchQuery = '';
    if (portfolioSearchInput) {
      portfolioSearchInput.value = '';
      portfolioSearchInput.focus();
    }
    portfolioSearchClear.hidden = true;
    renderPortfolio();
  });
}

if (loadMoreBtn) {
  loadMoreBtn.addEventListener('click', () => {
    state.visibleCount += PAGE_SIZE;
    renderPortfolio();
  });
}

/* --------------------------------------------------------------------------
   7. Mini Case Study Lightbox Modal
   -------------------------------------------------------------------------- */
function updateLightboxView() {
  const item = state.lightboxItems[state.lightboxIndex];
  if (!item || !lightboxImg) return;

  if (lightboxImgWrap) lightboxImgWrap.classList.remove('is-loaded');
  delete lightboxImg.dataset.fallbackApplied;
  lightboxImg.src = item.src;
  lightboxImg.alt = item.alt;
  lightboxImg.width = item.width;
  lightboxImg.height = item.height;
  attachSmartImage(lightboxImg, lightboxImgWrap);

  if (lightboxCounter) {
    lightboxCounter.textContent = `${state.lightboxIndex + 1} / ${state.lightboxItems.length}`;
  }
  if (csCategory) csCategory.textContent = item.categoryLabel;
  if (csTitle) csTitle.textContent = item.title;
  if (csSector) csSector.textContent = item.sector;
  if (csDeliverables) csDeliverables.textContent = item.deliverables;
  if (csSolution) csSolution.textContent = item.solution;
  syncCaseStudySaveBtn(item);
}

function openLightbox(index, triggerEl) {
  if (!lightbox || !state.filteredList.length) return;
  state.lightboxItems = state.filteredList;
  state.lightboxIndex = Math.max(0, Math.min(index, state.lightboxItems.length - 1));
  state.lastTriggerEl = triggerEl || document.activeElement;

  updateLightboxView();
  lightbox.classList.add('is-open');
  lightbox.setAttribute('aria-hidden', 'false');
  document.body.classList.add('no-scroll');
  if (lightboxClose) lightboxClose.focus();
}

function closeLightbox({ restoreFocus = true } = {}) {
  if (!lightbox || !lightbox.classList.contains('is-open')) return;
  lightbox.classList.remove('is-open');
  lightbox.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('no-scroll');
  if (restoreFocus && state.lastTriggerEl && typeof state.lastTriggerEl.focus === 'function') {
    state.lastTriggerEl.focus();
  }
}

function stepLightbox(delta) {
  const len = state.lightboxItems.length;
  if (!len) return;
  state.lightboxIndex = (state.lightboxIndex + delta + len) % len;
  updateLightboxView();
}

if (portfolioGrid) {
  portfolioGrid.addEventListener('click', (event) => {
    const heart = event.target.closest('[data-toggle-save]');
    if (heart) {
      event.stopPropagation();
      toggleSaveProject(heart.dataset.toggleSave);
      return;
    }
    const btn = event.target.closest('[data-open-lightbox]');
    if (!btn) return;
    const idx = Number.parseInt(btn.dataset.openLightbox, 10);
    if (!Number.isNaN(idx)) openLightbox(idx, btn);
  });
}

if (csSaveBtn) {
  csSaveBtn.addEventListener('click', () => {
    const item = state.lightboxItems[state.lightboxIndex];
    if (item) toggleSaveProject(item.id);
  });
}

if (moodboardToggleBtn) {
  moodboardToggleBtn.addEventListener('click', () => {
    state.moodboardExpanded = !state.moodboardExpanded;
    renderMoodboardBar();
  });
}

if (moodboardClearBtn) {
  moodboardClearBtn.addEventListener('click', () => {
    state.savedIds = [];
    state.moodboardExpanded = false;
    persistMoodboard();
    document.querySelectorAll('[data-toggle-save].is-saved').forEach((btn) => {
      btn.classList.remove('is-saved');
      btn.setAttribute('aria-pressed', 'false');
    });
    renderMoodboardBar();
    showToast('Đã xóa toàn bộ danh sách mẫu yêu thích');
  });
}

if (moodboardDrawerList) {
  moodboardDrawerList.addEventListener('click', (event) => {
    const rm = event.target.closest('[data-remove-saved]');
    if (rm) toggleSaveProject(rm.dataset.removeSaved);
  });
}

if (moodboardQuoteBtn) {
  moodboardQuoteBtn.addEventListener('click', () => {
    if (!state.savedIds.length) return;
    const firstItem = allItemsMap.get(state.savedIds[0]);
    state.moodboardExpanded = false;
    renderMoodboardBar();
    jumpToQuoteForm({
      service: firstItem ? firstItem.serviceValue : 'Logo & Nhận diện',
      message: buildMoodboardMessage(),
    });
  });
}

if (moodboardZaloBtn) {
  moodboardZaloBtn.addEventListener('click', () => {
    if (!state.savedIds.length) return;
    copyAndOpenZalo(
      buildMoodboardMessage(),
      `Đã chép danh sách ${state.savedIds.length} mẫu tham khảo — dán vào Zalo để nhận báo giá ngay!`
    );
  });
}

if (lightboxPrev) lightboxPrev.addEventListener('click', () => stepLightbox(-1));
if (lightboxNext) lightboxNext.addEventListener('click', () => stepLightbox(1));
if (lightboxClose) lightboxClose.addEventListener('click', () => closeLightbox());

if (csOrderBtn) {
  csOrderBtn.addEventListener('click', () => {
    const item = state.lightboxItems[state.lightboxIndex];
    closeLightbox({ restoreFocus: false });
    if (item) {
      jumpToQuoteForm({
        service: item.serviceValue,
        message: `Mình muốn tư vấn đặt thiết kế mẫu tương tự: ${item.title} (${item.categoryLabel} – Lĩnh vực: ${item.sector}).`,
      });
    }
  });
}

if (lightbox) {
  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) closeLightbox();
  });

  let touchStartX = 0;
  lightbox.addEventListener(
    'touchstart',
    (event) => {
      touchStartX = event.changedTouches[0].clientX;
    },
    { passive: true }
  );
  lightbox.addEventListener(
    'touchend',
    (event) => {
      const diff = event.changedTouches[0].clientX - touchStartX;
      if (Math.abs(diff) > 48) stepLightbox(diff > 0 ? -1 : 1);
    },
    { passive: true }
  );
}

/* --------------------------------------------------------------------------
   8. F99-Style Blog Filter, Article Reader Modal & Dynamic Article SEO
   -------------------------------------------------------------------------- */
const articlesById = new Map(BLOG_ARTICLES.map((a) => [a.id, a]));

function createBlogCard(article) {
  const card = document.createElement('article');
  card.className = 'blog-card';

  const media = document.createElement('div');
  media.className = 'blog-card__media img-skeleton';

  const img = document.createElement('img');
  img.src = article.image;
  img.alt = article.imageAlt;
  img.width = article.imageWidth;
  img.height = article.imageHeight;
  img.loading = 'lazy';
  img.decoding = 'async';
  img.className = 'blog-card__img';
  attachSmartImage(img, media);
  media.appendChild(img);

  const body = document.createElement('div');
  body.className = 'blog-card__body';

  const meta = document.createElement('div');
  meta.className = 'blog-card__meta';
  meta.innerHTML = `<span class="blog-card__tag">${article.categoryLabel}</span><span>${article.readTime}</span><span>${article.dateDisplay}</span>`;

  const title = document.createElement('h3');
  title.className = 'blog-card__title';
  title.textContent = article.title;

  const excerpt = document.createElement('p');
  excerpt.className = 'blog-card__excerpt';
  excerpt.textContent = article.summary;

  const footer = document.createElement('div');
  footer.className = 'blog-card__footer';

  const author = document.createElement('span');
  author.className = 'blog-card__author';
  author.textContent = article.author;

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'blog-card__btn';
  btn.dataset.openArticle = article.id;
  btn.innerHTML =
    'Đọc bài viết <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>';

  footer.append(author, btn);
  body.append(meta, title, excerpt, footer);
  card.append(media, body);
  return card;
}

function renderBlogGrid(categoryKey) {
  if (!blogGrid) return;
  state.activeBlogCategory = categoryKey;

  blogTabs.forEach((tab) => {
    tab.setAttribute('aria-selected', String(tab.dataset.blogTab === categoryKey));
  });

  const filtered =
    categoryKey === 'all'
      ? BLOG_ARTICLES
      : BLOG_ARTICLES.filter((a) => a.category === categoryKey);

  const fragment = document.createDocumentFragment();
  filtered.forEach((article) => fragment.appendChild(createBlogCard(article)));
  blogGrid.innerHTML = '';
  blogGrid.appendChild(fragment);
}

blogTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    renderBlogGrid(tab.dataset.blogTab);
  });
});

function setArticleSeo(article) {
  let schemaScript = document.getElementById('dynamic-article-schema');

  if (!article) {
    const routeCfg = SEO_ROUTES[state.currentRoute] || SEO_ROUTES['/'];
    document.title = routeCfg.title;
    if (metaDescEl) metaDescEl.setAttribute('content', routeCfg.description);
    if (schemaScript) schemaScript.remove();
    const url = new URL(window.location.href);
    if (url.searchParams.has('bai-viet')) {
      url.searchParams.delete('bai-viet');
      window.history.replaceState({}, '', url.pathname + url.hash);
    }
    return;
  }

  document.title = article.seoTitle || `${article.title} | Gana Design`;
  if (metaDescEl) {
    metaDescEl.setAttribute('content', article.seoDescription || article.summary);
  }

  const articleUrl = `https://www.ganadesign.com/?bai-viet=${encodeURIComponent(article.slug)}`;
  const schemaObj = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.seoDescription || article.summary,
    image: `https://www.ganadesign.com${article.image}`,
    datePublished: article.date,
    dateModified: article.date,
    inLanguage: 'vi',
    author: {
      '@type': 'Organization',
      name: article.author,
      url: 'https://www.ganadesign.com/',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Gana Design',
      logo: {
        '@type': 'ImageObject',
        url: 'https://www.ganadesign.com/icons/favicon.png',
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': articleUrl,
    },
  };

  if (!schemaScript) {
    schemaScript = document.createElement('script');
    schemaScript.type = 'application/ld+json';
    schemaScript.id = 'dynamic-article-schema';
    document.head.appendChild(schemaScript);
  }
  schemaScript.textContent = JSON.stringify(schemaObj);

  const url = new URL(window.location.href);
  url.searchParams.set('bai-viet', article.slug);
  window.history.replaceState({}, '', `${url.pathname}?${url.searchParams.toString()}`);
}

function openArticle(articleId, triggerEl) {
  const article = articlesById.get(articleId);
  if (!article || !articleModal) return;

  state.currentArticle = article;
  if (triggerEl) state.lastTriggerEl = triggerEl;

  if (articleCoverWrap) articleCoverWrap.classList.remove('is-loaded');
  if (articleCover) {
    delete articleCover.dataset.fallbackApplied;
    articleCover.src = article.image;
    articleCover.alt = article.imageAlt;
    articleCover.width = article.imageWidth;
    articleCover.height = article.imageHeight;
    attachSmartImage(articleCover, articleCoverWrap);
  }

  if (articleTag) articleTag.textContent = article.categoryLabel;
  if (articleAuthor) articleAuthor.textContent = article.author;
  if (articleDate) articleDate.textContent = article.dateDisplay;
  if (articleReadTime) articleReadTime.textContent = article.readTime;
  if (articleTitle) articleTitle.textContent = article.title;
  if (articleLead) articleLead.textContent = article.summary;

  if (articleCallout) {
    articleCallout.innerHTML = `<span class="article-callout__label">Góc nhìn chuyên gia Gana Design</span>${article.callout}`;
  }

  // Table of Contents + Rich Body
  if (articleTocList) articleTocList.innerHTML = '';
  if (articleBody) articleBody.innerHTML = '';

  (article.sections || []).forEach((sec) => {
    const secDomId = `article-sec-${sec.id}`;

    if (articleTocList) {
      const li = document.createElement('li');
      const tocBtn = document.createElement('button');
      tocBtn.type = 'button';
      tocBtn.className = 'article-toc__link';
      tocBtn.textContent = sec.heading;
      tocBtn.addEventListener('click', () => {
        const target = document.getElementById(secDomId);
        if (target) target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
      });
      li.appendChild(tocBtn);
      articleTocList.appendChild(li);
    }

    if (articleBody) {
      const block = document.createElement('div');
      block.className = 'article-dialog__section';
      block.id = secDomId;

      const h4 = document.createElement('h4');
      h4.textContent = sec.heading;
      block.appendChild(h4);

      (sec.paragraphs || []).forEach((text) => {
        const p = document.createElement('p');
        p.textContent = text;
        block.appendChild(p);
      });

      if (sec.bullets && sec.bullets.length) {
        const ul = document.createElement('ul');
        ul.className = 'article-dialog__bullets';
        sec.bullets.forEach((bHtml) => {
          const li = document.createElement('li');
          li.innerHTML = bHtml;
          ul.appendChild(li);
        });
        block.appendChild(ul);
      }

      articleBody.appendChild(block);
    }
  });

  // Related Articles (same category first, then others, up to 2 items)
  if (articleRelatedGrid) {
    const related = BLOG_ARTICLES.filter((a) => a.id !== article.id)
      .sort((a, b) => Number(b.category === article.category) - Number(a.category === article.category))
      .slice(0, 2);

    articleRelatedGrid.innerHTML = '';
    related.forEach((rel) => {
      const relBtn = document.createElement('button');
      relBtn.type = 'button';
      relBtn.className = 'article-related__card';
      relBtn.dataset.openArticle = rel.id;

      const thumb = document.createElement('img');
      thumb.src = rel.image;
      thumb.alt = rel.imageAlt;
      thumb.width = 72;
      thumb.height = 54;
      thumb.loading = 'lazy';
      thumb.className = 'article-related__thumb';
      attachSmartImage(thumb);

      const info = document.createElement('div');
      info.innerHTML = `<span class="blog-card__tag">${rel.categoryLabel}</span><p class="article-related__name">${rel.title}</p>`;

      relBtn.append(thumb, info);
      articleRelatedGrid.appendChild(relBtn);
    });
  }

  articleModal.classList.add('is-open');
  articleModal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('no-scroll');
  if (articleDialog) articleDialog.scrollTop = 0;
  setArticleSeo(article);
  if (articleClose) articleClose.focus();
}

function closeArticle({ restoreFocus = true } = {}) {
  if (!articleModal || !articleModal.classList.contains('is-open')) return;
  articleModal.classList.remove('is-open');
  articleModal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('no-scroll');
  state.currentArticle = null;
  setArticleSeo(null);
  if (restoreFocus && state.lastTriggerEl && typeof state.lastTriggerEl.focus === 'function') {
    state.lastTriggerEl.focus();
  }
}

document.addEventListener('click', (event) => {
  const openArticleTrigger = event.target.closest('[data-open-article]');
  if (openArticleTrigger) {
    openArticle(openArticleTrigger.dataset.openArticle, openArticleTrigger);
    return;
  }

  const filterJump = event.target.closest('[data-jump-category]');
  if (filterJump) {
    state.searchQuery = '';
    if (portfolioSearchInput) portfolioSearchInput.value = '';
    if (portfolioSearchClear) portfolioSearchClear.hidden = true;
    selectPortfolioCategory(filterJump.dataset.jumpCategory);
    return;
  }

  const packageTrigger = event.target.closest('[data-select-package]');
  if (packageTrigger) {
    event.preventDefault();
    jumpToQuoteForm({
      service: packageTrigger.dataset.selectService || 'Logo & Nhận diện',
      message: `Mình quan tâm đến ${packageTrigger.dataset.selectPackage}. Nhờ Gana Design tư vấn chi tiết quy trình và báo giá ưu đãi.`,
    });
    return;
  }

  const serviceTrigger = event.target.closest('[data-select-service]');
  if (serviceTrigger && serviceSelect) {
    serviceSelect.value = serviceTrigger.dataset.selectService;
  }
});

if (articleClose) articleClose.addEventListener('click', () => closeArticle());
if (articleModal) {
  articleModal.addEventListener('click', (event) => {
    if (event.target === articleModal) closeArticle();
  });
}
if (articleQuoteBtn) {
  articleQuoteBtn.addEventListener('click', (event) => {
    event.preventDefault();
    const current = state.currentArticle;
    closeArticle({ restoreFocus: false });
    jumpToQuoteForm({
      service: current ? current.serviceValue : 'Logo & Nhận diện',
      message: current
        ? `Mình vừa đọc bài viết “${current.title}” và muốn nhận tư vấn thiết kế miễn phí.`
        : '',
    });
  });
}

/* --------------------------------------------------------------------------
   9. FAQ Accordion Interactions
   -------------------------------------------------------------------------- */
document.querySelectorAll('[data-faq-trigger]').forEach((trigger) => {
  trigger.addEventListener('click', () => {
    const item = trigger.closest('.faq-item');
    const panelId = trigger.getAttribute('aria-controls');
    const panel = panelId ? document.getElementById(panelId) : null;
    if (!item || !panel) return;

    const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
    trigger.setAttribute('aria-expanded', String(!isExpanded));
    item.classList.toggle('is-open', !isExpanded);
    panel.hidden = isExpanded;
  });
});

/* --------------------------------------------------------------------------
   9.5 Interactive 3-Step Quote Calculator (CRO)
   -------------------------------------------------------------------------- */
const CALC_CATALOG = {
  logo: { label: 'Thiết kế Logo độc bản', min: 2000000, max: 3500000, days: 4, service: 'Logo & Nhận diện' },
  identity: { label: 'Bộ nhận diện văn phòng', min: 2200000, max: 3800000, days: 4, service: 'Logo & Nhận diện' },
  packaging: { label: 'Thiết kế Bao bì / Tem nhãn', min: 1800000, max: 3200000, days: 5, service: 'Bao bì & Nhãn mác' },
  catalogue: { label: 'Catalogue / Hồ sơ năng lực', min: 3000000, max: 5500000, days: 6, service: 'Catalogue & Profile' },
  banner: { label: 'Banner / Ấn phẩm quảng cáo', min: 800000, max: 1800000, days: 2, service: 'Banner, Poster & Standee' },
};

const CALC_TIERS = {
  economy: { label: 'Tiết kiệm', factor: 0.8 },
  pro: { label: 'Chuyên nghiệp', factor: 1.0 },
  premium: { label: 'Cao cấp độc quyền', factor: 1.45 },
};

const CALC_SPEEDS = {
  standard: { label: 'Tiêu chuẩn (5–7 ngày)', factor: 1.0, timeLabel: '5–7 ngày làm việc' },
  express: { label: 'Làm gấp (2–3 ngày)', factor: 1.25, timeLabel: '2–3 ngày làm việc (ưu tiên)' },
};

const calcState = {
  items: new Set(['logo']),
  tier: 'pro',
  speed: 'standard',
};

function formatVnd(amount) {
  const rounded = Math.round(amount / 100000) * 100000;
  return `${rounded.toLocaleString('vi-VN')}đ`;
}

function getCalculatorEstimate() {
  const keys = Array.from(calcState.items).filter((k) => CALC_CATALOG[k]);
  const tier = CALC_TIERS[calcState.tier] || CALC_TIERS.pro;
  const speed = CALC_SPEEDS[calcState.speed] || CALC_SPEEDS.standard;

  let minSum = 0;
  let maxSum = 0;
  let maxDays = 2;
  keys.forEach((k) => {
    minSum += CALC_CATALOG[k].min;
    maxSum += CALC_CATALOG[k].max;
    maxDays = Math.max(maxDays, CALC_CATALOG[k].days);
  });

  const hasBundle = keys.length >= 2;
  const bundleFactor = hasBundle ? 0.9 : 1.0;
  const minTotal = minSum * tier.factor * speed.factor * bundleFactor;
  const maxTotal = maxSum * tier.factor * speed.factor * bundleFactor;

  const extraDays = Math.max(0, keys.length - 1);
  const timeText =
    calcState.speed === 'express'
      ? `${Math.max(2, Math.min(3, maxDays))}–${Math.max(3, Math.min(4, maxDays + extraDays))} ngày làm việc (ưu tiên)`
      : `${Math.max(4, maxDays)}–${Math.max(6, maxDays + 2 + extraDays)} ngày làm việc`;

  return {
    keys,
    labels: keys.map((k) => CALC_CATALOG[k].label),
    primaryService: keys.length ? CALC_CATALOG[keys[0]].service : 'Logo & Nhận diện',
    tierLabel: tier.label,
    speedLabel: speed.label,
    hasBundle,
    priceRangeText: `${formatVnd(minTotal)} – ${formatVnd(maxTotal)}`,
    timeText,
  };
}

function renderCalculator() {
  calcItemBtns.forEach((btn) => {
    const active = calcState.items.has(btn.dataset.calcItem);
    btn.classList.toggle('is-selected', active);
    btn.setAttribute('aria-pressed', String(active));
  });

  calcTierBtns.forEach((btn) => {
    const active = btn.dataset.calcTier === calcState.tier;
    btn.classList.toggle('is-selected', active);
    btn.setAttribute('aria-checked', String(active));
  });

  calcSpeedBtns.forEach((btn) => {
    const active = btn.dataset.calcSpeed === calcState.speed;
    btn.classList.toggle('is-selected', active);
    btn.setAttribute('aria-checked', String(active));
  });

  const est = getCalculatorEstimate();
  if (calcPriceRangeEl) calcPriceRangeEl.textContent = est.priceRangeText;
  if (calcBundleBadgeEl) calcBundleBadgeEl.hidden = !est.hasBundle;
  if (calcSummaryItemsEl) calcSummaryItemsEl.textContent = est.labels.join(', ');
  if (calcSummaryTierEl) calcSummaryTierEl.textContent = `${est.tierLabel} • ${est.speedLabel}`;
  if (calcSummaryTimeEl) calcSummaryTimeEl.textContent = est.timeText;
}

function buildCalculatorMessage() {
  const est = getCalculatorEstimate();
  return [
    'Chào Gana Design, mình vừa dùng công cụ Ước tính chi phí nhanh với lựa chọn:',
    `- Hạng mục: ${est.labels.join(', ')}`,
    `- Mức đầu tư: ${est.tierLabel}`,
    `- Tiến độ: ${est.speedLabel}`,
    `- Chi phí ước tính tham khảo: ${est.priceRangeText}${est.hasBundle ? ' (đã gồm ưu đãi Combo -10%)' : ''}`,
    'Nhờ Gana Design gửi báo giá chi tiết và tư vấn giúp mình.',
  ].join('\n');
}

calcItemBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.calcItem;
    if (calcState.items.has(key)) {
      if (calcState.items.size === 1) {
        showToast('Vui lòng giữ ít nhất 1 hạng mục thiết kế để ước tính chi phí.');
        return;
      }
      calcState.items.delete(key);
    } else {
      calcState.items.add(key);
    }
    renderCalculator();
  });
});

calcTierBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    calcState.tier = btn.dataset.calcTier;
    renderCalculator();
  });
});

calcSpeedBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    calcState.speed = btn.dataset.calcSpeed;
    renderCalculator();
  });
});

if (calcToFormBtn) {
  calcToFormBtn.addEventListener('click', () => {
    const est = getCalculatorEstimate();
    jumpToQuoteForm({
      service: est.primaryService,
      message: buildCalculatorMessage(),
    });
  });
}

if (calcToZaloBtn) {
  calcToZaloBtn.addEventListener('click', () => {
    copyAndOpenZalo(
      buildCalculatorMessage(),
      'Đã chép bảng ước tính chi phí — dán vào khung chat Zalo để nhận báo giá chi tiết!'
    );
  });
}

/* --------------------------------------------------------------------------
   9.8 Multi-Page SEO Client-Side History Router (Synced with Prerendered HTML)
   -------------------------------------------------------------------------- */
function buildRouteBannerMarkup(route) {
  const crumbs = (route.breadcrumb || [])
    .map((c, idx, arr) => {
      if (idx === arr.length - 1) return `<li aria-current="page">${c.label}</li>`;
      return `<li><a href="${c.path}" data-route-link>${c.label}</a></li>`;
    })
    .join('<li aria-hidden="true">/</li>');

  const pills = [
    { path: '/kho-do-hoa-2tb', label: 'Kho Đồ Hoạ 2TB · 199K' },
    { path: '/dich-vu/thiet-ke-logo', label: 'Thiết kế Logo' },
    { path: '/dich-vu/thiet-ke-bao-bi', label: 'Thiết kế Bao bì' },
    { path: '/dich-vu/catalogue-profile', label: 'Catalogue & Profile' },
    { path: '/du-an', label: 'Kho Dự án' },
    { path: '/blog', label: 'Blog kiến thức' },
  ]
    .map(
      (link) =>
        `<a class="route-pill${link.path === route.path ? ' is-active' : ''}" href="${link.path}" data-route-link>${link.label}</a>`
    )
    .join('');

  const actionsMarkup =
    route.path === '/kho-do-hoa-2tb'
      ? '<button type="button" class="btn btn--primary" data-open-vault-modal>Mua ngay 199.000đ · Mở Drive ngay</button><a class="btn btn--secondary" href="#kho-do-hoa-2tb">Xem chi tiết 31 thư mục 2TB</a>'
      : '<a class="btn btn--primary" href="#uoc-tinh-chi-phi">Ước tính chi phí nhanh</a><a class="btn btn--secondary" href="#lien-he">Nhận báo giá trong 15 phút</a>';

  return `<section class="route-hero" id="route-banner" data-active-route="${route.path}">
    <div class="container">
      <nav class="route-breadcrumb" aria-label="Breadcrumb"><ol>${crumbs}</ol></nav>
      <p class="section-eyebrow">${route.eyebrow}</p>
      <h1 class="route-hero__title">${route.h1}</h1>
      <p class="route-hero__lead">${route.lead}</p>
      <div class="route-hero__actions">${actionsMarkup}</div>
      <nav class="route-switcher" aria-label="Chuyển nhanh trang dịch vụ">${pills}</nav>
    </div>
  </section>`;
}

function applyRoute(rawPathname, { push = false, scroll = true } = {}) {
  const routePath = normalizeRoutePath(rawPathname);
  const route = SEO_ROUTES[routePath] || SEO_ROUTES['/'];
  state.currentRoute = route.path;

  if (push && window.location.pathname !== route.path) {
    window.history.pushState({ route: route.path }, '', route.path);
  }

  // Update SEO Head tags dynamically
  document.title = route.title;
  if (metaDescEl) metaDescEl.setAttribute('content', route.description);
  if (canonicalEl) canonicalEl.setAttribute('href', route.canonical);
  if (ogUrlEl) ogUrlEl.setAttribute('content', route.canonical);
  if (ogTitleEl) ogTitleEl.setAttribute('content', route.title);
  if (ogDescEl) ogDescEl.setAttribute('content', route.description);
  if (twTitleEl) twTitleEl.setAttribute('content', route.title);
  if (twDescEl) twDescEl.setAttribute('content', route.description);

  // Sync dynamic Product JSON-LD when navigating to /kho-do-hoa-2tb
  let routeSchemaEl = document.getElementById('dynamic-route-product-schema');
  if (route.schemaType === 'Product') {
    if (!routeSchemaEl) {
      routeSchemaEl = document.createElement('script');
      routeSchemaEl.type = 'application/ld+json';
      routeSchemaEl.id = 'dynamic-route-product-schema';
      document.head.appendChild(routeSchemaEl);
    }
    routeSchemaEl.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: route.serviceName,
      description: route.description,
      image: 'https://www.ganadesign.com/images/og-image.jpg',
      sku: 'GANA-VIP-2TB',
      brand: { '@type': 'Brand', name: 'Gana Design' },
      offers: {
        '@type': 'Offer',
        url: route.canonical,
        priceCurrency: 'VND',
        price: '199000',
        availability: 'https://schema.org/InStock',
      },
    });
  } else if (routeSchemaEl) {
    routeSchemaEl.remove();
  }

  // Sync active nav link styling
  navLinks.forEach((link) => {
    link.classList.toggle('is-active', link.getAttribute('href') === route.path);
  });

  // Render or clear dedicated SEO sub-route banner
  document.body.classList.toggle('is-subroute', !route.isHome);
  document.body.dataset.route = route.path;
  if (routeBannerSlot) {
    routeBannerSlot.innerHTML = route.isHome ? '' : buildRouteBannerMarkup(route);
  }

  // Sync route-relevant portfolio filter, service selector & calculator
  if (route.portfolioCategory) {
    state.searchQuery = '';
    if (portfolioSearchInput) portfolioSearchInput.value = '';
    if (portfolioSearchClear) portfolioSearchClear.hidden = true;
    selectPortfolioCategory(route.portfolioCategory);
  }
  if (route.servicePreselect && serviceSelect) {
    const hasOpt = Array.from(serviceSelect.options).some((o) => o.value === route.servicePreselect);
    if (hasOpt) serviceSelect.value = route.servicePreselect;
  }
  if (route.calcPreselect && route.calcPreselect.length) {
    calcState.items = new Set(route.calcPreselect);
    renderCalculator();
  }

  if (scroll) {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
}

document.addEventListener('click', (event) => {
  const routeLink = event.target.closest('a[data-route-link]');
  if (!routeLink) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;

  const href = routeLink.getAttribute('href');
  if (!href || !href.startsWith('/')) return;
  event.preventDefault();
  setMobileMenu(false);
  applyRoute(href, { push: true, scroll: true });
});

window.addEventListener('popstate', () => {
  applyRoute(window.location.pathname, { push: false, scroll: true });
});

/* --------------------------------------------------------------------------
   9.9 Kho Tài Nguyên Đồ Hoạ VIP 2TB (Explorer Tabs + 2-Step Drive Checkout)
   -------------------------------------------------------------------------- */
const vaultTabs = Array.from(document.querySelectorAll('[data-vault-tab]'));
const vaultPanelIntro = document.getElementById('vault-panel-intro');
const vaultFoldersGrid = document.getElementById('vault-folders-grid');
const vaultModal = document.getElementById('vault-checkout-modal');
const vaultModalClose = document.getElementById('vault-modal-close');

const vaultById = new Map(VAULT_CATEGORIES.map((c) => [c.id, c]));

function renderVaultCategory(catId) {
  const cat = vaultById.get(catId) || VAULT_CATEGORIES[0];
  if (!cat || !vaultFoldersGrid) return;

  vaultTabs.forEach((tab) => {
    tab.setAttribute('aria-selected', String(tab.dataset.vaultTab === cat.id));
  });

  if (vaultPanelIntro) vaultPanelIntro.textContent = cat.desc;

  const frag = document.createDocumentFragment();
  cat.folders.forEach((folder) => {
    const card = document.createElement('article');
    card.className = 'vault-folder-card';
    card.innerHTML = `
      <span class="vault-folder-icon" aria-hidden="true">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
      </span>
      <div>
        <h4 class="vault-folder-name">${folder.name}</h4>
        <span class="vault-folder-formats">${folder.formats}</span>
        <p class="vault-folder-note">${folder.note}</p>
      </div>
    `;
    frag.appendChild(card);
  });

  vaultFoldersGrid.innerHTML = '';
  vaultFoldersGrid.appendChild(frag);
}

vaultTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    renderVaultCategory(tab.dataset.vaultTab);
  });
});

function openVaultModal(triggerEl) {
  if (!vaultModal) return;
  state.lastTriggerEl = triggerEl || document.activeElement;
  vaultModal.classList.add('is-open');
  vaultModal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('no-scroll');
  const emailField = vaultModal.querySelector('input[name="gmail"]');
  if (emailField) {
    setTimeout(() => emailField.focus(), 120);
  }
}

function closeVaultModal() {
  if (!vaultModal || !vaultModal.classList.contains('is-open')) return;
  vaultModal.classList.remove('is-open');
  vaultModal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('no-scroll');
  if (state.lastTriggerEl && typeof state.lastTriggerEl.focus === 'function') {
    state.lastTriggerEl.focus();
  }
}

document.addEventListener('click', (event) => {
  const openBtn = event.target.closest('[data-open-vault-modal]');
  if (openBtn) {
    openVaultModal(openBtn);
  }
});

if (vaultModalClose) vaultModalClose.addEventListener('click', closeVaultModal);
if (vaultModal) {
  vaultModal.addEventListener('click', (event) => {
    if (event.target === vaultModal) closeVaultModal();
  });
}

function initVaultCheckout(widget) {
  const step1 = widget.querySelector('[data-vault-step="1"]');
  const step2 = widget.querySelector('[data-vault-step="2"]');
  const form = widget.querySelector('[data-vault-form]');
  const emailInput = widget.querySelector('input[name="gmail"]');
  const phoneInput = widget.querySelector('input[name="phone"]');
  const emailHint = widget.querySelector('[data-vault-email-hint]');
  const errorBox = widget.querySelector('[data-vault-error]');
  const submitBtn = widget.querySelector('[data-vault-submit]');

  const confirmEmailEl = widget.querySelector('[data-vault-confirm-email]');
  const qrImg = widget.querySelector('[data-vault-qr]');
  const bankNameEl = widget.querySelector('[data-vault-bank-name]');
  const accountNoEl = widget.querySelector('[data-vault-account-no]');
  const accountNameEl = widget.querySelector('[data-vault-account-name]');
  const memoEl = widget.querySelector('[data-vault-memo]');
  const copyAcctBtn = widget.querySelector('[data-vault-copy-acct]');
  const copyMemoBtn = widget.querySelector('[data-vault-copy-memo]');
  const zaloBtn = widget.querySelector('[data-vault-zalo-confirm]');
  const editBtn = widget.querySelector('[data-vault-edit]');

  if (bankNameEl) bankNameEl.textContent = VAULT_PAYMENT_CONFIG.BANK_NAME;
  if (accountNoEl) accountNoEl.textContent = VAULT_PAYMENT_CONFIG.ACCOUNT_NO;
  if (accountNameEl) accountNameEl.textContent = VAULT_PAYMENT_CONFIG.ACCOUNT_NAME;

  let currentOrder = { email: '', phone: '', memo: '' };

  function showWidgetError(msg) {
    if (!errorBox) return;
    if (!msg) {
      errorBox.className = 'form-status';
      errorBox.textContent = '';
      return;
    }
    errorBox.textContent = msg;
    errorBox.className = 'form-status is-visible form-status--error';
  }

  if (emailInput && emailHint) {
    emailInput.addEventListener('input', () => {
      const val = emailInput.value.trim().toLowerCase();
      if (val && val.includes('@') && !val.endsWith('@gmail.com')) {
        emailHint.textContent = 'Lưu ý: Kho 2TB chia sẻ trên Google Drive — khuyến nghị dùng đúng @gmail.com để truy cập nhanh nhất!';
        emailHint.classList.add('vault-hint--warn');
      } else {
        emailHint.textContent = 'Vui lòng nhập chính xác địa chỉ @gmail.com để được add vào kho Drive trong 5 phút.';
        emailHint.classList.remove('vault-hint--warn');
      }
    });
  }

  if (form) {
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      showWidgetError('');

      const email = emailInput ? emailInput.value.trim().toLowerCase() : '';
      const phone = phoneInput ? phoneInput.value.trim() : '';
      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);

      if (!emailValid) {
        showWidgetError('Vui lòng nhập địa chỉ Gmail hợp lệ (VD: tenban@gmail.com) để nhận quyền Google Drive.');
        if (emailInput) emailInput.focus();
        return;
      }

      const digits = phone.replace(/\D/g, '');
      if (digits.length < 9 || digits.length > 12) {
        showWidgetError('Vui lòng nhập số điện thoại / Zalo hợp lệ (9–12 chữ số).');
        if (phoneInput) phoneInput.focus();
        return;
      }

      const transferMemo = `GANA2TB ${email}`;
      currentOrder = { email, phone, memo: transferMemo };

      // Record order silently to existing Formspree endpoint
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Đang tạo mã VietQR...';
      }

      try {
        const fd = new FormData();
        fd.append('order_type', VAULT_PAYMENT_CONFIG.PRODUCT_NAME);
        fd.append('gmail', email);
        fd.append('phone', phone);
        fd.append('amount', '199.000đ');
        fd.append('transfer_memo', transferMemo);
        fd.append('message', `Đơn đăng ký Kho Đồ Hoạ VIP 2TB (199k) | Gmail Drive: ${email} | SĐT/Zalo: ${phone} | Nội dung CK: ${transferMemo}`);

        await fetch(VAULT_PAYMENT_CONFIG.FORMSPREE_ENDPOINT, {
          method: 'POST',
          body: fd,
          headers: { Accept: 'application/json' },
        }).catch(() => null);
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Tiếp tục thanh toán 199k →';
        }
      }

      if (confirmEmailEl) confirmEmailEl.textContent = email;
      if (memoEl) memoEl.textContent = transferMemo;
      if (qrImg) {
        delete qrImg.dataset.fallbackApplied;
        qrImg.src = buildVietQrUrl(transferMemo);
        attachSmartImage(qrImg);
      }

      if (step1) step1.hidden = true;
      if (step2) step2.hidden = false;
      showToast('Đã tạo mã QR thanh toán 199.000đ & lưu thông tin đơn hàng!');
    });
  }

  if (copyAcctBtn) {
    copyAcctBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(VAULT_PAYMENT_CONFIG.ACCOUNT_NO);
      } catch {
        // ignore clipboard restrictions
      }
      showToast(`Đã sao chép số tài khoản: ${VAULT_PAYMENT_CONFIG.ACCOUNT_NO}`);
    });
  }

  if (copyMemoBtn) {
    copyMemoBtn.addEventListener('click', async () => {
      if (!currentOrder.memo) return;
      try {
        await navigator.clipboard.writeText(currentOrder.memo);
      } catch {
        // ignore
      }
      showToast(`Đã sao chép nội dung CK: ${currentOrder.memo}`);
    });
  }

  if (zaloBtn) {
    zaloBtn.addEventListener('click', () => {
      const zaloMsg = `Chào Gana Design, mình vừa thanh toán 199k mua Kho Đồ Hoạ 2TB. Add giúp mình Gmail: ${currentOrder.email} vào Drive nhé!`;
      copyAndOpenZalo(
        zaloMsg,
        'Đã chép tin nhắn xác nhận — dán vào khung chat Zalo để được Add Gmail vào Drive ngay!'
      );
    });
  }

  if (editBtn) {
    editBtn.addEventListener('click', () => {
      if (step2) step2.hidden = true;
      if (step1) step1.hidden = false;
      if (emailInput) emailInput.focus();
    });
  }
}

document.querySelectorAll('[data-vault-checkout]').forEach((widget) => initVaultCheckout(widget));

/* --------------------------------------------------------------------------
   10. Global Keyboard, Legacy Hash & Deep-Link Article Support
   -------------------------------------------------------------------------- */
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeLightbox();
    closeArticle();
    closeVaultModal();
    setMobileMenu(false);
  } else if (lightbox && lightbox.classList.contains('is-open')) {
    if (event.key === 'ArrowLeft') stepLightbox(-1);
    if (event.key === 'ArrowRight') stepLightbox(1);
  }
});

function handleRouteParams() {
  const hashMap = {
    '#logo-design': 'logo',
    '#banners-posters': 'poster',
    '#catalogues-brochures': 'brochure',
    '#packaging-design': 'packaging',
    '#other-designs': 'other',
  };
  const hash = window.location.hash;
  if (hashMap[hash]) {
    selectPortfolioCategory(hashMap[hash]);
    const target = document.getElementById('du-an');
    if (target) target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  } else if (hash === '#register') {
    const target = document.getElementById('lien-he');
    if (target) target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  }

  const params = new URLSearchParams(window.location.search);
  const articleSlug = params.get('bai-viet');
  if (articleSlug && articlesById.has(articleSlug)) {
    openArticle(articleSlug);
  }
}

/* --------------------------------------------------------------------------
   11. Scroll Reveal & Stat Counters
   -------------------------------------------------------------------------- */
const revealEls = Array.from(document.querySelectorAll('.reveal'));
if ('IntersectionObserver' in window && !prefersReducedMotion) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    },
    { rootMargin: '0px 0px -60px 0px', threshold: 0.08 }
  );
  revealEls.forEach((el) => revealObserver.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add('is-visible'));
}

const counterEls = Array.from(document.querySelectorAll('[data-counter-target]'));
if ('IntersectionObserver' in window && !prefersReducedMotion && counterEls.length) {
  const counterObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = Number.parseInt(el.dataset.counterTarget, 10);
        const suffix = el.dataset.counterSuffix || '';
        const duration = 850;
        const start = performance.now();

        function tick(now) {
          const progress = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          el.textContent = `${Math.round(eased * target)}${suffix}`;
          if (progress < 1) requestAnimationFrame(tick);
        }

        requestAnimationFrame(tick);
        observer.unobserve(el);
      });
    },
    { threshold: 0.4 }
  );
  counterEls.forEach((el) => counterObserver.observe(el));
}

/* --------------------------------------------------------------------------
   12. Contact Form Progressive Formspree Submission
   -------------------------------------------------------------------------- */
function showFormStatus(type, message) {
  if (!formStatus) return;
  formStatus.textContent = message;
  formStatus.className = `form-status is-visible form-status--${type}`;
}

if (contactForm) {
  contactForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const phoneInput = contactForm.querySelector('[name="phone"]');
    const nameVal = contactNameInput ? contactNameInput.value.trim() : '';
    const phoneVal = phoneInput ? phoneInput.value.trim() : '';

    if (!nameVal) {
      showFormStatus('error', 'Vui lòng nhập họ tên để Gana Design tiện xưng hô.');
      if (contactNameInput) contactNameInput.focus();
      return;
    }

    const digits = phoneVal.replace(/\D/g, '');
    if (digits.length < 9 || digits.length > 12) {
      showFormStatus('error', 'Vui lòng nhập số điện thoại hợp lệ (9–12 chữ số).');
      if (phoneInput) phoneInput.focus();
      return;
    }

    const originalText = formSubmitBtn ? formSubmitBtn.textContent : '';
    if (formSubmitBtn) {
      formSubmitBtn.disabled = true;
      formSubmitBtn.textContent = 'Đang gửi yêu cầu...';
    }

    try {
      const response = await fetch(contactForm.action, {
        method: 'POST',
        body: new FormData(contactForm),
        headers: { Accept: 'application/json' },
      });

      if (response.ok) {
        contactForm.reset();
        showFormStatus(
          'success',
          'Cảm ơn bạn đã gửi yêu cầu! Chuyên viên Gana Design sẽ liên hệ tư vấn và gửi báo giá trong vòng 15 phút.'
        );
      } else {
        showFormStatus(
          'error',
          'Không thể gửi yêu cầu lúc này. Bạn vui lòng gọi trực tiếp Hotline 0902 979 699 hoặc nhắn Zalo để được hỗ trợ ngay.'
        );
      }
    } catch (_err) {
      showFormStatus(
        'error',
        'Kết nối mạng gặp gián đoạn. Bạn vui lòng thử lại hoặc liên hệ trực tiếp qua Hotline/Zalo 0902 979 699.'
      );
    } finally {
      if (formSubmitBtn) {
        formSubmitBtn.disabled = false;
        formSubmitBtn.textContent = originalText;
      }
    }
  });
}

// Sync category tab badges dynamically with real merged counts
PORTFOLIO_CATEGORIES.forEach((cat) => {
  const badge = document.querySelector(`[data-tab-count="${cat.id}"]`);
  if (badge) badge.textContent = String(cat.count);
});

// Initial hydration
applyRoute(window.location.pathname, { push: false, scroll: false });
renderBlogGrid('all');
renderVaultCategory('tools');
renderMoodboardBar();
renderCalculator();
handleRouteParams();
window.addEventListener('hashchange', handleRouteParams);
