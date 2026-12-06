(() => {
  'use strict';

  const I18N = {
    it: {
      skip: 'Vai alla galleria',
      'nav.home': 'Home',
      'nav.lab': 'Sandbox 2D',
      'nav.game': 'The Dark Chronicles',
      'hero.eyebrow': 'Archivio hobbistico dal banco · Foto senza filtri',
      'hero.titlePrefix': 'Ogni creazione',
      'hero.titleHighlight': 'nata per passione',
      'hero.titleFlourish': 'al banco',
      'hero.subtitle':
        'Sfoglia tutte le foto reali di orologi Casio mod, restauri Game Boy IPS, Nintendo DSi ed esemplari in stampa 3D realizzati nel tempo libero per la community RetroAvia.',
      'stats.projects': 'Progetti',
      'stats.photos': 'Foto reali',
      'stats.categories': 'Categorie',
      'sort.featured': 'In evidenza',
      'sort.alpha': 'A – Z',
      'view.grid': 'Griglia',
      'view.mosaic': 'Mosaico',
      'view.coverflow': '3D Coverflow',
      'coverflow.openDetails': 'Apri dettagli',
      'fav.label': '♥ Preferiti',
      'fav.save': 'Salva',
      'fav.saved': 'Salvato ♥',
      'fav.copyList': 'Copia lista preferiti per Instagram',
      'fav.copied': 'Lista preferiti copiata! Incollala su @retroavia_',
      'random.btn': 'Sorprendimi!',
      'empty.title': 'Nessun progetto corrisponde alla ricerca',
      'empty.desc': 'Prova un altro termine oppure azzera i filtri per esplorare tutta la collezione.',
      'empty.reset': 'Mostra tutti i progetti',
      'footer.eyebrow': 'Hai già visto qualcosa che ti ispira?',
      'footer.sub': 'Carica una tua immagine, esplora scocche e bozze 3D e genera il render nel Sandbox 2D gratuito.',
      'footer.ctaConfig': 'Apri Sandbox 2D',
      'footer.ctaDm': 'Parliamone su Instagram',
      'footer.hobbyNote': 'Portfolio fotografico amatoriale — nessuna attività commerciale o vendita diretta su questo sito.',
      'lightbox.askDm': 'Parliamone su Instagram',
      'lightbox.customize': 'Prova nel Sandbox 2D',
      'lightbox.request3d': 'Scrivimi su Instagram',
      'lightbox.slideshowStart': 'Slideshow',
      'lightbox.slideshowStop': 'Pausa',
      'lightbox.prevProj': '← Prec.',
      'lightbox.nextProj': 'Succ. →',
      'lightbox.share': 'Link',
      'lightbox.linkCopied': 'Link diretto copiato!',
      'lightbox.kbdHint': '← → cambia foto · Shift + ← → cambia progetto · Esc chiudi',
      allLabel: 'Tutti',
      featuredBadge: 'In evidenza',
      searchPlaceholder: 'Cerca tema, modello o personaggio (es. Gengar, Casio, Zelda)...',
      resultsSingle: '1 progetto mostrato',
      resultsMany: '{n} progetti mostrati',
      photoCount: '{n} foto',
      loadError: 'Impossibile caricare la galleria in questo momento.',
    },
    en: {
      skip: 'Skip to gallery',
      'nav.home': 'Home',
      'nav.lab': '2D Sandbox',
      'nav.game': 'The Dark Chronicles',
      'hero.eyebrow': 'Hobbyist studio archive · Unfiltered craft',
      'hero.titlePrefix': 'Every creation',
      'hero.titleHighlight': 'built from passion',
      'hero.titleFlourish': 'at the bench',
      'hero.subtitle':
        'Browse real photographs of custom Casio watches, IPS-modded Game Boys, Nintendo DSi builds, and multi-color 3D prints crafted in my spare time.',
      'stats.projects': 'Projects',
      'stats.photos': 'Real photos',
      'stats.categories': 'Categories',
      'sort.featured': 'Featured',
      'sort.alpha': 'A – Z',
      'view.grid': 'Grid',
      'view.mosaic': 'Mosaic',
      'view.coverflow': '3D Coverflow',
      'coverflow.openDetails': 'View details',
      'fav.label': '♥ Favorites',
      'fav.save': 'Save',
      'fav.saved': 'Saved ♥',
      'fav.copyList': 'Copy favorites list for Instagram',
      'fav.copied': 'Favorites copied! Paste into @retroavia_ DM',
      'random.btn': 'Surprise me!',
      'empty.title': 'No projects match your search',
      'empty.desc': 'Try another keyword or clear filters to explore the entire archive.',
      'empty.reset': 'Show all projects',
      'footer.eyebrow': 'Spotted a design you love?',
      'footer.sub': 'Upload your own artwork, explore shells and 3D mockups, and export renders inside the free 2D Sandbox.',
      'footer.ctaConfig': 'Open 2D Sandbox',
      'footer.ctaDm': 'Chat on Instagram',
      'footer.hobbyNote': 'Amateur hobby photography archive — no commercial business activity or direct online store.',
      'lightbox.askDm': 'Chat on Instagram',
      'lightbox.customize': 'Try in 2D Sandbox',
      'lightbox.request3d': 'Message on Instagram',
      'lightbox.slideshowStart': 'Slideshow',
      'lightbox.slideshowStop': 'Pause',
      'lightbox.prevProj': '← Prev',
      'lightbox.nextProj': 'Next →',
      'lightbox.share': 'Share',
      'lightbox.linkCopied': 'Direct project link copied!',
      'lightbox.kbdHint': '← → change photo · Shift + ← → switch project · Esc close',
      allLabel: 'All',
      featuredBadge: 'Featured',
      searchPlaceholder: 'Search theme, model, or character (e.g. Gengar, Casio, Zelda)...',
      resultsSingle: '1 project shown',
      resultsMany: '{n} projects shown',
      photoCount: '{n} photos',
      loadError: 'Unable to load gallery archive right now.',
    },
  };

  let lang = localStorage.getItem('retroavia_lang') === 'en' ? 'en' : 'it';
  let manifest = { categories: [], projects: [] };
  let activeCat = 'all';
  let viewMode = 'grid';
  let sortMode = 'featured';
  let searchQuery = '';
  let filteredList = [];
  let cfIndex = 0;
  let activeProject = null;
  let activePhotoIdx = 0;
  let slideshowTimer = null;
  let lbZoomed = false;
  let favSlugs = [];
  try {
    const parsed = JSON.parse(localStorage.getItem('retroavia_favs') || '[]');
    if (Array.isArray(parsed)) favSlugs = parsed;
  } catch {
    favSlugs = [];
  }

  const $ = (sel) => document.querySelector(sel);
  const grid = $('#gallery-grid');
  const filterBar = $('#filter-bar');
  const searchInput = $('#search-input');
  const searchClear = $('#search-clear');
  const resultsCount = $('#results-count');
  const emptyState = $('#empty-state');
  const scrollProgress = $('#scroll-progress');
  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHoverTilt = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  let toastTimer = null;

  function showToast(msg) {
    const el = $('#galleria-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2500);
  }

  function isFav(slug) {
    return favSlugs.includes(slug);
  }

  function toggleFav(slug) {
    if (!slug) return;
    if (isFav(slug)) favSlugs = favSlugs.filter((s) => s !== slug);
    else favSlugs = [...favSlugs, slug];
    try { localStorage.setItem('retroavia_favs', JSON.stringify(favSlugs)); } catch { /* ignore */ }
    renderFilters();
    renderGrid();
    updateLightboxFavUi();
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

  function t(key) {
    return (I18N[lang] && I18N[lang][key]) || I18N.it[key] || key;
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

  function applyStaticI18n() {
    document.documentElement.lang = lang;
    $('#lang-label').textContent = lang.toUpperCase();
    searchInput.placeholder = t('searchPlaceholder');
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const val = t(el.dataset.i18n);
      if (val) el.textContent = val;
    });
    updateSlideshowUi();
  }

  function categoryLabel(catId) {
    if (catId === 'all') return t('allLabel');
    const c = manifest.categories.find((x) => x.id === catId);
    return c ? (lang === 'en' ? c.en : c.it) : catId;
  }

  function renderFilters() {
    const counts = { all: manifest.projects.length, favs: 0 };
    manifest.projects.forEach((p) => {
      counts[p.category] = (counts[p.category] || 0) + 1;
      if (isFav(p.slug)) counts.favs += 1;
    });

    const items = [
      { id: 'all', it: I18N.it.allLabel, en: I18N.en.allLabel },
      ...manifest.categories,
      { id: 'favs', it: I18N.it['fav.label'], en: I18N.en['fav.label'] },
    ];
    filterBar.innerHTML = '';

    items.forEach((cat) => {
      const count = counts[cat.id] || 0;
      if (cat.id !== 'all' && cat.id !== 'favs' && count === 0) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `filter-pill${activeCat === cat.id ? ' is-active' : ''}`;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', activeCat === cat.id ? 'true' : 'false');

      const label = document.createElement('span');
      label.textContent = lang === 'en' ? cat.en : cat.it;
      const badge = document.createElement('span');
      badge.className = 'filter-count';
      badge.textContent = count;

      btn.append(label, badge);
      btn.addEventListener('click', () => {
        activeCat = cat.id;
        renderFilters();
        renderGrid();
      });
      filterBar.appendChild(btn);
    });
  }

  function attachCardTilt(card) {
    if (!canHoverTilt) return;
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const rx = (0.5 - py) * 7.5;
      const ry = (px - 0.5) * 7.5;
      card.style.setProperty('--glare-x', `${(px * 100).toFixed(1)}%`);
      card.style.setProperty('--glare-y', `${(py * 100).toFixed(1)}%`);
      card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-5px)`;
    });
    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  }

  function renderCoverflow() {
    const stage = $('#coverflow-stage');
    const track = $('#coverflow-track');
    const titleEl = $('#cf-title');
    const counterEl = $('#cf-counter');
    if (!stage || !track) return;
    if (viewMode !== 'coverflow' || filteredList.length === 0) {
      stage.hidden = true;
      return;
    }
    stage.hidden = false;
    cfIndex = ((cfIndex % filteredList.length) + filteredList.length) % filteredList.length;
    const current = filteredList[cfIndex];
    if (titleEl) titleEl.textContent = lang === 'en' ? current.titleEn : current.title;
    if (counterEl) counterEl.textContent = `${cfIndex + 1} / ${filteredList.length}`;

    track.innerHTML = '';
    const radius = Math.min(3, Math.floor((filteredList.length - 1) / 2));
    for (let offset = -radius; offset <= radius; offset++) {
      const idx = (cfIndex + offset + filteredList.length) % filteredList.length;
      const proj = filteredList[idx];
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `cf-card${offset === 0 ? ' is-center' : ''}`;
      const tx = offset * 135;
      const tz = offset === 0 ? 75 : -Math.abs(offset) * 95;
      const ry = offset === 0 ? 0 : (offset > 0 ? -34 : 34);
      const scale = offset === 0 ? 1 : Math.max(0.72, 1 - Math.abs(offset) * 0.12);
      card.style.transform = `translateX(${tx}px) translateZ(${tz}px) rotateY(${ry}deg) scale(${scale})`;
      card.style.opacity = offset === 0 ? '1' : String(Math.max(0.35, 1 - Math.abs(offset) * 0.25));
      card.style.zIndex = String(10 - Math.abs(offset));
      const img = document.createElement('img');
      img.src = proj.photos[0].thumb;
      img.alt = lang === 'en' ? proj.titleEn : proj.title;
      card.appendChild(img);
      card.addEventListener('click', () => {
        if (offset === 0) openLightbox(proj, 0);
        else {
          cfIndex = idx;
          renderCoverflow();
        }
      });
      track.appendChild(card);
    }
  }

  function renderGrid() {
    const q = searchQuery.trim().toLowerCase();
    filteredList = manifest.projects.filter((p) => {
      if (activeCat === 'favs' && !isFav(p.slug)) return false;
      if (activeCat !== 'all' && activeCat !== 'favs' && p.category !== activeCat) return false;
      if (!q) return true;
      const hay = `${p.title} ${p.titleEn} ${p.description} ${p.descriptionEn} ${categoryLabel(p.category)}`.toLowerCase();
      return hay.includes(q);
    });

    const copyFavBtn = $('#copy-favs-btn');
    if (copyFavBtn) copyFavBtn.hidden = !(activeCat === 'favs' && filteredList.length > 0);

    if (sortMode === 'alpha') {
      filteredList.sort((a, b) => a.title.localeCompare(b.title));
    } else {
      const order = { casio: 0, 'gba-sp': 1, gba: 2, gbc: 3, dsi: 4, '3d': 5 };
      filteredList.sort(
        (a, b) =>
          (a.featured ? 0 : 1) - (b.featured ? 0 : 1) ||
          (order[a.category] ?? 9) - (order[b.category] ?? 9) ||
          a.title.localeCompare(b.title),
      );
    }

    resultsCount.textContent =
      filteredList.length === 1
        ? t('resultsSingle')
        : t('resultsMany').replace('{n}', String(filteredList.length));

    grid.classList.toggle('gallery-grid--mosaic', viewMode === 'mosaic');
    grid.hidden = viewMode === 'coverflow' || filteredList.length === 0;
    emptyState.hidden = filteredList.length !== 0;

    if (viewMode === 'coverflow') {
      renderCoverflow();
      return;
    } else {
      const stage = $('#coverflow-stage');
      if (stage) stage.hidden = true;
    }

    grid.innerHTML = '';
    if (filteredList.length === 0) return;

    const frag = document.createDocumentFragment();
    filteredList.forEach((proj, idx) => {
      const card = document.createElement('article');
      card.className = `project-card${viewMode === 'mosaic' && proj.featured ? ' is-featured-tile' : ''}`;
      card.style.setProperty('--card-delay', `${Math.min(idx, 12) * 28}ms`);
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');

      const media = document.createElement('div');
      media.className = 'card-media';
      const img = document.createElement('img');
      img.src = proj.photos[0].thumb;
      img.alt = lang === 'en' ? proj.titleEn : proj.title;
      img.loading = 'lazy';
      img.decoding = 'async';
      media.appendChild(img);

      const favBtn = document.createElement('button');
      favBtn.type = 'button';
      favBtn.className = `card-fav-btn${isFav(proj.slug) ? ' is-fav' : ''}`;
      favBtn.setAttribute('aria-label', isFav(proj.slug) ? t('fav.saved') : t('fav.save'));
      favBtn.setAttribute('aria-pressed', String(isFav(proj.slug)));
      favBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>';
      favBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleFav(proj.slug);
      });
      media.appendChild(favBtn);

      if (proj.featured) {
        const feat = document.createElement('span');
        feat.className = 'card-featured-badge';
        feat.textContent = t('featuredBadge');
        media.appendChild(feat);
      }

      if (proj.photos.length > 1) {
        const cnt = document.createElement('span');
        cnt.className = 'card-photos-badge';
        cnt.textContent = t('photoCount').replace('{n}', String(proj.photos.length));
        media.appendChild(cnt);
      }

      const body = document.createElement('div');
      body.className = 'card-body';

      const cat = document.createElement('span');
      cat.className = 'card-cat';
      cat.textContent = categoryLabel(proj.category);

      const title = document.createElement('h3');
      title.className = 'card-title';
      title.textContent = lang === 'en' ? proj.titleEn : proj.title;

      const desc = document.createElement('p');
      desc.className = 'card-desc';
      desc.textContent = lang === 'en' ? proj.descriptionEn : proj.description;

      body.append(cat, title, desc);
      card.append(media, body);
      card.addEventListener('click', () => openLightbox(proj, 0));
      card.addEventListener('keydown', (e) => {
        if ((e.key === 'Enter' || e.key === ' ') && e.target === card) {
          e.preventDefault();
          openLightbox(proj, 0);
        }
      });
      attachCardTilt(card);
      frag.appendChild(card);
    });
    grid.appendChild(frag);
  }

  function stopSlideshow() {
    if (slideshowTimer) {
      clearInterval(slideshowTimer);
      slideshowTimer = null;
    }
    updateSlideshowUi();
  }

  function updateSlideshowUi() {
    const btn = $('#lb-slideshow');
    const lbl = $('#lb-slideshow-label');
    if (!btn || !lbl) return;
    const playing = Boolean(slideshowTimer);
    btn.classList.toggle('is-playing', playing);
    lbl.textContent = playing ? t('lightbox.slideshowStop') : t('lightbox.slideshowStart');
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

  function renderLightboxPhoto() {
    if (!activeProject) return;
    setLbZoom(false);
    const photos = activeProject.photos;
    const p = photos[activePhotoIdx];
    const lbImg = $('#lb-img');
    lbImg.src = p.full;
    lbImg.alt = `${lang === 'en' ? activeProject.titleEn : activeProject.title} (${activePhotoIdx + 1}/${photos.length})`;

    $('#lb-photo-counter').textContent = `${activePhotoIdx + 1} / ${photos.length}`;
    $('#lb-prev').hidden = photos.length <= 1;
    $('#lb-next').hidden = photos.length <= 1;
    $('#lb-slideshow').hidden = photos.length <= 1;

    const thumbs = $('#lb-thumbs');
    thumbs.innerHTML = '';
    thumbs.hidden = photos.length <= 1;
    if (photos.length > 1) {
      photos.forEach((ph, idx) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `lb-thumb${idx === activePhotoIdx ? ' is-active' : ''}`;
        const ti = document.createElement('img');
        ti.src = ph.thumb;
        ti.alt = '';
        b.appendChild(ti);
        b.addEventListener('click', () => {
          stopSlideshow();
          activePhotoIdx = idx;
          renderLightboxPhoto();
        });
        thumbs.appendChild(b);
      });
    }
  }

  function openLightbox(proj, photoIdx = 0) {
    stopSlideshow();
    activeProject = proj;
    activePhotoIdx = photoIdx;
    $('#lb-cat').textContent = categoryLabel(proj.category);
    $('#lb-featured').textContent = t('featuredBadge');
    $('#lb-featured').hidden = !proj.featured;
    $('#lb-title').textContent = lang === 'en' ? proj.titleEn : proj.title;
    $('#lb-desc').textContent = lang === 'en' ? proj.descriptionEn : proj.description;

    const cta = $('#lb-config-cta');
    cta.href = proj.configUrl;
    $('#lb-config-label').textContent = proj.isCustomDm ? t('lightbox.request3d') : t('lightbox.customize');

    updateLightboxFavUi();
    if (proj.slug && window.history?.replaceState) {
      window.history.replaceState(null, '', `#p=${encodeURIComponent(proj.slug)}`);
    }

    renderLightboxPhoto();
    $('#lightbox').hidden = false;
    document.body.style.overflow = 'hidden';
    $('#lb-close').focus();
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

  async function init() {
    $('#footer-year').textContent = String(new Date().getFullYear());
    const isEmbedded = new URLSearchParams(window.location.search).get('embed') === '1';
    if (isEmbedded) document.body.classList.add('is-embedded');
    applyStaticI18n();

    const galScrollTop = $('#gal-scroll-top');
    const galScrollRing = $('#gal-scroll-ring');
    const ringCircumference = 119.38;
    const updateGalScroll = () => {
      const y = window.scrollY;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(1, Math.max(0, y / max));
      if (scrollProgress) scrollProgress.style.width = `${(pct * 100).toFixed(2)}%`;
      if (galScrollTop) galScrollTop.hidden = y < 280;
      if (galScrollRing) galScrollRing.style.strokeDashoffset = String((ringCircumference * (1 - pct)).toFixed(2));
    };
    window.addEventListener('scroll', updateGalScroll, { passive: true });
    updateGalScroll();
    galScrollTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    $('#lb-config-cta')?.addEventListener('click', (e) => {
      if (!isEmbedded || window.parent === window) return;
      const href = $('#lb-config-cta')?.getAttribute('href') || '';
      if (href.startsWith('https://configuratore-five.vercel.app')) {
        e.preventDefault();
        window.parent.postMessage({ type: 'retroavia:openStudio', url: href }, 'https://retroavia.github.io');
      }
    });

    $('#lang-toggle').addEventListener('click', () => {
      lang = lang === 'it' ? 'en' : 'it';
      localStorage.setItem('retroavia_lang', lang);
      applyStaticI18n();
      renderFilters();
      renderGrid();
      if (activeProject) openLightbox(activeProject, activePhotoIdx);
    });

    const mobileBtn = $('#mobile-menu-btn');
    const drawer = $('#mobile-drawer');
    mobileBtn.addEventListener('click', () => {
      const open = drawer.hidden;
      drawer.hidden = !open;
      mobileBtn.setAttribute('aria-expanded', String(open));
    });

    searchInput.addEventListener('input', () => {
      searchQuery = searchInput.value;
      searchClear.hidden = !searchQuery;
      renderGrid();
    });

    searchClear.addEventListener('click', () => {
      searchQuery = '';
      searchInput.value = '';
      searchClear.hidden = true;
      renderGrid();
      searchInput.focus();
    });

    document.querySelectorAll('.sort-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        sortMode = btn.dataset.sort;
        document.querySelectorAll('.sort-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        renderGrid();
      });
    });

    document.querySelectorAll('.view-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        viewMode = btn.dataset.view || 'grid';
        document.querySelectorAll('.view-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        renderGrid();
      });
    });

    $('#cf-prev')?.addEventListener('click', () => { cfIndex -= 1; renderCoverflow(); });
    $('#cf-next')?.addEventListener('click', () => { cfIndex += 1; renderCoverflow(); });
    $('#cf-open')?.addEventListener('click', () => {
      if (filteredList[cfIndex]) openLightbox(filteredList[cfIndex], 0);
    });
    const cfViewport = $('#coverflow-viewport');
    let cfTouchX = null;
    cfViewport?.addEventListener('touchstart', (e) => { cfTouchX = e.changedTouches[0].clientX; }, { passive: true });
    cfViewport?.addEventListener('touchend', (e) => {
      if (cfTouchX === null) return;
      const dx = e.changedTouches[0].clientX - cfTouchX;
      cfTouchX = null;
      if (Math.abs(dx) > 36) { cfIndex += dx > 0 ? -1 : 1; renderCoverflow(); }
    }, { passive: true });

    $('#copy-favs-btn')?.addEventListener('click', async () => {
      const favItems = manifest.projects.filter((p) => isFav(p.slug));
      if (!favItems.length) return;
      const text = `RetroAvia Preferiti (${favItems.length}):\n` + favItems.map((p) => `• ${lang === 'en' ? p.titleEn : p.title}`).join('\n');
      try {
        await navigator.clipboard.writeText(text);
        showToast(t('fav.copied'));
      } catch { /* ignore */ }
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
      } catch { /* ignore */ }
    });

    const lbZoomStage = $('.lb-stage');
    lbZoomStage?.addEventListener('pointermove', (e) => {
      if (!lbZoomed) return;
      const r = lbZoomStage.getBoundingClientRect();
      const px = Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100));
      const py = Math.max(0, Math.min(100, ((e.clientY - r.top) / r.height) * 100));
      const lbImg = $('#lb-img');
      if (lbImg) lbImg.style.transformOrigin = `${px.toFixed(1)}% ${py.toFixed(1)}%`;
    });

    // Ambient Hero Canvas
    const galCanvas = $('#gallery-canvas');
    if (galCanvas && galCanvas.getContext) {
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

    $('#random-btn')?.addEventListener('click', () => {
      const pool = filteredList.length > 0 ? filteredList : manifest.projects;
      if (!pool.length) return;
      const pick = pool[Math.floor(Math.random() * pool.length)];
      openLightbox(pick, 0);
    });

    $('#lb-slideshow')?.addEventListener('click', () => {
      if (slideshowTimer) {
        stopSlideshow();
      } else if (activeProject && activeProject.photos.length > 1) {
        slideshowTimer = setInterval(() => stepPhoto(1), 2400);
        updateSlideshowUi();
      }
    });

    $('#reset-filters-btn').addEventListener('click', () => {
      activeCat = 'all';
      searchQuery = '';
      searchInput.value = '';
      searchClear.hidden = true;
      renderFilters();
      renderGrid();
    });

    $('#lb-close').addEventListener('click', closeLightbox);
    $('#lightbox [data-close-lightbox]').addEventListener('click', closeLightbox);
    $('#lb-prev').addEventListener('click', () => { stopSlideshow(); stepPhoto(-1); });
    $('#lb-next').addEventListener('click', () => { stopSlideshow(); stepPhoto(1); });

    document.addEventListener('keydown', (e) => {
      if ($('#lightbox').hidden) return;
      if (e.key === 'Escape') closeLightbox();
      else if (e.shiftKey && e.key === 'ArrowLeft') { e.preventDefault(); stepProject(-1); }
      else if (e.shiftKey && e.key === 'ArrowRight') { e.preventDefault(); stepProject(1); }
      else if (e.key === 'ArrowLeft') { stopSlideshow(); stepPhoto(-1); }
      else if (e.key === 'ArrowRight') { stopSlideshow(); stepPhoto(1); }
    });

    let touchStartX = null;
    const stage = $('.lb-stage');
    stage.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });
    stage.addEventListener('touchend', (e) => {
      if (touchStartX === null) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      touchStartX = null;
      if (Math.abs(dx) > 40) { stopSlideshow(); stepPhoto(dx > 0 ? -1 : 1); }
    }, { passive: true });

    try {
      const res = await fetch('./data/projects.json');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      manifest = await res.json();
      const totalPhotos = manifest.projects.reduce((acc, p) => acc + p.photos.length, 0);
      animateCounter($('#stat-projects'), manifest.projects.length);
      animateCounter($('#stat-photos'), totalPhotos);
      renderFilters();
      renderGrid();
      const m = window.location.hash.match(/^#p=(.+)$/);
      if (m) {
        const slug = decodeURIComponent(m[1]);
        const targetProj = manifest.projects.find((p) => p.slug === slug);
        if (targetProj) openLightbox(targetProj, 0);
      }
    } catch {
      resultsCount.textContent = t('loadError');
    }
  }

  init();
})();
