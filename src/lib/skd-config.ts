// Konfigurasi SKD global — ubah via menu Konfigurasi SKD di dashboard
export const SKD_CONFIG = {
  year: 2025,
  url: 'https://s.bps.go.id/skd2025_bpsbusel',
  getNarrative: (year: number) =>
    `Mohon isi Survei Kebutuhan Data (SKD) ${year} untuk membantu kami meningkatkan pelayanan.`,
  getWaTemplate: (visitorName: string, orgName: string, year: number, url: string) =>
    `Halo ${visitorName || 'Bapak/Ibu'}, mohon kesediaannya untuk mengisi Survei Kebutuhan Data (SKD) ${year} ${orgName} melalui link berikut: ${url}`,
};

export type SkdConfig = {
  year: number;
  url: string;
  narrative?: string;
};

const STORAGE_KEY = 'skd_config';

export function loadSkdConfig(): SkdConfig {
  if (typeof window === 'undefined') return { year: SKD_CONFIG.year, url: SKD_CONFIG.url };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as SkdConfig;
  } catch {}
  return { year: SKD_CONFIG.year, url: SKD_CONFIG.url };
}

export function saveSkdConfig(cfg: SkdConfig): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
}

export function getSkdYear(): number {
  return loadSkdConfig().year;
}

export function getSkdUrl(): string {
  return loadSkdConfig().url;
}

export function getSkdNarrative(): string {
  const cfg = loadSkdConfig();
  if (cfg.narrative) return cfg.narrative.replace('{tahun}', String(cfg.year));
  return SKD_CONFIG.getNarrative(cfg.year);
}

export function getSkdWaTemplate(visitorName: string, orgName: string): string {
  const cfg = loadSkdConfig();
  return SKD_CONFIG.getWaTemplate(visitorName, orgName, cfg.year, cfg.url);
}
