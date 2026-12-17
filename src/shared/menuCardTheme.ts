import type { MenuCardStyle, MenuItem } from './cmsTypes.ts';

export const MENU_CARD_STYLE_OPTIONS: Array<{
  value: MenuCardStyle;
  label: string;
  swatch: string;
  desc: string;
}> = [
  { value: 'cream', label: 'Crema Base', swatch: '#EFECE4', desc: 'Estándar del menú' },
  { value: 'paper', label: 'Papel Blanco', swatch: '#FFFFFF', desc: 'Fondo blanco limpio' },
  { value: 'red', label: 'Rojo Bacon', swatch: '#D4322B', desc: 'Estilo destacado rojo' },
  { value: 'mustard', label: 'Mostaza', swatch: '#E89D3C', desc: 'Acento cálido editorial' },
  { value: 'mint', label: 'Menta', swatch: '#22C98A', desc: 'Contraste fresco' },
  { value: 'custom', label: 'Personalizado', swatch: '#2370E8', desc: 'Color HEX a medida' },
];

export const MENU_CUSTOM_SWATCHES = [
  '#D4322B',
  '#E89D3C',
  '#22C98A',
  '#2BA676',
  '#2370E8',
  '#8E6CEF',
  '#FF5A5A',
  '#EFECE4',
  '#FFFFFF',
];

export function normalizeHexColor(raw: string | undefined, fallback = '#D4322B'): string {
  if (!raw) return fallback;
  const cleaned = raw.trim();
  return /^#[0-9a-fA-F]{6}$/.test(cleaned) ? cleaned.toUpperCase() : fallback;
}

export function isHexColorDark(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum < 0.52;
}

export function resolveMenuCardStyle(item: Pick<MenuItem, 'cardStyle' | 'featuredRed'>): MenuCardStyle {
  if (item.cardStyle) return item.cardStyle;
  return item.featuredRed ? 'red' : 'cream';
}

export function getMenuCardAppearance(
  item: Pick<MenuItem, 'cardStyle' | 'cardColor' | 'featuredRed' | 'featuredBadge'>
) {
  const style = resolveMenuCardStyle(item);
  const badgeText = (item.featuredBadge || '').trim();

  if (style === 'red') {
    return {
      style,
      className: 'menu-card featured-red style-red',
      inlineStyle: undefined as Record<string, string> | undefined,
      showBadge: Boolean(badgeText || item.featuredRed),
      badgeText: badgeText || 'DESTACADA',
      badgeBg: 'var(--ink)',
      badgeColor: 'var(--mustard)',
      swatchColor: '#D4322B',
    };
  }

  if (style === 'paper') {
    return {
      style,
      className: 'menu-card style-paper',
      inlineStyle: undefined,
      showBadge: Boolean(item.featuredRed && badgeText),
      badgeText: badgeText || 'DESTACADA',
      badgeBg: 'var(--ink)',
      badgeColor: 'var(--paper)',
      swatchColor: '#FFFFFF',
    };
  }

  if (style === 'mustard') {
    return {
      style,
      className: 'menu-card style-mustard',
      inlineStyle: undefined,
      showBadge: Boolean(badgeText),
      badgeText,
      badgeBg: 'var(--ink)',
      badgeColor: 'var(--paper)',
      swatchColor: '#E89D3C',
    };
  }

  if (style === 'mint') {
    return {
      style,
      className: 'menu-card style-mint',
      inlineStyle: undefined,
      showBadge: Boolean(badgeText),
      badgeText,
      badgeBg: 'var(--ink)',
      badgeColor: 'var(--paper)',
      swatchColor: '#22C98A',
    };
  }

  if (style === 'custom') {
    const hex = normalizeHexColor(item.cardColor, '#D4322B');
    const darkBg = isHexColorDark(hex);
    return {
      style,
      className: `menu-card style-custom ${darkBg ? 'contrast-light' : 'contrast-dark'}`,
      inlineStyle: {
        backgroundColor: hex,
        color: darkBg ? '#FFFFFF' : '#1D1B1A',
      },
      showBadge: Boolean(badgeText),
      badgeText,
      badgeBg: '#1D1B1A',
      badgeColor: darkBg ? '#E89D3C' : '#FFFFFF',
      swatchColor: hex,
    };
  }

  return {
    style: 'cream' as MenuCardStyle,
    className: 'menu-card style-cream',
    inlineStyle: undefined,
    showBadge: Boolean(item.featuredRed && badgeText),
    badgeText: badgeText || 'DESTACADA',
    badgeBg: 'var(--ink)',
    badgeColor: 'var(--mustard)',
    swatchColor: '#EFECE4',
  };
}
