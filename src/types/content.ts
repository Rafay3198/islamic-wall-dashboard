export type ContentType = "ayat" | "hadees";
export type ContentFilterType = "mix" | ContentType;

export interface ContentItem {
  id: number;
  type: ContentType;
  arabic: string;
  urdu: string;
  english: string;
  reference_ur: string;
  reference_en: string;
  ayat_number?: string;
  hadees_book?: string;
  hadees_number?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ContentStats {
  total: number;
  ayat_count: number;
  hadees_count: number;
  active_count: number;
  inactive_count: number;
}

export interface HealthStatus {
  status: string;
  service: string;
  version: string;
  database: string;
}

export interface ListContentsParams {
  type?: ContentFilterType;
  active_only?: boolean;
  search?: string;
  page?: number;
  page_size?: number;
}

export interface ListContentsResponse {
  items: ContentItem[];
  total: number;
  page: number;
  page_size: number;
}

export interface CreateContentInput {
  type: ContentType;
  arabic: string;
  urdu: string;
  english: string;
  reference_ur?: string;
  reference_en?: string;
  ayat_number?: string;
  hadees_book?: string;
  hadees_number?: string;
  is_active?: boolean;
}

export interface UpdateContentInput {
  type?: ContentType;
  arabic?: string;
  urdu?: string;
  english?: string;
  reference_ur?: string;
  reference_en?: string;
  ayat_number?: string;
  hadees_book?: string;
  hadees_number?: string;
  is_active?: boolean;
}

export interface ApiErrorBody {
  code: number;
  error: string;
  message: string;
}
