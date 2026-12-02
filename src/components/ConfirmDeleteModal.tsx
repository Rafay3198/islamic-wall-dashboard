interface ConfirmDeleteModalProps {
  open: boolean;
  title: string;
  description: string;
  deleting: boolean;
  previewHex?: string;
  onCancel: () => void;
  onConfirm: () => Promise<void>;
}

export function ConfirmDeleteModal({
  open,
  title,
  description,
  deleting,
  previewHex,
  onCancel,
  onConfirm
}: ConfirmDeleteModalProps) {
  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={onCancel}>
      <div className="modal-panel narrow" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
          {previewHex && (
            <span
              className="color-dot-lg"
              style={{ backgroundColor: previewHex }}
              aria-hidden="true"
            />
          )}
          <h3 className="modal-title">{title}</h3>
        </div>
        <p style={{ fontSize: 13, color: "var(--text-secondary)", margin: "0 0 18px", lineHeight: 1.5 }}>
          {description}
        </p>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
          <button type="button" className="btn btn-subtle" onClick={onCancel} disabled={deleting}>
            Cancel
          </button>
          <button type="button" className="btn btn-danger" onClick={onConfirm} disabled={deleting}>
            {deleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}
