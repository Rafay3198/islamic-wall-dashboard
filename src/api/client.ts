import type {
  ApiErrorBody,
  ContentItem,
  ContentStats,
  CreateContentInput,
  HealthStatus,
  ListContentsParams,
  ListContentsResponse,
  UpdateContentInput
} from "../types/content";
import type { AnalyticsSummaryResponse, ListDevicesResponse } from "../types/analytics";
import type { AppMetadata, UpdateAppMetadataInput } from "../types/metadata";
import type {
  CreateWallpaperColorInput,
  ListWallpaperColorsParams,
  ListWallpaperColorsResponse,
  UpdateWallpaperColorInput,
  UpdateWallpaperSettingsInput,
  WallpaperColorItem,
  WallpaperColorStats,
  WallpaperSettings
} from "../types/wallpaper";
import type {
  CreateDuaInput,
  DuaItem,
  DuaStats,
  ListDuasParams,
  ListDuasResponse,
  UpdateDuaInput
} from "../types/dua";
import type {
  CreateUmrahItemInput,
  ListUmrahItemsParams,
  ListUmrahItemsResponse,
  UmrahItem,
  UmrahStats,
  UpdateUmrahItemInput
} from "../types/umrah";

const BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "");

export class ApiError extends Error {
  status: number;
  kind: string;

  constructor(status: number, kind: string, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.kind = kind;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {})
    }
  });

  const text = await res.text();
  let parsed: unknown = null;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = null;
    }
  }

  if (!res.ok) {
    const errBody = parsed as Partial<ApiErrorBody> | null;
    throw new ApiError(
      res.status,
      errBody?.error ?? "request_failed",
      errBody?.message ?? (text || `Request failed with HTTP ${res.status}`)
    );
  }

  return parsed as T;
}

export const apiClient = {
  getHealth(): Promise<HealthStatus> {
    return request<HealthStatus>("/health");
  },

  getStats(): Promise<ContentStats> {
    return request<ContentStats>("/api/v1/contents/stats");
  },

  listContents(params: ListContentsParams): Promise<ListContentsResponse> {
    const qs = new URLSearchParams();
    if (params.type && params.type !== "mix") qs.set("type", params.type);
    if (params.active_only !== undefined) qs.set("active_only", String(params.active_only));
    if (params.search?.trim()) qs.set("search", params.search.trim());
    qs.set("page", String(params.page ?? 1));
    qs.set("page_size", String(params.page_size ?? 15));
    return request<ListContentsResponse>(`/api/v1/contents?${qs.toString()}`);
  },

  createContent(payload: CreateContentInput): Promise<{ item: ContentItem }> {
    return request<{ item: ContentItem }>("/api/v1/contents", {
      method: "POST",
      body: JSON.stringify(payload)
    });
  },

  updateContent(id: number, payload: UpdateContentInput): Promise<{ item: ContentItem }> {
    return request<{ item: ContentItem }>(`/api/v1/contents/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload)
    });
  },

  deleteContent(id: number): Promise<{ deleted: boolean; id: number }> {
    return request<{ deleted: boolean; id: number }>(`/api/v1/contents/${id}`, {
      method: "DELETE"
    });
  },

  getAnalyticsSummary(days = 14): Promise<AnalyticsSummaryResponse> {
    const tzOffsetMinutes = -new Date().getTimezoneOffset();
    const qs = new URLSearchParams({
      days: String(days),
      tz_offset_minutes: String(tzOffsetMinutes)
    });
    return request<AnalyticsSummaryResponse>(`/api/v1/analytics/summary?${qs.toString()}`);
  },

  listDevices(params: {
    date?: string;
    search?: string;
    page?: number;
    pageSize?: number;
  }): Promise<ListDevicesResponse> {
    const tzOffsetMinutes = -new Date().getTimezoneOffset();
    const qs = new URLSearchParams({
      tz_offset_minutes: String(tzOffsetMinutes),
      page: String(params.page ?? 1),
      page_size: String(params.pageSize ?? 15)
    });
    if (params.date) qs.set("date", params.date);
    if (params.search?.trim()) qs.set("search", params.search.trim());
    return request<ListDevicesResponse>(`/api/v1/analytics/devices?${qs.toString()}`);
  },

  getAppMetadata(): Promise<{ metadata: AppMetadata }> {
    return request<{ metadata: AppMetadata }>("/api/v1/app/metadata");
  },

  updateAppMetadata(payload: UpdateAppMetadataInput): Promise<{ metadata: AppMetadata }> {
    return request<{ metadata: AppMetadata }>("/api/v1/app/metadata", {
      method: "PUT",
      body: JSON.stringify(payload)
    });
  },

  getWallpaperColorStats(): Promise<WallpaperColorStats> {
    return request<WallpaperColorStats>("/api/v1/wallpaper/colors/stats");
  },

  listWallpaperColors(params: ListWallpaperColorsParams): Promise<ListWallpaperColorsResponse> {
    const qs = new URLSearchParams();
    if (params.theme && params.theme !== "all") qs.set("theme", params.theme);
    if (params.active_only !== undefined) qs.set("active_only", String(params.active_only));
    if (params.search?.trim()) qs.set("search", params.search.trim());
    qs.set("page", String(params.page ?? 1));
    qs.set("page_size", String(params.page_size ?? 50));
    return request<ListWallpaperColorsResponse>(`/api/v1/wallpaper/colors?${qs.toString()}`);
  },

  createWallpaperColor(payload: CreateWallpaperColorInput): Promise<{ item: WallpaperColorItem }> {
    return request<{ item: WallpaperColorItem }>("/api/v1/wallpaper/colors", {
      method: "POST",
      body: JSON.stringify(payload)
    });
  },

  updateWallpaperColor(id: number, payload: UpdateWallpaperColorInput): Promise<{ item: WallpaperColorItem }> {
    return request<{ item: WallpaperColorItem }>(`/api/v1/wallpaper/colors/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload)
    });
  },

  deleteWallpaperColor(id: number): Promise<{ deleted: boolean; id: number }> {
    return request<{ deleted: boolean; id: number }>(`/api/v1/wallpaper/colors/${id}`, {
      method: "DELETE"
    });
  },

  getWallpaperSettings(): Promise<{ settings: WallpaperSettings }> {
    return request<{ settings: WallpaperSettings }>("/api/v1/wallpaper/settings");
  },

  updateWallpaperSettings(payload: UpdateWallpaperSettingsInput): Promise<{ settings: WallpaperSettings }> {
    return request<{ settings: WallpaperSettings }>("/api/v1/wallpaper/settings", {
      method: "PUT",
      body: JSON.stringify(payload)
    });
  },

  getDuaStats(): Promise<DuaStats> {
    return request<DuaStats>("/api/v1/duas/stats");
  },

  listDuas(params: ListDuasParams): Promise<ListDuasResponse> {
    const qs = new URLSearchParams();
    if (params.category && params.category !== "all") qs.set("category", params.category);
    if (params.active_only !== undefined) qs.set("active_only", String(params.active_only));
    if (params.search?.trim()) qs.set("search", params.search.trim());
    qs.set("page", String(params.page ?? 1));
    qs.set("page_size", String(params.page_size ?? 50));
    return request<ListDuasResponse>(`/api/v1/duas?${qs.toString()}`);
  },

  createDua(payload: CreateDuaInput): Promise<{ item: DuaItem }> {
    return request<{ item: DuaItem }>("/api/v1/duas", {
      method: "POST",
      body: JSON.stringify(payload)
    });
  },

  updateDua(id: number, payload: UpdateDuaInput): Promise<{ item: DuaItem }> {
    return request<{ item: DuaItem }>(`/api/v1/duas/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload)
    });
  },

  deleteDua(id: number): Promise<{ deleted: boolean; id: number }> {
    return request<{ deleted: boolean; id: number }>(`/api/v1/duas/${id}`, {
      method: "DELETE"
    });
  },

  getUmrahStats(): Promise<UmrahStats> {
    return request<UmrahStats>("/api/v1/umrah/stats");
  },

  listUmrahItems(params: ListUmrahItemsParams): Promise<ListUmrahItemsResponse> {
    const qs = new URLSearchParams();
    if (params.section && params.section !== "all") qs.set("section", params.section);
    if (params.active_only !== undefined) qs.set("active_only", String(params.active_only));
    if (params.search?.trim()) qs.set("search", params.search.trim());
    qs.set("page", String(params.page ?? 1));
    qs.set("page_size", String(params.page_size ?? 50));
    return request<ListUmrahItemsResponse>(`/api/v1/umrah/items?${qs.toString()}`);
  },

  createUmrahItem(payload: CreateUmrahItemInput): Promise<{ item: UmrahItem }> {
    return request<{ item: UmrahItem }>("/api/v1/umrah/items", {
      method: "POST",
      body: JSON.stringify(payload)
    });
  },

  updateUmrahItem(id: number, payload: UpdateUmrahItemInput): Promise<{ item: UmrahItem }> {
    return request<{ item: UmrahItem }>(`/api/v1/umrah/items/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload)
    });
  },

  deleteUmrahItem(id: number): Promise<{ deleted: boolean; id: number }> {
    return request<{ deleted: boolean; id: number }>(`/api/v1/umrah/items/${id}`, {
      method: "DELETE"
    });
  }
};
