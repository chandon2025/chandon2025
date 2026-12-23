import {
  ArrowDownToLine,
  ArrowUpRight,
  CircleCheck,
  Flag,
  MoreHorizontal,
  Shield,
  TrendingUp,
  UsersRound,
} from "lucide-react";

import {
  Avatar,
  MetricCard,
  PageHeading,
  StatusPill,
} from "../components/UiPrimitives";
import { monthlyActivity, studentRows } from "../data/unilostData";
import { useToast } from "../lib/toast";

const attentionItems = [
  {
    icon: Flag,
    title: "Reported listing",
    note: "Black daypack · Engineering Atrium",
    tag: "1 day ago",
  },
  {
    icon: UsersRound,
    title: "Account needs review",
    note: "Sam Kim · 2 community reports",
    tag: "4 hours ago",
  },
  {
    icon: CircleCheck,
    title: "Unclaimed item",
    note: "Silver keyring · Student Center",
    tag: "3 days ago",
  },
];

export function AdminPage() {
  const toast = useToast();

  return (
    <div>
      <PageHeading
        eyebrow="Campus operations"
        title="Admin overview"
        description="A clear view of reports, claims, and community health across Pundra University."
        action={
          <button
            type="button"
            onClick={() => toast.info("Export is a preview-only control.")}
            className="btn-outline"
          >
            <ArrowDownToLine size={16} />
            Export overview
          </button>
        }
      />

      <div className="notice-banner-neutral">
        <Shield
          size={16}
          style={{ color: "var(--primary)", flexShrink: 0, marginTop: 2 }}
        />
        <span>
          <strong style={{ color: "var(--foreground)" }}>Admin preview.</strong>{" "}
          Example campus records and controls are shown for design review; no
          student data or live administration is connected.
        </span>
      </div>

      <div className="metrics-grid">
        <MetricCard
          label="Community members"
          value="1,240"
          note="82 new this month"
          icon={UsersRound}
          tone="blue"
        />
        <MetricCard
          label="Items reported"
          value="328"
          note="Across all categories"
          icon={Flag}
          tone="mint"
        />
        <MetricCard
          label="Resolved this month"
          value="74%"
          note="+8% compared to April"
          icon={CircleCheck}
          tone="peach"
        />
        <MetricCard
          label="Average return time"
          value="2.1d"
          note="From report to handoff"
          icon={TrendingUp}
          tone="lilac"
        />
      </div>

      <div className="admin-mid-grid">
        <section className="surface-card">
          <div className="section-card-head" style={{ marginBottom: 0 }}>
            <div>
              <h2 className="section-card-title">Platform activity</h2>
              <p className="section-card-desc">
                Reports and successful returns by month
              </p>
            </div>
            <button
              type="button"
              className="btn-outline-sm"
              style={{ fontSize: 10, color: "var(--muted-foreground)" }}
            >
              Last 6 months
            </button>
          </div>

          <div className="bar-chart">
            {monthlyActivity.map((bar) => (
              <div key={bar.month} className="bar-col">
                <div className="bar-pair">
                  <span
                    className="bar-stick bar-stick--reports"
                    style={{ height: `${bar.reports}%` }}
                  />
                  <span
                    className="bar-stick bar-stick--returns"
                    style={{ height: `${bar.returns}%` }}
                  />
                </div>
                <span className="bar-month">{bar.month}</span>
              </div>
            ))}
          </div>

          <div className="chart-legend">
            <span className="legend-item">
              <i
                className="legend-swatch"
                style={{ background: "var(--brand-soft)" }}
              />
              Reports
            </span>
            <span className="legend-item">
              <i
                className="legend-swatch"
                style={{ background: "oklch(0.55 0.21 258 / 0.75)" }}
              />
              Reunited
            </span>
          </div>
        </section>

        <section className="surface-card">
          <div className="section-card-head" style={{ marginBottom: 0 }}>
            <div>
              <h2 className="section-card-title">Needs attention</h2>
              <p className="section-card-desc">
                A few things to take a look at
              </p>
            </div>
            <span
              className="status-pill tone-bg--peach"
              style={{ fontSize: 10, fontWeight: 700 }}
            >
              3 open
            </span>
          </div>

          <div className="attention-list">
            {attentionItems.map((entry) => {
              const Icon = entry.icon;
              return (
                <button
                  key={entry.title}
                  type="button"
                  onClick={() =>
                    toast.info(
                      "This admin action is shown as a frontend preview."
                    )
                  }
                  className="attention-item"
                >
                  <span className="attention-icon">
                    <Icon size={16} />
                  </span>
                  <span className="attention-body">
                    <span className="attention-title">{entry.title}</span>
                    <span className="attention-note">{entry.note}</span>
                  </span>
                  <span className="attention-tag">{entry.tag}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => toast.info("No live admin queue is connected.")}
            className="text-link-primary"
            style={{ marginTop: 16, fontWeight: 700 }}
          >
            Open review queue <ArrowUpRight size={14} />
          </button>
        </section>
      </div>

      <section className="table-card" style={{ marginTop: 20 }}>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            padding: 20,
            borderBottom: "1px solid oklch(0.91 0.015 255 / 0.7)",
          }}
        >
          <div>
            <h2 className="section-card-title">Recent community members</h2>
            <p className="section-card-desc">
              Sample student records for the admin view
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              toast.info("User management is not connected in this preview.")
            }
            className="text-link-primary"
            style={{ fontWeight: 700 }}
          >
            Manage members <ArrowUpRight size={14} />
          </button>
        </div>

        <div className="table-scroll">
          <table className="data-table" style={{ minWidth: 680 }}>
            <thead>
              <tr>
                <th>Member</th>
                <th>Joined</th>
                <th>Reports</th>
                <th>Account status</th>
                <th className="text-right">Options</th>
              </tr>
            </thead>
            <tbody>
              {studentRows.map((row) => (
                <tr key={row.email}>
                  <td>
                    <div className="cell-person">
                      <Avatar initials={row.initials} />
                      <span>
                        <span
                          className="cell-person-name"
                          style={{ display: "block" }}
                        >
                          {row.name}
                        </span>
                        <span
                          className="cell-person-sub"
                          style={{ display: "block" }}
                        >
                          {row.email}
                        </span>
                      </span>
                    </div>
                  </td>
                  <td>{row.joined}</td>
                  <td style={{ fontWeight: 600, color: "var(--foreground)" }}>
                    {row.reports}
                  </td>
                  <td>
                    <StatusPill
                      status={
                        row.status === "Review" ? "Under review" : "Approved"
                      }
                    />
                  </td>
                  <td className="text-right">
                    <button
                      type="button"
                      aria-label={`More options for ${row.name}`}
                      onClick={() =>
                        toast.info(
                          "Member controls are not connected in this preview."
                        )
                      }
                      className="icon-action-btn icon-action-btn--muted"
                    >
                      <MoreHorizontal size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
