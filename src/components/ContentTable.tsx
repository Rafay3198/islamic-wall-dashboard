import { Pencil, Trash2 } from "lucide-react";
import type { ContentItem } from "../types/content";

interface ContentTableProps {
  items: ContentItem[];
  loading: boolean;
  togglingId: number | null;
  onToggleActive: (item: ContentItem) => void;
  onEdit: (item: ContentItem) => void;
  onDelete: (item: ContentItem) => void;
}

export function ContentTable({
  items,
  loading,
  togglingId,
  onToggleActive,
  onEdit,
  onDelete
}: ContentTableProps) {
  if (loading && items.length === 0) {
    return (
      <div className="surface-card empty-state">
        Loading records from PostgreSQL...
      </div>
    );
  }

  if (!loading && items.length === 0) {
    return (
      <div className="surface-card empty-state">
        No Ayat or Ahadees found for this filter. Click <strong>Add Ayat / Hadees</strong> to create your first entry.
      </div>
    );
  }

  return (
    <div className="content-list">
      {items.map((item) => {
        const isAyat = item.type === "ayat";
        const identifier = isAyat
          ? `Ayat ${item.ayat_number || "-"}`
          : item.hadees_book
            ? `${item.hadees_book} #${item.hadees_number || "-"}`
            : `Hadees #${item.hadees_number || "-"}`;

        return (
          <article key={item.id} className="surface-card content-row">
            <div>
              <div className="row-meta">
                <span className={`badge ${isAyat ? "badge-ayat" : "badge-hadees"}`}>
                  {isAyat ? "Quran Ayat" : "Hadees"}
                </span>
                <span className="badge badge-ref">{identifier}</span>
                <span className="badge badge-ref">ID #{item.id}</span>
                {!item.is_active && <span className="badge badge-inactive">Hidden</span>}
              </div>

              <div className="arabic-text">{item.arabic}</div>
              <div className="urdu-text" style={{ marginTop: 6 }}>{item.urdu}</div>
              <p className="row-english">{item.english}</p>

              <div className="row-refs">
                <span>{item.reference_en}</span>
                {item.reference_ur && <span>• {item.reference_ur}</span>}
              </div>
            </div>

            <div className="row-actions">
              <button
                type="button"
                className="switch-btn"
                disabled={togglingId === item.id}
                onClick={() => onToggleActive(item)}
                title={item.is_active ? "Click to hide from app feed" : "Click to publish to app feed"}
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
                  onClick={() => onEdit(item)}
                  aria-label={`Edit item ${item.id}`}
                  title="Edit"
                >
                  <Pencil size={15} />
                </button>
                <button
                  type="button"
                  className="icon-btn danger"
                  onClick={() => onDelete(item)}
                  aria-label={`Delete item ${item.id}`}
                  title="Delete"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
