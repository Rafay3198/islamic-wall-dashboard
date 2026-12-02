import type { WallpaperColorItem, WallpaperColorTheme } from "../types/wallpaper";

export function normalizeHexInput(raw: string): string | null {
  const cleaned = raw.trim().replace(/^#/, "");
  let full = cleaned;
  if (cleaned.length === 3) {
    full = `${cleaned[0]}${cleaned[0]}${cleaned[1]}${cleaned[1]}${cleaned[2]}${cleaned[2]}`;
  }
  if (!/^[0-9a-fA-F]{6}$/.test(full)) {
    return null;
  }
  return `#${full.toUpperCase()}`;
}

export function isLightHex(hexCode: string): boolean {
  const norm = normalizeHexInput(hexCode);
  if (!norm) return false;
  const r = parseInt(norm.slice(1, 3), 16) / 255;
  const g = parseInt(norm.slice(3, 5), 16) / 255;
  const b = parseInt(norm.slice(5, 7), 16) / 255;
  return 0.299 * r + 0.587 * g + 0.114 * b > 0.6;
}

export function detectTheme(hexCode: string): WallpaperColorTheme {
  return isLightHex(hexCode) ? "light" : "dark";
}

export function buildWallpaperBackdrop(
  color: Pick<WallpaperColorItem, "hex_code" | "gradient_start" | "gradient_end">,
  useGradient: boolean
): string {
  const base = normalizeHexInput(color.hex_code) ?? "#072E23";
  if (!useGradient) return base;
  const top = normalizeHexInput(color.gradient_start ?? "") ?? base;
  const bottom = normalizeHexInput(color.gradient_end ?? "") ?? "#050507";
  return `linear-gradient(170deg, ${top} 0%, ${base} 52%, ${bottom} 100%)`;
}

export function resolvePreviewTextColors(hexCode: string, autoContrast: boolean) {
  const lightBg = autoContrast && isLightHex(hexCode);
  if (lightBg) {
    return {
      arabic: "#111827",
      urdu: "#374151",
      english: "#1F2937",
      ref: "#6B7280"
    };
  }
  return {
    arabic: "#FFFFFF",
    urdu: "#CBD5E1",
    english: "#E2E8F0",
    ref: "#E2B857"
  };
}
