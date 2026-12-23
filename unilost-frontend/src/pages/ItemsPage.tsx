import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  Heart,
  MapPin,
  Search,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";

import {
  ItemArtwork,
  PageHeading,
  StatusPill,
} from "../components/UiPrimitives";
import { campusItems, type ItemKind } from "../data/unilostData";
import { Link } from "../lib/router";

const statusOptions = ["All items", "Open", "Matched", "Resolved"];

export function ItemsPage({ kind }: { kind: ItemKind }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All categories");
  const [status, setStatus] = useState("All items");
  const [favorites, setFavorites] = useState<string[]>([]);

  const sourceItems = useMemo(
    () => campusItems.filter((item) => item.kind === kind),
    [kind]
  );

  const categories = useMemo(
    () => ["All categories", ...Array.from(new Set(sourceItems.map((i) => i.category)))],
    [sourceItems]
  );

  const filteredItems = useMemo(
    () =>
      sourceItems.filter((item) => {
        const matchesText =
          `${item.name} ${item.description} ${item.location} ${item.category}`
            .toLowerCase()
            .includes(query.toLowerCase());
        const matchesCategory =
          category === "All categories" || item.category === category;
        const matchesStatus =
          status === "All items" || item.status === status;
        return matchesText && matchesCategory && matchesStatus;
      }),
    [category, query, sourceItems, status]
  );

  const heading = kind === "lost" ? "Lost items" : "Found items";

  return (
    <div>
      <PageHeading
        eyebrow="Campus item board"
        title={heading}
        description={
          kind === "lost"
            ? "Browse reports from students looking for something they’ve misplaced."
            : "Browse items recently found and shared by your campus community."
        }
        action={
          <Link to="/report-item" className="btn-primary">
            <span style={{ fontSize: 18, lineHeight: 1 }}>+</span>
            Report an item
          </Link>
        }
      />

      <div className="filter-panel">
        <div className="filter-top">
          <label className="input-icon-wrap">
            <span className="sr-only">Search {kind} items</span>
            <Search size={16} className="input-icon-left" />
            <input
              aria-label={`Search ${kind} items`}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by item, category, or location..."
              className="form-input form-input--pl"
            />
          </label>

          <div className="filter-pills-row">
            <span className="filter-label">
              <SlidersHorizontal size={14} />
              Filter:
            </span>
            {categories.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setCategory(option)}
                className={`chip-btn ${
                  category === option ? "chip-btn--active" : ""
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        <div className="filter-bottom">
          <div className="status-tabs">
            <span className="status-tabs-prefix">Showing</span>
            {statusOptions.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setStatus(option)}
                className={`status-tab ${
                  status === option ? "status-tab--active" : ""
                }`}
              >
                {option}
              </button>
            ))}
          </div>
          <span style={{ fontSize: 12, color: "var(--muted-foreground)" }}>
            {filteredItems.length}{" "}
            {filteredItems.length === 1 ? "item" : "items"}
          </span>
        </div>
      </div>

      {filteredItems.length ? (
        <div className="items-grid">
          {filteredItems.map((item) => {
            const isFavorite = favorites.includes(item.id);
            return (
              <article key={item.id} className="item-card">
                <div className="item-card-media">
                  <Link
                    to={`/items/${item.id}`}
                    aria-label={`View ${item.name}`}
                  >
                    <ItemArtwork item={item} />
                  </Link>
                  <span className="item-card-status">
                    <StatusPill status={item.status} />
                  </span>
                  <button
                    type="button"
                    aria-label={`${isFavorite ? "Remove" : "Add"} ${item.name} ${
                      isFavorite ? "from" : "to"
                    } favorites`}
                    aria-pressed={isFavorite}
                    onClick={() =>
                      setFavorites((current) =>
                        isFavorite
                          ? current.filter((id) => id !== item.id)
                          : [...current, item.id]
                      )
                    }
                    className={`fav-btn ${isFavorite ? "fav-btn--active" : ""}`}
                  >
                    <Heart
                      size={16}
                      fill={isFavorite ? "currentColor" : "none"}
                    />
                  </button>
                </div>

                <div className="item-card-body">
                  <div className="item-card-head">
                    <div style={{ minWidth: 0 }}>
                      <p className="item-card-kicker">
                        {item.category}
                        <span className="item-card-kicker-sep">/</span>
                        {item.kind === "lost" ? "Lost report" : "Found item"}
                      </p>
                      <h2 className="item-card-title">{item.name}</h2>
                    </div>
                    <Link
                      to={`/items/${item.id}`}
                      className="item-card-open"
                      aria-label={`Open ${item.name}`}
                    >
                      <ArrowUpRight size={16} />
                    </Link>
                  </div>

                  <p className="item-card-desc">{item.description}</p>

                  <div className="item-card-meta">
                    <span className="item-card-loc">
                      <MapPin size={14} style={{ flexShrink: 0 }} />
                      {item.location}
                    </span>
                    <span className="item-card-date">{item.date}</span>
                  </div>

                  {item.status === "Matched" ? (
                    <div className="item-match-hint">
                      <Sparkles size={14} style={{ flexShrink: 0 }} />A possible
                      match is ready to review
                    </div>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="empty-panel">
          <div className="empty-icon-box">
            <Search size={20} />
          </div>
          <h2 className="empty-title">No items found</h2>
          <p className="empty-text">
            Try another search or clear a filter to see more campus reports.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("All categories");
              setStatus("All items");
            }}
            className="text-link-primary"
            style={{ marginTop: 16, fontSize: 14, fontWeight: 700 }}
          >
            Clear all filters
          </button>
        </div>
      )}

      <div className="board-cta-banner">
        <Sparkles size={16} style={{ color: "var(--primary)" }} />
        <span>Can’t find what you’re looking for?</span>
        <Link
          to="/report-item"
          className="text-link-primary"
          style={{ fontWeight: 700 }}
        >
          Share a report with campus
        </Link>
      </div>
    </div>
  );
}
