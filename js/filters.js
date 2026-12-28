import { I18N, translate } from './i18n.js?v=6';

function debounce(fn, waitMs = 140) {
  let timer = null;
  function debounced(...args) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      fn(...args);
    }, waitMs);
  }
  debounced.cancel = () => {
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
  };
  return debounced;
}

export function initFilters({
  getLang,
  getManifest,
  canHoverTilt,
  showToast,
  openLightbox,
  onFavChange,
}) {
  const grid = document.getElementById('gallery-grid');
  const filterBar = document.getElementById('filter-bar');
  const searchInput = document.getElementById('search-input');
  const searchClear = document.getElementById('search-clear');
  const resultsCount = document.getElementById('results-count');
  const emptyState = document.getElementById('empty-state');

  let activeCat = 'all';
  let viewMode = 'grid';
  let sortMode = 'featured';
  let searchQuery = '';
  let filteredList = [];
  let cfIndex = 0;
  let favSlugs = [];

  try {
    const parsed = JSON.parse(localStorage.getItem('retroavia_favs') || '[]');
    if (Array.isArray(parsed)) favSlugs = parsed;
  } catch {
    favSlugs = [];
  }

  function t(key) {
    return translate(getLang(), key);
  }

  function isFav(slug) {
    return favSlugs.includes(slug);
  }

  function toggleFav(slug) {
    if (!slug) return;
    if (isFav(slug)) favSlugs = favSlugs.filter((s) => s !== slug);
    else favSlugs = [...favSlugs, slug];
    try {
      localStorage.setItem('retroavia_favs', JSON.stringify(favSlugs));
    } catch {
      /* ignore */
    }
    renderFilters();
    renderGrid();
    onFavChange?.();
  }

  function categoryLabel(catId) {
    if (catId === 'all') return t('allLabel');
    const manifest = getManifest();
    const c = manifest.categories.find((x) => x.id === catId);
    return c ? (getLang() === 'en' ? c.en : c.it) : catId;
  }

  function renderFilters() {
    const manifest = getManifest();
    const lang = getLang();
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

    const frag = document.createDocumentFragment();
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
      badge.textContent = String(count);

      btn.append(label, badge);
      btn.addEventListener('click', () => {
        activeCat = cat.id;
        renderFilters();
        renderGrid();
      });
      frag.appendChild(btn);
    });
    filterBar?.replaceChildren(frag);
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
    }, { passive: true });
    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    }, { passive: true });
  }

  function renderCoverflow() {
    const stage = document.getElementById('coverflow-stage');
    const track = document.getElementById('coverflow-track');
    const titleEl = document.getElementById('cf-title');
    const counterEl = document.getElementById('cf-counter');
    if (!stage || !track) return;
    if (viewMode !== 'coverflow' || filteredList.length === 0) {
      stage.hidden = true;
      return;
    }
    const lang = getLang();
    stage.hidden = false;
    cfIndex = ((cfIndex % filteredList.length) + filteredList.length) % filteredList.length;
    const current = filteredList[cfIndex];
    if (titleEl) titleEl.textContent = lang === 'en' ? current.titleEn : current.title;
    if (counterEl) counterEl.textContent = `${cfIndex + 1} / ${filteredList.length}`;

    const frag = document.createDocumentFragment();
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
      img.loading = 'lazy';
      img.decoding = 'async';
      card.appendChild(img);
      card.addEventListener('click', () => {
        if (offset === 0) openLightbox(proj, 0);
        else {
          cfIndex = idx;
          renderCoverflow();
        }
      });
      frag.appendChild(card);
    }
    track.replaceChildren(frag);
  }

  function renderGrid() {
    const manifest = getManifest();
    const lang = getLang();
    const q = searchQuery.trim().toLowerCase();
    filteredList = manifest.projects.filter((p) => {
      if (activeCat === 'favs' && !isFav(p.slug)) return false;
      if (activeCat !== 'all' && activeCat !== 'favs' && p.category !== activeCat) return false;
      if (!q) return true;
      const hay = `${p.title} ${p.titleEn} ${p.description} ${p.descriptionEn} ${categoryLabel(p.category)}`.toLowerCase();
      return hay.includes(q);
    });

    const copyFavBtn = document.getElementById('copy-favs-btn');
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

    if (resultsCount) {
      resultsCount.textContent =
        filteredList.length === 1
          ? t('resultsSingle')
          : t('resultsMany').replace('{n}', String(filteredList.length));
    }

    if (grid) {
      grid.classList.toggle('gallery-grid--mosaic', viewMode === 'mosaic');
      grid.hidden = viewMode === 'coverflow' || filteredList.length === 0;
    }
    if (emptyState) emptyState.hidden = filteredList.length !== 0;

    if (viewMode === 'coverflow') {
      renderCoverflow();
      return;
    }
    const stage = document.getElementById('coverflow-stage');
    if (stage) stage.hidden = true;

    if (!grid) return;
    if (filteredList.length === 0) {
      grid.replaceChildren();
      return;
    }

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
    grid.replaceChildren(frag);
  }

  const debouncedRenderGrid = debounce(renderGrid, 140);

  searchInput?.addEventListener('input', () => {
    searchQuery = searchInput.value;
    if (searchClear) searchClear.hidden = !searchQuery;
    debouncedRenderGrid();
  });

  searchClear?.addEventListener('click', () => {
    debouncedRenderGrid.cancel();
    searchQuery = '';
    if (searchInput) searchInput.value = '';
    searchClear.hidden = true;
    renderGrid();
    searchInput?.focus();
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

  document.getElementById('cf-prev')?.addEventListener('click', () => { cfIndex -= 1; renderCoverflow(); });
  document.getElementById('cf-next')?.addEventListener('click', () => { cfIndex += 1; renderCoverflow(); });
  document.getElementById('cf-open')?.addEventListener('click', () => {
    if (filteredList[cfIndex]) openLightbox(filteredList[cfIndex], 0);
  });

  const cfViewport = document.getElementById('coverflow-viewport');
  let cfTouchX = null;
  cfViewport?.addEventListener('touchstart', (e) => {
    cfTouchX = e.changedTouches[0].clientX;
  }, { passive: true });
  cfViewport?.addEventListener('touchend', (e) => {
    if (cfTouchX === null) return;
    const dx = e.changedTouches[0].clientX - cfTouchX;
    cfTouchX = null;
    if (Math.abs(dx) > 36) {
      cfIndex += dx > 0 ? -1 : 1;
      renderCoverflow();
    }
  }, { passive: true });

  document.getElementById('copy-favs-btn')?.addEventListener('click', async () => {
    const manifest = getManifest();
    const lang = getLang();
    const favItems = manifest.projects.filter((p) => isFav(p.slug));
    if (!favItems.length) return;
    const text = `RetroAvia Preferiti (${favItems.length}):\n` + favItems.map((p) => `• ${lang === 'en' ? p.titleEn : p.title}`).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      showToast(t('fav.copied'));
    } catch {
      /* ignore */
    }
  });

  document.getElementById('reset-filters-btn')?.addEventListener('click', () => {
    debouncedRenderGrid.cancel();
    activeCat = 'all';
    searchQuery = '';
    if (searchInput) searchInput.value = '';
    if (searchClear) searchClear.hidden = true;
    renderFilters();
    renderGrid();
  });

  return {
    isFav,
    toggleFav,
    categoryLabel,
    renderFilters,
    renderGrid,
    getFilteredList: () => filteredList,
  };
}
