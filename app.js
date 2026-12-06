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
  let sortMode = 'featured';
  let searchQuery = '';
  let filteredList = [];
  let activeProject = null;
  let activePhotoIdx = 0;
  let slideshowTimer = null;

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

  function t(key) {
    return (I18N[lang] && I18N[lang][key]) || I18N.it[key] || key;
  }

  function animateCounter(el, target) {
    if (!el) return;
    if (prefersReduced || target <= 0) {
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
    const counts = { all: manifest.projects.length };
    manifest.projects.forEach((p) => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });

    const items = [{ id: 'all', it: I18N.it.allLabel, en: I18N.en.allLabel }, ...manifest.categories];
    filterBar.innerHTML = '';

    items.forEach((cat) => {
      const count = counts[cat.id] || 0;
      if (cat.id !== 'all' && count === 0) return;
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
    if (!canHoverTilt || prefersReduced) return;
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

  function renderGrid() {
    const q = searchQuery.trim().toLowerCase();
    filteredList = manifest.projects.filter((p) => {
      if (activeCat !== 'all' && p.category !== activeCat) return false;
      if (!q) return true;
      const hay = `${p.title} ${p.titleEn} ${p.description} ${p.descriptionEn} ${categoryLabel(p.category)}`.toLowerCase();
      return hay.includes(q);
    });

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

    grid.innerHTML = '';
    if (filteredList.length === 0) {
      emptyState.hidden = false;
      return;
    }
    emptyState.hidden = true;

    const frag = document.createDocumentFragment();
    filteredList.forEach((proj) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'project-card';

      const media = document.createElement('div');
      media.className = 'card-media';
      const img = document.createElement('img');
      img.src = proj.photos[0].thumb;
      img.alt = lang === 'en' ? proj.titleEn : proj.title;
      img.loading = 'lazy';
      img.decoding = 'async';
      media.appendChild(img);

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

  function renderLightboxPhoto() {
    if (!activeProject) return;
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

    renderLightboxPhoto();
    $('#lightbox').hidden = false;
    document.body.style.overflow = 'hidden';
    $('#lb-close').focus();
  }

  function closeLightbox() {
    stopSlideshow();
    $('#lightbox').hidden = true;
    document.body.style.overflow = '';
    activeProject = null;
  }

  function stepPhoto(delta) {
    if (!activeProject || activeProject.photos.length <= 1) return;
    const len = activeProject.photos.length;
    activePhotoIdx = (activePhotoIdx + delta + len) % len;
    renderLightboxPhoto();
  }

  async function init() {
    $('#footer-year').textContent = String(new Date().getFullYear());
    applyStaticI18n();

    window.addEventListener('scroll', () => {
      if (!scrollProgress) return;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollProgress.style.width = `${Math.min(100, (window.scrollY / max) * 100).toFixed(2)}%`;
    }, { passive: true });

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
    } catch {
      resultsCount.textContent = t('loadError');
    }
  }

  init();
})();
