import type { ComponentType, ReactNode } from "react";
import { ArrowUpRight, MapPin } from "lucide-react";

import type { CampusItem, ItemTone } from "../data/unilostData";
import { Link } from "../lib/router";

export function PageHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div className="page-heading-copy">
        {eyebrow ? <p className="page-eyebrow">{eyebrow}</p> : null}
        <h1 className="page-title">{title}</h1>
        <p className="page-description">{description}</p>
      </div>
      {action ? <div className="page-action">{action}</div> : null}
    </div>
  );
}

export function ItemArtwork({
  item,
  size = "md",
}: {
  item: Pick<CampusItem, "icon" | "tone" | "name">;
  size?: "thumb" | "md" | "lg";
}) {
  const Icon = item.icon;
  const boxClass =
    size === "lg"
      ? "artwork-box artwork-box--large"
      : size === "thumb"
        ? "artwork-box--thumb"
        : "artwork-box";
  const pedestalClass =
    size === "lg"
      ? "artwork-pedestal artwork-pedestal--large"
      : size === "thumb"
        ? "artwork-pedestal artwork-pedestal--thumb"
        : "artwork-pedestal";
  const iconSize = size === "lg" ? 48 : size === "thumb" ? 20 : 32;

  return (
    <div
      className={`item-art item-art--${item.tone} ${boxClass}`}
      aria-label={`${item.name} illustration`}
      role="img"
    >
      <div className={pedestalClass}>
        <Icon aria-hidden="true" size={iconSize} strokeWidth={1.7} />
      </div>
    </div>
  );
}

export function StatusPill({ status }: { status: string }) {
  const variant =
    status === "Resolved" || status === "Approved"
      ? "positive"
      : status === "Matched" || status === "Under review"
        ? "info"
        : status === "Rejected"
          ? "danger"
          : "neutral";
  return (
    <span className={`status-pill status-pill--${variant}`}>{status}</span>
  );
}

export function MetricCard({
  label,
  value,
  note,
  icon: Icon,
  tone = "blue",
}: {
  label: string;
  value: string;
  note: string;
  icon: ComponentType<{ size?: number; strokeWidth?: number }>;
  tone?: ItemTone;
}) {
  return (
    <div className="metric-card">
      <div className="metric-card-top">
        <div>
          <p className="metric-label">{label}</p>
          <p className="metric-value">{value}</p>
        </div>
        <div className={`metric-icon tone-bg--${tone}`}>
          <Icon size={20} strokeWidth={1.8} />
        </div>
      </div>
      <p className="metric-note">{note}</p>
    </div>
  );
}

export function ItemRow({ item }: { item: CampusItem }) {
  const Icon = item.icon;
  return (
    <Link to={`/items/${item.id}`} className="item-row">
      <div className={`item-art item-art--${item.tone} item-row-art`}>
        <Icon size={20} strokeWidth={1.8} />
      </div>
      <div className="item-row-body">
        <p className="item-row-name">{item.name}</p>
        <p className="item-row-loc">
          <MapPin size={12} style={{ flexShrink: 0 }} />
          {item.location}
        </p>
      </div>
      <div className="item-row-right">
        <StatusPill status={item.status} />
        <ArrowUpRight size={16} className="item-row-arrow" />
      </div>
    </Link>
  );
}

export function SectionCard({
  title,
  description,
  children,
  action,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <section className="surface-card">
      <div className="section-card-head">
        <div className="section-card-title-wrap">
          <h2 className="section-card-title">{title}</h2>
          {description ? (
            <p className="section-card-desc">{description}</p>
          ) : null}
        </div>
        {action ? <div className="page-action">{action}</div> : null}
      </div>
      {children}
    </section>
  );
}

export function Avatar({
  initials,
  tone = "blue",
  size = "md",
}: {
  initials: string;
  tone?: ItemTone;
  size?: "sm" | "md" | "lg";
}) {
  return (
    <span className={`avatar avatar--${size} avatar--${tone}`}>
      {initials}
    </span>
  );
}
