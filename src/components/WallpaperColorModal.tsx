import { useEffect, useState, type FormEvent } from "react";
import { X } from "lucide-react";
import type {
  CreateWallpaperColorInput,
  WallpaperColorItem,
  WallpaperColorTheme
} from "../types/wallpaper";
import {
  buildWallpaperBackdrop,
  detectTheme,
  normalizeHexInput,
  resolvePreviewTextColors
} from "../utils/wallpaperColors";

interface WallpaperColorModalProps {
  open: boolean;
  editingColor: WallpaperColorItem | null;
  submitting: boolean;
  serverError: string | null;
  onClose: () => void;
  onSubmit: (payload: CreateWallpaperColorInput) => Promise<void>;
}

export function WallpaperColorModal({
  open,
  editingColor,
  submitting,
  serverError,
  onClose,
  onSubmit
}: WallpaperColorModalProps) {
  const [name, setName] = useState("");
  const [hexCode, setHexCode] = useState("#072E23");
  const [gradientStart, setGradientStart] = useState("");
  const [gradientEnd, setGradientEnd] = useState("");
  const [themeMode, setThemeMode] = useState<WallpaperColorTheme | "auto">("auto");
  const [includeInRotation, setIncludeInRotation] = useState(true);
  const [sortOrder, setSortOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setLocalError(null);
    if (editingColor) {
      setName(editingColor.name);
      setHexCode(editingColor.hex_code);
      setGradientStart(editingColor.gradient_start ?? "");
      setGradientEnd(editingColor.gradient_end ?? "");
      setThemeMode(editingColor.theme);
      setIncludeInRotation(editingColor.include_in_default_rotation);
      setSortOrder(editingColor.sort_order);
      setIsActive(editingColor.is_active);
    } else {
      setName("");
      setHexCode("#13294B");
      setGradientStart("");
      setGradientEnd("");
      setThemeMode("auto");
      setIncludeInRotation(true);
      setSortOrder(0);
      setIsActive(true);
    }
  }, [open, editingColor]);

  if (!open) return null;

  const validHex = normalizeHexInput(hexCode) ?? "#13294B";
  const resolvedTheme: WallpaperColorTheme =
    themeMode === "auto" ? detectTheme(validHex) : themeMode;
  const previewBackdrop = buildWallpaperBackdrop(
    {
      hex_code: validHex,
      gradient_start: gradientStart,
      gradient_end: gradientEnd
    },
    true
  );
  const textColors = resolvePreviewTextColors(validHex, true);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (!name.trim()) {
      setLocalError("Color name is required (e.g. Madinah Sapphire).");
      return;
    }
    const normHex = normalizeHexInput(hexCode);
    if (!normHex) {
      setLocalError("Base color must be a valid #RRGGBB hex code.");
      return;
    }
    if (gradientStart.trim() && !normalizeHexInput(gradientStart)) {
      setLocalError("Gradient start must be a valid #RRGGBB hex code.");
      return;
    }
    if (gradientEnd.trim() && !normalizeHexInput(gradientEnd)) {
      setLocalError("Gradient end must be a valid #RRGGBB hex code.");
      return;
    }

    await onSubmit({
      name: name.trim(),
      hex_code: normHex,
      gradient_start: gradientStart.trim() ? normalizeHexInput(gradientStart) ?? "" : "",
      gradient_end: gradientEnd.trim() ? normalizeHexInput(gradientEnd) ?? "" : "",
      theme: themeMode,
      include_in_default_rotation: includeInRotation,
      sort_order: Number(sortOrder) || 0,
      is_active: isActive
    });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">
            {editingColor ? `Edit Swatch • ${editingColor.name}` : "Add Background Color"}
          </h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        {(localError || serverError) && (
          <div className="error-banner">{localError ?? serverError}</div>
        )}

        <div className="modal-grid">
          <form className="form-grid" onSubmit={(e) => void handleSubmit(e)}>
            <div>
              <label className="field-label">Color Name</label>
              <input
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Madinah Sapphire"
              />
            </div>

            <div className="two-col">
              <div>
                <label className="field-label">Base Color (#HEX)</label>
                <div className="color-input-row">
                  <input
                    type="color"
                    className="color-picker-native"
                    value={validHex}
                    onChange={(e) => setHexCode(e.target.value.toUpperCase())}
                    aria-label="Pick base color"
                  />
                  <input
                    className="input"
                    value={hexCode}
                    onChange={(e) => setHexCode(e.target.value)}
                    placeholder="#13294B"
                  />
                </div>
              </div>

              <div>
                <label className="field-label">Brightness Theme</label>
                <select
                  className="select"
                  value={themeMode}
                  onChange={(e) => setThemeMode(e.target.value as WallpaperColorTheme | "auto")}
                >
                  <option value="auto">Auto ({detectTheme(validHex)})</option>
                  <option value="dark">Dark (White text)</option>
                  <option value="light">Light (Ink dark text)</option>
                </select>
              </div>
            </div>

            <div className="two-col">
              <div>
                <label className="field-label">Gradient Top (optional)</label>
                <div className="color-input-row">
                  <input
                    type="color"
                    className="color-picker-native"
                    value={normalizeHexInput(gradientStart) ?? validHex}
                    onChange={(e) => setGradientStart(e.target.value.toUpperCase())}
                    aria-label="Pick gradient start"
                  />
                  <input
                    className="input"
                    value={gradientStart}
                    onChange={(e) => setGradientStart(e.target.value)}
                    placeholder="Auto if empty"
                  />
                </div>
              </div>

              <div>
                <label className="field-label">Gradient Bottom (optional)</label>
                <div className="color-input-row">
                  <input
                    type="color"
                    className="color-picker-native"
                    value={normalizeHexInput(gradientEnd) ?? "#050507"}
                    onChange={(e) => setGradientEnd(e.target.value.toUpperCase())}
                    aria-label="Pick gradient end"
                  />
                  <input
                    className="input"
                    value={gradientEnd}
                    onChange={(e) => setGradientEnd(e.target.value)}
                    placeholder="Auto if empty"
                  />
                </div>
              </div>
            </div>

            <div className="two-col" style={{ alignItems: "end" }}>
              <div>
                <label className="field-label">Display Sort Order</label>
                <input
                  type="number"
                  min={0}
                  className="input"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(Number(e.target.value) || 0)}
                />
              </div>

              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="switch-btn"
                  onClick={() => setIncludeInRotation((v) => !v)}
                >
                  <span className={`switch-track ${includeInRotation ? "on" : ""}`}>
                    <span className="switch-thumb" />
                  </span>
                  Auto-Rotate
                </button>

                <button
                  type="button"
                  className="switch-btn"
                  onClick={() => setIsActive((v) => !v)}
                >
                  <span className={`switch-track ${isActive ? "on" : ""}`}>
                    <span className="switch-thumb" />
                  </span>
                  Active
                </button>
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 8 }}>
              <button type="button" className="btn btn-subtle" onClick={onClose} disabled={submitting}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? "Saving..." : editingColor ? "Save Color" : "Create Color"}
              </button>
            </div>
          </form>

          <div className="phone-preview-wrap">
            <div className="phone-preview" style={{ background: previewBackdrop }}>
              <div className="phone-notch" />
              <p className="preview-arabic" style={{ color: textColors.arabic }}>
                فَإِنَّ مَعَ الْعُسْرِ يُسْرًا
              </p>
              <p className="preview-urdu" style={{ color: textColors.urdu }}>
                پس بے شک مشکل کے ساتھ آسانی ہے۔
              </p>
              <p className="preview-english" style={{ color: textColors.english }}>
                So surely, with hardship comes ease.
              </p>
              <p className="preview-ref" style={{ color: textColors.ref }}>
                Quran • Ash-Sharh 94:5
              </p>
            </div>
            <span className="section-meta">
              {name.trim() || "Wallpaper Preview"} • {validHex} ({resolvedTheme})
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
