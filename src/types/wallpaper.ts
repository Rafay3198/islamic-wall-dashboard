export type WallpaperColorTheme = "dark" | "light";
export type WallpaperApplyTarget = "lock" | "home" | "both";
export type WallpaperContentMode = "mix" | "ayat" | "hadees";

export interface WallpaperColorItem {
  id: number;
  name: string;
  hex_code: string;
  gradient_start?: string;
  gradient_end?: string;
  theme: WallpaperColorTheme;
  include_in_default_rotation: boolean;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface WallpaperColorStats {
  total: number;
  active_count: number;
  inactive_count: number;
  dark_count: number;
  light_count: number;
}

export interface ListWallpaperColorsParams {
  theme?: WallpaperColorTheme | "all";
  active_only?: boolean;
  search?: string;
  page?: number;
  page_size?: number;
}

export interface ListWallpaperColorsResponse {
  items: WallpaperColorItem[];
  total: number;
  page: number;
  page_size: number;
}

export interface CreateWallpaperColorInput {
  name: string;
  hex_code: string;
  gradient_start?: string;
  gradient_end?: string;
  theme?: WallpaperColorTheme | "auto";
  include_in_default_rotation?: boolean;
  sort_order?: number;
  is_active?: boolean;
}

export interface UpdateWallpaperColorInput {
  name?: string;
  hex_code?: string;
  gradient_start?: string;
  gradient_end?: string;
  theme?: WallpaperColorTheme | "auto";
  include_in_default_rotation?: boolean;
  sort_order?: number;
  is_active?: boolean;
}

export interface WallpaperSettings {
  default_apply_target: WallpaperApplyTarget;
  default_content_mode: WallpaperContentMode;
  default_use_gradient: boolean;
  default_auto_text_color: boolean;
  auto_rotate_enabled_default: boolean;
  show_ayat_default: boolean;
  show_urdu_default: boolean;
  show_english_default: boolean;
  show_ref_default: boolean;
  default_arabic_font: string;
  default_urdu_font: string;
  default_english_font: string;
  default_ref_font: string;
  default_arabic_size_sp: number;
  default_urdu_size_sp: number;
  default_english_size_sp: number;
  default_ref_size_sp: number;
  lock_pos_y: number;
  home_pos_y: number;
  default_box_width: number;
  default_alignment: 0 | 1 | 2;
  updated_at: string;
}

export type UpdateWallpaperSettingsInput = Partial<Omit<WallpaperSettings, "updated_at">>;
