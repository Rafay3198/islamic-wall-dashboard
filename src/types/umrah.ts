export type UmrahSection = "tawaf" | "saee" | "sunnah";
export type UmrahFilterSection = "all" | UmrahSection;

export const UMRAH_SECTIONS: Array<{ key: UmrahSection; label: string }> = [
  { key: "tawaf", label: "Tawaf Rounds" },
  { key: "saee", label: "Sa'ee Laps" },
  { key: "sunnah", label: "Sunnah Guide" }
];

export const UMRAH_SECTION_LABELS: Record<UmrahSection, string> = {
  tawaf: "Tawaf",
  saee: "Sa'ee",
  sunnah: "Sunnah Guide"
};

export interface UmrahItem {
  id: number;
  section: UmrahSection;
  round_number?: number;
  step_tag?: string;
  title: string;
  route_hint?: string;
  summary?: string;
  arabic?: string;
  transliteration?: string;
  translation?: string;
  translation_ur?: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface UmrahStats {
  total: number;
  tawaf_count: number;
  saee_count: number;
  sunnah_count: number;
  active_count: number;
  inactive_count: number;
}

export interface ListUmrahItemsParams {
  section?: UmrahFilterSection;
  active_only?: boolean;
  search?: string;
  page?: number;
  page_size?: number;
}

export interface ListUmrahItemsResponse {
  items: UmrahItem[];
  total: number;
  page: number;
  page_size: number;
}

export interface CreateUmrahItemInput {
  section: UmrahSection;
  round_number?: number;
  step_tag?: string;
  title: string;
  route_hint?: string;
  summary?: string;
  arabic?: string;
  transliteration?: string;
  translation?: string;
  translation_ur?: string;
  sort_order?: number;
  is_active?: boolean;
}

export interface UpdateUmrahItemInput {
  section?: UmrahSection;
  round_number?: number;
  step_tag?: string;
  title?: string;
  route_hint?: string;
  summary?: string;
  arabic?: string;
  transliteration?: string;
  translation?: string;
  translation_ur?: string;
  sort_order?: number;
  is_active?: boolean;
}
