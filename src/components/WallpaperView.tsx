import { useCallback, useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, Moon, Palette, Pencil, Plus, RefreshCw, Save, Search, Sliders, Sun, Trash2 } from "lucide-react";
import { ApiError, apiClient } from "../api/client";
import type {
  CreateWallpaperColorInput,
  WallpaperColorItem,
  WallpaperColorStats,
  WallpaperColorTheme,
  WallpaperSettings
} from "../types/wallpaper";
import { buildWallpaperBackdrop, resolvePreviewTextColors } from "../utils/wallpaperColors";
import { ConfirmDeleteModal } from "./ConfirmDeleteModal";
import { WallpaperColorModal } from "./WallpaperColorModal";

interface WallpaperViewProps {
  onNotify: (msg: string) => void;
}

type WallpaperSubTab = "colors" | "defaults";
type ColorFilterTheme = "all" | WallpaperColorTheme;

const EMPTY_STATS: WallpaperColorStats = {
  total: 0,
  active_count: 0,
  inactive_count: 0,
  dark_count: 0,
  light_count: 0
};

const ARABIC_FONTS = [
  { key: "aref_ruqaa", label: "Aref Ruqaa" },
  { key: "amiri", label: "Amiri" },
  { key: "amiri_bold", label: "Amiri Bold" },
  { key: "scheherazade", label: "Scheherazade" },
  { key: "lateef", label: "Lateef" },
  { key: "noto_naskh", label: "Noto Naskh" }
];

const URDU_FONTS = [
  { key: "gulzar", label: "Gulzar" },
  { key: "noto_nastaliq", label: "Nastaliq" },
  { key: "amiri", label: "Amiri Naskh" },
  { key: "noto_naskh", label: "Noto Naskh" }
];

const ENGLISH_FONTS = [
  { key: "sans_light", label: "Light Sans" },
  { key: "poppins", label: "Poppins" },
  { key: "poppins_medium", label: "Poppins Med" },
  { key: "sans", label: "Clean Sans" },
  { key: "serif", label: "Classic Serif" }
];

export function WallpaperView({ onNotify }: WallpaperViewProps) {
  const [subTab, setSubTab] = useState<WallpaperSubTab>("colors");
  const [stats, setStats] = useState<WallpaperColorStats>(EMPTY_STATS);
  const [colors, setColors] = useState<WallpaperColorItem[]>([]);
  const [total, setTotal] = useState(0);
  const [themeFilter, setThemeFilter] = useState<ColorFilterTheme>("all");
  const [activeOnly, setActiveOnly] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [colorModalOpen, setColorModalOpen] = useState(false);
  const [editingColor, setEditingColor] = useState<WallpaperColorItem | null>(null);
  const [submittingColor, setSubmittingColor] = useState(false);
  const [colorFormError, setColorFormError] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [deletingColor, setDeletingColor] = useState<WallpaperColorItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [settings, setSettings] = useState<WallpaperSettings | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsError, setSettingsError] = useState<string | null>(null);
  const [previewColorId, setPreviewColorId] = useState<number | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput);
    }, 220);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const loadWallpaperData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsRes, listRes, settingsRes] = await Promise.all([
        apiClient.getWallpaperColorStats(),
        apiClient.listWallpaperColors({
          theme: themeFilter,
          active_only: activeOnly ? true : undefined,
          search: debouncedSearch,
          page: 1,
          page_size: 100
        }),
        apiClient.getWallpaperSettings()
      ]);
      setStats(statsRes);
      setColors(listRes.items);
      setTotal(listRes.total);
      setSettings(settingsRes.settings);
      setPreviewColorId((prev) => prev ?? listRes.items[0]?.id ?? null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to load wallpaper module.");
    } finally {
      setLoading(false);
    }
  }, [themeFilter, activeOnly, debouncedSearch]);

  useEffect(() => {
    void loadWallpaperData();
  }, [loadWallpaperData]);

  const openCreateColor = () => {
    setEditingColor(null);
    setColorFormError(null);
    setColorModalOpen(true);
  };

  const openEditColor = (color: WallpaperColorItem) => {
    setEditingColor(color);
    setColorFormError(null);
    setColorModalOpen(true);
  };

  const handleSaveColor = async (payload: CreateWallpaperColorInput) => {
    setSubmittingColor(true);
    setColorFormError(null);
    try {
      if (editingColor) {
        const res = await apiClient.updateWallpaperColor(editingColor.id, payload);
        onNotify(`Updated swatch ${res.item.name}`);
      } else {
        const res = await apiClient.createWallpaperColor(payload);
        onNotify(`Added swatch ${res.item.name} (${res.item.hex_code})`);
      }
      setColorModalOpen(false);
      await loadWallpaperData();
    } catch (err) {
      setColorFormError(err instanceof ApiError ? err.message : "Failed to save color.");
    } finally {
      setSubmittingColor(false);
    }
  };

  const handleToggleColorActive = async (color: WallpaperColorItem) => {
    setTogglingId(color.id);
    try {
      const res = await apiClient.updateWallpaperColor(color.id, { is_active: !color.is_active });
      onNotify(res.item.is_active ? `Activated ${color.name}` : `Hidden ${color.name}`);
      await loadWallpaperData();
    } catch (err) {
      onNotify(err instanceof ApiError ? err.message : "Failed to update swatch.");
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmDeleteColor = async () => {
    if (!deletingColor) return;
    setDeleting(true);
    try {
      await apiClient.deleteWallpaperColor(deletingColor.id);
      onNotify(`Deleted swatch ${deletingColor.name}`);
      setDeletingColor(null);
      await loadWallpaperData();
    } catch (err) {
      onNotify(err instanceof ApiError ? err.message : "Failed to delete swatch.");
    } finally {
      setDeleting(false);
    }
  };

  const updateSetting = <K extends keyof WallpaperSettings>(key: K, value: WallpaperSettings[K]) => {
    setSettings((prev) => (prev ? { ...prev, [key]: value } : prev));
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSavingSettings(true);
    setSettingsError(null);
    try {
      const { updated_at: _ignored, ...payload } = settings;
      const res = await apiClient.updateWallpaperSettings(payload);
      setSettings(res.settings);
      onNotify("Wallpaper default settings updated");
    } catch (err) {
      setSettingsError(err instanceof ApiError ? err.message : "Failed to save wallpaper defaults.");
    } finally {
      setSavingSettings(false);
    }
  };

  const activePreviewSwatch =
    colors.find((c) => c.id === previewColorId) ??
    colors[0] ?? {
      id: 0,
      name: "Deep Emerald",
      hex_code: "#072E23",
      gradient_start: "#3E5C53",
      gradient_end: "#031610",
      theme: "dark" as const
    };
  const previewBackdrop = buildWallpaperBackdrop(
    activePreviewSwatch,
    settings?.default_use_gradient ?? true
  );
  const previewColors = resolvePreviewTextColors(
    activePreviewSwatch.hex_code,
    settings?.default_auto_text_color ?? true
  );
  const alignCss =
    settings?.default_alignment === 0 ? "left" : settings?.default_alignment === 2 ? "right" : "center";

  return (
    <div>
      <section className="stats-grid">
        <div className="surface-card stat-card">
          <div>
            <p className="stat-label">Total Colors</p>
            <p className="stat-value">{stats.total}</p>
            <p className="stat-sub">Synced wallpaper swatches</p>
          </div>
          <div className="stat-icon">
            <Palette size={20} />
          </div>
        </div>

        <div className="surface-card stat-card">
          <div>
            <p className="stat-label">Active in App</p>
            <p className="stat-value">{stats.active_count}</p>
            <p className="stat-sub">{stats.inactive_count} hidden</p>
          </div>
          <div className="stat-icon" style={{ background: "var(--emerald-soft)", color: "var(--emerald)" }}>
            <CheckCircle2 size={20} />
          </div>
        </div>

        <div className="surface-card stat-card">
          <div>
            <p className="stat-label">Dark Palette</p>
            <p className="stat-value">{stats.dark_count}</p>
            <p className="stat-sub">Lock &amp; AMOLED friendly</p>
          </div>
          <div className="stat-icon">
            <Moon size={20} />
          </div>
        </div>

        <div className="surface-card stat-card">
          <div>
            <p className="stat-label">Light Palette</p>
            <p className="stat-value">{stats.light_count}</p>
            <p className="stat-sub">Auto dark-ink contrast</p>
          </div>
          <div className="stat-icon">
            <Sun size={20} />
          </div>
        </div>
      </section>

      <section className="surface-card toolbar-card">
        <div className="seg-tabs">
          <button
            type="button"
            className={`seg-tab ${subTab === "colors" ? "active" : ""}`}
            onClick={() => setSubTab("colors")}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <Palette size={14} />
              Background Colors ({stats.total})
            </span>
          </button>
          <button
            type="button"
            className={`seg-tab ${subTab === "defaults" ? "active" : ""}`}
            onClick={() => setSubTab("defaults")}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <Sliders size={14} />
              Default Layout &amp; Preview
            </span>
          </button>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => void loadWallpaperData()}
            disabled={loading}
          >
            <RefreshCw size={15} />
            Refresh
          </button>
          {subTab === "colors" && (
            <button type="button" className="btn btn-primary" onClick={openCreateColor}>
              <Plus size={16} />
              Add Background Color
            </button>
          )}
        </div>
      </section>

      {error && <div className="error-banner">{error}</div>}

      {subTab === "colors" ? (
        <>
          <section className="surface-card toolbar-card">
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <div className="seg-tabs">
                {(
                  [
                    { key: "all", label: "All Themes" },
                    { key: "dark", label: "Dark" },
                    { key: "light", label: "Light" }
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    className={`seg-tab ${themeFilter === tab.key ? "active" : ""}`}
                    onClick={() => setThemeFilter(tab.key)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                className="switch-btn"
                onClick={() => setActiveOnly((v) => !v)}
              >
                <span className={`switch-track ${activeOnly ? "on" : ""}`}>
                  <span className="switch-thumb" />
                </span>
                Active Only
              </button>
            </div>

            <div className="toolbar-right">
              <div className="search-box">
                <Search size={15} className="search-icon" />
                <input
                  className="input with-icon"
                  placeholder="Search Emerald, Obsidian, #072E23..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                />
              </div>
            </div>
          </section>

          {loading && colors.length === 0 ? (
            <div className="surface-card empty-state">Loading wallpaper background colors...</div>
          ) : colors.length === 0 ? (
            <div className="surface-card empty-state">
              No background colors match this filter. Click &ldquo;Add Background Color&rdquo; to create one.
            </div>
          ) : (
            <section className="swatch-grid">
              {colors.map((color) => {
                const cardBackdrop = buildWallpaperBackdrop(color, true);
                const isLight = color.theme === "light";
                return (
                  <article key={color.id} className="swatch-card">
                    <div className="swatch-preview-band" style={{ background: cardBackdrop }}>
                      <span className={`swatch-hex-chip ${isLight ? "on-light" : ""}`}>
                        {color.hex_code}
                      </span>
                      <span className={`swatch-hex-chip ${isLight ? "on-light" : ""}`}>
                        #{color.sort_order}
                      </span>
                    </div>

                    <div className="swatch-card-body">
                      <div className="swatch-name-row">
                        <h3 className="swatch-name">{color.name}</h3>
                        <span className={`badge ${isLight ? "badge-ayat" : "badge-hadees"}`}>
                          {color.theme}
                        </span>
                      </div>

                      <div className="swatch-meta-row">
                        <span>{color.include_in_default_rotation ? "In Auto-Rotate" : "Manual Pick"}</span>
                        <span>{color.gradient_start ? "Custom Gradient" : "Auto Silk"}</span>
                      </div>

                      <div className="row-actions" style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 4 }}>
                        <button
                          type="button"
                          className="switch-btn"
                          disabled={togglingId === color.id}
                          onClick={() => void handleToggleColorActive(color)}
                        >
                          <span className={`switch-track ${color.is_active ? "on" : ""}`}>
                            <span className="switch-thumb" />
                          </span>
                          {color.is_active ? "Active" : "Hidden"}
                        </button>

                        <div className="action-btns">
                          <button
                            type="button"
                            className="icon-btn"
                            title="Edit color"
                            aria-label={`Edit ${color.name}`}
                            onClick={() => openEditColor(color)}
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            className="icon-btn danger"
                            title="Delete color"
                            aria-label={`Delete ${color.name}`}
                            onClick={() => setDeletingColor(color)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </section>
          )}

          <div className="pagination">
            <span>Showing {colors.length} of {total} wallpaper background colors</span>
          </div>
        </>
      ) : (
        <form onSubmit={(e) => void handleSaveSettings(e)}>
          {settingsError && <div className="error-banner">{settingsError}</div>}

          {settings && (
            <div className="studio-grid">
              <section className="surface-card panel-section">
                <div className="section-head">
                  <h2 className="section-title">Default Wallpaper Profile</h2>
                  <button type="submit" className="btn btn-primary" disabled={savingSettings}>
                    <Save size={15} />
                    {savingSettings ? "Saving..." : "Save Defaults"}
                  </button>
                </div>

                <div className="form-grid">
                  <div className="two-col">
                    <div>
                      <label className="field-label">Default Apply Target</label>
                      <select
                        className="select"
                        value={settings.default_apply_target}
                        onChange={(e) =>
                          updateSetting("default_apply_target", e.target.value as WallpaperSettings["default_apply_target"])
                        }
                      >
                        <option value="both">Both Screens (Lock &amp; Home)</option>
                        <option value="lock">Lock Screen Only</option>
                        <option value="home">Home Screen Only</option>
                      </select>
                    </div>

                    <div>
                      <label className="field-label">Default Content Mode</label>
                      <select
                        className="select"
                        value={settings.default_content_mode}
                        onChange={(e) =>
                          updateSetting("default_content_mode", e.target.value as WallpaperSettings["default_content_mode"])
                        }
                      >
                        <option value="mix">Mix (Ayat &amp; Ahadees)</option>
                        <option value="ayat">Quran Ayat Only</option>
                        <option value="hadees">Ahadees Only</option>
                      </select>
                    </div>
                  </div>

                  <div className="feature-toggle-grid">
                    <div className="toggle-row">
                      <div>
                        <p className="toggle-row-title">Silk Gradient</p>
                        <p className="toggle-row-sub">Smooth gradient backdrop</p>
                      </div>
                      <button
                        type="button"
                        className="switch-btn"
                        onClick={() => updateSetting("default_use_gradient", !settings.default_use_gradient)}
                      >
                        <span className={`switch-track ${settings.default_use_gradient ? "on" : ""}`}>
                          <span className="switch-thumb" />
                        </span>
                      </button>
                    </div>

                    <div className="toggle-row">
                      <div>
                        <p className="toggle-row-title">Auto Contrast Text</p>
                        <p className="toggle-row-sub">Adapt ink for light/dark bg</p>
                      </div>
                      <button
                        type="button"
                        className="switch-btn"
                        onClick={() => updateSetting("default_auto_text_color", !settings.default_auto_text_color)}
                      >
                        <span className={`switch-track ${settings.default_auto_text_color ? "on" : ""}`}>
                          <span className="switch-thumb" />
                        </span>
                      </button>
                    </div>

                    <div className="toggle-row">
                      <div>
                        <p className="toggle-row-title">Auto-Rotate Default</p>
                        <p className="toggle-row-sub">Rotate on screen wake</p>
                      </div>
                      <button
                        type="button"
                        className="switch-btn"
                        onClick={() => updateSetting("auto_rotate_enabled_default", !settings.auto_rotate_enabled_default)}
                      >
                        <span className={`switch-track ${settings.auto_rotate_enabled_default ? "on" : ""}`}>
                          <span className="switch-thumb" />
                        </span>
                      </button>
                    </div>

                    <div className="toggle-row">
                      <div>
                        <p className="toggle-row-title">Text Alignment</p>
                        <p className="toggle-row-sub">Default box align</p>
                      </div>
                      <div className="seg-tabs">
                        {(
                          [
                            { val: 0, label: "L" },
                            { val: 1, label: "C" },
                            { val: 2, label: "R" }
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.val}
                            type="button"
                            className={`seg-tab ${settings.default_alignment === opt.val ? "active" : ""}`}
                            onClick={() => updateSetting("default_alignment", opt.val)}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {(
                      [
                        { key: "show_ayat_default", label: "Show Arabic" },
                        { key: "show_urdu_default", label: "Show Urdu" },
                        { key: "show_english_default", label: "Show English" },
                        { key: "show_ref_default", label: "Show Reference" }
                      ] as const
                    ).map((item) => (
                      <button
                        key={item.key}
                        type="button"
                        className="switch-btn"
                        onClick={() => updateSetting(item.key, !settings[item.key])}
                      >
                        <span className={`switch-track ${settings[item.key] ? "on" : ""}`}>
                          <span className="switch-thumb" />
                        </span>
                        {item.label}
                      </button>
                    ))}
                  </div>

                  <div className="two-col">
                    <div>
                      <label className="field-label">Default Arabic Font</label>
                      <select
                        className="select"
                        value={settings.default_arabic_font}
                        onChange={(e) => updateSetting("default_arabic_font", e.target.value)}
                      >
                        {ARABIC_FONTS.map((f) => (
                          <option key={f.key} value={f.key}>{f.label}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="field-label">Default Urdu Font</label>
                      <select
                        className="select"
                        value={settings.default_urdu_font}
                        onChange={(e) => updateSetting("default_urdu_font", e.target.value)}
                      >
                        {URDU_FONTS.map((f) => (
                          <option key={f.key} value={f.key}>{f.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="two-col">
                    <div>
                      <label className="field-label">Default English Font</label>
                      <select
                        className="select"
                        value={settings.default_english_font}
                        onChange={(e) => updateSetting("default_english_font", e.target.value)}
                      >
                        {ENGLISH_FONTS.map((f) => (
                          <option key={f.key} value={f.key}>{f.label}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="field-label">Box Width ({settings.default_box_width}%)</label>
                      <input
                        type="range"
                        min={40}
                        max={94}
                        className="range-slider"
                        value={settings.default_box_width}
                        onChange={(e) => updateSetting("default_box_width", Number(e.target.value))}
                      />
                    </div>
                  </div>

                  <div className="two-col">
                    <div className="range-field">
                      <div className="range-head">
                        <span>Arabic Size</span>
                        <strong>{settings.default_arabic_size_sp} sp</strong>
                      </div>
                      <input
                        type="range"
                        min={14}
                        max={44}
                        className="range-slider"
                        value={settings.default_arabic_size_sp}
                        onChange={(e) => updateSetting("default_arabic_size_sp", Number(e.target.value))}
                      />
                    </div>

                    <div className="range-field">
                      <div className="range-head">
                        <span>Urdu Size</span>
                        <strong>{settings.default_urdu_size_sp} sp</strong>
                      </div>
                      <input
                        type="range"
                        min={10}
                        max={28}
                        className="range-slider"
                        value={settings.default_urdu_size_sp}
                        onChange={(e) => updateSetting("default_urdu_size_sp", Number(e.target.value))}
                      />
                    </div>

                    <div className="range-field">
                      <div className="range-head">
                        <span>English Size</span>
                        <strong>{settings.default_english_size_sp} sp</strong>
                      </div>
                      <input
                        type="range"
                        min={10}
                        max={26}
                        className="range-slider"
                        value={settings.default_english_size_sp}
                        onChange={(e) => updateSetting("default_english_size_sp", Number(e.target.value))}
                      />
                    </div>

                    <div className="range-field">
                      <div className="range-head">
                        <span>Lock Y% / Home Y%</span>
                        <strong>{settings.lock_pos_y}% / {settings.home_pos_y}%</strong>
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                        <input
                          type="range"
                          min={5}
                          max={95}
                          className="range-slider"
                          value={settings.lock_pos_y}
                          onChange={(e) => updateSetting("lock_pos_y", Number(e.target.value))}
                        />
                        <input
                          type="range"
                          min={5}
                          max={95}
                          className="range-slider"
                          value={settings.home_pos_y}
                          onChange={(e) => updateSetting("home_pos_y", Number(e.target.value))}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              <section className="surface-card panel-section">
                <div className="section-head">
                  <h2 className="section-title">Studio Live Preview</h2>
                  <span className="section-meta">{activePreviewSwatch.name}</span>
                </div>

                <div className="phone-preview-wrap">
                  <div
                    className="phone-preview"
                    style={{
                      background: previewBackdrop,
                      textAlign: alignCss
                    }}
                  >
                    <div className="phone-notch" />
                    {settings.show_ayat_default && (
                      <p
                        className="preview-arabic"
                        style={{
                          color: previewColors.arabic,
                          fontSize: Math.max(18, settings.default_arabic_size_sp + 4)
                        }}
                      >
                        فَإِنَّ مَعَ الْعُسْرِ يُسْرًا
                      </p>
                    )}
                    {settings.show_urdu_default && (
                      <p
                        className="preview-urdu"
                        style={{
                          color: previewColors.urdu,
                          fontSize: Math.max(12, settings.default_urdu_size_sp + 2)
                        }}
                      >
                        پس بے شک مشکل کے ساتھ آسانی ہے۔
                      </p>
                    )}
                    {settings.show_english_default && (
                      <p
                        className="preview-english"
                        style={{
                          color: previewColors.english,
                          fontSize: Math.max(11, settings.default_english_size_sp)
                        }}
                      >
                        So surely, with hardship comes ease.
                      </p>
                    )}
                    {settings.show_ref_default && (
                      <p
                        className="preview-ref"
                        style={{
                          color: previewColors.ref,
                          fontSize: Math.max(10, settings.default_ref_size_sp + 1)
                        }}
                      >
                        Quran • Ash-Sharh 94:5
                      </p>
                    )}
                  </div>

                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "center", marginTop: 6 }}>
                    {colors.slice(0, 12).map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setPreviewColorId(c.id)}
                        title={`${c.name} (${c.hex_code})`}
                        style={{
                          width: 24,
                          height: 24,
                          borderRadius: 999,
                          border: c.id === activePreviewSwatch.id ? "2px solid var(--accent)" : "none",
                          backgroundColor: c.hex_code,
                          cursor: "pointer"
                        }}
                      />
                    ))}
                  </div>
                </div>
              </section>
            </div>
          )}
        </form>
      )}

      <WallpaperColorModal
        open={colorModalOpen}
        editingColor={editingColor}
        submitting={submittingColor}
        serverError={colorFormError}
        onClose={() => setColorModalOpen(false)}
        onSubmit={handleSaveColor}
      />

      <ConfirmDeleteModal
        open={Boolean(deletingColor)}
        title={`Delete ${deletingColor?.name ?? "color"}?`}
        description={`This will permanently remove ${deletingColor?.name ?? ""} (${deletingColor?.hex_code ?? ""}) from PostgreSQL.`}
        previewHex={deletingColor?.hex_code}
        deleting={deleting}
        onCancel={() => setDeletingColor(null)}
        onConfirm={handleConfirmDeleteColor}
      />
    </div>
  );
}
