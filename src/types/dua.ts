export type DuaCategoryKey =
  | "morning_evening"
  | "home_sleep"
  | "masjid_prayer"
  | "food_travel"
  | "peace_shifa";

export type DuaFilterCategory = "all" | DuaCategoryKey;

export const DUA_CATEGORIES: Array<{ key: DuaCategoryKey; label: string }> = [
  { key: "morning_evening", label: "Morning & Evening" },
  { key: "home_sleep", label: "Home & Sleep" },
  { key: "masjid_prayer", label: "Masjid & Prayer" },
  { key: "food_travel", label: "Food & Travel" },
  { key: "peace_shifa", label: "Peace & Shifa" }
];

export const DUA_CATEGORY_LABELS: Record<DuaCategoryKey, string> = {
  morning_evening: "Morning & Evening",
  home_sleep: "Home & Sleep",
  masjid_prayer: "Masjid & Prayer",
  food_travel: "Food & Travel",
  peace_shifa: "Peace & Shifa"
};

export interface DuaItem {
  id: number;
  slug: string;
  title: string;
  category: DuaCategoryKey;
  arabic: string;
  transliteration: string;
  urdu: string;
  english: string;
  reference: string;
  repeat_target: number;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface DuaStats {
  total: number;
  active_count: number;
  inactive_count: number;
  morning_evening_count: number;
  home_sleep_count: number;
  masjid_prayer_count: number;
  food_travel_count: number;
  peace_shifa_count: number;
  repeated_azkar_count: number;
}

export interface ListDuasParams {
  category?: DuaFilterCategory;
  active_only?: boolean;
  search?: string;
  page?: number;
  page_size?: number;
}

export interface ListDuasResponse {
  items: DuaItem[];
  total: number;
  page: number;
  page_size: number;
}

export interface CreateDuaInput {
  slug?: string;
  title: string;
  category: DuaCategoryKey;
  arabic: string;
  transliteration?: string;
  urdu?: string;
  english: string;
  reference?: string;
  repeat_target?: number;
  sort_order?: number;
  is_active?: boolean;
}

export interface UpdateDuaInput {
  slug?: string;
  title?: string;
  category?: DuaCategoryKey;
  arabic?: string;
  transliteration?: string;
  urdu?: string;
  english?: string;
  reference?: string;
  repeat_target?: number;
  sort_order?: number;
  is_active?: boolean;
}
