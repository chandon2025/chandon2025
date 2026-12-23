import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Boxes,
  CirclePlus,
  Clock3,
  HeartHandshake,
  MapPin,
  Sparkles,
  TrendingUp,
} from "lucide-react";

import {
  Avatar,
  ItemRow,
  MetricCard,
  PageHeading,
  SectionCard,
} from "../components/UiPrimitives";
import { useAuth } from "../context/AuthContext";
import { campusItems, recentActivity } from "../data/unilostData";
import { Link } from "../lib/router";

const chartPoints: [number, number][] = [
  [58, 144],
  [146, 125],
  [234, 104],
  [322, 103],
  [410, 77],
  [498, 60],
  [586, 39],
];

export function DashboardPage() {
  const { user } = useAuth();
  const recentItems = campusItems.slice(0, 4);
  const firstName = user?.fullName?.trim().split(/\s+/)[0] || "there";

  return (
    <div>
      <PageHeading
        eyebrow="Tuesday, May 19, 2025"
        title={`Good morning, ${firstName}`}
        description="Here’s what’s happening across your campus lost & found today."
        action={
          <Link to="/report-item" className="btn-primary">
            <CirclePlus size={16} />
            Report an item
          </Link>
        }
      />

      <section className="hero-banner">
        <div className="hero-ring-1" />
        <div className="hero-ring-2" />
        <div className="hero-content">
          <div className="hero-copy">
            <div className="hero-pill">
              <Sparkles size={14} />
              Together, things find their way home
            </div>
            <h2 className="hero-title">
              A little help from your campus community goes a long way.
            </h2>
            <p className="hero-text">
              Post what you’ve lost or found. UniLost helps connect the dots so
              good things can make their way back.
            </p>
          </div>

          <div className="hero-actions">
            <Link to="/lost-items" className="hero-btn-solid">
              <CirclePlus size={16} />
              I lost something
            </Link>
            <Link to="/found-items" className="hero-btn-ghost">
              <Boxes size={16} />
              I found something
            </Link>
          </div>
        </div>

        <div className="hero-stats">
          <span className="hero-stat-item">
            <BadgeCheck size={16} />
            <strong>86</strong> items reunited this semester
          </span>
          <span className="hero-stat-item">
            <HeartHandshake size={16} />
            <strong>1,240</strong> students helping each other
          </span>
        </div>
      </section>

      <div className="metrics-grid">
        <MetricCard
          label="Open lost reports"
          value="12"
          note="2 new reports this week"
          icon={MapPin}
          tone="blue"
        />
        <MetricCard
          label="Found on campus"
          value="8"
          note="4 waiting to be claimed"
          icon={Boxes}
          tone="mint"
        />
        <MetricCard
          label="Active claims"
          value="4"
          note="2 need your attention"
          icon={Clock3}
          tone="peach"
        />
        <MetricCard
          label="Smart matches"
          value="3"
          note="Suggestions ready to review"
          icon={Sparkles}
          tone="lilac"
        />
      </div>

      <div className="dashboard-mid-grid">
        <SectionCard
          title="Community activity"
          description="Items reunited with their owners over the last 7 days"
          action={
            <button type="button" className="text-link-primary">
              This week <ArrowRight size={14} />
            </button>
          }
        >
          <div className="chart-layout">
            <div className="chart-svg-wrap">
              <svg
                viewBox="0 0 640 220"
                role="img"
                aria-label="Community activity line chart for the last seven days"
                className="activity-svg"
              >
                <defs>
                  <linearGradient
                    id="activity-fill"
                    x1="0"
                    x2="0"
                    y1="0"
                    y2="1"
                  >
                    <stop
                      offset="0"
                      stopColor="var(--primary)"
                      stopOpacity="0.25"
                    />
                    <stop
                      offset="1"
                      stopColor="var(--primary)"
                      stopOpacity="0"
                    />
                  </linearGradient>
                </defs>
                <g className="chart-grid">
                  <line x1="42" y1="24" x2="630" y2="24" />
                  <line x1="42" y1="75" x2="630" y2="75" />
                  <line x1="42" y1="126" x2="630" y2="126" />
                  <line x1="42" y1="177" x2="630" y2="177" />
                  <text x="8" y="28">20</text>
                  <text x="8" y="79">15</text>
                  <text x="13" y="130">10</text>
                  <text x="19" y="181">5</text>
                  <text x="49" y="208">Mon</text>
                  <text x="137" y="208">Tue</text>
                  <text x="225" y="208">Wed</text>
                  <text x="313" y="208">Thu</text>
                  <text x="401" y="208">Fri</text>
                  <text x="489" y="208">Sat</text>
                  <text x="577" y="208">Sun</text>
                </g>
                <path
                  d="M58 144 C94 138 104 121 146 125 S195 150 234 104 S280 90 322 103 S367 126 410 77 S458 88 498 60 S550 72 586 39"
                  fill="none"
                  stroke="var(--primary)"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                <path
                  d="M58 144 C94 138 104 121 146 125 S195 150 234 104 S280 90 322 103 S367 126 410 77 S458 88 498 60 S550 72 586 39 L586 177 L58 177Z"
                  fill="url(#activity-fill)"
                  opacity="0.55"
                />
                {chartPoints.map(([x, y]) => (
                  <circle
                    key={x}
                    cx={x}
                    cy={y}
                    r="4.5"
                    fill="var(--card)"
                    stroke="var(--primary)"
                    strokeWidth="2.5"
                  />
                ))}
              </svg>
            </div>

            <div className="chart-highlight">
              <span className="chart-highlight-tag">
                <TrendingUp size={16} />
                This week
              </span>
              <p className="chart-highlight-value">+24%</p>
              <p className="chart-highlight-note">
                more items reunited than last week
              </p>
              <div className="avatar-stack">
                <Avatar initials="MC" size="sm" />
                <Avatar initials="JR" size="sm" tone="mint" />
                <Avatar initials="AL" size="sm" tone="peach" />
                <span className="avatar-stack-more">+18</span>
              </div>
              <p className="avatar-stack-label">Your campus community</p>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="Recent activity"
          description="A few helpful things happening around campus"
          action={
            <Link to="/notifications" className="text-link-primary">
              See all
            </Link>
          }
        >
          <div className="activity-feed">
            {recentActivity.map((activity) => (
              <div key={activity.name} className="activity-item">
                <Avatar initials={activity.initials} tone={activity.tone} />
                <div className="activity-copy">
                  <p className="activity-text">
                    <strong>{activity.name}</strong> {activity.action}{" "}
                    <span style={{ fontWeight: 600, color: "var(--primary)" }}>
                      {activity.item}
                    </span>
                  </p>
                  <p className="activity-time">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>

          <Link to="/matches" className="activity-cta">
            <span className="activity-cta-left">
              <Sparkles size={16} style={{ color: "var(--primary)" }} />3 match
              suggestions ready
            </span>
            <ArrowUpRight size={16} style={{ color: "var(--muted-foreground)" }} />
          </Link>
        </SectionCard>
      </div>

      <div className="dashboard-bot-grid">
        <SectionCard
          title="Recently reported"
          description="The latest items shared by your campus"
          action={
            <Link to="/lost-items" className="text-link-primary">
              Browse all <ArrowRight size={14} />
            </Link>
          }
        >
          <div className="recent-list">
            {recentItems.map((item) => (
              <ItemRow key={item.id} item={item} />
            ))}
          </div>
        </SectionCard>

        <SectionCard
          title="A little campus kindness"
          description="A quick reminder for everyone"
        >
          <div className="kindness-card">
            <div className="kindness-icon">
              <HeartHandshake size={20} />
            </div>
            <p className="kindness-title">
              Good finds start with a few details.
            </p>
            <p className="kindness-text">
              Add the place, time, and a couple of identifying details. It helps
              the right person recognize what’s theirs.
            </p>
            <Link to="/report-item" className="kindness-link">
              Share an item <ArrowRight size={14} />
            </Link>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
