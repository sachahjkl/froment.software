export const categories = ['productivity', 'media', 'development', 'system'] as const;
export const platforms = ['Linux', 'macOS', 'Windows'] as const;
export const pricing = ['free', 'paid', 'beta', 'trial'] as const;

function priceGroup(id: string) {
  if (id === 'wren') return 'beta';
  if (id === 'tower') return 'free';
  if (['galerie', 'ardoise', 'plume'].includes(id)) return 'trial';
  return prices.has(id) ? 'paid' : 'free';
}

const prices = new Map<string, number>([
  ['ivoire', 29],
  ['tower', 15],
  ['classeur', 29],
  ['feuille', 15],
  ['cliche', 15],
  ['wren', 29],
  ['papier', 15],
  ['inspecteur', 15],
]);

function product<const Id extends string>(
  id: Id,
  name: string,
  width: number,
  height: number,
  category: (typeof categories)[number],
  supported: readonly (typeof platforms)[number][] = platforms,
) {
  return {
    id,
    name,
    euros: prices.get(id),
    pricing: priceGroup(id),
    trial: id !== 'paravent' && id !== 'trame',
    category,
    categoryLabel: `home.category.${category}` as const,
    platforms: supported,
    availability: supported.map((os) => ({
      os,
      label: id === 'trame' && os === 'macOS' ? 'macOS (Apple Silicon)' : os,
    })),
    width,
    height,
    href: `/${id}/`,
    icon: `/projects/${id}.${id === 'trame' ? 'svg' : 'png'}`,
    screenshot: `/projects/shots/${id}.webp`,
    description: `home.projects.${id}.desc` as const,
    caption: `home.projects.${id}.caption` as const,
  };
}

export const catalogue = [
  product('ivoire', 'Ivoire', 1200, 760, 'media'),
  product('tower', 'Tower', 1596, 973, 'development'),
  product('galerie', 'Galerie', 1280, 800, 'media'),
  product('classeur', 'Classeur', 1600, 900, 'productivity'),
  product('feuille', 'Feuille', 1100, 820, 'productivity'),
  product('cliche', 'Cliche', 1180, 780, 'media'),
  product('wren', 'Wren', 1440, 960, 'productivity'),
  product('plume', 'Plume', 1280, 800, 'development'),
  product('papier', 'Papier', 1100, 680, 'productivity'),
  product('inspecteur', 'Inspecteur', 1180, 740, 'system'),
  product('ardoise', 'Ardoise', 1400, 900, 'development'),
  product('atelier', 'Atelier', 900, 640, 'system'),
  product('paravent', 'Paravent', 1280, 800, 'system', ['Linux']),
  product('socle', 'Socle', 1280, 800, 'system', ['Linux', 'macOS']),
  product('trame', 'Trame', 1280, 800, 'development'),
];

export type Product = (typeof catalogue)[number];
