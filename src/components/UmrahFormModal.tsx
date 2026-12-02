import { useEffect, useState, type FormEvent } from "react";
import { X } from "lucide-react";
import {
  UMRAH_SECTIONS,
  UMRAH_SECTION_LABELS,
  type CreateUmrahItemInput,
  type UmrahItem,
  type UmrahSection
} from "../types/umrah";

interface UmrahFormModalProps {
  open: boolean;
  editingItem: UmrahItem | null;
  submitting: boolean;
  serverError: string | null;
  onClose: () => void;
  onSubmit: (payload: CreateUmrahItemInput) => Promise<void>;
}

export function UmrahFormModal({
  open,
  editingItem,
  submitting,
  serverError,
  onClose,
  onSubmit
}: UmrahFormModalProps) {
  const [section, setSection] = useState<UmrahSection>("tawaf");
  const [roundNumber, setRoundNumber] = useState(0);
  const [stepTag, setStepTag] = useState("");
  const [title, setTitle] = useState("");
  const [routeHint, setRouteHint] = useState("");
  const [summary, setSummary] = useState("");
  const [arabic, setArabic] = useState("");
  const [transliteration, setTransliteration] = useState("");
  const [translation, setTranslation] = useState("");
  const [translationUr, setTranslationUr] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setLocalError(null);
    if (editingItem) {
      setSection(editingItem.section);
      setRoundNumber(editingItem.round_number ?? 0);
      setStepTag(editingItem.step_tag ?? "");
      setTitle(editingItem.title);
      setRouteHint(editingItem.route_hint ?? "");
      setSummary(editingItem.summary ?? "");
      setArabic(editingItem.arabic ?? "");
      setTransliteration(editingItem.transliteration ?? "");
      setTranslation(editingItem.translation ?? "");
      setTranslationUr(editingItem.translation_ur ?? "");
      setSortOrder(editingItem.sort_order);
      setIsActive(editingItem.is_active);
    } else {
      setSection("tawaf");
      setRoundNumber(1);
      setStepTag("");
      setTitle("");
      setRouteHint("");
      setSummary("");
      setArabic("");
      setTransliteration("");
      setTranslation("");
      setTranslationUr("");
      setSortOrder(0);
      setIsActive(true);
    }
  }, [open, editingItem]);

  if (!open) return null;

  const isSunnah = section === "sunnah";

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (!title.trim()) {
      setLocalError("Title is required.");
      return;
    }

    if (isSunnah) {
      if (!summary.trim()) {
        setLocalError("Summary description is required for a Sunnah Guide step.");
        return;
      }
    } else {
      if (roundNumber < 0 || roundNumber > 7) {
        setLocalError("Round / Lap number must be between 0 and 7.");
        return;
      }
      if (!arabic.trim()) {
        setLocalError("Arabic dua text is required for Tawaf and Sa'ee rounds.");
        return;
      }
      if (!translation.trim()) {
        setLocalError("English translation is required for Tawaf and Sa'ee rounds.");
        return;
      }
    }

    await onSubmit({
      section,
      round_number: isSunnah ? undefined : Number(roundNumber),
      step_tag: isSunnah ? stepTag.trim() : "",
      title: title.trim(),
      route_hint: isSunnah ? "" : routeHint.trim(),
      summary: isSunnah ? summary.trim() : "",
      arabic: arabic.trim(),
      transliteration: transliteration.trim(),
      translation: translation.trim(),
      translation_ur: translationUr.trim(),
      sort_order: Number(sortOrder) || 0,
      is_active: isActive
    });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">
            {editingItem ? `Edit Umrah Entry #${editingItem.id}` : "Add Umrah Round / Sunnah Step"}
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
                <label className="field-label">Umrah Section</label>
                <select
                  className="select"
                  value={section}
                  onChange={(e) => setSection(e.target.value as UmrahSection)}
                >
                  {UMRAH_SECTIONS.map((sec) => (
                    <option key={sec.key} value={sec.key}>
                      {sec.label}
                    </option>
                  ))}
                </select>
              </div>

              {isSunnah ? (
                <div>
                  <label className="field-label">Stage / Step Tag</label>
                  <input
                    className="input"
                    value={stepTag}
                    onChange={(e) => setStepTag(e.target.value)}
                    placeholder="e.g. Before Entering Makkah"
                  />
                </div>
              ) : (
                <div>
                  <label className="field-label">Round / Lap Number (0..7)</label>
                  <input
                    type="number"
                    min={0}
                    max={7}
                    className="input"
                    value={roundNumber}
                    onChange={(e) => setRoundNumber(Number(e.target.value) || 0)}
                  />
                </div>
              )}
            </div>

            <div>
              <label className="field-label">Title</label>
              <input
                className="input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  isSunnah
                    ? "e.g. 7. Duas at Multazam"
                    : "e.g. 1st Round • Opening Glorification"
                }
              />
            </div>

            {isSunnah ? (
              <div>
                <label className="field-label">Sunnah Guidance Summary</label>
                <textarea
                  className="textarea"
                  rows={3}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Step-by-step instructions and valid Sunnah guidance..."
                />
              </div>
            ) : (
              <div>
                <label className="field-label">Route / Ritual Hint</label>
                <input
                  className="input"
                  value={routeHint}
                  onChange={(e) => setRouteHint(e.target.value)}
                  placeholder="e.g. Keep Kaaba on your left • Hajar-e-Aswad →"
                />
              </div>
            )}

            <div>
              <label className="field-label">Arabic Dua {isSunnah ? "(optional)" : ""}</label>
              <textarea
                className="textarea"
                dir="rtl"
                rows={2}
                value={arabic}
                onChange={(e) => setArabic(e.target.value)}
                style={{ fontFamily: "Lateef, serif", fontSize: 21 }}
                placeholder="سُبْحَانَ اللّٰهِ وَالْحَمْدُ لِلّٰهِ..."
              />
            </div>

            <div>
              <label className="field-label">Transliteration {isSunnah ? "(optional)" : ""}</label>
              <input
                className="input"
                value={transliteration}
                onChange={(e) => setTransliteration(e.target.value)}
                placeholder="SubhanAllahi wal-hamdu lillahi..."
              />
            </div>

            <div>
              <label className="field-label">English Translation {isSunnah ? "(optional)" : ""}</label>
              <textarea
                className="textarea"
                rows={2}
                value={translation}
                onChange={(e) => setTranslation(e.target.value)}
                placeholder="Glory be to Allah, all praise belongs to Allah..."
              />
            </div>

            <div>
              <label className="field-label">Urdu Translation (optional — shown when Urdu toggle is ON in App)</label>
              <textarea
                className="textarea urdu-text"
                dir="rtl"
                rows={2}
                value={translationUr}
                onChange={(e) => setTranslationUr(e.target.value)}
                placeholder="اللہ پاک ہے، تمام تعریفیں اللہ ہی کے لیے ہیں..."
              />
            </div>

            <div className="two-col" style={{ alignItems: "end" }}>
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
                {submitting ? "Saving..." : editingItem ? "Save Changes" : "Create Entry"}
              </button>
            </div>
          </form>

          <div className="phone-preview-wrap">
            <div className="phone-preview" style={{ background: "linear-gradient(180deg, #17130D 0%, #090807 60%, #110E0B 100%)" }}>
              <div className="phone-notch" />
              <span className="badge badge-ayat" style={{ alignSelf: "center", marginBottom: 10 }}>
                {UMRAH_SECTION_LABELS[section]}
                {!isSunnah ? ` • ${roundNumber === 0 ? "Start" : `Round ${roundNumber}`}` : ""}
              </span>
              {isSunnah && stepTag.trim() && (
                <p style={{ margin: "0 0 6px", fontSize: 10.5, color: "#E2B857", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  {stepTag.trim()}
                </p>
              )}
              <p style={{ margin: "0 0 8px", fontSize: 13.5, fontWeight: 600, color: "#FFFFFF" }}>
                {title.trim() || "Umrah Companion Step"}
              </p>
              {isSunnah ? (
                <p style={{ margin: "0 0 10px", fontSize: 11.5, color: "#D4D4D8", lineHeight: 1.5 }}>
                  {summary.trim() || "Sunnah instructions will render inside the dedicated Umrah Sunnah Guide."}
                </p>
              ) : (
                routeHint.trim() && (
                  <p style={{ margin: "0 0 10px", fontSize: 11, color: "#E2B857" }}>
                    {routeHint.trim()}
                  </p>
                )
              )}
              {arabic.trim() && (
                <p className="preview-arabic" style={{ color: "#FFFFFF" }}>
                  {arabic.trim()}
                </p>
              )}
              {transliteration.trim() && (
                <p style={{ margin: "6px 0", fontSize: 11.5, fontStyle: "italic", color: "#E4E4E7" }}>
                  {transliteration.trim()}
                </p>
              )}
              {translation.trim() && (
                <p className="preview-english">{translation.trim()}</p>
              )}
              {translationUr.trim() && (
                <p
                  className="urdu-text"
                  dir="rtl"
                  style={{ textAlign: "center", fontSize: 13.5, color: "#E7D8B6", margin: "6px 0 0" }}
                >
                  {translationUr.trim()}
                </p>
              )}
            </div>
            <span className="section-meta">Umrah Journey Preview</span>
          </div>
        </div>
      </div>
    </div>
  );
}
