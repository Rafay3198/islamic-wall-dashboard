import { useCallback, useEffect, useState } from "react";
import { Moon, Plus, RefreshCw, Search, Sun } from "lucide-react";
import { ApiError, apiClient } from "./api/client";
import { AnalyticsView } from "./components/AnalyticsView";
import { ConfirmDeleteModal } from "./components/ConfirmDeleteModal";
import { ContentFormModal } from "./components/ContentFormModal";
import { ContentTable } from "./components/ContentTable";
import { DuasView } from "./components/DuasView";
import { LoginPage, type PanelSession } from "./components/LoginPage";
import { MetadataView } from "./components/MetadataView";
import { Sidebar, type PanelTab } from "./components/Sidebar";
import { StatsGrid } from "./components/StatsGrid";
import { UmrahView } from "./components/UmrahView";
import { WallpaperView } from "./components/WallpaperView";
import type {
  ContentFilterType,
  ContentItem,
  ContentStats,
  CreateContentInput,
  HealthStatus
} from "./types/content";

const THEME_KEY = "islamicwall_panel_theme";
const SESSION_KEY = "islamicwall_panel_session";

const EMPTY_STATS: ContentStats = {
  total: 0,
  ayat_count: 0,
  hadees_count: 0,
  active_count: 0,
  inactive_count: 0
};

function readInitialTheme(): "light" | "dark" {
  const saved = window.localStorage.getItem(THEME_KEY);
  return saved === "dark" ? "dark" : "light";
}

function readSavedSession(): PanelSession | null {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PanelSession>;
    if (parsed.email && parsed.name) {
      return parsed as PanelSession;
    }
    return null;
  } catch {
    return null;
  }
}

const TAB_HEADER: Record<PanelTab, { title: string; subtitle: string }> = {
  contents: {
    title: "Ayat & Ahadees Database",
    subtitle: "Manage Quranic verses and Sahih Ahadees served to the Islamic Wall Android app"
  },
  duas: {
    title: "Daily Duas & Masnoon Azkar",
    subtitle: "Manage categorized daily supplications, repeat counts, and translations synced to the app"
  },
  umrah: {
    title: "Umrah Guide & Rounds",
    subtitle: "Manage Tawaf (0–7) duas, Sa'ee (0–7) laps, and Sunnah Guide steps synced to the app"
  },
  wallpaper: {
    title: "Wallpaper Studio & Colors",
    subtitle: "Manage dynamic background colors CRUD and default wallpaper studio preferences"
  },
  metadata: {
    title: "App Metadata & Remote Controls",
    subtitle: "Control app identity, version gates, announcements, and dynamic module toggles"
  },
  analytics: {
    title: "App Analytics & Devices",
    subtitle: "Date-wise installs, reopens, module usage, wallpapers applied, and Umrah completions"
  }
};

export function App() {
  const [theme, setTheme] = useState<"light" | "dark">(readInitialTheme);
  const [session, setSession] = useState<PanelSession | null>(readSavedSession);
  const [activeTab, setActiveTab] = useState<PanelTab>("contents");

  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [healthError, setHealthError] = useState(false);

  const [stats, setStats] = useState<ContentStats>(EMPTY_STATS);
  const [items, setItems] = useState<ContentItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const pageSize = 12;

  const [typeFilter, setTypeFilter] = useState<ContentFilterType>("mix");
  const [activeOnly, setActiveOnly] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ContentItem | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [deletingItem, setDeletingItem] = useState<ContentItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    window.localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  }, []);

  const handleLogin = useCallback((nextSession: PanelSession) => {
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(nextSession));
    setSession(nextSession);
  }, []);

  const handleLogout = useCallback(() => {
    window.localStorage.removeItem(SESSION_KEY);
    setSession(null);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(1);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const loadHealthAndStats = useCallback(async () => {
    try {
      const [h, s] = await Promise.all([apiClient.getHealth(), apiClient.getStats()]);
      setHealth(h);
      setHealthError(false);
      setStats(s);
    } catch {
      setHealthError(true);
    }
  }, []);

  const loadContents = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await apiClient.listContents({
        type: typeFilter,
        active_only: activeOnly ? true : undefined,
        search: debouncedSearch,
        page,
        page_size: pageSize
      });
      setItems(res.items);
      setTotal(res.total);
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Unable to reach backend API.";
      setLoadError(msg);
    } finally {
      setLoading(false);
    }
  }, [typeFilter, activeOnly, debouncedSearch, page]);

  const refreshAll = useCallback(async () => {
    await Promise.all([loadHealthAndStats(), loadContents()]);
  }, [loadHealthAndStats, loadContents]);

  useEffect(() => {
    if (!session) return;
    void loadHealthAndStats();
  }, [session, loadHealthAndStats]);

  useEffect(() => {
    if (!session || activeTab !== "contents") return;
    void loadContents();
  }, [session, activeTab, loadContents]);

  if (!session) {
    return <LoginPage theme={theme} onToggleTheme={toggleTheme} onLogin={handleLogin} />;
  }

  const openCreateModal = () => {
    setEditingItem(null);
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (item: ContentItem) => {
    setEditingItem(item);
    setFormError(null);
    setModalOpen(true);
  };

  const handleFormSubmit = async (payload: CreateContentInput) => {
    setSubmitting(true);
    setFormError(null);
    try {
      if (editingItem) {
        await apiClient.updateContent(editingItem.id, payload);
        showToast(`Updated #${editingItem.id}`);
      } else {
        const created = await apiClient.createContent(payload);
        showToast(`Created #${created.item.id}`);
      }
      setModalOpen(false);
      await refreshAll();
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Failed to save content.";
      setFormError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (item: ContentItem) => {
    setTogglingId(item.id);
    try {
      const res = await apiClient.updateContent(item.id, { is_active: !item.is_active });
      showToast(res.item.is_active ? `Published #${item.id}` : `Hidden #${item.id}`);
      await refreshAll();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : "Failed to update status.");
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem) return;
    setDeleting(true);
    try {
      await apiClient.deleteContent(deletingItem.id);
      showToast(`Deleted #${deletingItem.id}`);
      setDeletingItem(null);
      if (items.length === 1 && page > 1) {
        setPage((p) => p - 1);
      } else {
        await refreshAll();
      }
      await loadHealthAndStats();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : "Failed to delete item.");
    } finally {
      setDeleting(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="app-shell">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        health={health}
        healthError={healthError}
        session={session}
        onLogout={handleLogout}
      />

      <main className="main-area">
        <header className="topbar">
          <div>
            <h1 className="page-title">{TAB_HEADER[activeTab].title}</h1>
            <p className="page-subtitle">{TAB_HEADER[activeTab].subtitle}</p>
          </div>

          <div className="topbar-actions">
            <button
              type="button"
              className="icon-btn"
              onClick={toggleTheme}
              title={theme === "light" ? "Switch to Dark Mode" : "Switch to Light Mode"}
              aria-label="Toggle theme"
              style={{ width: 38, height: 38 }}
            >
              {theme === "light" ? <Moon size={16} /> : <Sun size={16} />}
            </button>
            {activeTab === "contents" && (
              <>
                <button type="button" className="btn btn-secondary" onClick={() => void refreshAll()}>
                  <RefreshCw size={15} />
                  Refresh
                </button>
                <button type="button" className="btn btn-primary" onClick={openCreateModal}>
                  <Plus size={16} />
                  Add Ayat / Hadees
                </button>
              </>
            )}
          </div>
        </header>

        {activeTab === "analytics" ? (
          <AnalyticsView />
        ) : activeTab === "duas" ? (
          <DuasView onNotify={showToast} />
        ) : activeTab === "umrah" ? (
          <UmrahView onNotify={showToast} />
        ) : activeTab === "wallpaper" ? (
          <WallpaperView onNotify={showToast} />
        ) : activeTab === "metadata" ? (
          <MetadataView onNotify={showToast} />
        ) : (
          <>
            <StatsGrid stats={stats} />

            <section className="surface-card toolbar-card">
              <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                <div className="seg-tabs">
                  {(
                    [
                      { key: "mix", label: "All" },
                      { key: "ayat", label: "Quran Ayat" },
                      { key: "hadees", label: "Ahadees" }
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      className={`seg-tab ${typeFilter === tab.key ? "active" : ""}`}
                      onClick={() => {
                        setTypeFilter(tab.key);
                        setPage(1);
                      }}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  className="switch-btn"
                  onClick={() => {
                    setActiveOnly((v) => !v);
                    setPage(1);
                  }}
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
                    placeholder="Search Arabic, Urdu, English, 94:5, Bukhari..."
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                  />
                </div>
              </div>
            </section>

            {loadError && (
              <div className="error-banner">
                Backend connection error: {loadError}. Make sure <code>make dev</code> is running in <code>backend/</code>.
              </div>
            )}

            <ContentTable
              items={items}
              loading={loading}
              togglingId={togglingId}
              onToggleActive={(item) => void handleToggleActive(item)}
              onEdit={openEditModal}
              onDelete={setDeletingItem}
            />

            <div className="pagination">
              <span>
                Showing {items.length} of {total} entries (Page {page} of {totalPages})
              </span>
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </main>

      <ContentFormModal
        open={modalOpen}
        editingItem={editingItem}
        submitting={submitting}
        serverError={formError}
        onClose={() => setModalOpen(false)}
        onSubmit={handleFormSubmit}
      />

      <ConfirmDeleteModal
        open={Boolean(deletingItem)}
        title={`Delete ${deletingItem?.type === "ayat" ? "Quran Ayat" : "Hadees"}?`}
        description={
          deletingItem
            ? `This will permanently remove ${
                deletingItem.type === "ayat"
                  ? `Ayat ${deletingItem.ayat_number}`
                  : `${deletingItem.hadees_book ? `${deletingItem.hadees_book} ` : ""}#${deletingItem.hadees_number}`
              } (ID #${deletingItem.id}) from PostgreSQL.`
            : ""
        }
        deleting={deleting}
        onCancel={() => setDeletingItem(null)}
        onConfirm={handleConfirmDelete}
      />

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
