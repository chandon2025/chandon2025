import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  Activity,
  Bell,
  ChevronDown,
  CircleHelp,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  PackageSearch,
  Search,
  Shield,
  Sparkles,
  UserRound,
  X,
  type LucideIcon,
} from "lucide-react";

import {
  formatRoleLabel,
  getUserInitials,
  useAuth,
} from "../context/AuthContext";
import { campusItems } from "../data/unilostData";
import { Link, useRouter } from "../lib/router";
import { useToast } from "../lib/toast";

interface NavigationEntry {
  to: string;
  label: string;
  icon: LucideIcon;
  count?: string;
  accent?: boolean;
}

const navigation: { section: string; links: NavigationEntry[] }[] = [
  {
    section: "Workspace",
    links: [
      { to: "/", label: "Overview", icon: LayoutDashboard },
      { to: "/lost-items", label: "Lost items", icon: PackageSearch, count: "12" },
      { to: "/found-items", label: "Found items", icon: Package, count: "8" },
      {
        to: "/matches",
        label: "Smart matches",
        icon: Sparkles,
        count: "3",
        accent: true,
      },
    ],
  },
  {
    section: "Community",
    links: [
      { to: "/claims", label: "Claim requests", icon: ClipboardList, count: "4" },
      { to: "/notifications", label: "Notifications", icon: Bell },
    ],
  },
  {
    section: "Account",
    links: [
      { to: "/profile", label: "My profile", icon: UserRound },
      { to: "/admin", label: "Campus admin", icon: Shield },
    ],
  },
];

const titles: Record<string, string> = {
  "/": "Overview",
  "/lost-items": "Lost items",
  "/found-items": "Found items",
  "/matches": "Smart matches",
  "/claims": "Claim requests",
  "/notifications": "Notifications",
  "/profile": "My profile",
  "/admin": "Campus admin",
  "/report-item": "Report an item",
};

export function AppShell({ children }: { children: ReactNode }) {
  const { pathname, navigate } = useRouter();
  const { user, logout } = useAuth();
  const toast = useToast();
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [menuOpen, setMenuOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const displayName = user?.fullName ?? "Maya Chen";
  const displayRole = formatRoleLabel(user?.role);
  const displayInitials = getUserInitials(displayName);
  const displayUniversity = user?.university ?? "Pundra University";
  const universityInitial = displayUniversity.trim()[0]?.toUpperCase() ?? "N";

  const handleLogout = async () => {
    setProfileOpen(false);
    setMenuOpen(false);
    await logout();
    toast.info("Signed out successfully");
    navigate("/login");
  };

  const title =
    titles[pathname] ??
    (pathname.startsWith("/items/") ? "Item details" : "UniLost");

  const matches = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    if (!query) return [];
    return campusItems
      .filter((item) =>
        `${item.name} ${item.category} ${item.location} ${item.id}`
          .toLowerCase()
          .includes(query)
      )
      .slice(0, 4);
  }, [searchText]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInputRef.current?.focus();
        setSearchOpen(true);
      } else if (event.key === "Escape") {
        setSearchOpen(false);
        setProfileOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div className="app-shell">
      {menuOpen ? (
        <button
          type="button"
          className="sidebar-backdrop"
          aria-label="Close navigation"
          onClick={() => setMenuOpen(false)}
        />
      ) : null}

      <aside className={`sidebar ${menuOpen ? "sidebar--open" : ""}`}>
        <div className="sidebar-brand-row">
          <Link to="/" className="brand-link" aria-label="UniLost overview">
            <img
              src="/pundra-logo.jpg"
              alt="Pundra University logo"
              className="brand-logo-img"
            />
            <span>
              <span className="brand-name">UniLost</span>
              <span className="brand-sub">Campus community</span>
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            className="sidebar-close-btn"
            aria-label="Close menu"
          >
            <X size={16} />
          </button>
        </div>

        <div className="workspace-card">
          <span className="workspace-badge">{universityInitial}</span>
          <span className="workspace-meta">
            <span className="workspace-name">{displayUniversity}</span>
            <span className="workspace-role">{displayRole} workspace</span>
          </span>
          <ChevronDown size={16} style={{ color: "var(--muted-foreground)" }} />
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          {navigation.map((group) => (
            <div key={group.section} className="nav-group">
              <p className="nav-group-label">{group.section}</p>
              <div className="nav-group-list">
                {group.links.map((item) => {
                  const active =
                    pathname === item.to ||
                    (item.to !== "/" && pathname.startsWith(item.to));
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setMenuOpen(false)}
                      className={`nav-link ${active ? "nav-link--active" : ""}`}
                    >
                      <Icon
                        size={17}
                        strokeWidth={active ? 2 : 1.8}
                        style={{ flexShrink: 0 }}
                      />
                      <span className="nav-link-label">{item.label}</span>
                      {item.count ? (
                        <span
                          className={`nav-count ${
                            !active && item.accent ? "nav-count--accent" : ""
                          }`}
                        >
                          {item.count}
                        </span>
                      ) : null}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="impact-card">
          <div className="impact-eyebrow">
            <Activity size={16} />
            <span>Campus impact</span>
          </div>
          <p className="impact-value">86 items</p>
          <p className="impact-note">
            reunited with their owners this semester
          </p>
          <div className="impact-track">
            <div className="impact-fill" />
          </div>
        </div>

        <button
          type="button"
          onClick={() => void handleLogout()}
          className="sidebar-logout-btn"
        >
          <LogOut size={15} />
          Sign out
        </button>
      </aside>

      <div className="shell-main-wrap">
        <header className="topbar">
          <div className="topbar-inner">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="menu-btn"
              aria-label="Open navigation"
            >
              <Menu size={20} />
            </button>

            <div className="topbar-heading">
              <p className="topbar-eyebrow">{displayUniversity}</p>
              <p className="topbar-title">{title}</p>
            </div>

            <div className="search-wrap">
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  setSearchOpen(true);
                }}
                role="search"
              >
                <Search size={16} className="search-icon" />
                <input
                  ref={searchInputRef}
                  aria-label="Search campus items"
                  value={searchText}
                  onFocus={() => setSearchOpen(true)}
                  onChange={(event) => {
                    setSearchText(event.target.value);
                    setSearchOpen(true);
                  }}
                  placeholder="Search items, places..."
                  className="search-input"
                />
                <kbd className="search-kbd">⌘ K</kbd>
              </form>

              {searchOpen && searchText.trim() ? (
                <div className="search-popover">
                  {matches.length ? (
                    matches.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.id}
                          to={`/items/${item.id}`}
                          onClick={() => {
                            setSearchOpen(false);
                            setSearchText("");
                          }}
                          className="search-result-item"
                        >
                          <span
                            className={`item-art item-art--${item.tone} search-result-art`}
                          >
                            <Icon size={16} />
                          </span>
                          <span className="search-result-body">
                            <span className="search-result-name">
                              {item.name}
                            </span>
                            <span className="search-result-loc">
                              {item.location}
                            </span>
                          </span>
                          <span className="search-result-id">{item.id}</span>
                        </Link>
                      );
                    })
                  ) : (
                    <p className="search-empty">
                      No campus items match “{searchText}”
                    </p>
                  )}
                </div>
              ) : null}
            </div>

            {searchOpen ? (
              <button
                type="button"
                className="search-dismiss-layer"
                aria-label="Close search results"
                onClick={() => setSearchOpen(false)}
              />
            ) : null}

            <Link
              to="/notifications"
              className="bell-btn"
              aria-label="View notifications"
            >
              <Bell size={18} />
              <span className="bell-dot" />
            </Link>

            <div className="account-menu-wrap">
              <button
                type="button"
                onClick={() => setProfileOpen((open) => !open)}
                className="account-btn"
                aria-expanded={profileOpen}
                aria-label="Open account menu"
              >
                <span className="account-avatar">{displayInitials}</span>
                <span className="account-info">
                  <span className="account-name">{displayName}</span>
                  <span className="account-role">{displayRole}</span>
                </span>
                <ChevronDown size={14} className="account-chevron" />
              </button>

              {profileOpen ? (
                <div className="account-popover">
                  <Link
                    to="/profile"
                    onClick={() => setProfileOpen(false)}
                    className="account-popover-item"
                  >
                    <UserRound size={16} />
                    My profile
                  </Link>
                  <button
                    type="button"
                    onClick={() => void handleLogout()}
                    className="account-popover-item account-popover-item--muted"
                  >
                    <LogOut size={16} />
                    Sign out
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </header>

        <main
          className="main-container"
          onClick={() => {
            if (profileOpen) setProfileOpen(false);
          }}
        >
          <div className="page-enter" key={pathname}>
            {children}
          </div>

          <footer className="app-footer">
            <span>© 2025 UniLost · Pundra University</span>
            <span className="footer-links">
              <a
                href="#help"
                onClick={(e) => {
                  e.preventDefault();
                  toast.info(
                    "Need help? Visit the Student Center welcome desk."
                  );
                }}
                className="footer-help"
              >
                <CircleHelp size={14} />
                Help center
              </a>
              <span>Made for campus, together.</span>
            </span>
          </footer>
        </main>
      </div>
    </div>
  );
}
