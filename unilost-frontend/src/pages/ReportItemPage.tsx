import { useState, type ChangeEvent, type FormEvent } from "react";
import {
  ArrowLeft,
  Camera,
  Check,
  CircleHelp,
  MapPin,
  Package,
  Search,
} from "lucide-react";

import { PageHeading } from "../components/UiPrimitives";
import { Link } from "../lib/router";
import { useToast } from "../lib/toast";

export function ReportItemPage() {
  const toast = useToast();
  const [kind, setKind] = useState<"lost" | "found">("lost");
  const [step, setStep] = useState<"form" | "complete">("form");
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoName, setPhotoName] = useState<string | null>(null);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setPhotoName(file.name);
    const reader = new FileReader();
    reader.onload = () => setPhotoPreview(String(reader.result));
    reader.readAsDataURL(file);
  };

  const submitReport = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStep("complete");
    toast.success("Report preview is ready", {
      description: "Connect a data service to publish it to campus.",
    });
  };

  if (step === "complete") {
    return (
      <div className="complete-card">
        <span className="complete-icon">
          <Check size={28} />
        </span>
        <p
          className="page-eyebrow"
          style={{ marginTop: 20, marginBottom: 0, letterSpacing: "0.14em" }}
        >
          Preview complete
        </p>
        <h1
          style={{
            marginTop: 8,
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: "-0.02em",
          }}
        >
          Your report is ready to connect
        </h1>
        <p
          style={{
            marginTop: 12,
            fontSize: 14,
            lineHeight: 1.55,
            color: "var(--muted-foreground)",
          }}
        >
          The form has been checked locally. It hasn’t been published or saved
          because this project is frontend-only.
        </p>
        <div
          style={{
            marginTop: 24,
            display: "flex",
            justifyContent: "center",
            gap: 8,
          }}
        >
          <button
            type="button"
            onClick={() => setStep("form")}
            className="btn-outline"
          >
            Edit report
          </button>
          <Link
            to="/"
            className="btn-primary"
            style={{ minHeight: 40, fontSize: 12, fontWeight: 700 }}
          >
            Back to overview
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Link to="/" className="back-link">
        <ArrowLeft size={16} />
        Back to overview
      </Link>

      <PageHeading
        eyebrow="Help your community"
        title="Report an item"
        description="A few details can help the right person recognize what’s theirs."
      />

      <div className="report-grid">
        <form onSubmit={submitReport} className="surface-card">
          <fieldset className="report-fieldset">
            <legend className="report-legend">
              What would you like to report?
            </legend>
            <div className="kind-picker">
              <button
                type="button"
                onClick={() => setKind("lost")}
                className={`kind-option ${
                  kind === "lost" ? "kind-option--active" : ""
                }`}
              >
                <span className="kind-option-icon">
                  <Search size={16} />
                </span>
                <span className="kind-option-title">I lost something</span>
                <span className="kind-option-sub">
                  Let people know what’s missing
                </span>
              </button>

              <button
                type="button"
                onClick={() => setKind("found")}
                className={`kind-option ${
                  kind === "found" ? "kind-option--active" : ""
                }`}
              >
                <span className="kind-option-icon">
                  <Package size={16} />
                </span>
                <span className="kind-option-title">I found something</span>
                <span className="kind-option-sub">
                  Help return it to its owner
                </span>
              </button>
            </div>
          </fieldset>

          <div className="report-fields">
            <label className="form-label span-2">
              <span className="form-label-text">Item name</span>
              <input
                required
                aria-label="Item name"
                placeholder="e.g. Blue water bottle"
                className="form-input"
              />
            </label>

            <label className="form-label">
              <span className="form-label-text">Category</span>
              <input
                required
                aria-label="Category"
                placeholder="Choose a category"
                className="form-input"
              />
            </label>

            <label className="form-label">
              <span className="form-label-text">
                Date {kind === "lost" ? "last seen" : "found"}
              </span>
              <input
                required
                aria-label={`Date ${kind === "lost" ? "last seen" : "found"}`}
                type="date"
                className="form-input"
                style={{ color: "var(--muted-foreground)" }}
              />
            </label>

            <label className="form-label span-2">
              <span className="form-label-text">Campus location</span>
              <span className="input-icon-wrap">
                <MapPin size={16} className="input-icon-left" />
                <input
                  required
                  aria-label="Campus location"
                  placeholder="Building, floor, or nearby landmark"
                  className="form-input form-input--pl"
                />
              </span>
            </label>

            <label className="form-label span-2">
              <span className="form-label-text">Description</span>
              <textarea
                required
                aria-label="Description"
                rows={4}
                placeholder="Share helpful details like color, brand, or a unique feature..."
                className="form-textarea"
              />
            </label>
          </div>

          <label className="upload-dropzone">
            {photoPreview ? (
              <>
                <img
                  src={photoPreview}
                  alt="Selected item preview"
                  className="upload-preview-img"
                />
                <span style={{ fontSize: 12, fontWeight: 600 }}>
                  {photoName}
                </span>
                <span
                  style={{
                    marginTop: 2,
                    fontSize: 10,
                    color: "var(--muted-foreground)",
                  }}
                >
                  Click to choose another image
                </span>
              </>
            ) : (
              <>
                <Camera
                  size={20}
                  style={{ color: "var(--muted-foreground)" }}
                />
                <span
                  style={{
                    marginTop: 8,
                    fontSize: 12,
                    fontWeight: 600,
                    color: "var(--foreground)",
                  }}
                >
                  Add a photo{" "}
                  <span
                    style={{
                      fontWeight: 400,
                      color: "var(--muted-foreground)",
                    }}
                  >
                    (optional)
                  </span>
                </span>
                <span
                  style={{
                    marginTop: 4,
                    fontSize: 10,
                    color: "var(--muted-foreground)",
                  }}
                >
                  Image selection is a visual preview only
                </span>
              </>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="sr-only"
              aria-label="Add an item photo"
            />
          </label>

          <div className="report-form-foot">
            <p className="privacy-line">
              <span className="privacy-check" aria-hidden="true">
                <Check size={10} />
              </span>
              Your personal contact information won’t be shown publicly.
            </p>
            <button type="submit" className="btn-primary">
              Preview report <Check size={16} />
            </button>
          </div>
        </form>

        <aside className="stack-20">
          <section className="surface-card">
            <span
              className="kind-option-icon tone-bg--blue"
              style={{ width: 40, height: 40 }}
            >
              <CircleHelp size={20} />
            </span>
            <h2
              style={{ marginTop: 16, fontSize: 16, fontWeight: 700 }}
            >
              Tips for a helpful report
            </h2>
            <ul className="tips-list">
              <li>Include a clear, specific item name.</li>
              <li>Share where and when you last saw it.</li>
              <li>Keep one unique identifying detail private for verification.</li>
            </ul>
          </section>

          <section className="kindness-card">
            <h2 style={{ fontSize: 12, fontWeight: 700 }}>
              A quick safety note
            </h2>
            <p className="kindness-text">
              Meet at a staffed campus location, and never share passwords or
              payment details with someone claiming an item.
            </p>
          </section>

          <div
            className="surface-card"
            style={{
              padding: 16,
              fontSize: 10,
              lineHeight: 1.5,
              color: "var(--muted-foreground)",
            }}
          >
            Frontend preview only · submissions are not saved or published.
          </div>
        </aside>
      </div>
    </div>
  );
}
