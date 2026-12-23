import { useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Clock3,
  Flag,
  Heart,
  MapPin,
  MessageSquare,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import {
  Avatar,
  ItemArtwork,
  PageHeading,
  SectionCard,
  StatusPill,
} from "../components/UiPrimitives";
import { findCampusItem, reporterNames } from "../data/unilostData";
import { Link } from "../lib/router";
import { useToast } from "../lib/toast";

export function ItemDetailsPage({ itemId }: { itemId: string }) {
  const toast = useToast();
  const item = findCampusItem(itemId);
  const [claimOpen, setClaimOpen] = useState(false);
  const [saved, setSaved] = useState(false);

  if (!item) {
    return (
      <div className="empty-panel">
        <h1 className="empty-title" style={{ fontSize: 24 }}>
          We couldn’t find that item
        </h1>
        <p className="empty-text">
          It may have been removed from this sample board.
        </p>
        <Link
          to="/lost-items"
          className="text-link-primary"
          style={{ marginTop: 16, fontSize: 14, fontWeight: 700 }}
        >
          Back to item board
        </Link>
      </div>
    );
  }

  const isFound = item.kind === "found";
  const reporterName = reporterNames[item.initials] ?? "Campus community member";

  return (
    <div>
      <Link
        to={isFound ? "/found-items" : "/lost-items"}
        className="back-link"
      >
        <ArrowLeft size={16} />
        Back to {isFound ? "found items" : "lost items"}
      </Link>

      <PageHeading
        eyebrow={`${item.id} · ${isFound ? "Found item" : "Lost report"}`}
        title={item.name}
        description="Item details shared by a member of the Pundra University campus community."
        action={<StatusPill status={item.status} />}
      />

      <div className="details-grid">
        <div className="stack-20">
          <ItemArtwork item={item} size="lg" />

          <SectionCard title="About this item" description={item.category}>
            <p
              style={{
                fontSize: 14,
                lineHeight: 1.7,
                color: "var(--muted-foreground)",
              }}
            >
              {item.description}
            </p>

            <div className="details-meta-grid">
              <div className="details-meta-item">
                <span className="details-meta-icon tone-bg--blue">
                  <MapPin size={16} />
                </span>
                <span>
                  <span className="details-meta-label">Last seen / found</span>
                  <span className="details-meta-val">{item.location}</span>
                </span>
              </div>

              <div className="details-meta-item">
                <span className="details-meta-icon tone-bg--mint">
                  <Clock3 size={16} />
                </span>
                <span>
                  <span className="details-meta-label">Reported</span>
                  <span className="details-meta-val">{item.date}</span>
                </span>
              </div>
            </div>
          </SectionCard>
        </div>

        <div className="stack-20">
          <SectionCard
            title={isFound ? "Shared by" : "Reported by"}
            description="Pundra University community member"
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <Avatar initials={item.initials} tone={item.tone} size="lg" />
              <div>
                <p style={{ fontSize: 14, fontWeight: 700 }}>{reporterName}</p>
                <p
                  style={{
                    marginTop: 4,
                    fontSize: 12,
                    color: "var(--muted-foreground)",
                  }}
                >
                  Student · Verified campus email
                </p>
              </div>
              <span
                className="details-meta-icon tone-bg--mint"
                style={{ marginLeft: "auto", borderRadius: 9999 }}
              >
                <ShieldCheck size={16} />
              </span>
            </div>

            <div
              style={{
                marginTop: 20,
                paddingTop: 16,
                borderTop: "1px solid oklch(0.91 0.015 255 / 0.7)",
                display: "flex",
                flexDirection: "column",
                gap: 10,
                fontSize: 12,
                color: "var(--muted-foreground)",
              }}
            >
              <p style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Check size={14} style={{ color: "var(--primary)" }} />
                Campus member verified
              </p>
              <p style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <MessageSquare size={14} style={{ color: "var(--primary)" }} />
                Replies within 1 day on average
              </p>
            </div>
          </SectionCard>

          <section className="handoff-card">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                color: "var(--primary)",
              }}
            >
              <Sparkles size={16} />
              <span style={{ fontSize: 12, fontWeight: 700 }}>
                A safe handoff starts here
              </span>
            </div>
            <p
              style={{
                marginTop: 8,
                fontSize: 12,
                lineHeight: 1.5,
                color: "var(--muted-foreground)",
              }}
            >
              Keep your conversation on campus and meet at a staffed public
              location.
            </p>

            <div
              style={{
                marginTop: 16,
                display: "flex",
                flexDirection: "column",
                gap: 8,
              }}
            >
              <button
                type="button"
                onClick={() => setClaimOpen((open) => !open)}
                className="btn-primary"
                style={{ minHeight: 40, fontSize: 12, fontWeight: 700 }}
              >
                {claimOpen
                  ? "Close claim preview"
                  : isFound
                    ? "I think this is mine"
                    : "Contact the reporter"}
                <ArrowUpRight size={14} />
              </button>

              <button
                type="button"
                onClick={() => setSaved((current) => !current)}
                className="btn-outline"
              >
                <Heart
                  size={14}
                  fill={saved ? "var(--primary)" : "none"}
                  style={saved ? { color: "var(--primary)" } : undefined}
                />
                {saved ? "Saved to favorites" : "Save item"}
              </button>
            </div>

            {claimOpen ? (
              <div className="claim-preview-box">
                <p style={{ fontSize: 12, fontWeight: 700 }}>Claim preview</p>
                <p
                  style={{
                    marginTop: 4,
                    fontSize: 11,
                    lineHeight: 1.5,
                    color: "var(--muted-foreground)",
                  }}
                >
                  In the connected app, you’d share a detail only the owner
                  would know. No claim is sent from this design preview.
                </p>
                <button
                  type="button"
                  onClick={() =>
                    toast.info(
                      "Claims need a connected service before they can be submitted."
                    )
                  }
                  style={{
                    marginTop: 12,
                    height: 36,
                    width: "100%",
                    borderRadius: 8,
                    background: "var(--muted)",
                    fontSize: 12,
                    fontWeight: 700,
                  }}
                >
                  Continue preview
                </button>
              </div>
            ) : null}
          </section>

          <button
            type="button"
            onClick={() =>
              toast.info("Reports are not submitted in this frontend preview.")
            }
            className="report-issue-btn"
          >
            <Flag size={14} />
            Report an issue with this listing
          </button>
        </div>
      </div>

      <section className="surface-card" style={{ marginTop: 20 }}>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <div>
            <h2 className="section-card-title">Sample item board</h2>
            <p className="section-card-desc">
              These records illustrate the app’s interface and are not live
              listings.
            </p>
          </div>
          <Link to="/found-items" className="text-link-primary">
            Browse more items <ArrowUpRight size={14} />
          </Link>
        </div>
      </section>
    </div>
  );
}
