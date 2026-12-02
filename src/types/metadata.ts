export interface AppMetadata {
  app_name: string;
  tagline: string;
  hero_greeting: string;
  latest_version: string;
  min_supported_version: string;
  force_update: boolean;
  maintenance_mode: boolean;
  maintenance_title: string;
  maintenance_message: string;
  notice_enabled: boolean;
  notice_title: string;
  notice_message: string;
  notice_action_text: string;
  notice_action_url: string;
  share_message: string;
  share_url: string;
  support_email: string;
  privacy_policy_url: string;
  feature_wallpaper_enabled: boolean;
  feature_quran_enabled: boolean;
  feature_tasbih_enabled: boolean;
  feature_qibla_enabled: boolean;
  feature_duas_enabled: boolean;
  feature_umrah_enabled: boolean;
  content_sync_interval_mins: number;
  updated_at: string;
}

export type UpdateAppMetadataInput = Partial<Omit<AppMetadata, "updated_at">>;
