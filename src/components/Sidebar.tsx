import { BarChart3, BookOpen, Compass, Database, Lock, LogOut, Palette, SlidersHorizontal, Sparkles } from "lucide-react";
import type { HealthStatus } from "../types/content";
import type { PanelSession } from "./LoginPage";

export type PanelTab = "contents" | "duas" | "umrah" | "wallpaper" | "metadata" | "analytics";

interface SidebarProps {
  activeTab: PanelTab;
  onSelectTab: (tab: PanelTab) => void;
  health: HealthStatus | null;
  healthError: boolean;
  session: PanelSession;
  onLogout: () => void;
}

export function Sidebar({
  activeTab,
  onSelectTab,
  health,
  healthError,
  session,
  onLogout
}: SidebarProps) {
  const apiUp = !healthError && health?.status === "ok";
  const dbUp = !healthError && health?.database === "up";

  return (
    <aside className="sidebar">
      <div>
        <div className="brand-card">
          <img src="/app-logo.png" alt="Islamic Wall" className="brand-logo" />
          <div>
            <p className="brand-title">Islamic Wall</p>
            <p className="brand-subtitle">Admin Panel</p>
          </div>
        </div>

        <p className="nav-section-label">Server Modules</p>
        <nav className="nav-list">
          <button
            type="button"
            className={`nav-item ${activeTab === "contents" ? "active" : ""}`}
            onClick={() => onSelectTab("contents")}
          >
            <span className="nav-item-left">
              <BookOpen size={17} />
              Ayat &amp; Ahadees
            </span>
          </button>

          <button
            type="button"
            className={`nav-item ${activeTab === "wallpaper" ? "active" : ""}`}
            onClick={() => onSelectTab("wallpaper")}
          >
            <span className="nav-item-left">
              <Palette size={17} />
              Wallpaper Studio
            </span>
          </button>

          <button
            type="button"
            className={`nav-item ${activeTab === "metadata" ? "active" : ""}`}
            onClick={() => onSelectTab("metadata")}
          >
            <span className="nav-item-left">
              <SlidersHorizontal size={17} />
              App Metadata
            </span>
          </button>

          <button
            type="button"
            className={`nav-item ${activeTab === "analytics" ? "active" : ""}`}
            onClick={() => onSelectTab("analytics")}
          >
            <span className="nav-item-left">
              <BarChart3 size={17} />
              Analytics &amp; Devices
            </span>
          </button>

          <button
            type="button"
            className={`nav-item ${activeTab === "duas" ? "active" : ""}`}
            onClick={() => onSelectTab("duas")}
          >
            <span className="nav-item-left">
              <Sparkles size={17} />
              Daily Duas
            </span>
          </button>

          <button
            type="button"
            className={`nav-item ${activeTab === "umrah" ? "active" : ""}`}
            onClick={() => onSelectTab("umrah")}
          >
            <span className="nav-item-left">
              <Compass size={17} />
              Umrah Guide
            </span>
          </button>

          <button type="button" className="nav-item" disabled>
            <span className="nav-item-left">
              <Lock size={17} />
              Auth &amp; Admin JWT
            </span>
            <span className="soon-pill">Soon</span>
          </button>
        </nav>
      </div>

      <div className="sidebar-footer">
        <div className="health-box">
          <div className="health-row">
            <span style={{ color: "var(--text-muted)", display: "inline-flex", alignItems: "center", gap: 6 }}>
              <Database size={13} />
              Go-Zero API
            </span>
            <span className={`status-dot ${apiUp ? "status-up" : "status-down"}`}>
              {apiUp ? "Online" : "Offline"}
            </span>
          </div>
          <div className="health-row">
            <span style={{ color: "var(--text-muted)" }}>PostgreSQL</span>
            <span className={`status-dot ${dbUp ? "status-up" : "status-down"}`}>
              {dbUp ? "Connected" : health?.database ?? "Down"}
            </span>
          </div>
        </div>

        <div className="user-footer">
          <span className="user-email" title={session.email}>
            {session.email}
          </span>
          <button
            type="button"
            className="icon-btn"
            onClick={onLogout}
            title="Sign out"
            aria-label="Sign out"
            style={{ width: 30, height: 30 }}
          >
            <LogOut size={14} />
          </button>
        </div>
      </div>
    </aside>
  );
}
