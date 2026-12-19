import type { DioramaParticle, SeasonId, TimeOfDay } from './types';
import { pad2 } from './storage';

/**
 * Japanese Rural 16-Bit Pixel Diorama Renderer (160x112 logical pixels)
 * - Warm earthy brown outline (#3B261C)
 * - Layered puffy pixel tree canopies with 4-tone shading
 * - Diagonal garden staircase, white picket fence, warm dirt clearing
 * - Animated Shiba Inu + Baby Seal (Bé Hải Cẩu) with seasonal props
 * - Real-time Sun/Moon HUD clock widget in the top-right corner
 */

export const DIORAMA_W = 160;
export const DIORAMA_H = 112;

const INK = '#3B261C';

function px(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, col: string): void {
  g.fillStyle = col;
  g.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
}

function drawPixelDisc(g: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  const ir = Math.floor(r);
  const icx = Math.floor(cx);
  const icy = Math.floor(cy);
  for (let dy = -ir; dy <= ir; dy++) {
    const span = Math.floor(Math.sqrt(Math.max(0, r * r - dy * dy)));
    g.fillRect(icx - span, icy + dy, span * 2 + 1, 1);
  }
}

function drawPuffyTree(
  g: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  colors: [string, string, string, string]
): void {
  px(g, cx - 3, cy + r - 3, 6, 10, '#6B4226');
  px(g, cx - 2, cy + r - 3, 2, 10, '#8B5A2B');
  px(g, cx - 4, cy + r - 3, 1, 10, INK);
  px(g, cx + 3, cy + r - 3, 1, 10, INK);

  const blobs: Array<[number, number, number]> = [
    [cx, cy - 3, r],
    [cx - r + 3, cy + 1, Math.max(5, r - 3)],
    [cx + r - 3, cy + 1, Math.max(5, r - 3)],
    [cx - 3, cy - r + 4, Math.max(4, r - 4)],
    [cx + 4, cy - r + 5, Math.max(4, r - 4)]
  ];

  g.fillStyle = INK;
  for (const [bx, by, br] of blobs) drawPixelDisc(g, bx, by, br + 1);
  g.fillStyle = colors[0];
  for (const [bx, by, br] of blobs) drawPixelDisc(g, bx, by, br);
  g.fillStyle = colors[1];
  for (const [bx, by, br] of blobs) drawPixelDisc(g, bx, by - 1.5, Math.max(2, br - 1.5));

  g.fillStyle = colors[2];
  drawPixelDisc(g, cx - 2, cy - 4, Math.max(3, r - 3));
  drawPixelDisc(g, cx - r + 4, cy - 1, Math.max(2, r - 5));
  drawPixelDisc(g, cx + r - 5, cy - 2, Math.max(2, r - 5));

  px(g, cx - 5, cy - r + 2, 4, 2, colors[3]);
  px(g, cx + 1, cy - r + 3, 3, 2, colors[3]);
  px(g, cx - r + 3, cy - 3, 3, 2, colors[3]);
}

function drawPineTree(g: CanvasRenderingContext2D, cx: number, topY: number, snowy: boolean): void {
  px(g, cx - 2, topY + 20, 5, 6, '#5A3825');
  const tiers = [
    { y: topY, w: 3 },
    { y: topY + 4, w: 6 },
    { y: topY + 9, w: 9 },
    { y: topY + 14, w: 12 }
  ];
  for (const t of tiers) {
    for (let row = 0; row < 6; row++) {
      const hw = Math.max(1, Math.floor((t.w * (row + 2)) / 7));
      px(g, cx - hw - 1, t.y + row, hw * 2 + 3, 1, INK);
      const col = snowy && row < 3
        ? (row === 0 ? '#FFFFFF' : '#E3F2FD')
        : (row < 2 ? '#5A9A44' : (row < 4 ? '#3E7A32' : '#285422'));
      px(g, cx - hw, t.y + row, hw * 2 + 1, 1, col);
    }
  }
}

function drawGardenStairs(g: CanvasRenderingContext2D, snowy: boolean): void {
  for (let i = 0; i < 6; i++) {
    const sx = 6 + i * 7;
    const sy = 2 + i * 5;
    px(g, sx - 1, sy - 1, 18, 6, INK);
    px(g, sx, sy, 16, 4, snowy ? '#D7E6F2' : '#B7A795');
    px(g, sx, sy, 16, 1, snowy ? '#FFFFFF' : '#D5C7B6');
    px(g, sx, sy + 3, 16, 1, '#7A6858');
    px(g, sx - 1, sy - 4, 2, 5, '#6B4226');
    px(g, sx + 16, sy - 4, 2, 5, '#6B4226');
  }
}

function drawWoodenFence(g: CanvasRenderingContext2D, season: SeasonId, tick: number, isNight: boolean): void {
  const fy = 56;
  px(g, 18, fy + 2, 124, 3, INK);
  px(g, 19, fy + 3, 122, 1, '#F3ECE0');
  px(g, 18, fy + 7, 124, 3, INK);
  px(g, 19, fy + 8, 122, 1, '#DFD3BE');

  for (let x = 22; x <= 138; x += 14) {
    px(g, x - 1, fy - 1, 5, 13, INK);
    px(g, x, fy, 3, 11, '#F7F1E5');
    px(g, x + 2, fy + 1, 1, 10, '#D4C5AE');
    if (season === 'winter') px(g, x, fy - 1, 3, 2, '#FFFFFF');
  }

  if (season === 'autumn') {
    for (const lx of [36, 78, 120]) {
      const glow = 0.25 + 0.12 * Math.sin(tick * 3 + lx);
      g.fillStyle = `rgba(255, 200, 87, ${glow.toFixed(2)})`;
      drawPixelDisc(g, lx + 1, fy + 7, 7);
      px(g, lx - 1, fy + 4, 5, 6, INK);
      px(g, lx, fy + 5, 3, 4, '#F59E0B');
      px(g, lx + 1, fy + 6, 1, 2, '#FFF3A1');
    }
  } else if (season === 'winter') {
    const bulbs = [29, 43, 57, 71, 85, 99, 113, 127];
    bulbs.forEach((bx, idx) => {
      const lit = Math.sin(tick * 2.6 + idx * 0.9) > -0.25;
      if (lit || isNight) {
        g.fillStyle = 'rgba(252, 211, 77, 0.34)';
        drawPixelDisc(g, bx, fy + 5, 4);
      }
      px(g, bx - 1, fy + 4, 2, 2, lit ? '#FCD34D' : '#FDE68A');
    });
  }
}

function drawShibaSprite(g: CanvasRenderingContext2D, x: number, y: number, frame: number, season: SeasonId): void {
  const by = y - (frame === 1 ? 1 : 0);

  g.fillStyle = 'rgba(59, 38, 28, 0.24)';
  g.fillRect(x - 6, y + 8, 14, 2);

  // Curled wagging tail
  const tailY = frame === 1 ? by + 1 : by + 2;
  px(g, x - 9, tailY - 1, 5, 5, INK);
  px(g, x - 8, tailY, 3, 3, '#E88B38');
  px(g, x - 8, tailY, 2, 1, '#FFF6E5');

  // Plump Shiba body & paws
  px(g, x - 6, by + 1, 13, 7, INK);
  px(g, x - 5, by + 2, 11, 5, '#E88B38');
  px(g, x - 3, by + 4, 8, 3, '#FFF6E5');
  px(g, x - 5, by + 7, 3, 2, INK);
  px(g, x - 4, by + 7, 2, 1, '#FFF6E5');
  px(g, x + 3, by + 7, 3, 2, INK);
  px(g, x + 3, by + 7, 2, 1, '#FFF6E5');

  // Round head + pointy ears
  px(g, x - 4, by - 7, 13, 9, INK);
  px(g, x - 4, by - 9, 3, 3, INK);
  px(g, x - 3, by - 8, 1, 2, '#D97228');
  px(g, x + 6, by - 9, 3, 3, INK);
  px(g, x + 7, by - 8, 1, 2, '#D97228');

  px(g, x - 3, by - 6, 11, 4, '#F09641');
  px(g, x - 3, by - 2, 11, 3, '#FFF6E5');
  px(g, x + 1, by - 3, 4, 2, '#FFF6E5');
  px(g, x - 1, by - 3, 1, 1, INK);
  px(g, x + 5, by - 3, 1, 1, INK);
  px(g, x + 2, by - 2, 2, 1, INK);

  if (season === 'summer') {
    px(g, x + 2, by - 1, 2, 2, '#FF7A99');
  } else {
    px(g, x - 2, by - 2, 1, 1, '#FF9EB5');
    px(g, x + 6, by - 2, 1, 1, '#FF9EB5');
  }

  if (season === 'spring') {
    const bubY = by - 20;
    px(g, x - 2, bubY, 9, 8, INK);
    px(g, x - 1, bubY + 1, 7, 6, '#FFFFFF');
    px(g, x + 2, bubY + 8, 2, 1, INK);
    px(g, x + 1, bubY + 2, 3, 3, '#FF9EB5');
    px(g, x + 2, bubY + 3, 1, 1, '#FFE066');
  } else if (season === 'autumn') {
    px(g, x + 7, by - 10, 3, 3, '#E84A36');
    px(g, x + 8, by - 9, 1, 1, '#FFD447');
  } else if (season === 'winter') {
    px(g, x - 4, by + 1, 11, 2, '#E84A5F');
    px(g, x - 5, by + 2, 2, 3, '#C92A42');
    px(g, x + 2, by - 3, 1, 1, '#FFFFFF');
  }
}

function drawSealSprite(g: CanvasRenderingContext2D, x: number, y: number, frame: number, season: SeasonId, tick: number): void {
  const by = y - (frame === 1 ? 1 : 0);

  if (season === 'summer' || season === 'winter') {
    const tubY = y + 1;
    px(g, x - 12, tubY, 24, 9, INK);
    px(g, x - 11, tubY + 1, 22, 7, '#A87043');
    px(g, x - 11, tubY + 4, 22, 1, '#6B4226');
    px(g, x - 11, tubY + 1, 22, 2, '#C8955E');
    px(g, x - 10, tubY, 20, 3, season === 'winter' ? '#8BE0F5' : '#67C6E8');
    px(g, x - 7 + frame * 3, tubY + 1, 4, 1, '#FFFFFF');
  } else {
    g.fillStyle = 'rgba(59, 38, 28, 0.22)';
    g.fillRect(x - 8, y + 8, 16, 2);
  }

  const sy = by + (season === 'summer' || season === 'winter' ? -1 : 0);

  px(g, x - 8, sy - 5, 16, 12, INK);
  px(g, x - 7, sy - 6, 14, 13, INK);
  px(g, x - 7, sy - 5, 14, 11, '#EBF7FF');
  px(g, x - 6, sy - 6, 12, 2, '#FFFFFF');
  px(g, x - 7, sy + 4, 14, 2, '#B6DCF5');

  if (season !== 'summer' && season !== 'winter') {
    px(g, x - 10, sy + 2, 3, 3, INK);
    px(g, x - 9, sy + 3, 2, 1, '#CBE6FA');
    px(g, x + 7, sy + 2, 3, 3, INK);
    px(g, x + 7, sy + 3, 2, 1, '#CBE6FA');
  }

  if (season === 'winter') {
    px(g, x - 4, sy - 2, 2, 1, INK);
    px(g, x + 2, sy - 2, 2, 1, INK);
  } else {
    px(g, x - 4, sy - 2, 1, 1, INK);
    px(g, x + 3, sy - 2, 1, 1, INK);
  }
  px(g, x - 6, sy, 2, 1, '#FF9EB5');
  px(g, x + 4, sy, 2, 1, '#FF9EB5');
  px(g, x - 1, sy - 1, 2, 1, INK);
  px(g, x - 2, sy, 4, 1, '#FFFFFF');

  if (season === 'spring') {
    px(g, x - 1, sy - 6, 3, 2, '#FF9EB5');
    px(g, x, sy - 5, 1, 1, '#FFE4EE');
  } else if (season === 'autumn') {
    px(g, x - 3, sy + 3, 6, 5, INK);
    px(g, x - 2, sy + 4, 4, 3, '#FEF3C7');
    px(g, x - 2, sy + 4, 4, 1, '#76B947');
    const stShift = Math.floor(Math.sin(tick * 4) * 1.2);
    px(g, x + stShift, sy + 1, 1, 2, 'rgba(255,255,255,0.85)');
  } else if (season === 'winter') {
    px(g, x - 3, sy - 8, 6, 2, '#FFFFFF');
    px(g, x - 1, sy - 10, 3, 2, '#FF9E44');
    px(g, x, sy - 11, 1, 1, '#559430');
    const s1 = Math.floor((tick * 8) % 10);
    const s2 = Math.floor((tick * 8 + 5) % 10);
    px(g, x - 9, sy - 4 - s1, 2, 2, 'rgba(255,255,255,0.65)');
    px(g, x + 8, sy - 3 - s2, 2, 2, 'rgba(255,255,255,0.65)');
  }
}

function drawClockWidget(g: CanvasRenderingContext2D, tod: TimeOfDay, season: SeasonId): void {
  const wx = 114;
  const wy = 4;
  const ww = 42;
  const wh = 19;

  px(g, wx, wy, ww, wh, INK);
  px(g, wx + 1, wy + 1, ww - 2, wh - 2, '#C8955E');
  px(g, wx + 2, wy + 2, ww - 4, 6, tod === 'night' ? '#24345A' : (tod === 'sunset' ? '#F28B50' : '#7BCBE6'));

  if (tod === 'night') {
    px(g, wx + ww - 9, wy + 3, 3, 3, '#FFE47A');
    px(g, wx + ww - 8, wy + 3, 2, 2, '#24345A');
    px(g, wx + 8, wy + 4, 1, 1, '#FFFFFF');
    px(g, wx + 16, wy + 3, 1, 1, '#FFE47A');
  } else {
    const sunX = tod === 'sunset' ? wx + 26 : wx + 8;
    px(g, sunX, wy + 3, 4, 4, '#FFE066');
    px(g, sunX + 1, wy + 4, 2, 2, '#FFF9DB');
  }

  px(g, wx + 2, wy + 9, ww - 4, 8, '#FFF6E5');
  const now = new Date();
  const timeStr = `${pad2(now.getHours())}:${pad2(now.getMinutes())}`;
  g.fillStyle = INK;
  g.font = 'bold 7px monospace';
  g.textAlign = 'center';
  g.fillText(timeStr, wx + ww / 2, wy + 15.5);

  const dotColors: Record<SeasonId, string> = {
    spring: '#FF9EB5',
    summer: '#86C64E',
    autumn: '#E85D3F',
    winter: '#7DD3FC'
  };
  px(g, wx + 2, wy + 2, 3, 3, dotColors[season]);
}

export function createSeasonParticles(season: SeasonId, tod: TimeOfDay): DioramaParticle[] {
  const paletteMap: Record<SeasonId, string[]> = {
    spring: ['#FFD6E0', '#FFA8C0', '#FFFFFF'],
    summer: tod === 'night' || tod === 'sunset' ? ['#FEF08A', '#FDE047', '#BBF7D0'] : ['#FFFFFF', '#FEF9C3', '#D9F99D'],
    autumn: ['#E84A36', '#F59E0B', '#FFD447'],
    winter: ['#FFFFFF', '#E0F2FE', '#FCD34D']
  };
  const cols = paletteMap[season];
  const list: DioramaParticle[] = [];
  for (let i = 0; i < 18; i++) {
    list.push({
      x: Math.random() * DIORAMA_W,
      y: Math.random() * DIORAMA_H,
      vx: season === 'summer' ? (Math.random() - 0.5) * 9 : -4 - Math.random() * 8,
      vy: season === 'summer' ? -4 - Math.random() * 6 : 6 + Math.random() * 10,
      size: i % 3 === 0 ? 2 : 1,
      phase: Math.random() * Math.PI * 2,
      color: cols[i % cols.length]
    });
  }
  return list;
}

export function renderRuralDioramaFrame(
  g: CanvasRenderingContext2D,
  season: SeasonId,
  tod: TimeOfDay,
  tick: number,
  particles: DioramaParticle[],
  dt: number
): void {
  g.imageSmoothingEnabled = false;
  const frame = Math.floor(tick * 2.2) % 2;
  const isNight = tod === 'night';

  const groundPalette: Record<SeasonId, [string, string, string]> = {
    spring: ['#6BA339', '#C89252', '#B07B3E'],
    summer: ['#538F31', '#CFA059', '#B38542'],
    autumn: ['#8A8536', '#BC8044', '#9E6833'],
    winter: ['#E8F2FA', '#C7DCEB', '#A8C5DA']
  };
  const [grassCol, dirtCol, dirtShade] = groundPalette[season];
  px(g, 0, 0, DIORAMA_W, DIORAMA_H, grassCol);

  const tuftCol = season === 'winter' ? '#FFFFFF' : (season === 'autumn' ? '#B3A140' : '#85BC48');
  for (let i = 0; i < 16; i++) {
    px(g, (i * 23 + 7) % 152, (i * 19 + 11) % 104, 2, 1, tuftCol);
    px(g, (i * 23 + 8) % 152, (i * 19 + 10) % 104, 1, 1, tuftCol);
  }

  g.fillStyle = dirtCol;
  drawPixelDisc(g, 80, 74, 46);
  drawPixelDisc(g, 52, 74, 26);
  drawPixelDisc(g, 108, 74, 26);
  px(g, 42, 86, 3, 1, dirtShade);
  px(g, 92, 90, 2, 1, dirtShade);
  px(g, 74, 68, 3, 1, dirtShade);
  px(g, 122, 82, 2, 1, dirtShade);

  drawGardenStairs(g, season === 'winter');

  if (season === 'spring') {
    const sakura: [string, string, string, string] = ['#B85472', '#F48FB1', '#FFC2D4', '#FFF0F5'];
    drawPuffyTree(g, 38, 34, 14, sakura);
    drawPuffyTree(g, 74, 28, 15, sakura);
    drawPuffyTree(g, 114, 34, 14, sakura);
    drawPuffyTree(g, 148, 38, 13, sakura);
  } else if (season === 'summer') {
    const summerLeaf: [string, string, string, string] = ['#2C6226', '#4E9434', '#7AC249', '#B6E672'];
    for (const bx of [26, 34, 130, 142]) {
      px(g, bx - 1, 8, 4, 46, INK);
      px(g, bx, 8, 2, 46, '#6EBA44');
      for (let by = 14; by < 50; by += 8) px(g, bx, by, 2, 1, '#C5F28C');
    }
    drawPuffyTree(g, 56, 28, 14, summerLeaf);
    drawPuffyTree(g, 98, 28, 14, summerLeaf);
  } else if (season === 'autumn') {
    const mapleRed: [string, string, string, string] = ['#8C2626', '#D94B38', '#F27E38', '#FFD28A'];
    const ginkgoGold: [string, string, string, string] = ['#9E6519', '#E09A26', '#FFD147', '#FFF2A6'];
    drawPuffyTree(g, 38, 34, 14, mapleRed);
    drawPuffyTree(g, 76, 28, 15, ginkgoGold);
    drawPuffyTree(g, 116, 34, 14, mapleRed);
    drawPuffyTree(g, 146, 38, 12, ginkgoGold);
    px(g, 36, 78, 3, 2, '#E84A36');
    px(g, 40, 80, 2, 1, '#FFD447');
    px(g, 82, 86, 3, 2, '#F59E0B');
  } else {
    drawPineTree(g, 34, 18, true);
    drawPineTree(g, 66, 14, true);
    drawPineTree(g, 102, 16, true);
    drawPineTree(g, 136, 20, true);
  }

  drawWoodenFence(g, season, tick, isNight);

  if (season === 'spring' || season === 'summer') {
    const flowers: Array<[number, number, string]> = [
      [24, 72, '#FF85A1'],
      [31, 84, '#FFFFFF'],
      [134, 74, '#FFE066'],
      [128, 86, '#FFFFFF']
    ];
    for (const [fx, fy, fc] of flowers) {
      px(g, fx - 1, fy - 1, 5, 5, INK);
      px(g, fx, fy, 3, 3, fc);
      px(g, fx + 1, fy + 1, 1, 1, '#FACC15');
    }
  }

  drawShibaSprite(g, 56, 77, frame, season);
  drawSealSprite(g, 104, 77, frame, season, tick);

  drawPineTree(g, 10, 86, season === 'winter');
  drawPineTree(g, 150, 86, season === 'winter');

  if (tod === 'sunset') {
    g.fillStyle = 'rgba(255, 132, 64, 0.16)';
    g.fillRect(0, 0, DIORAMA_W, DIORAMA_H);
  } else if (tod === 'night') {
    g.fillStyle = 'rgba(18, 24, 56, 0.34)';
    g.fillRect(0, 0, DIORAMA_W, DIORAMA_H);
    const halo = g.createRadialGradient(80, 76, 8, 80, 76, 56);
    halo.addColorStop(0, 'rgba(255, 220, 128, 0.22)');
    halo.addColorStop(1, 'rgba(255, 220, 128, 0)');
    g.fillStyle = halo;
    g.fillRect(0, 0, DIORAMA_W, DIORAMA_H);
  }

  for (const p of particles) {
    p.x += (p.vx + Math.sin(tick * 2 + p.phase) * 4) * dt;
    p.y += p.vy * dt;
    if (p.y > DIORAMA_H + 3) { p.y = -2; p.x = Math.random() * DIORAMA_W; }
    if (p.y < -3) { p.y = DIORAMA_H + 2; p.x = Math.random() * DIORAMA_W; }
    if (p.x < -3) p.x = DIORAMA_W + 2;
    if (p.x > DIORAMA_W + 3) p.x = -2;

    if (season === 'summer' && (tod === 'night' || tod === 'sunset')) {
      const a = 0.45 + 0.55 * Math.abs(Math.sin(tick * 3.2 + p.phase));
      g.fillStyle = `rgba(254, 240, 138, ${(a * 0.45).toFixed(2)})`;
      g.fillRect(Math.floor(p.x) - 1, Math.floor(p.y) - 1, 4, 4);
      px(g, p.x, p.y, 2, 2, '#FEF08A');
    } else {
      px(g, p.x, p.y, p.size, p.size, p.color);
    }
  }

  drawClockWidget(g, tod, season);
}
