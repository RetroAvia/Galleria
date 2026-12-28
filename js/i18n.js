export const I18N = {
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

export function getInitialLang() {
  try {
    return localStorage.getItem('retroavia_lang') === 'en' ? 'en' : 'it';
  } catch {
    return 'it';
  }
}

export function persistLang(lang) {
  try {
    localStorage.setItem('retroavia_lang', lang);
  } catch {
    /* ignore storage errors */
  }
}

export function translate(lang, key) {
  return (I18N[lang] && I18N[lang][key]) || I18N.it[key] || key;
}

export function applyStaticI18n(lang, searchInput, updateSlideshowUi) {
  document.documentElement.lang = lang;
  const langLabel = document.getElementById('lang-label');
  if (langLabel) langLabel.textContent = lang.toUpperCase();
  if (searchInput) searchInput.placeholder = translate(lang, 'searchPlaceholder');
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const val = translate(lang, el.dataset.i18n);
    if (val) el.textContent = val;
  });
  updateSlideshowUi?.();
}
