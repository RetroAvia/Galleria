import { applyStaticI18n, getInitialLang, persistLang, translate } from './js/i18n.js?v=6';
import { initFilters } from './js/filters.js?v=6';
import { initLightbox } from './js/lightbox.js?v=6';

let lang = getInitialLang();
let manifest = { categories: [], projects: [] };
let toastTimer = null;

const $ = (sel) => document.querySelector(sel);
const searchInput = $('#search-input');
const resultsCount = $('#results-count');
const scrollProgress = $('#scroll-progress');
const canHoverTilt = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

function showToast(msg) {
  const el = $('#galleria-toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('is-visible');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2500);
}

function animateCounter(el, target) {
  if (!el) return;
  if (target <= 0) {
    el.textContent = String(target);
    return;
  }
  const start = performance.now();
  const dur = 850;
  function tick(now) {
    const p = Math.min(1, (now - start) / dur);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = String(Math.round(target * eased));
    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

function initHeroCanvas() {
  const galCanvas = $('#gallery-canvas');
  if (!galCanvas || !galCanvas.getContext) return;
  const ctx = galCanvas.getContext('2d');
  let gw = 1280;
  let gh = 520;
  function resizeGalCanvas() {
    const r = galCanvas.parentElement.getBoundingClientRect();
    gw = r.width || 1280;
    gh = r.height || 520;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    galCanvas.width = Math.max(1, Math.floor(gw * dpr));
    galCanvas.height = Math.max(1, Math.floor(gh * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeGalCanvas();
  window.addEventListener('resize', resizeGalCanvas, { passive: true });
  const dots = Array.from({ length: window.innerWidth < 768 ? 18 : 34 }, () => ({
    x: Math.random() * gw,
    y: Math.random() * gh,
    r: 1 + Math.random() * 1.8,
    vy: -0.15 - Math.random() * 0.25,
    vx: (Math.random() - 0.5) * 0.2,
    a: 0.18 + Math.random() * 0.45,
    gold: Math.random() > 0.4,
  }));
  function paintGalCanvas() {
    ctx.clearRect(0, 0, gw, gh);
    for (const d of dots) {
      d.x += d.vx;
      d.y += d.vy;
      if (d.y < -6) { d.y = gh + 6; d.x = Math.random() * gw; }
      if (d.x < -6) d.x = gw + 6;
      if (d.x > gw + 6) d.x = -6;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fillStyle = d.gold ? `rgba(232, 176, 75, ${d.a})` : `rgba(193, 39, 45, ${d.a})`;
      ctx.fill();
    }
  }
  paintGalCanvas();
  function loopGal() {
    paintGalCanvas();
    requestAnimationFrame(loopGal);
  }
  requestAnimationFrame(loopGal);
}

async function init() {
  const footerYear = $('#footer-year');
  if (footerYear) footerYear.textContent = String(new Date().getFullYear());
  const isEmbedded = new URLSearchParams(window.location.search).get('embed') === '1';
  if (isEmbedded) document.body.classList.add('is-embedded');

  let lightboxApi = null;
  const filtersApi = initFilters({
    getLang: () => lang,
    getManifest: () => manifest,
    canHoverTilt,
    showToast,
    openLightbox: (proj, idx) => lightboxApi?.openLightbox(proj, idx),
    onFavChange: () => lightboxApi?.updateLightboxFavUi(),
  });

  lightboxApi = initLightbox({
    getLang: () => lang,
    getManifest: () => manifest,
    getFilteredList: filtersApi.getFilteredList,
    categoryLabel: filtersApi.categoryLabel,
    isFav: filtersApi.isFav,
    toggleFav: filtersApi.toggleFav,
    showToast,
    isEmbedded,
  });

  applyStaticI18n(lang, searchInput, lightboxApi.updateSlideshowUi);

  const galScrollTop = $('#gal-scroll-top');
  const galScrollRing = $('#gal-scroll-ring');
  const ringCircumference = 119.38;
  let scrollTicking = false;
  const updateGalScroll = () => {
    const y = window.scrollY;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pct = Math.min(1, Math.max(0, y / max));
    if (scrollProgress) scrollProgress.style.width = `${(pct * 100).toFixed(2)}%`;
    if (galScrollTop) galScrollTop.hidden = y < 280;
    if (galScrollRing) galScrollRing.style.strokeDashoffset = String((ringCircumference * (1 - pct)).toFixed(2));
    scrollTicking = false;
  };
  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(updateGalScroll);
    }
  }, { passive: true });
  updateGalScroll();
  galScrollTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  $('#lang-toggle')?.addEventListener('click', () => {
    lang = lang === 'it' ? 'en' : 'it';
    persistLang(lang);
    applyStaticI18n(lang, searchInput, lightboxApi.updateSlideshowUi);
    filtersApi.renderFilters();
    filtersApi.renderGrid();
    lightboxApi.refreshIfActive();
  });

  const mobileBtn = $('#mobile-menu-btn');
  const drawer = $('#mobile-drawer');
  mobileBtn?.addEventListener('click', () => {
    if (!drawer) return;
    const open = drawer.hidden;
    drawer.hidden = !open;
    mobileBtn.setAttribute('aria-expanded', String(open));
  });

  $('#random-btn')?.addEventListener('click', () => {
    const filteredList = filtersApi.getFilteredList();
    const pool = filteredList.length > 0 ? filteredList : manifest.projects;
    if (!pool.length) return;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    lightboxApi.openLightbox(pick, 0);
  });

  initHeroCanvas();

  try {
    const res = await fetch('./data/projects.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    manifest = await res.json();
    const totalPhotos = manifest.projects.reduce((acc, p) => acc + p.photos.length, 0);
    animateCounter($('#stat-projects'), manifest.projects.length);
    animateCounter($('#stat-photos'), totalPhotos);
    filtersApi.renderFilters();
    filtersApi.renderGrid();
    const m = window.location.hash.match(/^#p=(.+)$/);
    if (m) {
      const slug = decodeURIComponent(m[1]);
      const targetProj = manifest.projects.find((p) => p.slug === slug);
      if (targetProj) lightboxApi.openLightbox(targetProj, 0);
    }
  } catch {
    if (resultsCount) resultsCount.textContent = translate(lang, 'loadError');
  }
}

init();
