import { useState } from "react";
import { Bell, CheckCheck, Trash2 } from "lucide-react";

import { Avatar, PageHeading } from "../components/UiPrimitives";
import { initialNotifications } from "../data/unilostData";
import { Link } from "../lib/router";

export function NotificationsPage() {
  const [notifications, setNotifications] = useState(initialNotifications);
  const unreadCount = notifications.filter((n) => n.unread).length;

  return (
    <div>
      <PageHeading
        eyebrow="Stay in the loop"
        title="Notifications"
        description="Helpful updates about your reports, possible matches, and claim activity."
        action={
          <button
            type="button"
            onClick={() =>
              setNotifications((current) =>
                current.map((n) => ({ ...n, unread: false }))
              )
            }
            className="btn-outline"
          >
            <CheckCheck size={16} />
            Mark all as read
          </button>
        }
      />

      <div className="notif-summary">
        <span className="notif-summary-icon">
          <Bell size={16} />
        </span>
        <span>
          <strong style={{ color: "var(--foreground)" }}>
            {unreadCount} unread
          </strong>{" "}
          · {notifications.length} sample updates
        </span>
      </div>

      <section className="notif-list" aria-label="Your notifications">
        {notifications.length ? (
          notifications.map((notification) => {
            const Icon = notification.icon;
            return (
              <article
                key={notification.id}
                className={`notif-row ${
                  notification.unread ? "notif-row--unread" : ""
                }`}
              >
                <span className={`notif-tile tone-bg--${notification.tone}`}>
                  <Icon size={18} style={{ color: "var(--primary)" }} />
                </span>

                <div style={{ minWidth: 0 }}>
                  <div className="notif-title-row">
                    <h2 className="notif-title">{notification.title}</h2>
                    {notification.unread ? (
                      <span className="notif-unread-dot" aria-label="Unread" />
                    ) : null}
                  </div>
                  <p className="notif-detail">{notification.detail}</p>
                  <p className="notif-time">{notification.time}</p>
                  {notification.id === "n1" ? (
                    <Link to="/matches" className="notif-action-link">
                      Review suggestions <span aria-hidden="true">→</span>
                    </Link>
                  ) : null}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setNotifications((current) =>
                      current.filter((entry) => entry.id !== notification.id)
                    )
                  }
                  className="notif-del-btn"
                  aria-label={`Delete notification: ${notification.title}`}
                >
                  <Trash2 size={16} />
                </button>
              </article>
            );
          })
        ) : (
          <div className="empty-panel" style={{ border: 0, borderRadius: 0 }}>
            <div className="empty-icon-box">
              <Bell size={20} />
            </div>
            <h2 className="empty-title">You’re all caught up</h2>
            <p className="empty-text">New campus updates will show here.</p>
            <Link
              to="/"
              className="text-link-primary"
              style={{ marginTop: 16, gap: 8, fontSize: 14 }}
            >
              Back to overview <Avatar initials="MC" size="sm" />
            </Link>
          </div>
        )}
      </section>

      <p className="footnote-center">
        Sample notifications · no messages are sent in this frontend preview
      </p>
    </div>
  );
}
