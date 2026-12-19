import type { SeasonId, SeasonThemeMeta, TimeOfDay } from './types';

export const SEASONS_CATALOG: Record<SeasonId, SeasonThemeMeta> = {
  spring: {
    id: 'spring',
    viName: 'Mùa Xuân',
    badge: 'XUÂN • HOA ĐÀO',
    icon: '🌸',
    paperBg: '#FFF7F4',
    accent: '#E06C88',
    accentSoft: '#FFE0E9',
    woodDark: '#3B261C',
    woodMid: '#A87043',
    woodLight: '#DFB07A',
    caption: 'Hoa đào rơi kín hàng rào gỗ — Shiba & Bé Hải Cẩu ra đón nè!'
  },
  summer: {
    id: 'summer',
    viName: 'Mùa Hạ',
    badge: 'HẠ • RỪNG TRE',
    icon: '☀️',
    paperBg: '#F6FBE9',
    accent: '#4F9A30',
    accentSoft: '#DDF4C6',
    woodDark: '#2F261A',
    woodMid: '#9B6F3E',
    woodLight: '#D9AE73',
    caption: 'Rừng tre mát rượi, tối lên đèn có đom đóm lập lòe bên chậu nước!'
  },
  autumn: {
    id: 'autumn',
    viName: 'Mùa Thu',
    badge: 'THU • LÁ PHONG',
    icon: '🍁',
    paperBg: '#FFF5E8',
    accent: '#D95D39',
    accentSoft: '#FDE2C8',
    woodDark: '#3A2319',
    woodMid: '#9E6135',
    woodLight: '#D99B62',
    caption: 'Lá phong trải đầy lối nhỏ, Bé Hải Cẩu đang ủ sẵn tách Uji Matcha ấm!'
  },
  winter: {
    id: 'winter',
    viName: 'Mùa Đông',
    badge: 'ĐÔNG • SUỐI ẤM',
    icon: '❄️',
    paperBg: '#F1F7FC',
    accent: '#3B82B6',
    accentSoft: '#D8ECFA',
    woodDark: '#2D2426',
    woodMid: '#8C6245',
    woodLight: '#CCA27E',
    caption: 'Thông phủ tuyết trắng & bồn onsen bốc khói ấm lừng giữa trời đông!'
  }
};

export function getGreetingMessage(season: SeasonId, tod: TimeOfDay, hour = new Date().getHours()): string {
  if (hour >= 23 || hour < 5) {
    return 'Khuya rồi đó nha! Ghi nốt việc xong đi ngủ sớm với Shiba & Hải Cẩu nhé 🌙';
  }
  if (hour >= 5 && hour < 11) {
    const map: Record<SeasonId, string> = {
      spring: 'Chào buổi sáng hoa đào! Uống ngụm nước ấm rồi mở sổ ngày mới nào 🌸',
      summer: 'Nắng sớm mùa Hạ trong veo rồi! Cùng Bé Hải Cẩu khởi động nhẹ nhàng nhé ☀️',
      autumn: 'Sáng Thu se lạnh dịu quá — làm ly trà ấm rồi tick từng việc nhỏ thôi 🍁',
      winter: 'Chào sáng mùa Đông ấm áp! Giữ ấm tay rồi mình bắt đầu ngày mới nha ❄️'
    };
    return map[season];
  }
  if (hour >= 11 && hour < 14) {
    return 'Trưa rồi, nhớ ăn no bụng và nghỉ mắt xíu trước khi chạy tiếp deadline nha 🍙';
  }
  if (tod === 'sunset') {
    return 'Hoàng hôn buông rồi nè! Cố chốt gọn mấy việc còn lại để tối thong thả nha 🌇';
  }
  return 'Chào buổi tối êm đềm! Mở sổ tổng kết ngày hôm nay cùng tụi mình nhé ✨';
}

export function playGentleIntroChime(isPixel: boolean, enabled: boolean): void {
  if (!enabled) return;
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime;
    const notes = isPixel ? [523.25, 659.25, 783.99, 1046.5] : [440, 554.37, 659.25, 880];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = isPixel ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.085);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.085);
      gain.gain.linearRampToValueAtTime(0.032, now + idx * 0.085 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.085 + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.085);
      osc.stop(now + idx * 0.085 + 0.36);
    });
  } catch {
    // Autoplay may be blocked before first tap
  }
}
