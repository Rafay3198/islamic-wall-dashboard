import { useState, type FormEvent } from "react";
import { Eye, EyeOff, Moon, Sun } from "lucide-react";

export interface PanelSession {
  email: string;
  name: string;
  signedInAt: string;
}

const STATIC_ADMIN_EMAIL = "admin@islamicwall.app";
const STATIC_ADMIN_PASS = "admin123";

interface LoginPageProps {
  theme: "light" | "dark";
  onToggleTheme: () => void;
  onLogin: (session: PanelSession) => void;
}

export function LoginPage({ theme, onToggleTheme, onLogin }: LoginPageProps) {
  const [email, setEmail] = useState(STATIC_ADMIN_EMAIL);
  const [password, setPassword] = useState(STATIC_ADMIN_PASS);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password) {
      setError("Please enter both email and password.");
      return;
    }
    if (normalizedEmail !== STATIC_ADMIN_EMAIL || password !== STATIC_ADMIN_PASS) {
      setError("Invalid credentials. Use the static admin credentials shown below.");
      return;
    }

    onLogin({
      email: STATIC_ADMIN_EMAIL,
      name: "Admin",
      signedInAt: new Date().toISOString()
    });
  };

  return (
    <div className="login-shell">
      <div className="login-theme-corner">
        <button
          type="button"
          className="icon-btn"
          onClick={onToggleTheme}
          title={theme === "light" ? "Switch to Dark Mode" : "Switch to Light Mode"}
          aria-label="Toggle theme"
        >
          {theme === "light" ? <Moon size={16} /> : <Sun size={16} />}
        </button>
      </div>

      <div className="login-card">
        <div className="login-brand">
          <img src="/app-logo.png" alt="Islamic Wall" className="login-logo" />
          <h1 className="page-title" style={{ fontSize: 20 }}>
            Islamic Wall Panel
          </h1>
          <p className="page-subtitle">Sign in to manage Ayat &amp; Ahadees</p>
        </div>

        {error && <div className="error-banner">{error}</div>}

        <form className="form-grid" onSubmit={handleSubmit}>
          <div>
            <label className="field-label" htmlFor="login-email">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              className="input"
              placeholder="admin@islamicwall.app"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label className="field-label" htmlFor="login-password">
              Password
            </label>
            <div className="input-with-action">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                className="input"
                style={{ paddingRight: 38 }}
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className="input-action-btn"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: 4, padding: "11px 16px" }}>
            Sign In
          </button>
        </form>

        <div className="login-hint">
          <span>
            Static Demo Login: <strong>{STATIC_ADMIN_EMAIL}</strong> / <strong>{STATIC_ADMIN_PASS}</strong>
          </span>
        </div>
      </div>
    </div>
  );
}
