import React, { useMemo } from 'react';
import type { MenuSprite } from '../shared/cmsTypes';

export const BITMAP_GLYPHS_BOLD: Record<string, string[]> = {
  '0': ['.#####.', '#######', '##...##', '##..###', '##.#.##', '###..##', '##...##', '#######', '.#####.'],
  '1': ['...##..', '..###..', '.####..', '...##..', '...##..', '...##..', '...##..', '#######', '#######'],
  '2': ['.#####.', '#######', '##...##', '....###', '..####.', '.###...', '##.....', '#######', '#######'],
  '3': ['.#####.', '#######', '.....##', '..####.', '..####.', '.....##', '##...##', '#######', '.#####.'],
  '4': ['....##.', '...###.', '..####.', '.##.##.', '##..##.', '#######', '#######', '....##.', '....##.'],
  '5': ['#######', '#######', '##.....', '######.', '#######', '.....##', '##...##', '#######', '.#####.'],
  '6': ['..####.', '.######', '##.....', '######.', '#######', '##...##', '##...##', '#######', '.#####.'],
  '7': ['#######', '#######', '.....##', '....##.', '...##..', '..##...', '..##...', '..##...', '..##...'],
  '8': ['.#####.', '#######', '##...##', '.#####.', '.#####.', '##...##', '##...##', '#######', '.#####.'],
  '9': ['.#####.', '#######', '##...##', '##...##', '#######', '.######', '.....##', '######.', '.#####.'],
  A: ['..###..', '.#####.', '##...##', '##...##', '#######', '#######', '##...##', '##...##', '##...##'],
  B: ['######.', '#######', '##...##', '######.', '######.', '##...##', '##...##', '#######', '######.'],
  C: ['.#####.', '#######', '##...##', '##.....', '##.....', '##.....', '##...##', '#######', '.#####.'],
  D: ['#####..', '######.', '##...##', '##...##', '##...##', '##...##', '##...##', '######.', '#####..'],
  E: ['#######', '#######', '##.....', '######.', '######.', '##.....', '##.....', '#######', '#######'],
  F: ['#######', '#######', '##.....', '######.', '######.', '##.....', '##.....', '##.....', '##.....'],
  G: ['.#####.', '#######', '##.....', '##.....', '##..###', '##..###', '##...##', '#######', '.#####.'],
  H: ['##...##', '##...##', '##...##', '#######', '#######', '##...##', '##...##', '##...##', '##...##'],
  I: ['######', '######', '..##..', '..##..', '..##..', '..##..', '..##..', '######', '######'],
  J: ['..#####', '..#####', '.....##', '.....##', '.....##', '##...##', '##...##', '#######', '.#####.'],
  K: ['##...##', '##..##.', '##.##..', '####...', '####...', '##.##..', '##..##.', '##...##', '##...##'],
  L: ['##.....', '##.....', '##.....', '##.....', '##.....', '##.....', '##.....', '#######', '#######'],
  M: ['##...##', '###.###', '#######', '##.#.##', '##...##', '##...##', '##...##', '##...##', '##...##'],
  N: ['##...##', '###..##', '####.##', '##.####', '##..###', '##...##', '##...##', '##...##', '##...##'],
  O: ['.#####.', '#######', '##...##', '##...##', '##...##', '##...##', '##...##', '#######', '.#####.'],
  P: ['######.', '#######', '##...##', '##...##', '#######', '######.', '##.....', '##.....', '##.....'],
  Q: ['.#####.', '#######', '##...##', '##...##', '##...##', '##.#.##', '##..##.', '######.', '.####.#'],
  R: ['######.', '#######', '##...##', '##...##', '#######', '##.##..', '##..##.', '##...##', '##...##'],
  S: ['.#####.', '#######', '##.....', '.#####.', '..#####', '.....##', '##...##', '#######', '.#####.'],
  T: ['#######', '#######', '..###..', '..###..', '..###..', '..###..', '..###..', '..###..', '..###..'],
  U: ['##...##', '##...##', '##...##', '##...##', '##...##', '##...##', '##...##', '#######', '.#####.'],
  V: ['##...##', '##...##', '##...##', '##...##', '##...##', '.##.##.', '.##.##.', '..###..', '...#...'],
  W: ['##...##', '##...##', '##...##', '##...##', '##...##', '##.#.##', '#######', '###.###', '##...##'],
  X: ['##...##', '.##.##.', '..###..', '...#...', '..###..', '.##.##.', '##...##', '##...##', '##...##'],
  Y: ['##...##', '##...##', '.##.##.', '..###..', '..###..', '..###..', '..###..', '..###..', '..###..'],
  Z: ['#######', '#######', '.....##', '....##.', '..###..', '.##....', '##.....', '#######', '#######'],
  Í: ['..##...', '.##....', '######.', '..##...', '..##...', '..##...', '..##...', '######.', '######.'],
  Ó: ['..###..', '.#####.', '##...##', '##...##', '##...##', '##...##', '##...##', '#######', '.#####.'],
  Á: ['..###..', '.#####.', '##...##', '##...##', '#######', '#######', '##...##', '##...##', '##...##'],
  É: ['#######', '#######', '##.....', '######.', '######.', '##.....', '##.....', '#######', '#######'],
  Ú: ['##...##', '##...##', '##...##', '##...##', '##...##', '##...##', '##...##', '#######', '.#####.'],
  Ñ: ['.#####.', '.......', '##...##', '###..##', '####.##', '##.####', '##..###', '##...##', '##...##'],
  '&': ['.####..', '##..##.', '.####..', '.##.##.', '##..##.', '##.##..', '.####.#', '.......', '.......'],
  '/': ['....##', '....##', '...##.', '...##.', '..##..', '..##..', '.##...', '##....', '##....'],
  '-': ['.....', '.....', '.....', '#####', '#####', '.....', '.....', '.....', '.....'],
  ':': ['.', '.', '#', '#', '.', '.', '#', '#', '.'],
  '.': ['.', '.', '.', '.', '.', '.', '.', '#', '#'],
  '(': ['..##', '.##.', '##..', '##..', '##..', '##..', '##..', '.##.', '..##'],
  ')': ['##..', '.##.', '..##', '..##', '..##', '..##', '..##', '.##.', '##..'],
  ' ': ['...', '...', '...', '...', '...', '...', '...', '...', '...'],
};

/**
 * Packs a grid of colored pixels into 1 horizontal-run-merged SVG <path> per color.
 * Reduces thousands of individual <rect> DOM nodes down to ~2–6 <path> nodes total.
 */
function packPixelsToColorPaths(
  pixels: Array<{ x: number; y: number; fill: string }>,
  unitW: number,
  unitH: number
): Array<{ fill: string; d: string }> {
  const byColor = new Map<string, Map<number, number[]>>();

  for (let i = 0; i < pixels.length; i++) {
    const p = pixels[i];
    let rows = byColor.get(p.fill);
    if (!rows) {
      rows = new Map<number, number[]>();
      byColor.set(p.fill, rows);
    }
    let xs = rows.get(p.y);
    if (!xs) {
      xs = [p.x];
      rows.set(p.y, xs);
    } else {
      xs.push(p.x);
    }
  }

  const out: Array<{ fill: string; d: string }> = [];
  byColor.forEach((rows, fill) => {
    const parts: string[] = [];
    rows.forEach((xs, y) => {
      xs.sort((a, b) => a - b);
      let start = xs[0];
      let prev = xs[0];
      for (let k = 1; k <= xs.length; k++) {
        if (k < xs.length && (xs[k] === prev || xs[k] === prev + 1)) {
          prev = xs[k];
        } else {
          const w = (prev - start + 1) * unitW;
          parts.push(`M${start * unitW} ${y * unitH}h${w}v${unitH}h-${w}z`);
          if (k < xs.length) {
            start = xs[k];
            prev = xs[k];
          }
        }
      }
    });
    out.push({ fill, d: parts.join('') });
  });

  return out;
}

export function layoutGlyphLines(
  lines: string[],
  glyphs: Record<string, string[]> = BITMAP_GLYPHS_BOLD,
  gapRows = 2
) {
  let maxCols = 0;
  let rowOffset = 0;
  const cells: Array<{ x: number; y: number }> = [];

  for (let l = 0; l < lines.length; l++) {
    const str = lines[l].toUpperCase();
    let colOffset = 0;
    for (let i = 0; i < str.length; i++) {
      const g = glyphs[str[i]] || glyphs[' '];
      const w = g[0].length;
      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < w; c++) {
          if (g[r][c] === '#') {
            cells.push({ x: colOffset + c, y: rowOffset + r });
          }
        }
      }
      colOffset += w + (i < str.length - 1 ? 1 : 0);
    }
    if (colOffset > maxCols) maxCols = colOffset;
    rowOffset += 9 + (l < lines.length - 1 ? gapRows : 0);
  }
  return { cols: Math.max(1, maxCols), rows: Math.max(9, rowOffset), cells };
}

export const BitmapTextSvg: React.FC<{
  lines: string | string[];
  cellH?: number;
  fill?: string;
  className?: string;
}> = React.memo(({ lines, cellH = 4, fill = 'currentColor', className }) => {
  const arrKey = Array.isArray(lines) ? lines.join('\n') : lines;

  const { vbW, vbH, pathD, w, h } = useMemo(() => {
    const arr = arrKey.split('\n');
    const layout = layoutGlyphLines(arr, BITMAP_GLYPHS_BOLD, 2);
    const rowMap = new Map<number, number[]>();
    for (const cell of layout.cells) {
      const existing = rowMap.get(cell.y);
      if (existing) existing.push(cell.x);
      else rowMap.set(cell.y, [cell.x]);
    }

    const parts: string[] = [];
    rowMap.forEach((xs, y) => {
      xs.sort((a, b) => a - b);
      let start = xs[0];
      let prev = xs[0];
      for (let k = 1; k <= xs.length; k++) {
        if (k < xs.length && xs[k] === prev + 1) {
          prev = xs[k];
        } else {
          const runW = (prev - start + 1) * 5;
          parts.push(`M${start * 5} ${y * 4}h${runW}v4.04h-${runW}z`);
          if (k < xs.length) {
            start = xs[k];
            prev = xs[k];
          }
        }
      }
    });

    return {
      vbW: layout.cols * 5,
      vbH: layout.rows * 4,
      pathD: parts.join(''),
      w: layout.cols * cellH * 1.25,
      h: layout.rows * cellH,
    };
  }, [arrKey, cellH]);

  return (
    <svg
      className={className}
      viewBox={`0 0 ${vbW} ${vbH}`}
      width={w}
      height={h}
      shapeRendering="crispEdges"
      fill={fill}
      aria-hidden="true"
    >
      <path d={pathD} />
    </svg>
  );
});

const PIXEL_ICONS: Record<string, string[]> = {
  plus: ['..#..', '..#..', '#####', '..#..', '..#..'],
  minus: ['.....', '.....', '#####', '.....', '.....'],
  check: ['....#', '...#.', '#.#..', '.#...', '.....'],
  'arrow-right': ['..#..', '...#.', '#####', '...#.', '..#..'],
  'tri-up': ['..#..', '.###.', '#####', '.....', '.....'],
  'tri-down': ['.....', '.....', '#####', '.###.', '..#..'],
  calendar: ['.###.', '#####', '#.#.#', '#####', '#####'],
};

const PIXEL_ICON_PATHS: Record<string, string> = Object.fromEntries(
  Object.entries(PIXEL_ICONS).map(([key, rows]) => {
    const px: Array<{ x: number; y: number; fill: string }> = [];
    for (let y = 0; y < 5; y++) {
      for (let x = 0; x < 5; x++) {
        if (rows[y][x] === '#') px.push({ x, y, fill: '1' });
      }
    }
    const packed = packPixelsToColorPaths(px, 1, 1);
    return [key, packed[0]?.d || ''];
  })
);

export type PixelIconName = 'plus' | 'minus' | 'check' | 'arrow-right' | 'tri-up' | 'tri-down' | 'calendar';

export const PixelIconSvg: React.FC<{
  name: PixelIconName;
  size?: number;
  fill?: string;
}> = React.memo(({ name, size = 11, fill = 'currentColor' }) => {
  const d = PIXEL_ICON_PATHS[name] || PIXEL_ICON_PATHS.plus;
  return (
    <svg
      viewBox="0 0 5 5"
      width={size}
      height={size}
      shapeRendering="crispEdges"
      fill={fill}
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
});

export const PixelHamburgerIcon: React.FC<{ isOpen?: boolean; size?: number }> = React.memo(({
  isOpen = false,
  size = 20,
}) => {
  const paths = useMemo(() => {
    const closedGrid = [
      '.#######.',
      '#########',
      '.........',
      '#########',
      '#########',
      '.........',
      '#########',
      '.#######.',
      '.........',
    ];
    const openGrid = [
      '##.....##',
      '###...###',
      '.###.###.',
      '..#####..',
      '...###...',
      '..#####..',
      '.###.###.',
      '###...###',
      '##.....##',
    ];
    const grid = isOpen ? openGrid : closedGrid;
    const pixels: Array<{ x: number; y: number; fill: string }> = [];
    for (let y = 0; y < 9; y++) {
      for (let x = 0; x < 9; x++) {
        if (grid[y][x] === '#') {
          pixels.push({
            x,
            y,
            fill: !isOpen && (y === 3 || y === 4) ? '#D4322B' : 'currentColor',
          });
        }
      }
    }
    return packPixelsToColorPaths(pixels, 1, 1);
  }, [isOpen]);

  return (
    <svg
      className={`pixel-hamburger-svg ${isOpen ? 'is-open' : ''}`}
      viewBox="0 0 9 9"
      width={size}
      height={size}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {paths.map((p, idx) => (
        <path key={idx} d={p.d} fill={p.fill} />
      ))}
    </svg>
  );
});

export const PixelStarSvg: React.FC<{ color?: string; size?: number }> = React.memo(({
  color = '#E89D3C',
  size = 16,
}) => (
  <svg viewBox="0 0 7 7" width={size} height={size} fill={color} shapeRendering="crispEdges" aria-hidden="true">
    <path d="M3 0h1v2h1v1h2v1H5v1H4v2H3V5H2V4H0V3h2V2h1z" />
  </svg>
));

const FOAM_HAND_PATHS = (() => {
  const grid = [
    '....KK....',
    '...KRRK...',
    '...KRWK...',
    '...KRRK...',
    '...KRRK...',
    '..KRRRRKK.',
    '.KRRRRRRRK',
    '.KRRKRRKRK',
    '.KRRRRRRRK',
    '.KRRRRRRRK',
    '..KRRRRRK.',
    '...KKKKK..',
  ];
  const pal: Record<string, string> = { K: '#1D1B1A', R: '#D4322B', W: '#FFFFFF' };
  const px: Array<{ x: number; y: number; fill: string }> = [];
  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      const c = pal[grid[y][x]];
      if (c) px.push({ x, y, fill: c });
    }
  }
  return packPixelsToColorPaths(px, 4, 4);
})();

export const FoamHandSvg: React.FC = React.memo(() => (
  <svg viewBox="0 0 40 48" width="40" height="48" shapeRendering="crispEdges" aria-label="Mano #1 Dos Rodríguez">
    {FOAM_HAND_PATHS.map((p, idx) => (
      <path key={idx} d={p.d} fill={p.fill} />
    ))}
  </svg>
));

const CHECKER_PATH_D = (() => {
  const parts: string[] = [];
  for (let x = 0; x < 60; x++) {
    parts.push(`M${x} ${x % 2 === 0 ? 0 : 1}h1v1h-1z`);
  }
  return parts.join('');
})();

export const CheckerboardBandSvg: React.FC = React.memo(() => (
  <div className="checker-band" aria-hidden="true">
    <svg viewBox="0 0 60 2" width="100%" height="20" preserveAspectRatio="none" shapeRendering="crispEdges">
      <rect x="0" y="0" width="60" height="2" fill="#FFFFFF" />
      <path d={CHECKER_PATH_D} fill="#1D1B1A" />
    </svg>
  </div>
));

export const PixelWeaveSvg: React.FC<{
  type?: 'tartan' | 'cross';
  colors?: string[];
}> = React.memo(({ type = 'tartan', colors = ['#D4322B', '#E89D3C', '#FFFFFF', '#1D1B1A'] }) => {
  const W = 20;
  const H = 12;
  const S = 6;
  const colorKey = `${type}:${colors.join(',')}`;

  const paths = useMemo(() => {
    const px: Array<{ x: number; y: number; fill: string }> = [];
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const idx =
          type === 'tartan'
            ? x % 4 === 0 || y % 4 === 0
              ? 0
              : (x + y) % 2 === 0
                ? 1
                : 2
            : (x + y) % 3 === 0
              ? 0
              : (x * 2 + y) % 2 === 0
                ? 3
                : 1;
        px.push({ x, y, fill: colors[idx] });
      }
    }
    return packPixelsToColorPaths(px, S, S);
  }, [colorKey]);

  return (
    <svg
      viewBox={`0 0 ${W * S} ${H * S}`}
      width={W * S}
      height={H * S}
      style={{ border: '2px solid #1D1B1A', display: 'block' }}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {paths.map((p, idx) => (
        <path key={idx} d={p.d} fill={p.fill} />
      ))}
    </svg>
  );
});

export const OfficialEmblemSvg: React.FC<{ scale?: number; estYear?: string }> = React.memo(({
  scale = 3,
  estYear = '1990',
}) => {
  const W = 96;
  const H = 50;
  const cleanYear = estYear.replace(/[^0-9]/g, '').slice(0, 4) || '1990';

  const paths = useMemo(() => {
    const cx = (W - 1) / 2;
    const cy = (H - 1) / 2;
    const rx = 46.5;
    const ry = 23.5;

    const px: Array<{ x: number; y: number; fill: string }> = [];

    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        const d = dx * dx + dy * dy;
        let fill: string | null = null;
        if (d <= 0.81) fill = '#D4322B';
        else if (d <= 0.875) fill = '#FFFFFF';
        else if (d <= 0.94) fill = '#D4322B';
        else if (d <= 1.0) fill = '#FFFFFF';
        if (fill) px.push({ x, y, fill });
      }
    }

    const dosGlyphs: Record<string, string[]> = {
      D: ['11111100', '11000110', '11000011', '11000011', '11000011', '11000011', '11000110', '11111100'],
      O: ['01111110', '11000011', '11000011', '11000011', '11000011', '11000011', '11000011', '01111110'],
      S: ['01111110', '11000011', '11110000', '01111110', '00000111', '11000011', '11000011', '01111110'],
    };

    ['D', 'O', 'S'].forEach((ch, idx) => {
      const g = dosGlyphs[ch];
      const gx = 15 + idx * 10;
      const gy = 8;
      for (let r = 0; r < g.length; r++) {
        for (let c = 0; c < g[r].length; c++) {
          if (g[r][c] === '1') {
            px.push({ x: gx + c, y: gy + r, fill: '#FFFFFF' });
          }
        }
      }
    });

    const duoMatrix = [
      '..................KKKKKKKK........',
      '.................KKKKKKKKKK.......',
      '......KKKKKK.....KRRRRRRRRK.......',
      '....KKWWWWWWKK..KKKKKKKKKKKK......',
      '...KWWWRWWWWWWKKWWWWWWWWWWWWKK....',
      '..KWWWWRRWWWWWWKKKKWWWWWWWWKKKK...',
      '..KWWWWRWRWWWWWWKKKSSSSSSSSKKK....',
      '.KWWWWWWWWWWWWWWKKKSSKKSSKKSSK....',
      '.KKKKKKKKKKKKKKKKKSSKWKSSKWKSSK...',
      '..KSSKKKSSSSKKKSSKSSSSSSSSSSSSK...',
      '.KSSKSSKSSSSKSSKSSKSSKKKKKKSSK....',
      '.KSSKSSWKSSKSSWKSSKSKKKKKKKKsK....',
      '..KSSSSSSSSSSSSSSKKSKKKKKKKKsK....',
      '..KSSSSKKKKKKSSSSKKSSSSSSSSSSK....',
      '...KSSKKKKKKKKSSK...KKKKKKKK......',
      '...KSSKKSSSSKKSSK.................',
      '...KSSKKSSSSKKSSK.................',
      '....KSKKSSKSSKKSK.................',
      '.....KKKSSSSSKKK..................',
      '.......KKKKKKK....................',
    ];
    const duoPal: Record<string, string> = {
      K: '#1D1B1A',
      W: '#FFFFFF',
      R: '#D4322B',
      S: '#FAD6A5',
      s: '#FAD6A5',
    };
    for (let r = 0; r < duoMatrix.length; r++) {
      for (let c = 0; c < duoMatrix[r].length; c++) {
        const fill = duoPal[duoMatrix[r][c]];
        if (fill) px.push({ x: 47 + c, y: 3 + r, fill });
      }
    }

    const scriptRows = [
      '01111110000000000011000000000000110000000000000000000000000000000000',
      '01100011000000000011000000000000000000000000000000000000000000000000',
      '01100011001111100111011011101100110011111011001100111101111110000000',
      '01111110011000110110110011100011011001111001101101100011000011000000',
      '01101100011000110110110011000011011001111001101101111100001100000000',
      '01100110011000110110110011000011001111111001101101100000011000000000',
      '11100011101111100011110011000011000001101111100111111011111100000000',
      '00000000000000000000000000000000001111000000000000000000000000000000',
    ];
    for (let r = 0; r < scriptRows.length; r++) {
      for (let c = 0; c < scriptRows[r].length; c++) {
        if (scriptRows[r][c] === '1') {
          px.push({ x: 13 + c, y: 23 + r, fill: '#FFFFFF' });
        }
      }
    }

    const microFont: Record<string, string[]> = {
      G: ['111', '100', '101', '111'],
      O: ['111', '101', '101', '111'],
      D: ['110', '101', '101', '110'],
      M: ['101', '111', '101', '101'],
      F: ['111', '110', '100', '100'],
      E: ['111', '110', '100', '111'],
      S: ['111', '100', '011', '111'],
      T: ['111', '010', '010', '010'],
      '1': ['010', '110', '010', '111'],
      '2': ['111', '001', '110', '111'],
      '3': ['111', '011', '001', '111'],
      '4': ['101', '101', '111', '001'],
      '5': ['111', '110', '001', '111'],
      '6': ['111', '100', '111', '111'],
      '7': ['111', '001', '010', '010'],
      '8': ['111', '111', '101', '111'],
      '9': ['111', '111', '001', '111'],
      '0': ['111', '101', '101', '111'],
      ' ': ['00', '00', '00', '00'],
    };

    function pushMicroText(str: string, startX: number, startY: number) {
      let cursor = startX;
      for (let i = 0; i < str.length; i++) {
        const g = microFont[str[i]] || microFont[' '];
        const gw = g[0].length;
        for (let r = 0; r < 4; r++) {
          for (let c = 0; c < gw; c++) {
            if (g[r][c] === '1') {
              px.push({ x: cursor + c, y: startY + r, fill: '#1D1B1A' });
            }
          }
        }
        cursor += gw + 1;
      }
    }

    pushMicroText('GOOD MOOD FOOD', 17, 36);
    pushMicroText(`EST ${cleanYear}`, 56, 36);

    // Flatten pixel grid to latest color per (x,y) so overlapped pixels don't duplicate geometry
    const gridMap = new Map<string, { x: number; y: number; fill: string }>();
    for (let i = 0; i < px.length; i++) {
      const p = px[i];
      gridMap.set(`${p.x},${p.y}`, p);
    }

    return packPixelsToColorPaths(Array.from(gridMap.values()), 1, 1);
  }, [cleanYear]);

  const totalW = W * scale;
  const totalH = H * scale;

  return (
    <svg
      className="official-emblem-svg"
      width={totalW}
      height={totalH}
      viewBox={`0 0 ${W} ${H}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label={`Logotipo Oficial Dos Rodríguez — Good Mood Food Est. ${estYear}`}
    >
      {paths.map((p, i) => (
        <path key={i} d={p.d} fill={p.fill} />
      ))}
    </svg>
  );
});

const SPRITE_PAL: Record<string, string | null> = {
  '.': null,
  K: '#1D1B1A',
  B: '#E89D3C',
  H: '#F5D08A',
  M: '#6B2D1A',
  C: '#F5C242',
  L: '#2BA676',
  T: '#D4322B',
  W: '#FFFFFF',
  P: '#8E6CEF',
  A: '#7DC95E',
};

const FOOD_SPRITES: Record<MenuSprite, string[]> = {
  classic: [
    '....KKKKKKKK....',
    '..KKBBBBBBBBKK..',
    '.KBBBHBBBBHBBBK.',
    'KBBBBBBBBBBBBBBK',
    'KKKKKKKKKKKKKKKK',
    '.KPPPPPPPPPPPPK.',
    'KCCCCCCCCCCCCCCK',
    'KMMMMMMMMMMMMMMK',
    'KLLLLLLLLLLLLLLK',
    'KKKKKKKKKKKKKKKK',
    '.KBBBBBBBBBBBBK.',
    '..KKKKKKKKKKKK..',
  ],
  gran: [
    '....KKKKKKKK....',
    '..KKBBBBBBBBKK..',
    '.KBBBHBBBBHBBBK.',
    'KBBBBBBBBBBBBBBK',
    'KKKKKKKKKKKKKKKK',
    'KCCCCCCCCCCCCCCK',
    'KMMMMMMMMMMMMMMK',
    'KCCCCCCCCCCCCCCK',
    'KMMMMMMMMMMMMMMK',
    'KLLLLLLLLLLLLLLK',
    'KKKKKKKKKKKKKKKK',
    '.KBBBBBBBBBBBBK.',
  ],
  bacon: [
    '....KKKKKKKK....',
    '..KKBBBBBBBBKK..',
    '.KBBBHBBBBHBBBK.',
    'KBBBBBBBBBBBBBBK',
    'KKKKKKKKKKKKKKKK',
    'KTWTWTWTWTWTWTWK',
    'KCCCCCCCCCCCCCCK',
    'KMMMMMMMMMMMMMMK',
    'KLLLLLLLLLLLLLLK',
    'KKKKKKKKKKKKKKKK',
    '.KBBBBBBBBBBBBK.',
    '..KKKKKKKKKKKK..',
  ],
  especial: [
    '....KKKKKKKK....',
    '..KKBBBBBBBBKK..',
    '.KBBBHBBBBHBBBK.',
    'KBBBBBBBBBBBBBBK',
    'KKKKKKKKKKKKKKKK',
    'KAAAAAAAAAAAAAAK',
    'KTTTTTTTTTTTTTTK',
    'KWWWWWWWWWWWWWWK',
    'KMMMMMMMMMMMMMMK',
    'KKKKKKKKKKKKKKKK',
    '.KBBBBBBBBBBBBK.',
    '..KKKKKKKKKKKK..',
  ],
  chicken: [
    '....KKKKKKKK....',
    '..KKBBBBBBBBKK..',
    '.KBBBHBBBBHBBBK.',
    'KBBBBBBBBBBBBBBK',
    'KKKKKKKKKKKKKKKK',
    'KPPPPWWWWPPPPWWK',
    'KCCCCCCCCCCCCCCK',
    'KTTTTTTTTTTTTTTK',
    'KLLLLLLLLLLLLLLK',
    'KKKKKKKKKKKKKKKK',
    '.KBBBBBBBBBBBBK.',
    '..KKKKKKKKKKKK..',
  ],
  fries: [
    '....KK.KK.KK....',
    '...KCCKCCKCCK...',
    '..KCCCKCCKCCCK..',
    '..KCCCKCCKCCCK..',
    '.KKKKKKKKKKKKKK.',
    '.KTTTTTTTTTTTTK.',
    '.KTTWWWWWWWWTTK.',
    '.KTTWRRRRRRWTTK.',
    '.KTTWWWWWWWWTTK.',
    '..KTTTTTTTTTTK..',
    '..KTTTTTTTTTTK..',
    '...KKKKKKKKKK...',
  ],
  extra: [
    '....KKKKKKKK....',
    '..KKCCCCCCCCKK..',
    '.KCCWWWWWWWWCCK.',
    '.KCWWTTTTTTWWCK.',
    '.KCWTTTTTTTTWCK.',
    '.KCWWTTTTTTWWCK.',
    '..KKCCCCCCCCKK..',
    '....KKKKKKKK....',
  ],
  drink: [
    '......KKKK......',
    '......KWWK......',
    '....KKKKKKKK....',
    '....KTTTTTTK....',
    '....KTWWWWWT....',
    '....KTTTTTTK....',
    '....KTTTTTTK....',
    '....KTTTTTTK....',
    '....KTTTTTTK....',
    '....KKKKKKKK....',
  ],
};

const FOOD_SPRITE_PATHS: Record<MenuSprite, Array<{ fill: string; d: string }>> = Object.fromEntries(
  (Object.keys(FOOD_SPRITES) as MenuSprite[]).map((spriteKey) => {
    const rows = FOOD_SPRITES[spriteKey];
    const px: Array<{ x: number; y: number; fill: string }> = [];
    for (let y = 0; y < rows.length; y++) {
      for (let x = 0; x < rows[y].length; x++) {
        const color = SPRITE_PAL[rows[y][x]];
        if (color) px.push({ x, y: y + 2, fill: color });
      }
    }
    return [spriteKey, packPixelsToColorPaths(px, 4, 4)];
  })
) as Record<MenuSprite, Array<{ fill: string; d: string }>>;

export const FoodSpriteSvg: React.FC<{ type: MenuSprite; size?: number }> = React.memo(({
  type,
  size = 68,
}) => {
  const paths = FOOD_SPRITE_PATHS[type] || FOOD_SPRITE_PATHS.classic;
  return (
    <svg
      className="burger-sprite"
      viewBox="0 0 64 64"
      width={size}
      height={size}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {paths.map((p, i) => (
        <path key={i} d={p.d} fill={p.fill} />
      ))}
    </svg>
  );
});

export const CapacityGridSvg: React.FC<{
  booked: number;
  capacity: number;
  fillColor: string;
}> = React.memo(({ booked, capacity, fillColor }) => {
  const totalCells = 10;
  const filledCells = Math.min(totalCells, Math.round((booked / Math.max(1, capacity)) * totalCells));
  return (
    <svg
      viewBox="0 0 110 10"
      width="110"
      height="10"
      shapeRendering="crispEdges"
      role="img"
      aria-label={`Aforo ${booked} de ${capacity}`}
    >
      {Array.from({ length: totalCells }).map((_, i) => (
        <rect
          key={i}
          x={i * 11}
          y="0"
          width="9"
          height="9"
          fill={i < filledCells ? fillColor : '#FFFFFF'}
          stroke="#1D1B1A"
          strokeWidth="1"
        />
      ))}
    </svg>
  );
});

export const MarqueeBulbStrip: React.FC<{
  count?: number;
  orientation?: 'horizontal' | 'vertical';
  phaseOffset?: number;
}> = React.memo(({ count = 14, orientation = 'horizontal', phaseOffset = 0 }) => {
  return (
    <div
      className={`marquee-bulb-strip ${orientation === 'vertical' ? 'vertical' : 'horizontal'}`}
      aria-hidden="true"
    >
      {Array.from({ length: count }).map((_, idx) => {
        const phase = (idx + phaseOffset) % 3;
        return (
          <span key={idx} className={`marquee-bulb phase-${phase}`}>
            <span className="marquee-bulb-glass" />
          </span>
        );
      })}
    </div>
  );
});

export const TheaterNeonCrownSvg: React.FC = React.memo(() => (
  <svg
    className="theater-neon-crown-svg"
    viewBox="0 0 640 120"
    width="100%"
    height="120"
    preserveAspectRatio="xMidYMax meet"
    aria-hidden="true"
  >
    {/* Lattice marquee crown grill */}
    <rect x="64" y="54" width="512" height="66" fill="#1C1412" stroke="#1D1B1A" strokeWidth="2" />
    <path
      d="M74 64h492M74 78h492M74 92h492M74 106h492M110 54v66M150 54v66M190 54v66M230 54v66M270 54v66M370 54v66M410 54v66M450 54v66M490 54v66M530 54v66"
      stroke="#382824"
      strokeWidth="1.5"
    />

    {/* Left & Right Art-Deco stepped neon wings */}
    <path
      d="M44 114H158C164 84 205 64 258 64"
      fill="none"
      stroke="#D4322B"
      strokeWidth="6"
    />
    <path
      d="M58 102H150C160 76 196 58 248 54"
      fill="none"
      stroke="#FF8552"
      strokeWidth="3"
    />
    <path
      d="M78 88H146C162 66 198 48 244 44"
      fill="none"
      stroke="#FFD452"
      strokeWidth="3"
    />

    <path
      d="M596 114H482C476 84 435 64 382 64"
      fill="none"
      stroke="#D4322B"
      strokeWidth="6"
    />
    <path
      d="M582 102H490C480 76 444 58 392 54"
      fill="none"
      stroke="#FF8552"
      strokeWidth="3"
    />
    <path
      d="M562 88H494C478 66 442 48 396 44"
      fill="none"
      stroke="#FFD452"
      strokeWidth="3"
    />

    {/* Center glowing Art-Deco sunburst arch */}
    <path
      d="M214 114A106 72 0 0 1 426 114"
      fill="#261916"
      stroke="#36E2C0"
      strokeWidth="4"
    />
    <path
      d="M234 114A86 58 0 0 1 406 114"
      fill="none"
      stroke="#FFF3B0"
      strokeWidth="3"
    />
    <path
      d="M254 114A66 44 0 0 1 386 114"
      fill="none"
      stroke="#D4322B"
      strokeWidth="4"
    />

    {/* Central marquee tower fin */}
    <rect x="296" y="10" width="48" height="108" fill="#1F1513" stroke="#1D1B1A" strokeWidth="2" />
    <rect x="304" y="16" width="8" height="96" fill="#D4322B" />
    <rect x="316" y="8" width="8" height="104" fill="#FFF7CC" />
    <rect x="328" y="16" width="8" height="96" fill="#E89D3C" />

    {/* Side vertical Art-Deco neon fins */}
    <rect x="44" y="54" width="22" height="66" fill="#1F1513" stroke="#1D1B1A" strokeWidth="2" />
    <rect x="50" y="60" width="4" height="54" fill="#FFF7CC" />
    <rect x="57" y="60" width="4" height="54" fill="#36E2C0" />

    <rect x="574" y="54" width="22" height="66" fill="#1F1513" stroke="#1D1B1A" strokeWidth="2" />
    <rect x="580" y="60" width="4" height="54" fill="#36E2C0" />
    <rect x="587" y="60" width="4" height="54" fill="#FFF7CC" />
  </svg>
));


