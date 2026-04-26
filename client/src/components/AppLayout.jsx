import { Link, useNavigate, useLocation } from "react-router-dom";
import { clearSession, getUser } from "../services/auth";

export default function AppLayout({ title = "Dashboard", children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const user = getUser();

  function handleLogout() {
    clearSession();
    navigate("/login", { replace: true });
  }

  // Get initials for avatar
  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "?";

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="dashboard-header-left">
          <Link to="/dashboard" className="brand-link">
            <span className="brand-icon">⚖</span>
            LegalCMS
          </Link>
          <div className="header-divider" />
          <nav className="header-nav" aria-label="Main">
            <Link
              to="/dashboard"
              className={location.pathname === "/dashboard" ? "active" : ""}
            >
              Cases
            </Link>
          </nav>
        </div>

        <div className="dashboard-header-right">
          <div className="header-avatar" title={user?.name ?? "User"}>
            {initials}
          </div>
          {user?.name ? (
            <span className="header-user">{user.name}</span>
          ) : null}
          <button type="button" onClick={handleLogout} className="btn-secondary">
            Sign out
          </button>
        </div>
      </header>

      <main className="dashboard-main wide">{children}</main>
    </div>
  );
}
