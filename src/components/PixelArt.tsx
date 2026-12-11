import React from 'react';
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
}> = ({ lines, cellH = 4, fill = 'currentColor', className }) => {
  const arr = Array.isArray(lines) ? lines : [lines];
  const layout = layoutGlyphLines(arr, BITMAP_GLYPHS_BOLD, 2);
  const vbW = layout.cols * 5;
  const vbH = layout.rows * 4;

  const rowMap = new Map<number, number[]>();
  for (const cell of layout.cells) {
    const existing = rowMap.get(cell.y);
    if (existing) existing.push(cell.x);
    else rowMap.set(cell.y, [cell.x]);
  }

  const rects: Array<{ x: number; y: number; w: number }> = [];
  rowMap.forEach((xs, y) => {
    xs.sort((a, b) => a - b);
    let start = xs[0];
    let prev = xs[0];
    for (let k = 1; k <= xs.length; k++) {
      if (k < xs.length && xs[k] === prev + 1) {
        prev = xs[k];
      } else {
        rects.push({ x: start * 5, y: y * 4, w: (prev - start + 1) * 5 });
        if (k < xs.length) {
          start = xs[k];
          prev = xs[k];
        }
      }
    }
  });

  const w = layout.cols * cellH * 1.25;
  const h = layout.rows * cellH;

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
      {rects.map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width={r.w} height="4.04" />
      ))}
    </svg>
  );
};

const PIXEL_ICONS: Record<string, string[]> = {
  plus: ['..#..', '..#..', '#####', '..#..', '..#..'],
  minus: ['.....', '.....', '#####', '.....', '.....'],
  check: ['....#', '...#.', '#.#..', '.#...', '.....'],
  'arrow-right': ['..#..', '...#.', '#####', '...#.', '..#..'],
  'tri-up': ['..#..', '.###.', '#####', '.....', '.....'],
  'tri-down': ['.....', '.....', '#####', '.###.', '..#..'],
};

export type PixelIconName = 'plus' | 'minus' | 'check' | 'arrow-right' | 'tri-up' | 'tri-down';

export const PixelIconSvg: React.FC<{
  name: PixelIconName;
  size?: number;
  fill?: string;
}> = ({ name, size = 11, fill = 'currentColor' }) => {
  const rows = PIXEL_ICONS[name] || PIXEL_ICONS.plus;
  const rects: Array<{ x: number; y: number }> = [];
  for (let y = 0; y < 5; y++) {
    for (let x = 0; x < 5; x++) {
      if (rows[y][x] === '#') rects.push({ x, y });
    }
  }
  return (
    <svg
      viewBox="0 0 5 5"
      width={size}
      height={size}
      shapeRendering="crispEdges"
      fill={fill}
      aria-hidden="true"
    >
      {rects.map((r, idx) => (
        <rect key={idx} x={r.x} y={r.y} width="1" height="1" />
      ))}
    </svg>
  );
};

export const PixelStarSvg: React.FC<{ color?: string; size?: number }> = ({
  color = '#E89D3C',
  size = 16,
}) => {
  const grid = ['...#...', '...#...', '..###..', '#######', '..###..', '...#...', '...#...'];
  const rects: Array<{ x: number; y: number }> = [];
  for (let y = 0; y < 7; y++) {
    for (let x = 0; x < 7; x++) {
      if (grid[y][x] === '#') rects.push({ x, y });
    }
  }
  return (
    <svg viewBox="0 0 7 7" width={size} height={size} fill={color} shapeRendering="crispEdges" aria-hidden="true">
      {rects.map((r, idx) => (
        <rect key={idx} x={r.x} y={r.y} width="1" height="1" />
      ))}
    </svg>
  );
};

export const FoamHandSvg: React.FC = () => {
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
  const rects: Array<{ x: number; y: number; fill: string }> = [];
  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      const c = pal[grid[y][x]];
      if (c) rects.push({ x: x * 4, y: y * 4, fill: c });
    }
  }
  return (
    <svg viewBox="0 0 40 48" width="40" height="48" shapeRendering="crispEdges" aria-label="Mano #1 Dos Rodríguez">
      {rects.map((r, idx) => (
        <rect key={idx} x={r.x} y={r.y} width="4" height="4" fill={r.fill} />
      ))}
    </svg>
  );
};

export const CheckerboardBandSvg: React.FC = () => {
  const cols = 60;
  return (
    <div className="checker-band" aria-hidden="true">
      <svg viewBox={`0 0 ${cols} 2`} width="100%" height="20" preserveAspectRatio="none" shapeRendering="crispEdges">
        {Array.from({ length: cols }).map((_, x) => (
          <React.Fragment key={x}>
            <rect x={x} y="0" width="1" height="1" fill={x % 2 === 0 ? '#1D1B1A' : '#FFFFFF'} />
            <rect x={x} y="1" width="1" height="1" fill={x % 2 === 0 ? '#FFFFFF' : '#1D1B1A'} />
          </React.Fragment>
        ))}
      </svg>
    </div>
  );
};

export const PixelWeaveSvg: React.FC<{
  type?: 'tartan' | 'cross';
  colors?: string[];
}> = ({ type = 'tartan', colors = ['#D4322B', '#E89D3C', '#FFFFFF', '#1D1B1A'] }) => {
  const W = 20;
  const H = 12;
  const S = 6;
  const rects: Array<{ x: number; y: number; fill: string }> = [];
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
      rects.push({ x: x * S, y: y * S, fill: colors[idx] });
    }
  }
  return (
    <svg
      viewBox={`0 0 ${W * S} ${H * S}`}
      width={W * S}
      height={H * S}
      style={{ border: '2px solid #1D1B1A', display: 'block' }}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {rects.map((r, idx) => (
        <rect key={idx} x={r.x} y={r.y} width={S} height={S} fill={r.fill} />
      ))}
    </svg>
  );
};

export const OfficialEmblemSvg: React.FC<{ scale?: number; estYear?: string }> = ({
  scale = 3,
  estYear = '1990',
}) => {
  const W = 96;
  const H = 50;
  const cx = (W - 1) / 2;
  const cy = (H - 1) / 2;
  const rx = 46.5;
  const ry = 23.5;

  const rects: Array<{ x: number; y: number; fill: string }> = [];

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
      if (fill) rects.push({ x: x * scale, y: y * scale, fill });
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
          rects.push({ x: (gx + c) * scale, y: (gy + r) * scale, fill: '#FFFFFF' });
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
      if (fill) rects.push({ x: (47 + c) * scale, y: (3 + r) * scale, fill });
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
        rects.push({ x: (13 + c) * scale, y: (23 + r) * scale, fill: '#FFFFFF' });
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
            rects.push({ x: (cursor + c) * scale, y: (startY + r) * scale, fill: '#1D1B1A' });
          }
        }
      }
      cursor += gw + 1;
    }
  }

  pushMicroText('GOOD MOOD FOOD', 17, 36);
  pushMicroText(`EST ${estYear.replace(/[^0-9]/g, '').slice(0, 4) || '1990'}`, 56, 36);

  const totalW = W * scale;
  const totalH = H * scale;

  return (
    <svg
      className="official-emblem-svg"
      width={totalW}
      height={totalH}
      viewBox={`0 0 ${totalW} ${totalH}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label={`Logotipo Oficial Dos Rodríguez — Good Mood Food Est. ${estYear}`}
    >
      {rects.map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width={scale} height={scale} fill={r.fill} />
      ))}
    </svg>
  );
};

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

export const FoodSpriteSvg: React.FC<{ type: MenuSprite; size?: number }> = ({
  type,
  size = 68,
}) => {
  const rows = FOOD_SPRITES[type] || FOOD_SPRITES.classic;
  const rects: Array<{ x: number; y: number; fill: string }> = [];
  for (let y = 0; y < rows.length; y++) {
    for (let x = 0; x < rows[y].length; x++) {
      const color = SPRITE_PAL[rows[y][x]];
      if (color) rects.push({ x: x * 4, y: y * 4 + 8, fill: color });
    }
  }
  return (
    <svg
      className="burger-sprite"
      viewBox="0 0 64 64"
      width={size}
      height={size}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {rects.map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width="4" height="4" fill={r.fill} />
      ))}
    </svg>
  );
};

export const CapacityGridSvg: React.FC<{
  booked: number;
  capacity: number;
  fillColor: string;
}> = ({ booked, capacity, fillColor }) => {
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
};
