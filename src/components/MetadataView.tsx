import { useCallback, useEffect, useState, type FormEvent } from "react";
import { AlertTriangle, Bell, CheckCircle2, RefreshCw, Save, Shield, Smartphone } from "lucide-react";
import { ApiError, apiClient } from "../api/client";
import type { AppMetadata } from "../types/metadata";

interface MetadataViewProps {
  onNotify: (msg: string) => void;
}

interface ToggleItemProps {
  label: string;
  description: string;
  checked: boolean;
  onToggle: () => void;
}

function ToggleRow({ label, description, checked, onToggle }: ToggleItemProps) {
  return (
    <div className="toggle-row">
      <div>
        <p className="toggle-row-title">{label}</p>
        <p className="toggle-row-sub">{description}</p>
      </div>
      <button type="button" className="switch-btn" onClick={onToggle} aria-pressed={checked}>
        <span className={`switch-track ${checked ? "on" : ""}`}>
          <span className="switch-thumb" />
        </span>
        {checked ? "On" : "Off"}
      </button>
    </div>
  );
}

const FEATURE_MODULES: Array<{
  key: keyof Pick<
    AppMetadata,
    | "feature_wallpaper_enabled"
    | "feature_quran_enabled"
    | "feature_tasbih_enabled"
    | "feature_qibla_enabled"
    | "feature_duas_enabled"
    | "feature_umrah_enabled"
  >;
  label: string;
  description: string;
}> = [
  { key: "feature_wallpaper_enabled", label: "Live Wallpapers", description: "Ayat lock & home wallpaper builder" },
  { key: "feature_quran_enabled", label: "Read Quran", description: "114 Surahs & 30 Paras Mushaf reader" },
  { key: "feature_tasbih_enabled", label: "Tasbih Counter", description: "Daily Dhikr & Azkar tally counter" },
  { key: "feature_qibla_enabled", label: "Qibla Finder", description: "True-North Makkah compass" },
  { key: "feature_duas_enabled", label: "Daily Duas", description: "Morning & evening supplications" },
  { key: "feature_umrah_enabled", label: "Umrah Journey", description: "Step-by-step Tawaf & Sa'ee guide" }
];

export function MetadataView({ onNotify }: MetadataViewProps) {
  const [form, setForm] = useState<AppMetadata | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadMetadata = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.getAppMetadata();
      setForm(res.metadata);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to load app metadata.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadMetadata();
  }, [loadMetadata]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    setError(null);
    try {
      const { updated_at: _ignored, ...payload } = form;
      const res = await apiClient.updateAppMetadata(payload);
      setForm(res.metadata);
      onNotify("App metadata updated");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to save app metadata.");
    } finally {
      setSaving(false);
    }
  };

  if (loading && !form) {
    return <div className="surface-card panel-section">Loading app metadata configuration...</div>;
  }

  if (!form) {
    return (
      <div className="error-banner">
        {error ?? "Unable to load metadata."}
      </div>
    );
  }

  const updateField = <K extends keyof AppMetadata>(key: K, value: AppMetadata[K]) => {
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));
  };

  return (
    <form onSubmit={(e) => void handleSubmit(e)}>
      {error && <div className="error-banner">{error}</div>}

      <div
        className="surface-card toolbar-card"
        style={{ marginBottom: 18 }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <span className={`badge ${form.maintenance_mode ? "badge-hadees" : "badge-active"}`}>
            {form.maintenance_mode ? <AlertTriangle size={12} /> : <CheckCircle2 size={12} />}
            {form.maintenance_mode ? "Maintenance Mode ON" : "App Operational"}
          </span>
          <span className="section-meta">
            v{form.latest_version} • Min v{form.min_supported_version} • Updated{" "}
            {new Date(form.updated_at).toLocaleString()}
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => void loadMetadata()}
            disabled={loading || saving}
          >
            <RefreshCw size={15} />
            Reload
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            <Save size={15} />
            {saving ? "Saving..." : "Save Metadata"}
          </button>
        </div>
      </div>

      <div className="meta-grid">
        <section className="surface-card panel-section">
          <div className="section-head">
            <h2 className="section-title" style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              <Smartphone size={16} />
              App Identity &amp; Sharing
            </h2>
          </div>

          <div className="form-grid">
            <div className="two-col">
              <div>
                <label className="field-label">App Name</label>
                <input
                  className="input"
                  value={form.app_name}
                  onChange={(e) => updateField("app_name", e.target.value)}
                  placeholder="Islamic Wall"
                />
              </div>
              <div>
                <label className="field-label">Hero Greeting (Arabic)</label>
                <input
                  className="input"
                  dir="rtl"
                  value={form.hero_greeting}
                  onChange={(e) => updateField("hero_greeting", e.target.value)}
                  style={{ fontFamily: "Lateef, serif", fontSize: 18 }}
                  placeholder="السَّلَامُ عَلَيْكُمْ"
                />
              </div>
            </div>

            <div>
              <label className="field-label">App Tagline</label>
              <input
                className="input"
                value={form.tagline}
                onChange={(e) => updateField("tagline", e.target.value)}
                placeholder="Daily Quranic Verses, Sahih Ahadees & Live Wallpaper"
              />
            </div>

            <div>
              <label className="field-label">Share Message</label>
              <textarea
                className="textarea"
                rows={2}
                value={form.share_message}
                onChange={(e) => updateField("share_message", e.target.value)}
              />
            </div>

            <div className="two-col">
              <div>
                <label className="field-label">Play Store / Share URL</label>
                <input
                  className="input"
                  value={form.share_url}
                  onChange={(e) => updateField("share_url", e.target.value)}
                  placeholder="https://play.google.com/store/apps/details?id=com.islamicwall.app"
                />
              </div>
              <div>
                <label className="field-label">Support Email</label>
                <input
                  className="input"
                  value={form.support_email}
                  onChange={(e) => updateField("support_email", e.target.value)}
                  placeholder="support@islamicwall.app"
                />
              </div>
            </div>

            <div>
              <label className="field-label">Privacy Policy URL (optional)</label>
              <input
                className="input"
                value={form.privacy_policy_url}
                onChange={(e) => updateField("privacy_policy_url", e.target.value)}
                placeholder="https://islamicwall.app/privacy"
              />
            </div>
          </div>
        </section>

        <section className="surface-card panel-section">
          <div className="section-head">
            <h2 className="section-title" style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              <Shield size={16} />
              Version Control &amp; Maintenance
            </h2>
          </div>

          <div className="form-grid">
            <div className="two-col">
              <div>
                <label className="field-label">Latest Version</label>
                <input
                  className="input"
                  value={form.latest_version}
                  onChange={(e) => updateField("latest_version", e.target.value)}
                  placeholder="1.0.1"
                />
              </div>
              <div>
                <label className="field-label">Min Supported Version</label>
                <input
                  className="input"
                  value={form.min_supported_version}
                  onChange={(e) => updateField("min_supported_version", e.target.value)}
                  placeholder="1.0.0"
                />
              </div>
            </div>

            <ToggleRow
              label="Force Update"
              description="Require users below min supported version to update before continuing"
              checked={form.force_update}
              onToggle={() => updateField("force_update", !form.force_update)}
            />

            <ToggleRow
              label="Maintenance Mode"
              description="Show maintenance screen inside app during server upgrades"
              checked={form.maintenance_mode}
              onToggle={() => updateField("maintenance_mode", !form.maintenance_mode)}
            />

            <div>
              <label className="field-label">Maintenance Title</label>
              <input
                className="input"
                value={form.maintenance_title}
                onChange={(e) => updateField("maintenance_title", e.target.value)}
                placeholder="Scheduled Maintenance"
              />
            </div>

            <div>
              <label className="field-label">Maintenance Message</label>
              <textarea
                className="textarea"
                rows={2}
                value={form.maintenance_message}
                onChange={(e) => updateField("maintenance_message", e.target.value)}
              />
            </div>
          </div>
        </section>

        <section className="surface-card panel-section">
          <div className="section-head">
            <h2 className="section-title">Dynamic Module Controls</h2>
            <span className="section-meta">Toggle home screen modules live</span>
          </div>

          <div className="feature-toggle-grid" style={{ marginBottom: 14 }}>
            {FEATURE_MODULES.map((mod) => (
              <ToggleRow
                key={mod.key}
                label={mod.label}
                description={mod.description}
                checked={form[mod.key]}
                onToggle={() => updateField(mod.key, !form[mod.key])}
              />
            ))}
          </div>

          <div style={{ maxWidth: 260 }}>
            <label className="field-label">Content Sync Cooldown (minutes)</label>
            <input
              type="number"
              min={1}
              max={1440}
              className="input"
              value={form.content_sync_interval_mins}
              onChange={(e) => updateField("content_sync_interval_mins", Number(e.target.value) || 10)}
            />
          </div>
        </section>

        <section className="surface-card panel-section">
          <div className="section-head">
            <h2 className="section-title" style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              <Bell size={16} />
              In-App Announcement Banner
            </h2>
          </div>

          <div className="form-grid">
            <ToggleRow
              label="Enable In-App Notice"
              description="Display a dismissible announcement or promo card on launch"
              checked={form.notice_enabled}
              onToggle={() => updateField("notice_enabled", !form.notice_enabled)}
            />

            <div>
              <label className="field-label">Notice Title</label>
              <input
                className="input"
                value={form.notice_title}
                onChange={(e) => updateField("notice_title", e.target.value)}
                placeholder="Jummah Mubarak • New Collection Live"
              />
            </div>

            <div>
              <label className="field-label">Notice Message</label>
              <textarea
                className="textarea"
                rows={2}
                value={form.notice_message}
                onChange={(e) => updateField("notice_message", e.target.value)}
                placeholder="Explore newly added Quran Ayat & Sahih Bukhari wallpaper cards."
              />
            </div>

            <div className="two-col">
              <div>
                <label className="field-label">Action Button Text (optional)</label>
                <input
                  className="input"
                  value={form.notice_action_text}
                  onChange={(e) => updateField("notice_action_text", e.target.value)}
                  placeholder="Update App"
                />
              </div>
              <div>
                <label className="field-label">Action URL (optional)</label>
                <input
                  className="input"
                  value={form.notice_action_url}
                  onChange={(e) => updateField("notice_action_url", e.target.value)}
                  placeholder="https://play.google.com/store/apps/details?id=com.islamicwall.app"
                />
              </div>
            </div>
          </div>
        </section>
      </div>
    </form>
  );
}
