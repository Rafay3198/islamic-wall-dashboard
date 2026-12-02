import { useCallback, useEffect, useState } from "react";
import { Calendar, Compass, Image, RefreshCw, Search, Smartphone, Sparkles } from "lucide-react";
import { ApiError, apiClient } from "../api/client";
import type { AnalyticsSummaryResponse, DeviceRecord } from "../types/analytics";

const MODULE_LABELS: Record<string, string> = {
  wallpaper: "Live Wallpapers",
  quran: "Read Quran",
  quran_index: "Surah & Juz Index",
  tasbih: "Tasbih Counter",
  qibla: "Qibla Finder",
  umrah: "Umrah Journey",
  duas: "Daily Duas",
  ayat_library: "Ayat & Ahadees",
  settings: "Settings"
};

function formatDateTime(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  return dt.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

export function AnalyticsView() {
  const [days, setDays] = useState(14);
  const [summary, setSummary] = useState<AnalyticsSummaryResponse | null>(null);
  const [devices, setDevices] = useState<DeviceRecord[]>([]);
  const [devicesTotal, setDevicesTotal] = useState(0);
  const [devicePage, setDevicePage] = useState(1);
  const [selectedDate, setSelectedDate] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pageSize = 15;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput);
      setDevicePage(1);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [sumRes, devRes] = await Promise.all([
        apiClient.getAnalyticsSummary(days),
        apiClient.listDevices({
          date: selectedDate || undefined,
          search: debouncedSearch,
          page: devicePage,
          pageSize
        })
      ]);
      setSummary(sumRes);
      setDevices(devRes.items);
      setDevicesTotal(devRes.total);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to load analytics.");
    } finally {
      setLoading(false);
    }
  }, [days, selectedDate, debouncedSearch, devicePage]);

  useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics]);

  const maxModuleCount = Math.max(
    1,
    ...(summary?.module_usage.map((m) => Math.max(m.today_count, m.total_count)) ?? [1])
  );

  const totalPages = Math.max(1, Math.ceil(devicesTotal / pageSize));

  return (
    <div>
      {error && <div className="error-banner">{error}</div>}

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16, gap: 12, flexWrap: "wrap" }}>
        <div className="seg-tabs">
          {[7, 14, 30].map((d) => (
            <button
              key={d}
              type="button"
              className={`seg-tab ${days === d ? "active" : ""}`}
              onClick={() => setDays(d)}
            >
              Last {d} Days
            </button>
          ))}
        </div>

        <button type="button" className="btn btn-secondary" onClick={() => void loadAnalytics()} disabled={loading}>
          <RefreshCw size={15} />
          {loading ? "Refreshing..." : "Refresh Stats"}
        </button>
      </div>

      {/* KPI Cards */}
      <section className="stats-grid">
        <div className="surface-card stat-card">
          <div>
            <p className="stat-label">Installed Devices</p>
            <p className="stat-value">{summary?.total_devices ?? 0}</p>
            <p className="stat-sub">+{summary?.new_installs_today ?? 0} new today</p>
          </div>
          <div className="stat-icon">
            <Smartphone size={20} />
          </div>
        </div>

        <div className="surface-card stat-card">
          <div>
            <p className="stat-label">Reopens Today</p>
            <p className="stat-value">{summary?.reopens_today ?? 0}</p>
            <p className="stat-sub">{summary?.reopens_total ?? 0} total opens</p>
          </div>
          <div className="stat-icon">
            <Compass size={20} />
          </div>
        </div>

        <div className="surface-card stat-card">
          <div>
            <p className="stat-label">Wallpapers Applied</p>
            <p className="stat-value">{summary?.wallpaper_applied_today ?? 0}</p>
            <p className="stat-sub">{summary?.wallpaper_applied_total ?? 0} all-time</p>
          </div>
          <div className="stat-icon">
            <Image size={20} />
          </div>
        </div>

        <div className="surface-card stat-card">
          <div>
            <p className="stat-label">Umrah Completed</p>
            <p className="stat-value">{summary?.umrah_completed_today ?? 0}</p>
            <p className="stat-sub">{summary?.umrah_completed_total ?? 0} all-time</p>
          </div>
          <div className="stat-icon">
            <Sparkles size={20} />
          </div>
        </div>
      </section>

      {/* Module Usage + Date-Wise Breakdown */}
      <div className="analytics-two-col">
        <section className="surface-card panel-section">
          <div className="section-head">
            <h2 className="section-title">Module Usage (Today / Total)</h2>
            <span className="section-meta">{summary?.module_opens_today ?? 0} opens today</span>
          </div>

          {(!summary || summary.module_usage.length === 0) ? (
            <p className="empty-inline">No module opens recorded yet.</p>
          ) : (
            <div className="module-bars">
              {summary.module_usage.map((m) => {
                const label = MODULE_LABELS[m.module] ?? m.module;
                const pct = Math.max(6, Math.round((m.today_count / maxModuleCount) * 100));
                return (
                  <div key={m.module} className="module-bar-item">
                    <div className="module-bar-head">
                      <span className="module-bar-name">{label}</span>
                      <span className="module-bar-count">
                        <strong>{m.today_count}</strong> today · {m.total_count} total
                      </span>
                    </div>
                    <div className="module-bar-track">
                      <div className="module-bar-fill" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="surface-card panel-section">
          <div className="section-head">
            <h2 className="section-title">Date-Wise Activity</h2>
            <span className="section-meta">Click a date to filter devices</span>
          </div>

          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Installs</th>
                  <th>Reopens</th>
                  <th>Modules</th>
                  <th>Wallpapers</th>
                  <th>Umrah</th>
                </tr>
              </thead>
              <tbody>
                {(summary?.daily_stats ?? []).map((row) => {
                  const isSelected = selectedDate === row.date;
                  return (
                    <tr
                      key={row.date}
                      className={isSelected ? "selected-row" : "clickable-row"}
                      onClick={() => {
                        setSelectedDate(isSelected ? "" : row.date);
                        setDevicePage(1);
                      }}
                    >
                      <td><strong>{row.date}</strong></td>
                      <td>{row.new_installs}</td>
                      <td>{row.reopens}</td>
                      <td>{row.module_opens}</td>
                      <td>{row.wallpaper_applied}</td>
                      <td>{row.umrah_completed}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Installed Devices List */}
      <section className="surface-card panel-section" style={{ marginTop: 18 }}>
        <div className="section-head" style={{ flexWrap: "wrap", gap: 12 }}>
          <div>
            <h2 className="section-title">Installed Devices ({devicesTotal})</h2>
            <p className="page-subtitle" style={{ marginTop: 2 }}>
              {selectedDate ? `Showing devices first installed on ${selectedDate}` : "All registered Android installations"}
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <Calendar size={15} style={{ color: "var(--text-muted)" }} />
              <input
                type="date"
                className="input"
                style={{ width: "auto" }}
                value={selectedDate}
                onChange={(e) => {
                  setSelectedDate(e.target.value);
                  setDevicePage(1);
                }}
              />
              {selectedDate && (
                <button
                  type="button"
                  className="btn btn-subtle"
                  onClick={() => {
                    setSelectedDate("");
                    setDevicePage(1);
                  }}
                >
                  All Dates
                </button>
              )}
            </div>

            <div className="search-box" style={{ minWidth: 220 }}>
              <Search size={15} className="search-icon" />
              <input
                className="input with-icon"
                placeholder="Search Pixel, Samsung, OS..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
            </div>
          </div>
        </div>

        {devices.length === 0 ? (
          <p className="empty-inline">
            {loading ? "Loading devices..." : "No devices recorded for the selected date/filter."}
          </p>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Device Model</th>
                  <th>OS</th>
                  <th>App Version</th>
                  <th>Installed On</th>
                  <th>Last Active</th>
                  <th>Opens</th>
                </tr>
              </thead>
              <tbody>
                {devices.map((dev) => {
                  const displayName = [dev.manufacturer, dev.model].filter(Boolean).join(" ") || dev.device_id;
                  return (
                    <tr key={dev.device_id}>
                      <td>
                        <strong>{displayName}</strong>
                        <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{dev.device_id.slice(0, 18)}…</div>
                      </td>
                      <td>Android {dev.os_version || "?"} (SDK {dev.sdk_int})</td>
                      <td>v{dev.app_version || "—"}</td>
                      <td>{formatDateTime(dev.first_seen_at)}</td>
                      <td>{formatDateTime(dev.last_seen_at)}</td>
                      <td><strong>{dev.open_count}</strong></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="pagination">
          <span>
            Showing {devices.length} of {devicesTotal} devices (Page {devicePage} of {totalPages})
          </span>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={devicePage <= 1}
              onClick={() => setDevicePage((p) => Math.max(1, p - 1))}
            >
              Previous
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={devicePage >= totalPages}
              onClick={() => setDevicePage((p) => Math.min(totalPages, p + 1))}
            >
              Next
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
