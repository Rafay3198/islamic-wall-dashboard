import { useCallback, useEffect, useState } from "react";
import { BookMarked, Compass, Footprints, Orbit, Pencil, Plus, RefreshCw, Search, Trash2 } from "lucide-react";
import { ApiError, apiClient } from "../api/client";
import {
  UMRAH_SECTIONS,
  UMRAH_SECTION_LABELS,
  type CreateUmrahItemInput,
  type UmrahFilterSection,
  type UmrahItem,
  type UmrahStats
} from "../types/umrah";
import { ConfirmDeleteModal } from "./ConfirmDeleteModal";
import { UmrahFormModal } from "./UmrahFormModal";

interface UmrahViewProps {
  onNotify: (msg: string) => void;
}

const EMPTY_STATS: UmrahStats = {
  total: 0,
  tawaf_count: 0,
  saee_count: 0,
  sunnah_count: 0,
  active_count: 0,
  inactive_count: 0
};

export function UmrahView({ onNotify }: UmrahViewProps) {
  const [stats, setStats] = useState<UmrahStats>(EMPTY_STATS);
  const [items, setItems] = useState<UmrahItem[]>([]);
  const [total, setTotal] = useState(0);
  const [sectionFilter, setSectionFilter] = useState<UmrahFilterSection>("all");
  const [activeOnly, setActiveOnly] = useState(false);
  const [showUrdu, setShowUrdu] = useState(true);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<UmrahItem | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [deletingItem, setDeletingItem] = useState<UmrahItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput);
    }, 220);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const loadUmrah = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsRes, listRes] = await Promise.all([
        apiClient.getUmrahStats(),
        apiClient.listUmrahItems({
          section: sectionFilter,
          active_only: activeOnly ? true : undefined,
          search: debouncedSearch,
          page: 1,
          page_size: 100
        })
      ]);
      setStats(statsRes);
      setItems(listRes.items);
      setTotal(listRes.total);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to load Umrah guide data.");
    } finally {
      setLoading(false);
    }
  }, [sectionFilter, activeOnly, debouncedSearch]);

  useEffect(() => {
    void loadUmrah();
  }, [loadUmrah]);

  const openCreateModal = () => {
    setEditingItem(null);
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (item: UmrahItem) => {
    setEditingItem(item);
    setFormError(null);
    setModalOpen(true);
  };

  const handleSave = async (payload: CreateUmrahItemInput) => {
    setSubmitting(true);
    setFormError(null);
    try {
      if (editingItem) {
        const res = await apiClient.updateUmrahItem(editingItem.id, payload);
        onNotify(`Updated "${res.item.title}"`);
      } else {
        const res = await apiClient.createUmrahItem(payload);
        onNotify(`Created "${res.item.title}"`);
      }
      setModalOpen(false);
      await loadUmrah();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Failed to save Umrah entry.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (item: UmrahItem) => {
    setTogglingId(item.id);
    try {
      const res = await apiClient.updateUmrahItem(item.id, { is_active: !item.is_active });
      onNotify(res.item.is_active ? `Published "${item.title}"` : `Hidden "${item.title}"`);
      await loadUmrah();
    } catch (err) {
      onNotify(err instanceof ApiError ? err.message : "Failed to update Umrah entry.");
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem) return;
    setDeleting(true);
    try {
      await apiClient.deleteUmrahItem(deletingItem.id);
      onNotify(`Deleted "${deletingItem.title}"`);
      setDeletingItem(null);
      await loadUmrah();
    } catch (err) {
      onNotify(err instanceof ApiError ? err.message : "Failed to delete Umrah entry.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <section className="stats-grid">
        <div className="surface-card stat-card">
          <div>
            <p className="stat-label">Total Guide Items</p>
            <p className="stat-value">{stats.total}</p>
            <p className="stat-sub">{stats.active_count} active • {stats.inactive_count} hidden</p>
          </div>
          <div className="stat-icon">
            <Compass size={20} />
          </div>
        </div>

        <div className="surface-card stat-card">
          <div>
            <p className="stat-label">Tawaf Duas</p>
            <p className="stat-value">{stats.tawaf_count}</p>
            <p className="stat-sub">Istilam (0) + Rounds 1–7</p>
          </div>
          <div className="stat-icon">
            <Orbit size={20} />
          </div>
        </div>

        <div className="surface-card stat-card">
          <div>
            <p className="stat-label">Sa&apos;ee Laps</p>
            <p className="stat-value">{stats.saee_count}</p>
            <p className="stat-sub">Mount Safa (0) + Laps 1–7</p>
          </div>
          <div className="stat-icon">
            <Footprints size={20} />
          </div>
        </div>

        <div className="surface-card stat-card">
          <div>
            <p className="stat-label">Sunnah Guide</p>
            <p className="stat-value">{stats.sunnah_count}</p>
            <p className="stat-sub">Ihram, Nafil, Zamzam, Halq</p>
          </div>
          <div className="stat-icon" style={{ background: "var(--emerald-soft)", color: "var(--emerald)" }}>
            <BookMarked size={20} />
          </div>
        </div>
      </section>

      <section className="surface-card toolbar-card">
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <div className="seg-tabs">
            <button
              type="button"
              className={`seg-tab ${sectionFilter === "all" ? "active" : ""}`}
              onClick={() => setSectionFilter("all")}
            >
              All ({stats.total})
            </button>
            {UMRAH_SECTIONS.map((sec) => (
              <button
                key={sec.key}
                type="button"
                className={`seg-tab ${sectionFilter === sec.key ? "active" : ""}`}
                onClick={() => setSectionFilter(sec.key)}
              >
                {sec.label}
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

          <button
            type="button"
            className="switch-btn"
            onClick={() => setShowUrdu((v) => !v)}
          >
            <span className={`switch-track ${showUrdu ? "on" : ""}`}>
              <span className="switch-thumb" />
            </span>
            Show Urdu
          </button>
        </div>

        <div className="toolbar-right" style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <div className="search-box">
            <Search size={15} className="search-icon" />
            <input
              className="input with-icon"
              placeholder="Search Tawaf, Safa, Istilam, Halq..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>

          <button type="button" className="btn btn-secondary" onClick={() => void loadUmrah()} disabled={loading}>
            <RefreshCw size={15} />
            Refresh
          </button>
          <button type="button" className="btn btn-primary" onClick={openCreateModal}>
            <Plus size={16} />
            Add Entry
          </button>
        </div>
      </section>

      {error && <div className="error-banner">{error}</div>}

      {loading && items.length === 0 ? (
        <div className="surface-card empty-state">Loading Umrah rounds and Sunnah steps...</div>
      ) : items.length === 0 ? (
        <div className="surface-card empty-state">
          No Umrah entries match this filter. Click &ldquo;Add Entry&rdquo; to create one.
        </div>
      ) : (
        <div className="content-list">
          {items.map((item) => (
            <article key={item.id} className="surface-card content-card">
              <div className="content-row">
                <div>
                  <div className="content-meta-line">
                    <span className={`badge ${item.section === "sunnah" ? "badge-ayat" : "badge-hadees"}`}>
                      {UMRAH_SECTION_LABELS[item.section]}
                    </span>
                    {item.section !== "sunnah" && item.round_number !== undefined && (
                      <span className="badge badge-active">
                        {item.round_number === 0 ? "Start (0)" : `Round ${item.round_number}/7`}
                      </span>
                    )}
                    {item.section === "sunnah" && item.step_tag && (
                      <span className="ref-pill">{item.step_tag}</span>
                    )}
                    <span className="ref-pill">Order #{item.sort_order}</span>
                  </div>

                  <h3 style={{ margin: "0 0 6px", fontSize: 15, fontWeight: 600, color: "var(--text-primary)" }}>
                    {item.title}
                  </h3>

                  {item.route_hint && (
                    <p style={{ margin: "0 0 8px", fontSize: 12, color: "var(--accent-text)", fontWeight: 500 }}>
                      {item.route_hint}
                    </p>
                  )}

                  {item.summary && (
                    <p style={{ margin: "0 0 10px", fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.55 }}>
                      {item.summary}
                    </p>
                  )}

                  {item.arabic && (
                    <p className="arabic-line" dir="rtl">
                      {item.arabic}
                    </p>
                  )}

                  {item.transliteration && (
                    <p style={{ margin: "6px 0", fontSize: 12.5, fontStyle: "italic", color: "var(--text-secondary)" }}>
                      {item.transliteration}
                    </p>
                  )}

                  {item.translation && (
                    <p className="english-line">{item.translation}</p>
                  )}

                  {showUrdu && item.translation_ur && (
                    <p className="urdu-text" dir="rtl" style={{ margin: "6px 0 0" }}>
                      {item.translation_ur}
                    </p>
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
                      title="Edit entry"
                      aria-label={`Edit ${item.title}`}
                      onClick={() => openEditModal(item)}
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn danger"
                      title="Delete entry"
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
        <span>Showing {items.length} of {total} Umrah companion entries</span>
      </div>

      <UmrahFormModal
        open={modalOpen}
        editingItem={editingItem}
        submitting={submitting}
        serverError={formError}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSave}
      />

      <ConfirmDeleteModal
        open={Boolean(deletingItem)}
        title={`Delete "${deletingItem?.title ?? "Umrah Entry"}"?`}
        description={`This will permanently remove ${UMRAH_SECTION_LABELS[deletingItem?.section ?? "tawaf"]} entry #${deletingItem?.id ?? ""} from PostgreSQL.`}
        deleting={deleting}
        onCancel={() => setDeletingItem(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
