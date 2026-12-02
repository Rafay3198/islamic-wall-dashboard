import { useEffect, useState, type FormEvent } from "react";
import { X } from "lucide-react";
import {
  DUA_CATEGORIES,
  DUA_CATEGORY_LABELS,
  type CreateDuaInput,
  type DuaCategoryKey,
  type DuaItem
} from "../types/dua";

interface DuaFormModalProps {
  open: boolean;
  editingItem: DuaItem | null;
  submitting: boolean;
  serverError: string | null;
  onClose: () => void;
  onSubmit: (payload: CreateDuaInput) => Promise<void>;
}

const DUA_PLACEHOLDER = {
  title: "For Increase in Knowledge",
  slug: "masjid_prayer_for_increase_in_knowledge",
  arabic: "رَبِّ زِدْنِي عِلْمًا",
  transliteration: "Rabbi zidni 'ilma.",
  urdu: "اے میرے رب! میرے علم میں اضافہ فرما۔",
  english: "My Lord, increase me in knowledge.",
  reference: "Surah Taha 20:114"
};

export function DuaFormModal({
  open,
  editingItem,
  submitting,
  serverError,
  onClose,
  onSubmit
}: DuaFormModalProps) {
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState<DuaCategoryKey>("morning_evening");
  const [arabic, setArabic] = useState("");
  const [transliteration, setTransliteration] = useState("");
  const [urdu, setUrdu] = useState("");
  const [english, setEnglish] = useState("");
  const [reference, setReference] = useState("");
  const [repeatTarget, setRepeatTarget] = useState(1);
  const [sortOrder, setSortOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setLocalError(null);
    if (editingItem) {
      setTitle(editingItem.title);
      setSlug(editingItem.slug);
      setCategory(editingItem.category);
      setArabic(editingItem.arabic);
      setTransliteration(editingItem.transliteration);
      setUrdu(editingItem.urdu);
      setEnglish(editingItem.english);
      setReference(editingItem.reference);
      setRepeatTarget(editingItem.repeat_target);
      setSortOrder(editingItem.sort_order);
      setIsActive(editingItem.is_active);
    } else {
      setTitle("");
      setSlug("");
      setCategory("morning_evening");
      setArabic("");
      setTransliteration("");
      setUrdu("");
      setEnglish("");
      setReference("");
      setRepeatTarget(1);
      setSortOrder(0);
      setIsActive(true);
    }
  }, [open, editingItem]);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (!title.trim()) {
      setLocalError("Dua title is required.");
      return;
    }
    if (!arabic.trim()) {
      setLocalError("Arabic dua text is required.");
      return;
    }
    if (!english.trim()) {
      setLocalError("English translation is required.");
      return;
    }
    if (repeatTarget < 1 || repeatTarget > 100) {
      setLocalError("Repeat count must be between 1 and 100.");
      return;
    }

    await onSubmit({
      slug: slug.trim() || undefined,
      title: title.trim(),
      category,
      arabic: arabic.trim(),
      transliteration: transliteration.trim(),
      urdu: urdu.trim(),
      english: english.trim(),
      reference: reference.trim(),
      repeat_target: Number(repeatTarget) || 1,
      sort_order: Number(sortOrder) || 0,
      is_active: isActive
    });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">
            {editingItem ? `Edit Dua #${editingItem.id}` : "Add Daily Dua"}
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
            <div className="two-col">
              <div>
                <label className="field-label">Dua Title</label>
                <input
                  className="input"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={DUA_PLACEHOLDER.title}
                />
              </div>

              <div>
                <label className="field-label">Category</label>
                <select
                  className="select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as DuaCategoryKey)}
                >
                  {DUA_CATEGORIES.map((cat) => (
                    <option key={cat.key} value={cat.key}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="two-col">
              <div>
                <label className="field-label">Slug Key (auto-derived if empty)</label>
                <input
                  className="input"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder={DUA_PLACEHOLDER.slug}
                />
              </div>

              <div className="two-col">
                <div>
                  <label className="field-label">Repeat Target (1×..100×)</label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    className="input"
                    value={repeatTarget}
                    onChange={(e) => setRepeatTarget(Number(e.target.value) || 1)}
                  />
                </div>
                <div>
                  <label className="field-label">Sort Order</label>
                  <input
                    type="number"
                    min={0}
                    className="input"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(Number(e.target.value) || 0)}
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="field-label">Arabic Text</label>
              <textarea
                className="textarea"
                dir="rtl"
                rows={2}
                value={arabic}
                onChange={(e) => setArabic(e.target.value)}
                style={{ fontFamily: "Lateef, serif", fontSize: 21 }}
                placeholder={DUA_PLACEHOLDER.arabic}
              />
            </div>

            <div>
              <label className="field-label">Transliteration</label>
              <input
                className="input"
                value={transliteration}
                onChange={(e) => setTransliteration(e.target.value)}
                placeholder={DUA_PLACEHOLDER.transliteration}
              />
            </div>

            <div>
              <label className="field-label">Urdu Tarjuma</label>
              <textarea
                className="textarea"
                dir="rtl"
                rows={2}
                value={urdu}
                onChange={(e) => setUrdu(e.target.value)}
                style={{ fontFamily: "Gulzar, serif", fontSize: 16 }}
                placeholder={DUA_PLACEHOLDER.urdu}
              />
            </div>

            <div>
              <label className="field-label">English Translation</label>
              <textarea
                className="textarea"
                rows={2}
                value={english}
                onChange={(e) => setEnglish(e.target.value)}
                placeholder={DUA_PLACEHOLDER.english}
              />
            </div>

            <div className="two-col" style={{ alignItems: "end" }}>
              <div>
                <label className="field-label">Reference (Quran / Hadith)</label>
                <input
                  className="input"
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  placeholder={DUA_PLACEHOLDER.reference}
                />
              </div>

              <div>
                <button
                  type="button"
                  className="switch-btn"
                  onClick={() => setIsActive((v) => !v)}
                >
                  <span className={`switch-track ${isActive ? "on" : ""}`}>
                    <span className="switch-thumb" />
                  </span>
                  {isActive ? "Active in App" : "Hidden Draft"}
                </button>
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 8 }}>
              <button type="button" className="btn btn-subtle" onClick={onClose} disabled={submitting}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? "Saving..." : editingItem ? "Save Changes" : "Create Dua"}
              </button>
            </div>
          </form>

          <div className="phone-preview-wrap">
            <div className="phone-preview" style={{ background: "linear-gradient(180deg, #072E23 0%, #051B14 60%, #03110C 100%)" }}>
              <div className="phone-notch" />
              <span
                className="badge badge-ayat"
                style={{ alignSelf: "center", marginBottom: 10 }}
              >
                {DUA_CATEGORY_LABELS[category]} {repeatTarget > 1 ? `• ${repeatTarget}×` : ""}
              </span>
              <p style={{ margin: "0 0 10px", fontSize: 13, fontWeight: 600, color: "#FFFFFF" }}>
                {title.trim() || DUA_PLACEHOLDER.title}
              </p>
              <p className="preview-arabic" style={{ color: "#E2B857" }}>
                {arabic.trim() || DUA_PLACEHOLDER.arabic}
              </p>
              {(transliteration.trim() || !arabic.trim()) && (
                <p style={{ margin: "6px 0", fontSize: 11.5, fontStyle: "italic", color: "#F4F4F5" }}>
                  {transliteration.trim() || DUA_PLACEHOLDER.transliteration}
                </p>
              )}
              {(urdu.trim() || !arabic.trim()) && (
                <p className="preview-urdu">{urdu.trim() || DUA_PLACEHOLDER.urdu}</p>
              )}
              <p className="preview-english">{english.trim() || DUA_PLACEHOLDER.english}</p>
              <p className="preview-ref">{reference.trim() || DUA_PLACEHOLDER.reference}</p>
            </div>
            <span className="section-meta">Daily Duas Reader Preview</span>
          </div>
        </div>
      </div>
    </div>
  );
}
