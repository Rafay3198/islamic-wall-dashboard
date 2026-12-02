import { useEffect, useState, type FormEvent } from "react";
import { X } from "lucide-react";
import type { ContentItem, ContentType, CreateContentInput } from "../types/content";

interface ContentFormModalProps {
  open: boolean;
  editingItem: ContentItem | null;
  submitting: boolean;
  serverError: string | null;
  onClose: () => void;
  onSubmit: (payload: CreateContentInput) => Promise<void>;
}

const HADITH_BOOKS = [
  "Sahih al-Bukhari",
  "Sahih Muslim",
  "Sunan Abi Dawud",
  "Jami at-Tirmidhi",
  "Sunan an-Nasa'i",
  "Sunan Ibn Majah"
];

const PLACEHOLDERS = {
  ayat: {
    arabic: "فَإِنَّ مَعَ الْعُسْرِ يُسْرًا",
    urdu: "پس بے شک مشکل کے ساتھ آسانی ہے۔",
    english: "So surely, with hardship comes ease.",
    refEn: "Quran • Ash-Sharh 94:5",
    refUr: "القرآن • سورۃ الانشراح 94:5"
  },
  hadees: {
    arabic: "إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى",
    urdu: "اعمال کا دارومدار نیتوں پر ہے اور ہر شخص کو وہی ملے گا جس کی اس نے نیت کی۔",
    english: "Actions are judged by intentions, and every person receives what they intended.",
    refEn: "Hadith • Sahih al-Bukhari",
    refUr: "الحدیث • صحیح البخاری"
  }
} as const;

export function ContentFormModal({
  open,
  editingItem,
  submitting,
  serverError,
  onClose,
  onSubmit
}: ContentFormModalProps) {
  const [type, setType] = useState<ContentType>("ayat");
  const [arabic, setArabic] = useState("");
  const [urdu, setUrdu] = useState("");
  const [english, setEnglish] = useState("");
  const [ayatNumber, setAyatNumber] = useState("");
  const [hadeesBook, setHadeesBook] = useState("Sahih al-Bukhari");
  const [hadeesNumber, setHadeesNumber] = useState("");
  const [referenceUr, setReferenceUr] = useState("");
  const [referenceEn, setReferenceEn] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setLocalError(null);
    if (editingItem) {
      setType(editingItem.type);
      setArabic(editingItem.arabic);
      setUrdu(editingItem.urdu);
      setEnglish(editingItem.english);
      setAyatNumber(editingItem.ayat_number ?? "");
      setHadeesBook(editingItem.hadees_book ?? "");
      setHadeesNumber(editingItem.hadees_number ?? "");
      setReferenceUr(editingItem.reference_ur);
      setReferenceEn(editingItem.reference_en);
      setIsActive(editingItem.is_active);
    } else {
      setType("ayat");
      setArabic("");
      setUrdu("");
      setEnglish("");
      setAyatNumber("");
      setHadeesBook("Sahih al-Bukhari");
      setHadeesNumber("");
      setReferenceUr("");
      setReferenceEn("");
      setIsActive(true);
    }
  }, [open, editingItem]);

  if (!open) return null;

  const sample = PLACEHOLDERS[type];
  const previewRef =
    referenceEn.trim() ||
    (type === "ayat"
      ? `Quran • ${ayatNumber.trim() || "94:5"}`
      : `Hadith • ${hadeesBook.trim() ? `${hadeesBook.trim()} ` : ""}#${hadeesNumber.trim() || "1"}`);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (!arabic.trim() || !urdu.trim() || !english.trim()) {
      setLocalError("Arabic, Urdu translation, and English translation are required.");
      return;
    }
    if (type === "ayat" && !ayatNumber.trim()) {
      setLocalError("Ayat Number (e.g. 94:5) is required to prevent duplicate Ayat.");
      return;
    }
    if (type === "hadees" && !hadeesNumber.trim()) {
      setLocalError("Hadees Number (e.g. 1) is required to prevent duplicate Ahadees.");
      return;
    }

    await onSubmit({
      type,
      arabic: arabic.trim(),
      urdu: urdu.trim(),
      english: english.trim(),
      reference_ur: referenceUr.trim(),
      reference_en: referenceEn.trim(),
      ayat_number: type === "ayat" ? ayatNumber.trim() : "",
      hadees_book: type === "hadees" ? hadeesBook.trim() : "",
      hadees_number: type === "hadees" ? hadeesNumber.trim() : "",
      is_active: isActive
    });
  };

  const displayError = localError || serverError;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">
            {editingItem ? `Edit Entry #${editingItem.id}` : "Add New Ayat or Hadees"}
          </h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={16} />
          </button>
        </div>

        {displayError && <div className="error-banner">{displayError}</div>}

        <div className="modal-grid">
          <form className="form-grid" onSubmit={handleSubmit}>
            <div>
              <span className="field-label">Content Type</span>
              <div className="seg-tabs">
                <button
                  type="button"
                  className={`seg-tab ${type === "ayat" ? "active" : ""}`}
                  onClick={() => setType("ayat")}
                >
                  Quran Ayat
                </button>
                <button
                  type="button"
                  className={`seg-tab ${type === "hadees" ? "active" : ""}`}
                  onClick={() => setType("hadees")}
                >
                  Sahih Hadees
                </button>
              </div>
            </div>

            {type === "ayat" ? (
              <div>
                <label className="field-label" htmlFor="ayat-number">
                  Ayat Number * (Unique — e.g. 94:5 or 2:286)
                </label>
                <input
                  id="ayat-number"
                  className="input"
                  placeholder="94:5"
                  value={ayatNumber}
                  onChange={(e) => setAyatNumber(e.target.value)}
                />
              </div>
            ) : (
              <div className="two-col">
                <div>
                  <label className="field-label" htmlFor="hadees-book">
                    Hadith Book (Sihah Sittah)
                  </label>
                  <input
                    id="hadees-book"
                    className="input"
                    list="hadith-books"
                    placeholder="Sahih al-Bukhari"
                    value={hadeesBook}
                    onChange={(e) => setHadeesBook(e.target.value)}
                  />
                  <datalist id="hadith-books">
                    {HADITH_BOOKS.map((book) => (
                      <option key={book} value={book} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="field-label" htmlFor="hadees-number">
                    Hadees Number * (Unique per book)
                  </label>
                  <input
                    id="hadees-number"
                    className="input"
                    placeholder="1"
                    value={hadeesNumber}
                    onChange={(e) => setHadeesNumber(e.target.value)}
                  />
                </div>
              </div>
            )}

            <div>
              <label className="field-label" htmlFor="arabic-text">
                Arabic Text *
              </label>
              <textarea
                id="arabic-text"
                className="textarea arabic-text"
                rows={2}
                placeholder={sample.arabic}
                value={arabic}
                onChange={(e) => setArabic(e.target.value)}
              />
            </div>

            <div>
              <label className="field-label" htmlFor="urdu-text">
                Urdu Translation *
              </label>
              <textarea
                id="urdu-text"
                className="textarea urdu-text"
                rows={2}
                placeholder={sample.urdu}
                value={urdu}
                onChange={(e) => setUrdu(e.target.value)}
              />
            </div>

            <div>
              <label className="field-label" htmlFor="english-text">
                English Translation *
              </label>
              <textarea
                id="english-text"
                className="textarea"
                rows={2}
                placeholder={sample.english}
                value={english}
                onChange={(e) => setEnglish(e.target.value)}
              />
            </div>

            <div className="two-col">
              <div>
                <label className="field-label" htmlFor="ref-en">
                  English Reference (Optional)
                </label>
                <input
                  id="ref-en"
                  className="input"
                  placeholder={sample.refEn}
                  value={referenceEn}
                  onChange={(e) => setReferenceEn(e.target.value)}
                />
              </div>
              <div>
                <label className="field-label" htmlFor="ref-ur">
                  Urdu Reference (Optional)
                </label>
                <input
                  id="ref-ur"
                  className="input"
                  dir="rtl"
                  placeholder={sample.refUr}
                  value={referenceUr}
                  onChange={(e) => setReferenceUr(e.target.value)}
                />
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: 4 }}>
              <button
                type="button"
                className="switch-btn"
                onClick={() => setIsActive((v) => !v)}
              >
                <span className={`switch-track ${isActive ? "on" : ""}`}>
                  <span className="switch-thumb" />
                </span>
                {isActive ? "Published to App" : "Saved as Hidden"}
              </button>

              <div style={{ display: "flex", gap: 10 }}>
                <button type="button" className="btn btn-subtle" onClick={onClose}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? "Saving..." : editingItem ? "Save Changes" : "Create Entry"}
                </button>
              </div>
            </div>
          </form>

          <div className="phone-preview-wrap">
            <span className="field-label">Live Islamic Wall Preview</span>
            <div className="phone-preview">
              <div className="phone-notch" />
              <div
                className="arabic-text"
                style={{ textAlign: "center", fontSize: 22, color: "#FFFFFF", marginBottom: 12 }}
              >
                {arabic.trim() || sample.arabic}
              </div>
              <div
                className="urdu-text"
                style={{ textAlign: "center", fontSize: 14, color: "#CBD5E1", marginBottom: 10 }}
              >
                {urdu.trim() || sample.urdu}
              </div>
              <p style={{ fontSize: 12.5, color: "#E2E8F0", margin: "0 0 14px", lineHeight: 1.45 }}>
                {english.trim() || sample.english}
              </p>
              <span style={{ fontSize: 10.5, color: "#F3D98B", opacity: 0.92 }}>
                {previewRef}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
