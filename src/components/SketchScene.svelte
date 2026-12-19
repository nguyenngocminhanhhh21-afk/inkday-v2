<script lang="ts">
  type Season = 'spring' | 'summer' | 'autumn' | 'winter';
  type TimeOfDay = 'day' | 'dusk' | 'night';

  interface Props {
    season?: Season;
    timeOfDay?: TimeOfDay;
    hour?: number;
  }

  interface Particle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    size: number;
    angle: number;
    spin: number;
    phase: number;
    alpha: number;
    depth: number;
    color: string;
    kind: 'petal' | 'maple' | 'bamboo' | 'firefly' | 'snow' | 'steam' | 'sparkle' | 'sunmote';
    originX?: number;
    originY?: number;
  }

  let {
    season = 'spring',
    timeOfDay,
    hour = new Date().getHours(),
  }: Props = $props();

  const phase = $derived<TimeOfDay>(
    timeOfDay ?? (hour >= 19 || hour < 6 ? 'night' : hour >= 16 ? 'dusk' : 'day')
  );

  const baseUrl = import.meta.env.BASE_URL.endsWith('/')
    ? import.meta.env.BASE_URL
    : `${import.meta.env.BASE_URL}/`;

 let usePngFallback = $state(false);
const imgSrc = $derived(`${baseUrl}seasons/${season}.${usePngFallback ? 'png' : 'gif'}`);

  const seasonLabel: Record<Season, string> = {
    spring: 'Xuân Anh Đào',
    summer: 'Hạ Rừng Tre',
    autumn: 'Thu Lá Phong',
    winter: 'Đông Tuyết Trắng',
  };

  let canvasEl = $state<HTMLCanvasElement | null>(null);
  let imgFailed = $state(false);
  let tiltX = $state(0);
  let tiltY = $state(0);

  $effect(() => {
    void season;
    usePngFallback = false;
    imgFailed = false;
  });

  function handlePointerMove(e: PointerEvent) {
    const el = e.currentTarget as HTMLElement;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    tiltX = Math.max(-1, Math.min(1, nx));
    tiltY = Math.max(-1, Math.min(1, ny));
  }

  function handlePointerLeave() {
    tiltX = 0;
    tiltY = 0;
  }

  $effect(() => {
    const canvas = canvasEl;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const currentSeason = season;
    const currentPhase = phase;
    const W = 640;
    const H = 360;
    canvas.width = W;
    canvas.height = H;

    const rand = (min: number, max: number) => min + Math.random() * (max - min);

    const drawFourPointStar = (x: number, y: number, r: number, alpha: number, color: string) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const rad = i % 2 === 0 ? r : r * 0.28;
        const a = (i * Math.PI) / 4;
        if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const drawGlow = (x: number, y: number, r: number, rgbaInner: string, rgbaOuter: string) => {
      const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, rgbaInner);
      grad.addColorStop(1, rgbaOuter);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    };

    const makeParticles = (): Particle[] => {
      const list: Particle[] = [];

      if (currentSeason === 'spring') {
        const colors = ['#FBCFE8', '#F9A8D4', '#FFF1F2', '#F472B6'];
        for (let i = 0; i < 38; i++) {
          const near = i % 5 === 0;
          list.push({
            x: rand(0, W),
            y: rand(0, H),
            vx: near ? rand(-48, -24) : rand(-28, -10),
            vy: near ? rand(26, 46) : rand(16, 32),
            size: near ? rand(7.5, 11) : rand(3.8, 6.5),
            angle: rand(0, Math.PI * 2),
            spin: rand(-3.2, 3.2),
            phase: rand(0, Math.PI * 2),
            alpha: near ? rand(0.45, 0.72) : rand(0.75, 0.96),
            depth: near ? 1.4 : 1,
            color: colors[i % colors.length],
            kind: 'petal',
          });
        }
        for (let i = 0; i < 14; i++) {
          list.push({
            x: rand(20, W - 20),
            y: rand(20, H - 30),
            vx: rand(-5, 5),
            vy: rand(-10, -4),
            size: rand(2.5, 5),
            angle: 0,
            spin: 0,
            phase: rand(0, Math.PI * 2),
            alpha: rand(0.35, 0.7),
            depth: 1,
            color: '#FFFBEB',
            kind: 'sunmote',
          });
        }
      } else if (currentSeason === 'summer') {
        // Lấp lánh mặt nước trong chậu gỗ Bé Hải Cẩu
        for (let i = 0; i < 9; i++) {
          list.push({
            x: rand(W * 0.49, W * 0.71),
            y: rand(H * 0.72, H * 0.8),
            vx: 0,
            vy: 0,
            size: rand(3.5, 6.5),
            angle: 0,
            spin: 0,
            phase: rand(0, Math.PI * 2),
            alpha: rand(0.55, 0.95),
            depth: 1,
            color: '#E0F2FE',
            kind: 'sparkle',
          });
        }

        if (currentPhase === 'day') {
          for (let i = 0; i < 12; i++) {
            list.push({
              x: rand(0, W),
              y: rand(0, H),
              vx: rand(-32, -12),
              vy: rand(14, 28),
              size: rand(5, 8.5),
              angle: rand(0, Math.PI * 2),
              spin: rand(-2.2, 2.2),
              phase: rand(0, Math.PI * 2),
              alpha: rand(0.65, 0.9),
              depth: 1,
              color: i % 2 === 0 ? '#65A30D' : '#84CC16',
              kind: 'bamboo',
            });
          }
          for (let i = 0; i < 20; i++) {
            list.push({
              x: rand(0, W),
              y: rand(0, H),
              vx: rand(-8, 10),
              vy: rand(-12, 6),
              size: rand(2, 4.5),
              angle: 0,
              spin: 0,
              phase: rand(0, Math.PI * 2),
              alpha: rand(0.4, 0.8),
              depth: 1,
              color: '#FEF9C3',
              kind: 'sunmote',
            });
          }
        } else {
          for (let i = 0; i < 34; i++) {
            list.push({
              x: rand(18, W - 18),
              y: rand(28, H - 18),
              vx: rand(-16, 16),
              vy: rand(-14, 14),
              size: rand(2.6, 5.2),
              angle: 0,
              spin: 0,
              phase: rand(0, Math.PI * 2),
              alpha: rand(0.6, 1),
              depth: 1,
              color: '#FDE047',
              kind: 'firefly',
            });
          }
        }
      } else if (currentSeason === 'autumn') {
        const colors = ['#DC2626', '#EA580C', '#D97706', '#F59E0B', '#B91C1C'];
        for (let i = 0; i < 34; i++) {
          const near = i % 5 === 0;
          list.push({
            x: rand(0, W),
            y: rand(0, H),
            vx: near ? rand(-55, -26) : rand(-34, -14),
            vy: near ? rand(28, 50) : rand(18, 36),
            size: near ? rand(8, 11.5) : rand(4.5, 7.5),
            angle: rand(0, Math.PI * 2),
            spin: rand(-3.5, 3.5),
            phase: rand(0, Math.PI * 2),
            alpha: near ? rand(0.55, 0.8) : rand(0.8, 0.96),
            depth: near ? 1.4 : 1,
            color: colors[i % colors.length],
            kind: 'maple',
          });
        }
        // Khói bốc lên đúng ngay tách trà Uji Matcha
        for (let i = 0; i < 9; i++) {
          const ox = W * 0.69;
          const oy = H * 0.8;
          list.push({
            x: ox + rand(-6, 6),
            y: oy - rand(0, 56),
            originX: ox,
            originY: oy,
            vx: rand(-3, 3),
            vy: rand(-22, -13),
            size: rand(7, 15),
            angle: 0,
            spin: 0,
            phase: rand(0, Math.PI * 2),
            alpha: rand(0.18, 0.34),
            depth: 1,
            color: '#FFFBEB',
            kind: 'steam',
          });
        }
      } else {
        // Tuyết rơi 2 lớp
        for (let i = 0; i < 58; i++) {
          const near = i % 6 === 0;
          list.push({
            x: rand(0, W),
            y: rand(0, H),
            vx: near ? rand(-24, 16) : rand(-14, 12),
            vy: near ? rand(38, 62) : rand(20, 42),
            size: near ? rand(3.5, 5.8) : rand(1.6, 3.4),
            angle: 0,
            spin: 0,
            phase: rand(0, Math.PI * 2),
            alpha: near ? rand(0.5, 0.8) : rand(0.75, 0.98),
            depth: near ? 1.5 : 1,
            color: '#FFFFFF',
            kind: 'snow',
          });
        }
        // Khói ấm bốc từ bồn gỗ onsen bên trái-giữa
        for (let i = 0; i < 14; i++) {
          const ox = rand(W * 0.33, W * 0.49);
          const oy = H * 0.68;
          list.push({
            x: ox,
            y: oy - rand(0, 95),
            originX: ox,
            originY: oy,
            vx: rand(-5, 5),
            vy: rand(-26, -15),
            size: rand(14, 28),
            angle: 0,
            spin: 0,
            phase: rand(0, Math.PI * 2),
            alpha: rand(0.2, 0.38),
            depth: 1,
            color: '#FFFBEB',
            kind: 'steam',
          });
        }
        // Đèn dây lấp lánh dọc hàng rào trắng
        const fairyPoints = [
          [0.5, 0.44],
          [0.57, 0.46],
          [0.64, 0.44],
          [0.71, 0.48],
          [0.79, 0.45],
          [0.86, 0.43],
          [0.93, 0.46],
        ];
        for (const [fx, fy] of fairyPoints) {
          list.push({
            x: W * fx,
            y: H * fy,
            vx: 0,
            vy: 0,
            size: rand(5, 8),
            angle: 0,
            spin: 0,
            phase: rand(0, Math.PI * 2),
            alpha: 0.9,
            depth: 1,
            color: '#FDE68A',
            kind: 'sparkle',
          });
        }
      }

      return list;
    };

    const particles = makeParticles();
    let rafId = 0;
    let lastTs = performance.now();
    let elapsed = 0;

    const drawAmbientOverlay = () => {
      if (currentSeason === 'summer' && currentPhase === 'day') {
        // Tia nắng xiên đung đưa nhẹ qua tán cây
        ctx.save();
        for (let i = 0; i < 3; i++) {
          const sway = Math.sin(elapsed * 0.9 + i * 1.4) * 18;
          const beamAlpha = 0.09 + 0.05 * Math.sin(elapsed * 1.3 + i);
          const grad = ctx.createLinearGradient(140 + i * 150 + sway, 0, 40 + i * 150 + sway, H);
          grad.addColorStop(0, `rgba(255, 250, 210, ${beamAlpha})`);
          grad.addColorStop(1, 'rgba(255, 250, 210, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(110 + i * 150 + sway, 0);
          ctx.lineTo(195 + i * 150 + sway, 0);
          ctx.lineTo(90 + i * 150 + sway, H);
          ctx.lineTo(-10 + i * 150 + sway, H);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      } else if (currentSeason === 'autumn') {
        // Ánh sáng đèn lồng nhấp nháy ấm bên hàng rào
        const pulse = 0.8 + 0.2 * Math.sin(elapsed * 3.4) * Math.cos(elapsed * 1.7);
        const boost = currentPhase === 'day' ? 0.28 : 0.52;
        drawGlow(
          W * 0.7,
          H * 0.31,
          78 * pulse,
          `rgba(254, 215, 102, ${boost * pulse})`,
          'rgba(251, 146, 60, 0)'
        );
      } else if (currentSeason === 'winter') {
        // Đèn lồng ấm góc phải mùa đông
        const pulse = 0.82 + 0.18 * Math.sin(elapsed * 3.1);
        const boost = currentPhase === 'day' ? 0.32 : 0.56;
        drawGlow(
          W * 0.77,
          H * 0.26,
          84 * pulse,
          `rgba(254, 240, 138, ${boost * pulse})`,
          'rgba(251, 146, 60, 0)'
        );
      }
    };

    const draw = (dt: number) => {
      elapsed += dt;
      ctx.clearRect(0, 0, W, H);
      drawAmbientOverlay();

      const gust = Math.sin(elapsed * 0.85) * 14;

      for (const p of particles) {
        if (p.kind === 'sparkle') {
          const twinkle = 0.2 + 0.8 * Math.pow(0.5 + 0.5 * Math.sin(elapsed * 3.8 + p.phase), 2);
          drawGlow(
            p.x,
            p.y,
            p.size * 2.2,
            currentSeason === 'winter'
              ? `rgba(253, 224, 71, ${twinkle * 0.55})`
              : `rgba(224, 242, 254, ${twinkle * 0.5})`,
            'rgba(255, 255, 255, 0)'
          );
          drawFourPointStar(p.x, p.y, p.size * (0.7 + twinkle * 0.45), p.alpha * twinkle, p.color);
          continue;
        }

        if (p.kind === 'firefly') {
          p.x += (p.vx + Math.sin(elapsed * 1.8 + p.phase) * 18) * dt;
          p.y += (p.vy + Math.cos(elapsed * 1.4 + p.phase) * 14) * dt;
          if (p.x < 12) p.x = W - 12;
          if (p.x > W - 12) p.x = 12;
          if (p.y < 24) p.y = H - 20;
          if (p.y > H - 12) p.y = 28;

          const pulse = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(elapsed * 3.8 + p.phase));
          drawGlow(
            p.x,
            p.y,
            p.size * 4.2,
            `rgba(254, 249, 195, ${pulse})`,
            'rgba(250, 204, 21, 0)'
          );
          ctx.fillStyle = `rgba(255, 255, 235, ${Math.min(1, pulse + 0.2)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.45, 0, Math.PI * 2);
          ctx.fill();
          continue;
        }

        if (p.kind === 'steam') {
          p.x += (p.vx + Math.sin(elapsed * 2.2 + p.phase) * 9) * dt;
          p.y += p.vy * dt;
          const ox = p.originX ?? W * 0.42;
          const oy = p.originY ?? H * 0.7;
          const maxRise = currentSeason === 'autumn' ? 68 : 112;
          const risen = oy - p.y;
          if (risen > maxRise) {
            p.y = oy;
            p.x = ox + rand(-8, 8);
          }
          const life = Math.max(0, Math.min(1, risen / maxRise));
          const fade = Math.sin(life * Math.PI);
          const radius = p.size * (0.65 + life * 0.9);
          drawGlow(
            p.x,
            p.y,
            radius,
            `rgba(255, 252, 242, ${p.alpha * fade})`,
            'rgba(255, 252, 242, 0)'
          );
          continue;
        }

        // Các hạt rơi / bay theo gió
        p.x += (p.vx + gust * p.depth + Math.sin(elapsed * 1.9 + p.phase) * 14) * dt;
        p.y += p.vy * dt;
        p.angle += p.spin * dt;

        if (p.y > H + 16) {
          p.y = -12;
          p.x = rand(0, W + 40);
        }
        if (p.y < -18) {
          p.y = H + 10;
          p.x = rand(0, W);
        }
        if (p.x < -20) p.x = W + 14;
        if (p.x > W + 24) p.x = -14;

        ctx.save();
        if (p.kind === 'petal') {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.angle);
          ctx.scale(1, 0.65 + 0.35 * Math.cos(elapsed * 3 + p.phase));
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.moveTo(0, -p.size * 0.55);
          ctx.bezierCurveTo(p.size, -p.size, p.size * 1.1, p.size * 0.7, 0, p.size * 0.85);
          ctx.bezierCurveTo(-p.size * 1.1, p.size * 0.7, -p.size, -p.size, 0, -p.size * 0.55);
          ctx.fill();
        } else if (p.kind === 'maple') {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.angle);
          ctx.scale(1, 0.6 + 0.4 * Math.sin(elapsed * 2.8 + p.phase));
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.moveTo(0, -p.size);
          ctx.lineTo(p.size * 0.35, -p.size * 0.2);
          ctx.lineTo(p.size * 0.95, -p.size * 0.15);
          ctx.lineTo(p.size * 0.45, p.size * 0.35);
          ctx.lineTo(p.size * 0.65, p.size * 0.9);
          ctx.lineTo(0, p.size * 0.55);
          ctx.lineTo(-p.size * 0.65, p.size * 0.9);
          ctx.lineTo(-p.size * 0.45, p.size * 0.35);
          ctx.lineTo(-p.size * 0.95, -p.size * 0.15);
          ctx.lineTo(-p.size * 0.35, -p.size * 0.2);
          ctx.closePath();
          ctx.fill();
        } else if (p.kind === 'bamboo') {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.angle);
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 1.3, p.size * 0.32, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'snow') {
          if (p.depth > 1.2) {
            drawGlow(
              p.x,
              p.y,
              p.size * 1.6,
              `rgba(255, 255, 255, ${p.alpha})`,
              'rgba(255, 255, 255, 0)'
            );
          } else {
            ctx.globalAlpha = p.alpha;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (p.kind === 'sunmote') {
          const twinkle = p.alpha * (0.35 + 0.65 * Math.sin(elapsed * 2.5 + p.phase));
          drawGlow(
            p.x,
            p.y,
            p.size * 2.4,
            `rgba(254, 249, 195, ${Math.max(0, twinkle)})`,
            'rgba(254, 249, 195, 0)'
          );
        }
        ctx.restore();
      }
    };

    const tick = (now: number) => {
      if (!document.hidden) {
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
        draw(dt);
      }
      lastTs = now;
      rafId = requestAnimationFrame(tick);
    };

    draw(0.016);
    rafId = requestAnimationFrame(tick);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  });
</script>

<div
  class="sketch-stage"
  data-season={season}
  data-phase={phase}
  onpointermove={handlePointerMove}
  onpointerleave={handlePointerLeave}
>
  <div
    class="paper-frame"
    style:--tx={`${tiltX * -6}px`}
    style:--ty={`${tiltY * -4}px`}
  >
    {#if !imgFailed}
      <div class="art-pan">
        <img
          class="art-img"
          src={imgSrc}
          alt={`Minh họa màu nước ${seasonLabel[season]}`}
          decoding="async"
        onerror={() => {
  if (!usePngFallback) usePngFallback = true;
  else imgFailed = true;
}}
        />
      </div>
    {:else}
      <div class="art-fallback">
        <span class="fb-title">🎨 {seasonLabel[season]}</span>
        <span class="fb-hint">Thả ảnh vào public/seasons/{season}.png</span>
      </div>
    {/if}

    <div class="time-wash" aria-hidden="true"></div>
    <canvas class="fx-canvas" bind:this={canvasEl} aria-hidden="true"></canvas>
    <div class="paper-vignette" aria-hidden="true"></div>
  </div>
</div>

<style>
  .sketch-stage {
    width: 100%;
    max-width: 380px;
    margin: 0 auto;
    padding: 8px;
    border-radius: 20px;
    background: #fffaf0;
    border: 2px solid #d6c3a5;
    box-shadow:
      0 14px 32px rgba(74, 52, 34, 0.16),
      inset 0 0 0 1px rgba(255, 255, 255, 0.85);
  }

  .paper-frame {
    position: relative;
    width: 100%;
    aspect-ratio: 16 / 9;
    border-radius: 13px;
    overflow: hidden;
    background: #f5ebd6;
    border: 1px solid rgba(110, 79, 52, 0.28);
  }

  .art-pan {
    width: 100%;
    height: 100%;
    transform: translate3d(var(--tx, 0px), var(--ty, 0px), 0);
    transition: transform 0.22s ease-out;
    will-change: transform;
  }

  .art-img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    transform-origin: center center;
    animation: cinematic-drift 5.5s ease-in-out infinite alternate;
    will-change: transform;
  }

  .time-wash {
    position: absolute;
    inset: 0;
    pointer-events: none;
    transition: background 0.4s ease;
  }

  .sketch-stage[data-phase='day'] .time-wash {
    background: radial-gradient(circle at 82% 16%, rgba(255, 250, 224, 0.22), transparent 58%);
  }

  .sketch-stage[data-phase='dusk'] .time-wash {
    background: linear-gradient(
      180deg,
      rgba(234, 88, 12, 0.24) 0%,
      rgba(251, 146, 60, 0.14) 55%,
      rgba(67, 20, 7, 0.22) 100%
    );
    mix-blend-mode: multiply;
  }

  .sketch-stage[data-phase='night'] .time-wash {
    background: linear-gradient(
      180deg,
      rgba(15, 23, 42, 0.54) 0%,
      rgba(30, 41, 59, 0.38) 60%,
      rgba(15, 23, 42, 0.5) 100%
    );
    mix-blend-mode: multiply;
  }

  .fx-canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }

  .paper-vignette {
    position: absolute;
    inset: 0;
    pointer-events: none;
    box-shadow: inset 0 0 24px rgba(92, 64, 38, 0.24);
    border-radius: 13px;
  }

  .art-fallback {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 6px;
    color: #6b4e37;
    font-family: inherit;
    text-align: center;
    padding: 12px;
    background:
      radial-gradient(circle at 20% 20%, rgba(255, 255, 255, 0.6), transparent 60%),
      #f6ecda;
  }

  .fb-title {
    font-weight: 700;
    font-size: 15px;
  }

  .fb-hint {
    font-size: 12px;
    opacity: 0.78;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  }

  @keyframes cinematic-drift {
    0% {
      transform: scale(1.1) translate3d(1.2%, 0.6%, 0);
    }
    100% {
      transform: scale(1.03) translate3d(-1.2%, -0.6%, 0);
    }
  }
</style>
