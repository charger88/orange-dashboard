import type { DashboardConfig, MainConfig } from "~/types/config";

let mainConfigCache: MainConfig | null = null;
const dashboardConfigCache = new Map<string, DashboardConfig>();

const USE_CACHE = !import.meta.env.DEV;

export function getMainConfigUrl(): string {
    const url = import.meta.env.VITE_API_CONFIG_URL;
    if (!url) throw new Error('Configure VITE_API_CONFIG_URL in .env file');
    return url;
}

export function getBaseConfigUrl(): string {
  const configUrl = getMainConfigUrl();
  const lastSlashIndex = configUrl.lastIndexOf('/');
  if (lastSlashIndex === -1) {
    return configUrl + '/';
  }
  return configUrl.substring(0, lastSlashIndex + 1);
}

export function prepareUrl(url: string): string {
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('//')) {
    return url;
  }
  const baseUrl = getBaseConfigUrl();
  const path = url.startsWith('/') ? url.substring(1) : url;
  return baseUrl + path;
}

export async function loadMainConfig(): Promise<MainConfig> {
  if (USE_CACHE && mainConfigCache) {
    return mainConfigCache;
  }
  const configUrl = getMainConfigUrl();
  const res = await fetch(configUrl);
  if (res.status === 404) throw new Error("Configuration not found");
  if (!res.ok) throw new Error("Failed to load configuration");
  const config = (await res.json()) as MainConfig;
  if (USE_CACHE) {
    mainConfigCache = config;
  }
  return config;
}

export async function loadDashboardConfig(id: string): Promise<DashboardConfig> {
  if (USE_CACHE && dashboardConfigCache.has(id)) {
    return dashboardConfigCache.get(id)!;
  }
  const config = await loadMainConfig();
  if (!(id in config.dashboards)) throw new Error('Unknown dashboard');
  const res = await fetch(prepareUrl(config.dashboards[id].url));
  if (res.status === 404) throw new Error("Dashboard configuration not found");
  if (!res.ok) throw new Error("Failed to load dashboard configuration");
  const dashboardConfig = (await res.json()) as DashboardConfig;
  if (USE_CACHE) {
    dashboardConfigCache.set(id, dashboardConfig);
  }
  return dashboardConfig;
}

export function clearMainConfigCache(): void {
  mainConfigCache = null;
}

export function clearDashboardConfigCache(id?: string): void {
  if (id) {
    dashboardConfigCache.delete(id);
  } else {
    dashboardConfigCache.clear();
  }
}

export function clearAllConfigCache(): void {
  clearMainConfigCache();
  clearDashboardConfigCache();
}

