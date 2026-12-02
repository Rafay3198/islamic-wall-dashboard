export interface ModuleUsageStat {
  module: string;
  today_count: number;
  total_count: number;
}

export interface DailyAnalyticsStat {
  date: string;
  new_installs: number;
  reopens: number;
  module_opens: number;
  wallpaper_applied: number;
  umrah_completed: number;
}

export interface AnalyticsSummaryResponse {
  today_date: string;
  total_devices: number;
  new_installs_today: number;
  reopens_today: number;
  reopens_total: number;
  module_opens_today: number;
  wallpaper_applied_today: number;
  wallpaper_applied_total: number;
  umrah_completed_today: number;
  umrah_completed_total: number;
  module_usage: ModuleUsageStat[];
  daily_stats: DailyAnalyticsStat[];
}

export interface DeviceRecord {
  device_id: string;
  manufacturer: string;
  brand: string;
  model: string;
  os_version: string;
  sdk_int: number;
  app_version: string;
  app_version_code: number;
  first_seen_at: string;
  last_seen_at: string;
  open_count: number;
}

export interface ListDevicesResponse {
  items: DeviceRecord[];
  total: number;
  page: number;
  page_size: number;
}
