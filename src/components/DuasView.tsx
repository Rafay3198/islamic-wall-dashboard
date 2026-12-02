import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Pencil, Plus, RefreshCw, Repeat, Search, Sparkles, Trash2, EyeOff } from "lucide-react";
import { ApiError, apiClient } from "../api/client";
import {
  DUA_CATEGORIES,
  DUA_CATEGORY_LABELS,
  type CreateDuaInput,
  type DuaFilterCategory,
  type DuaItem,
  type DuaStats
} from "../types/dua";
import { ConfirmDeleteModal } from "./ConfirmDeleteModal";
import { DuaFormModal } from "./DuaFormModal";

interface DuasViewProps {
  onNotify: (msg: string) => void;
}

const EMPTY_STATS: DuaStats = {
  total: 0,
  active_count: 0,
  inactive_count: 0,
  morning_evening_count: 0,
  home_sleep_count: 0,
  masjid_prayer_count: 0,
  food_travel_count: 0,
  peace_shifa_count: 0,
  repeated_azkar_count: 0
};

export function DuasView({ onNotify }: DuasViewProps) {
  const [stats, setStats] = useState<DuaStats>(EMPTY_STATS);
  const [items, setItems] = useState<DuaItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const pageSize = 25;

  const [categoryFilter, setCategoryFilter] = useState<DuaFilterCategory>("all");
  const [activeOnly, setActiveOnly] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<DuaItem | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [deletingItem, setDeletingItem] = useState<DuaItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(1);
    }, 220);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const loadDuas = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsRes, listRes] = await Promise.all([
        apiClient.getDuaStats(),
        apiClient.listDuas({
          category: categoryFilter,
          active_only: activeOnly ? true : undefined,
          search: debouncedSearch,
          page,
          page_size: pageSize
        })
      ]);
      setStats(statsRes);
      setItems(listRes.items);
      setTotal(listRes.total);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to load daily duas.");
    } finally {
      setLoading(false);
    }
  }, [categoryFilter, activeOnly, debouncedSearch, page]);

  useEffect(() => {
    void loadDuas();
  }, [loadDuas]);

  const openCreateModal = () => {
    setEditingItem(null);
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (item: DuaItem) => {
    setEditingItem(item);
    setFormError(null);
    setModalOpen(true);
  };

  const handleSaveDua = async (payload: CreateDuaInput) => {
    setSubmitting(true);
    setFormError(null);
    try {
      if (editingItem) {
        const res = await apiClient.updateDua(editingItem.id, payload);
        onNotify(`Updated Dua "${res.item.title}"`);
      } else {
        const res = await apiClient.createDua(payload);
        onNotify(`Created Dua "${res.item.title}"`);
      }
      setModalOpen(false);
      await loadDuas();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Failed to save dua.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (item: DuaItem) => {
    setTogglingId(item.id);
    try {
      const res = await apiClient.updateDua(item.id, { is_active: !item.is_active });
      onNotify(res.item.is_active ? `Published "${item.title}"` : `Hidden "${item.title}"`);
      await loadDuas();
    } catch (err) {
      onNotify(err instanceof ApiError ? err.message : "Failed to update dua status.");
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem) return;
    setDeleting(true);
    try {
      await apiClient.deleteDua(deletingItem.id);
      onNotify(`Deleted "${deletingItem.title}"`);
      setDeletingItem(null);
      if (items.length === 1 && page > 1) {
        setPage((p) => p - 1);
      } else {
        await loadDuas();
      }
    } catch (err) {
      onNotify(err instanceof ApiError ? err.message : "Failed to delete dua.");
    } finally {
      setDeleting(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div>
      <section className="stats-grid">
        <div className="surface-card stat-card">
          <div>
            <p className="stat-label">Total Duas</p>
            <p className="stat-value">{stats.total}</p>
            <p className="stat-sub">5 Masnoon categories</p>
          </div>
          <div className="stat-icon">
            <Sparkles size={20} />
          </div>
        </div>

        <div className="surface-card stat-card">
          <div>
            <p className="stat-label">Active in App</p>
            <p className="stat-value">{stats.active_count}</p>
            <p className="stat-sub">Synced to Android reader</p>
          </div>
          <div className="stat-icon" style={{ background: "var(--emerald-soft)", color: "var(--emerald)" }}>
            <CheckCircle2 size={20} />
          </div>
        </div>

        <div className="surface-card stat-card">
          <div>
            <p className="stat-label">Repeated Azkar</p>
            <p className="stat-value">{stats.repeated_azkar_count}</p>
            <p className="stat-sub">With 3× / 7× tally counter</p>
          </div>
          <div className="stat-icon">
            <Repeat size={20} />
          </div>
        </div>

        <div className="surface-card stat-card">
          <div>
            <p className="stat-label">Hidden Drafts</p>
            <p className="stat-value">{stats.inactive_count}</p>
            <p className="stat-sub">Excluded from app sync</p>
          </div>
          <div className="stat-icon">
            <EyeOff size={20} />
          </div>
        </div>
      </section>

      <section className="surface-card toolbar-card">
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <div className="seg-tabs" style={{ flexWrap: "wrap" }}>
            <button
              type="button"
              className={`seg-tab ${categoryFilter === "all" ? "active" : ""}`}
              onClick={() => {
                setCategoryFilter("all");
                setPage(1);
              }}
            >
              All ({stats.total})
            </button>
            {DUA_CATEGORIES.map((cat) => (
              <button
                key={cat.key}
                type="button"
                className={`seg-tab ${categoryFilter === cat.key ? "active" : ""}`}
                onClick={() => {
                  setCategoryFilter(cat.key);
                  setPage(1);
                }}
              >
                {cat.label}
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

        <div className="toolbar-right" style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <div className="search-box">
            <Search size={15} className="search-icon" />
            <input
              className="input with-icon"
              placeholder="Search title, Arabic, Bukhari, Safar..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>

          <button type="button" className="btn btn-secondary" onClick={() => void loadDuas()} disabled={loading}>
            <RefreshCw size={15} />
            Refresh
          </button>
          <button type="button" className="btn btn-primary" onClick={openCreateModal}>
            <Plus size={16} />
            Add Dua
          </button>
        </div>
      </section>

      {error && <div className="error-banner">{error}</div>}

      {loading && items.length === 0 ? (
        <div className="surface-card empty-state">Loading daily duas from PostgreSQL...</div>
      ) : items.length === 0 ? (
        <div className="surface-card empty-state">
          No duas match this filter. Click &ldquo;Add Dua&rdquo; to create one.
        </div>
      ) : (
        <div className="content-list">
          {items.map((item) => (
            <article key={item.id} className="surface-card content-card">
              <div className="content-row">
                <div>
                  <div className="content-meta-line">
                    <span className="badge badge-ayat">{DUA_CATEGORY_LABELS[item.category]}</span>
                    {item.repeat_target > 1 && (
                      <span className="badge badge-active">
                        <Repeat size={11} />
                        {item.repeat_target}× Azkar
                      </span>
                    )}
                    <span className="ref-pill">#{item.sort_order} • {item.slug}</span>
                  </div>

                  <h3 style={{ margin: "0 0 8px", fontSize: 15, fontWeight: 600, color: "var(--text-primary)" }}>
                    {item.title}
                  </h3>

                  <p className="arabic-line" dir="rtl">
                    {item.arabic}
                  </p>

                  {item.transliteration && (
                    <p style={{ margin: "6px 0", fontSize: 12.5, fontStyle: "italic", color: "var(--text-secondary)" }}>
                      {item.transliteration}
                    </p>
                  )}

                  {item.urdu && (
                    <p className="urdu-line" dir="rtl">
                      {item.urdu}
                    </p>
                  )}

                  <p className="english-line">{item.english}</p>

                  {item.reference && (
                    <p className="ref-caption">— {item.reference}</p>
                  )}
                </div>

                <div className="row-actions">
                  <button
                    type="button"
                    className="switch-btn"
                    disabled={togglingId === item.id}
                    onClick={() => void handleToggleActive(item)}
                  >
                    <span className={`switch-track ${item.is_active ? "on" : ""}`}>
                      <span className="switch-thumb" />
                    </span>
                    {item.is_active ? "Active" : "Hidden"}
                  </button>

                  <div className="action-btns">
                    <button
                      type="button"
                      className="icon-btn"
                      title="Edit dua"
                      aria-label={`Edit ${item.title}`}
                      onClick={() => openEditModal(item)}
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn danger"
                      title="Delete dua"
                      aria-label={`Delete ${item.title}`}
                      onClick={() => setDeletingItem(item)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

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

      <DuaFormModal
        open={modalOpen}
        editingItem={editingItem}
        submitting={submitting}
        serverError={formError}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSaveDua}
      />

      <ConfirmDeleteModal
        open={Boolean(deletingItem)}
        title={`Delete "${deletingItem?.title ?? "Dua"}"?`}
        description={`This will permanently remove Dua #${deletingItem?.id ?? ""} (${deletingItem?.slug ?? ""}) from PostgreSQL.`}
        deleting={deleting}
        onCancel={() => setDeletingItem(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
