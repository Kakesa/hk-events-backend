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
};

const VALID_THEME_IDS = Object.keys(NAMING_THEMES);

function isValidNamingTheme(themeId) {
  return VALID_THEME_IDS.includes(themeId);
}

/**
 * Build a unique display name for table index (0-based) within a theme.
 * Extends word lists with numeric suffixes when count exceeds the base list.
 */
function buildThemeName(themeId, index) {
  const theme = NAMING_THEMES[themeId] || NAMING_THEMES.classic;

  if (theme.id === 'classic') {
    return `Table ${index + 1}`;
  }

  const words = theme.words;
  if (!words.length) {
    return `Table ${index + 1}`;
  }

  if (index < words.length) {
    return words[index];
  }

  const base = words[index % words.length];
  const cycle = Math.floor(index / words.length) + 1; // 2+ when list is exhausted
  return `${base} ${cycle}`;
}

/**
 * Generate unique names for `count` tables, sorted by table number order.
 * Returns string[] of length `count`.
 */
function generateUniqueNames(themeId, count) {
  const names = [];
  const used = new Set();

  for (let i = 0; i < count; i++) {
    let name = buildThemeName(themeId, i);
    if (used.has(name.toLowerCase())) {
      let n = 2;
      while (used.has(`${name} ${n}`.toLowerCase())) n += 1;
      name = `${name} ${n}`;
    }
    used.add(name.toLowerCase());
    names.push(name);
  }

  return names;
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
      sampleNames: generateUniqueNames(t.id, 4),
    };
  });
}

module.exports = {
  NAMING_THEMES,
  VALID_THEME_IDS,
  isValidNamingTheme,
  buildThemeName,
  generateUniqueNames,
  getThemeMeta,
  listNamingThemes,
};
