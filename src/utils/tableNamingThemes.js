/**
 * Table naming themes for HK Events seating plan.
 * The `gems` theme supports an extensible library + dynamic combinations
 * so naming never runs out for large events.
 */

const GEM_QUALIFIERS = [
  'Royal',
  'Royale',
  'Bleu',
  'Bleue',
  'Étoilé',
  'Étoilée',
  'Impérial',
  'Impériale',
  'Doré',
  'Dorée',
  'Noir',
  'Noire',
  'Céleste',
  'Antique',
  'Sacré',
  'Sacrée',
  'Lumineux',
  'Lumineuse',
  'Éclatant',
  'Éclatante',
  'Mystique',
  'Précieux',
  'Précieuse',
  'Légendaire',
  'Éternel',
  'Éternelle',
  'Divin',
  'Divine',
  'Sauvage',
  'Nuit',
  'Aube',
  'Orient',
  'Occident',
  'Nord',
  'Sud',
  'Flamme',
  'Glace',
  'Soleil',
  'Lune',
  'Étoile',
  'Vénus',
  'Aurora',
  'Infinity',
];

/** Default precious/fine stones library (seed + extended base). */
const DEFAULT_GEM_WORDS = [
  // Initial required set
  'Diamant',
  'Rubis',
  'Émeraude',
  'Saphir',
  'Améthyste',
  'Topaze',
  'Opale',
  'Perle',
  'Turquoise',
  'Grenat',
  'Aigue-marine',
  'Tanzanite',
  'Jade',
  'Onyx',
  'Citrine',
  'Morganite',
  'Tourmaline',
  'Alexandrite',
  'Zircon',
  'Ambre',
  // Extended library
  'Quartz',
  'Obsidienne',
  'Lapis-lazuli',
  'Malachite',
  'Jaspe',
  'Agate',
  'Cornaline',
  'Spinelle',
  'Péridot',
  'Héliodore',
  'Chrysobéryl',
  'Kunzite',
  'Moonstone',
  'Pierre de lune',
  'Pierre de soleil',
  'Labradorite',
  'Fluorite',
  'Hématite',
  'Pyrite',
  'Rhodonite',
  'Rhodochrosite',
  'Sodalite',
  'Howlite',
  'Amazonite',
  'Aventurine',
  'Œil-de-tigre',
  'Œil-de-faucon',
  'Chalcédoine',
  'Corail',
  'Iolite',
  'Sphère',
  'Béryl',
  'Aigue',
  'Spinelle noir',
  'Saphir rose',
  'Saphir jaune',
  'Diamant noir',
  'Opale de feu',
  'Turmaline melon',
  'Zoisite',
  'Tsavorite',
  'Spessartite',
  'Andalousite',
  'Apatite',
  'Diopside',
  'Sphène',
  'Pétale',
  'Célestine',
  'Angélite',
  'Sélénite',
  'Calcédoine bleue',
  'Cornaline rouge',
  'Jadéite',
  'Néphrite',
  'Serpentine',
  'Unakite',
  'Charoïte',
  'Sugilite',
  'Larimar',
  'Variscite',
  'Prehnite',
  'Kyanite',
  'Staurolite',
];

const NAMING_THEMES = {
  classic: {
    id: 'classic',
    label: 'Classique',
    description: 'Table 1, Table 2, Table 3…',
    words: [],
  },
  fruits: {
    id: 'fruits',
    label: 'Fruits',
    description: 'Mangue, Fraise, Ananas…',
    words: [
      'Mangue',
      'Fraise',
      'Ananas',
      'Papaye',
      'Pastèque',
      'Cerise',
      'Pêche',
      'Banane',
      'Orange',
      'Citron',
      'Raisin',
      'Pomme',
      'Poire',
      'Kiwi',
      'Melon',
      'Coco',
      'Goyave',
      'Litchi',
      'Fruit de la passion',
      'Grenade',
      'Figue',
      'Abricot',
      'Myrtille',
      'Framboise',
      'Prune',
      'Mandarine',
      'Pamplemousse',
      'Avocat',
      'Noix de cajou',
      'Datte',
    ],
  },
  romantic: {
    id: 'romantic',
    label: 'Romantique',
    description: 'Amour, Passion, Éternité…',
    words: [
      'Amour',
      'Passion',
      'Éternité',
      'Tendresse',
      'Romance',
      'Harmonie',
      'Douceur',
      'Promesse',
      'Cœur',
      'Alliance',
      'Bonheur',
      'Sérénité',
      'Enchantement',
      'Complicité',
      'Fidélité',
      'Élégance',
      'Charme',
      'Grâce',
      'Poésie',
      'Rêve',
      'Étoile',
      'Lune',
      'Aurore',
      'Crépuscule',
      'Velours',
      'Soie',
      'Perle',
      'Diamant',
      'Rubis',
      'Saphir',
    ],
  },
  plants: {
    id: 'plants',
    label: 'Plantes',
    description: 'Orchidée, Jasmin, Magnolia…',
    words: [
      'Orchidée',
      'Jasmin',
      'Magnolia',
      'Rose',
      'Lavande',
      'Tulipe',
      'Lys',
      'Hortensia',
      'Pivoine',
      'Camélia',
      'Iris',
      'Marguerite',
      'Tournesol',
      'Violette',
      'Gardénia',
      'Hibiscus',
      'Bougainvillier',
      'Olivier',
      'Bambou',
      'Cyprès',
      'Palmier',
      'Fougère',
      'Menthe',
      'Basilic',
      'Romarin',
      'Thym',
      'Sauge',
      'Acacia',
      'Mimosa',
      'Glycine',
    ],
  },
  gems: {
    id: 'gems',
    label: 'Pierres précieuses',
    description: 'Diamant, Rubis, Émeraude…',
    words: DEFAULT_GEM_WORDS,
    dynamic: true,
  },
};

const VALID_THEME_IDS = Object.keys(NAMING_THEMES);

function isValidNamingTheme(themeId) {
  return VALID_THEME_IDS.includes(themeId);
}

/** Normalize for duplicate detection (case, accents, spaces). */
function normalizeNameKey(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’]/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

function defaultGemLibraryEntries() {
  return DEFAULT_GEM_WORDS.map((name) => ({ name, enabled: true }));
}

/**
 * Resolve enabled gem base names for an event library.
 * Falls back to the default library when empty/invalid.
 */
function resolveGemBaseWords(gemLibrary) {
  if (Array.isArray(gemLibrary) && gemLibrary.length > 0) {
    const enabled = gemLibrary
      .filter((item) => item && item.enabled !== false && String(item.name || '').trim())
      .map((item) => String(item.name).trim());
    if (enabled.length) {
      // Dedupe by normalized key, keep first spelling
      const seen = new Set();
      const unique = [];
      for (const name of enabled) {
        const key = normalizeNameKey(name);
        if (!key || seen.has(key)) continue;
        seen.add(key);
        unique.push(name);
      }
      if (unique.length) return unique;
    }
  }
  return [...DEFAULT_GEM_WORDS];
}

/**
 * Infinite-capable candidate stream for gems:
 * 1) base stones
 * 2) base + qualifier combinations
 * 3) base + numeric suffix (unlimited)
 */
function* iterateGemCandidates(baseWords) {
  const bases = baseWords.length ? baseWords : DEFAULT_GEM_WORDS;

  for (const base of bases) {
    yield base;
  }

  for (const base of bases) {
    for (const qualifier of GEM_QUALIFIERS) {
      yield `${base} ${qualifier}`;
    }
  }

  let n = 2;
  while (n < 100000) {
    for (const base of bases) {
      yield `${base} ${n}`;
    }
    n += 1;
  }
}

function buildClassicName(index) {
  return `Table ${index + 1}`;
}

function buildStaticThemeName(words, index) {
  if (!words.length) return buildClassicName(index);
  if (index < words.length) return words[index];
  const base = words[index % words.length];
  const cycle = Math.floor(index / words.length) + 1;
  return `${base} ${cycle}`;
}

/**
 * Generate `count` unique names for a theme.
 * @param {string} themeId
 * @param {number} count
 * @param {{ reservedNames?: string[], gemLibrary?: Array<{name:string,enabled?:boolean}> }} [options]
 */
function generateUniqueNames(themeId, count, options = {}) {
  const safeCount = Math.max(0, Number(count) || 0);
  const reserved = new Set(
    (options.reservedNames || []).map(normalizeNameKey).filter(Boolean)
  );
  const used = new Set(reserved);
  const names = [];

  if (themeId === 'classic') {
    for (let i = 0; i < safeCount; i++) {
      let name = buildClassicName(i);
      let n = 2;
      while (used.has(normalizeNameKey(name))) {
        name = `Table ${i + 1}-${n}`;
        n += 1;
      }
      used.add(normalizeNameKey(name));
      names.push(name);
    }
    return names;
  }

  if (themeId === 'gems') {
    const bases = resolveGemBaseWords(options.gemLibrary);
    const iterator = iterateGemCandidates(bases);
    while (names.length < safeCount) {
      const next = iterator.next();
      if (next.done) break;
      const candidate = String(next.value).trim();
      const key = normalizeNameKey(candidate);
      if (!key || used.has(key)) continue;
      used.add(key);
      names.push(candidate);
    }
    // Absolute fallback (should never hit with numeric stream)
    let extra = 1;
    while (names.length < safeCount) {
      const candidate = `Gemme ${extra}`;
      const key = normalizeNameKey(candidate);
      extra += 1;
      if (used.has(key)) continue;
      used.add(key);
      names.push(candidate);
    }
    return names;
  }

  const theme = NAMING_THEMES[themeId] || NAMING_THEMES.classic;
  const words = theme.words || [];
  for (let i = 0; i < safeCount; i++) {
    let name = buildStaticThemeName(words, i);
    let n = 2;
    while (used.has(normalizeNameKey(name))) {
      name = `${buildStaticThemeName(words, i)} ${n}`;
      n += 1;
    }
    used.add(normalizeNameKey(name));
    names.push(name);
  }
  return names;
}

function buildThemeName(themeId, index, options = {}) {
  return generateUniqueNames(themeId, index + 1, options)[index];
}

function getThemeMeta(themeId) {
  return NAMING_THEMES[themeId] || null;
}

function listNamingThemes() {
  return VALID_THEME_IDS.map((id) => {
    const t = NAMING_THEMES[id];
    return {
      id: t.id,
      label: t.label,
      description: t.description,
      dynamic: Boolean(t.dynamic),
      sampleNames: generateUniqueNames(t.id, 4),
    };
  });
}

function sanitizeGemLibraryInput(items) {
  if (!Array.isArray(items)) return defaultGemLibraryEntries();
  const seen = new Set();
  const cleaned = [];
  for (const raw of items) {
    const name = String(raw?.name || '').trim();
    if (!name || name.length > 80) continue;
    const key = normalizeNameKey(name);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    cleaned.push({
      name,
      enabled: raw?.enabled !== false,
    });
  }
  return cleaned.length ? cleaned : defaultGemLibraryEntries();
}

module.exports = {
  NAMING_THEMES,
  VALID_THEME_IDS,
  DEFAULT_GEM_WORDS,
  GEM_QUALIFIERS,
  isValidNamingTheme,
  normalizeNameKey,
  defaultGemLibraryEntries,
  resolveGemBaseWords,
  generateUniqueNames,
  buildThemeName,
  getThemeMeta,
  listNamingThemes,
  sanitizeGemLibraryInput,
};
