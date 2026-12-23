import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  Check,
  Clock3,
  FileText,
  MoreHorizontal,
  Search,
  X,
} from "lucide-react";

import { Avatar, PageHeading, StatusPill } from "../components/UiPrimitives";
import {
  sampleClaims,
  type ClaimRecord,
  type ClaimStatus,
} from "../data/unilostData";
import { Link } from "../lib/router";
import { useToast } from "../lib/toast";

const statuses = ["All requests", "Pending", "Under review", "Approved", "Rejected"];

export function ClaimsPage() {
  const toast = useToast();
  const [claims, setClaims] = useState<ClaimRecord[]>(sampleClaims);
  const [filter, setFilter] = useState("All requests");
  const [query, setQuery] = useState("");

  const filtered = useMemo(
    () =>
      claims.filter(
        (claim) =>
          (filter === "All requests" || claim.status === filter) &&
          `${claim.person} ${claim.item} ${claim.id}`
            .toLowerCase()
            .includes(query.toLowerCase())
      ),
    [claims, filter, query]
  );

  const awaitingCount = claims.filter(
    (c) => c.status === "Pending" || c.status === "Under review"
  ).length;

  const updateStatus = (id: string, status: ClaimStatus) => {
    setClaims((current) =>
      current.map((claim) => (claim.id === id ? { ...claim, status } : claim))
    );
    toast.success(`Preview status changed to ${status.toLowerCase()}`);
  };

  return (
    <div>
      <PageHeading
        eyebrow="Community trust"
        title="Claim requests"
        description="Review ownership claims, check the details shared, and keep each handoff thoughtful and safe."
        action={
          <div className="btn-outline" style={{ color: "var(--muted-foreground)" }}>
            <FileText size={16} />
            {claims.length} requests
          </div>
        }
      />

      <div className="mini-stats-grid">
        <div className="mini-stat-card">
          <p className="mini-stat-label">Awaiting your review</p>
          <p className="mini-stat-value">{awaitingCount}</p>
        </div>
        <div className="mini-stat-card">
          <p className="mini-stat-label">Approved this month</p>
          <p className="mini-stat-value">7</p>
        </div>
        <div className="mini-stat-card">
          <p className="mini-stat-label">Average response time</p>
          <p className="mini-stat-value">1.4 days</p>
        </div>
      </div>

      <div className="table-card">
        <div className="table-card-head">
          <div className="table-head-row">
            <div>
              <h2 className="section-card-title">All claim requests</h2>
              <p className="section-card-desc">
                Example records for the frontend preview
              </p>
            </div>
            <label className="input-icon-wrap table-search-label">
              <span className="sr-only">Search claims</span>
              <Search size={16} className="input-icon-left" />
              <input
                aria-label="Search claims"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search people or items"
                className="form-input form-input--sm form-input--pl"
              />
            </label>
          </div>

          <div className="table-filter-pills">
            {statuses.map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setFilter(status)}
                className={`table-pill ${
                  filter === status ? "table-pill--active" : ""
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Claimant</th>
                <th>Item</th>
                <th>Ownership details</th>
                <th>Submitted</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((claim) => (
                <tr key={claim.id}>
                  <td>
                    <div className="cell-person">
                      <Avatar initials={claim.initials} tone={claim.tone} />
                      <div>
                        <p className="cell-person-name">{claim.person}</p>
                        <p className="cell-person-sub">{claim.id}</p>
                      </div>
                    </div>
                  </td>
                  <td>
                    <Link
                      to={`/items/${claim.itemId}`}
                      className="cell-item-link"
                    >
                      {claim.item}
                      <ArrowUpRight size={12} />
                    </Link>
                  </td>
                  <td>{claim.proof}</td>
                  <td>{claim.date}</td>
                  <td>
                    <StatusPill status={claim.status} />
                  </td>
                  <td>
                    <div className="row-actions">
                      {claim.status === "Pending" ||
                      claim.status === "Under review" ? (
                        <>
                          <button
                            type="button"
                            onClick={() => updateStatus(claim.id, "Approved")}
                            aria-label={`Approve ${claim.person}'s claim`}
                            className="icon-action-btn icon-action-btn--approve"
                          >
                            <Check size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => updateStatus(claim.id, "Rejected")}
                            aria-label={`Reject ${claim.person}'s claim`}
                            className="icon-action-btn icon-action-btn--reject"
                          >
                            <X size={16} />
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            toast.info(
                              "This preview does not contact the claimant."
                            )
                          }
                          aria-label={`More actions for ${claim.person}`}
                          className="icon-action-btn icon-action-btn--muted"
                        >
                          <MoreHorizontal size={16} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 ? (
          <div className="table-empty">
            <Clock3
              size={24}
              style={{ margin: "0 auto", color: "var(--muted-foreground)" }}
            />
            <p
              style={{
                marginTop: 8,
                fontSize: 14,
                fontWeight: 600,
                color: "var(--foreground)",
              }}
            >
              No requests match
            </p>
            <p
              style={{
                marginTop: 4,
                fontSize: 12,
                color: "var(--muted-foreground)",
              }}
            >
              Try adjusting your filters.
            </p>
          </div>
        ) : null}

        <div className="table-card-foot">
          <span>
            Showing {filtered.length} of {claims.length} sample requests
          </span>
          <span>Changes are local to this preview</span>
        </div>
      </div>
    </div>
  );
}
