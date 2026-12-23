import { Loader2 } from "lucide-react";
import { AppShell } from "./components/AppShell";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { Link, RouterProvider, useRouter } from "./lib/router";
import { ToastProvider } from "./lib/toast";
import { AdminPage } from "./pages/AdminPage";
import { AuthPage } from "./pages/AuthPage";
import { ClaimsPage } from "./pages/ClaimsPage";
import { DashboardPage } from "./pages/DashboardPage";
import { ItemDetailsPage } from "./pages/ItemDetailsPage";
import { ItemsPage } from "./pages/ItemsPage";
import { MatchesPage } from "./pages/MatchesPage";
import { NotificationsPage } from "./pages/NotificationsPage";
import { ProfilePage } from "./pages/ProfilePage";
import { ReportItemPage } from "./pages/ReportItemPage";

function RouteOutlet() {
  const { pathname } = useRouter();

  if (pathname === "/" || pathname === "/login" || pathname === "/register") {
    return <DashboardPage />;
  }
  if (pathname === "/lost-items") return <ItemsPage kind="lost" />;
  if (pathname === "/found-items") return <ItemsPage kind="found" />;
  if (pathname === "/matches") return <MatchesPage />;
  if (pathname === "/claims") return <ClaimsPage />;
  if (pathname === "/notifications") return <NotificationsPage />;
  if (pathname === "/profile") return <ProfilePage />;
  if (pathname === "/admin") return <AdminPage />;
  if (pathname === "/report-item") return <ReportItemPage />;
  if (pathname.startsWith("/items/")) {
    const itemId = decodeURIComponent(pathname.slice("/items/".length));
    return <ItemDetailsPage itemId={itemId} />;
  }

  return (
    <div className="not-found-wrap">
      <div>
        <h1 className="not-found-code">404</h1>
        <h2 style={{ marginTop: 12, fontSize: 20, fontWeight: 700 }}>
          Page not found
        </h2>
        <p
          style={{
            marginTop: 8,
            fontSize: 14,
            color: "var(--muted-foreground)",
          }}
        >
          The page you’re looking for doesn’t exist or has been moved.
        </p>
        <div style={{ marginTop: 24 }}>
          <Link to="/" className="btn-primary">
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function AppGate() {
  const { user, loading } = useAuth();
  const { pathname } = useRouter();

  if (loading) {
    return (
      <div className="splash-screen">
        <img
          src="/pundra-logo.jpg"
          alt="Pundra University logo"
          className="splash-logo-img"
        />
        <Loader2 size={22} className="spin-icon" style={{ color: "var(--primary)" }} />
        <p style={{ fontSize: 13 }}>Loading UniLost...</p>
      </div>
    );
  }

  if (!user) {
    const initialMode = pathname === "/register" ? "register" : "login";
    return <AuthPage key={initialMode} initialMode={initialMode} />;
  }

  return (
    <AppShell>
      <RouteOutlet />
    </AppShell>
  );
}

export default function App() {
  return (
    <RouterProvider>
      <ToastProvider>
        <AuthProvider>
          <AppGate />
        </AuthProvider>
      </ToastProvider>
    </RouterProvider>
  );
}
