import { translate } from './i18n.js?v=6';

export function initLightbox({
  getLang,
  getManifest,
  getFilteredList,
  categoryLabel,
  isFav,
  toggleFav,
  showToast,
  isEmbedded,
}) {
  let activeProject = null;
  let activePhotoIdx = 0;
  let slideshowTimer = null;
  let lbZoomed = false;

  const $ = (sel) => document.querySelector(sel);

  function t(key) {
    return translate(getLang(), key);
  }

  function updateSlideshowUi() {
    const btn = $('#lb-slideshow');
    const lbl = $('#lb-slideshow-label');
    if (!btn || !lbl) return;
    const playing = Boolean(slideshowTimer);
    btn.classList.toggle('is-playing', playing);
    lbl.textContent = playing ? t('lightbox.slideshowStop') : t('lightbox.slideshowStart');
  }

  function stopSlideshow() {
    if (slideshowTimer) {
      clearInterval(slideshowTimer);
      slideshowTimer = null;
    }
    updateSlideshowUi();
  }

  function setLbZoom(zoomed) {
    lbZoomed = Boolean(zoomed);
    const stage = $('.lb-stage');
    const zBtn = $('#lb-zoom');
    const lbImg = $('#lb-img');
    stage?.classList.toggle('is-zoomed', lbZoomed);
    zBtn?.classList.toggle('is-playing', lbZoomed);
    zBtn?.setAttribute('aria-pressed', String(lbZoomed));
    if (lbImg && !lbZoomed) lbImg.style.transformOrigin = '50% 50%';
  }

  function updateLightboxFavUi() {
    const btn = $('#lb-fav-btn');
    const lbl = $('#lb-fav-label');
    if (!btn || !lbl || !activeProject) return;
    const f = isFav(activeProject.slug);
    btn.classList.toggle('is-fav', f);
    btn.setAttribute('aria-pressed', String(f));
    lbl.textContent = f ? t('fav.saved') : t('fav.save');
  }

  function renderLightboxPhoto() {
    if (!activeProject) return;
    setLbZoom(false);
    const lang = getLang();
    const photos = activeProject.photos;
    const p = photos[activePhotoIdx];
    const lbImg = $('#lb-img');
    if (lbImg) {
      lbImg.src = p.full;
      lbImg.alt = `${lang === 'en' ? activeProject.titleEn : activeProject.title} (${activePhotoIdx + 1}/${photos.length})`;
    }

    const counterEl = $('#lb-photo-counter');
    if (counterEl) counterEl.textContent = `${activePhotoIdx + 1} / ${photos.length}`;
    const prevBtn = $('#lb-prev');
    const nextBtn = $('#lb-next');
    const slideBtn = $('#lb-slideshow');
    if (prevBtn) prevBtn.hidden = photos.length <= 1;
    if (nextBtn) nextBtn.hidden = photos.length <= 1;
    if (slideBtn) slideBtn.hidden = photos.length <= 1;

    const thumbs = $('#lb-thumbs');
    if (thumbs) {
      thumbs.hidden = photos.length <= 1;
      if (photos.length > 1) {
        const frag = document.createDocumentFragment();
        photos.forEach((ph, idx) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = `lb-thumb${idx === activePhotoIdx ? ' is-active' : ''}`;
          const ti = document.createElement('img');
          ti.src = ph.thumb;
          ti.alt = '';
          ti.loading = 'lazy';
          ti.decoding = 'async';
          b.appendChild(ti);
          b.addEventListener('click', () => {
            stopSlideshow();
            activePhotoIdx = idx;
            renderLightboxPhoto();
          });
          frag.appendChild(b);
        });
        thumbs.replaceChildren(frag);
      } else {
        thumbs.replaceChildren();
      }
    }
  }

  function openLightbox(proj, photoIdx = 0) {
    stopSlideshow();
    const lang = getLang();
    activeProject = proj;
    activePhotoIdx = photoIdx;
    $('#lb-cat').textContent = categoryLabel(proj.category);
    $('#lb-featured').textContent = t('featuredBadge');
    $('#lb-featured').hidden = !proj.featured;
    $('#lb-title').textContent = lang === 'en' ? proj.titleEn : proj.title;
    $('#lb-desc').textContent = lang === 'en' ? proj.descriptionEn : proj.description;

    const cta = $('#lb-config-cta');
    if (cta) cta.href = proj.configUrl;
    const cfgLabel = $('#lb-config-label');
    if (cfgLabel) cfgLabel.textContent = proj.isCustomDm ? t('lightbox.request3d') : t('lightbox.customize');

    updateLightboxFavUi();
    if (proj.slug && window.history?.replaceState) {
      window.history.replaceState(null, '', `#p=${encodeURIComponent(proj.slug)}`);
    }

    renderLightboxPhoto();
    $('#lightbox').hidden = false;
    document.body.style.overflow = 'hidden';
    $('#lb-close')?.focus();
  }

  function closeLightbox() {
    stopSlideshow();
    setLbZoom(false);
    $('#lightbox').hidden = true;
    document.body.style.overflow = '';
    activeProject = null;
    if (window.location.hash.startsWith('#p=') && window.history?.replaceState) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  }

  function stepProject(delta) {
    if (!activeProject) return;
    const filteredList = getFilteredList();
    const manifest = getManifest();
    const pool = filteredList.length > 0 ? filteredList : manifest.projects;
    if (pool.length <= 1) return;
    const cur = pool.findIndex((p) => p.slug === activeProject.slug);
    const nextIdx = cur === -1 ? 0 : (cur + delta + pool.length) % pool.length;
    openLightbox(pool[nextIdx], 0);
  }

  function stepPhoto(delta) {
    if (!activeProject || activeProject.photos.length <= 1) return;
    const len = activeProject.photos.length;
    activePhotoIdx = (activePhotoIdx + delta + len) % len;
    renderLightboxPhoto();
  }

  $('#lb-config-cta')?.addEventListener('click', (e) => {
    if (!isEmbedded || window.parent === window) return;
    const href = $('#lb-config-cta')?.getAttribute('href') || '';
    if (href.startsWith('https://configuratore-five.vercel.app')) {
      e.preventDefault();
      window.parent.postMessage({ type: 'retroavia:openStudio', url: href }, 'https://retroavia.github.io');
    }
  });

  $('#lb-zoom')?.addEventListener('click', () => setLbZoom(!lbZoomed));
  $('#lb-fav-btn')?.addEventListener('click', () => {
    if (activeProject) toggleFav(activeProject.slug);
  });
  $('#lb-proj-prev')?.addEventListener('click', () => stepProject(-1));
  $('#lb-proj-next')?.addEventListener('click', () => stepProject(1));
  $('#lb-copy-link')?.addEventListener('click', async () => {
    if (!activeProject) return;
    const url = `${window.location.origin}${window.location.pathname}#p=${encodeURIComponent(activeProject.slug)}`;
    try {
      await navigator.clipboard.writeText(url);
      showToast(t('lightbox.linkCopied'));
    } catch {
      /* ignore */
    }
  });

  const lbZoomStage = $('.lb-stage');
  lbZoomStage?.addEventListener('pointermove', (e) => {
    if (!lbZoomed) return;
    const r = lbZoomStage.getBoundingClientRect();
    const px = Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100));
    const py = Math.max(0, Math.min(100, ((e.clientY - r.top) / r.height) * 100));
    const lbImg = $('#lb-img');
    if (lbImg) lbImg.style.transformOrigin = `${px.toFixed(1)}% ${py.toFixed(1)}%`;
  }, { passive: true });

  $('#lb-slideshow')?.addEventListener('click', () => {
    if (slideshowTimer) {
      stopSlideshow();
    } else if (activeProject && activeProject.photos.length > 1) {
      slideshowTimer = setInterval(() => stepPhoto(1), 2400);
      updateSlideshowUi();
    }
  });

  $('#lb-close')?.addEventListener('click', closeLightbox);
  $('#lightbox [data-close-lightbox]')?.addEventListener('click', closeLightbox);
  $('#lb-prev')?.addEventListener('click', () => { stopSlideshow(); stepPhoto(-1); });
  $('#lb-next')?.addEventListener('click', () => { stopSlideshow(); stepPhoto(1); });

  document.addEventListener('keydown', (e) => {
    const lb = $('#lightbox');
    if (!lb || lb.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    else if (e.shiftKey && e.key === 'ArrowLeft') { e.preventDefault(); stepProject(-1); }
    else if (e.shiftKey && e.key === 'ArrowRight') { e.preventDefault(); stepProject(1); }
    else if (e.key === 'ArrowLeft') { stopSlideshow(); stepPhoto(-1); }
    else if (e.key === 'ArrowRight') { stopSlideshow(); stepPhoto(1); }
  });

  let touchStartX = null;
  lbZoomStage?.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].clientX;
  }, { passive: true });
  lbZoomStage?.addEventListener('touchend', (e) => {
    if (touchStartX === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    touchStartX = null;
    if (Math.abs(dx) > 40) { stopSlideshow(); stepPhoto(dx > 0 ? -1 : 1); }
  }, { passive: true });

  return {
    openLightbox,
    updateSlideshowUi,
    updateLightboxFavUi,
    refreshIfActive: () => {
      if (activeProject) openLightbox(activeProject, activePhotoIdx);
    },
  };
}
