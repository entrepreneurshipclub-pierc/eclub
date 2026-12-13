import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { cdnUrl } from "../utils/cdnUrl";
import "../styles/LoginPage.css";

const parulLogo = cdnUrl("assets/parul_logo.png");
const eclubLogo = cdnUrl("assets/eclub_logo.png");

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const user = await login(email, password);

      if (user.system_role === "admin") {
        navigate("/dashboard/admin");
      } else if (user.system_role === "team_lead") {
        navigate("/dashboard/lead");
      } else {
        navigate("/dashboard/user");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ec-auth-viewport">
      <div className="ec-auth-frame">
        {/* LEFT BRAND CANVAS: #0B0B0B BLACK + #EF4444 & #2563EB ACCENTS */}
        <aside className="ec-auth-showcase">
          <div className="ec-auth-mesh" aria-hidden="true" />
          <div className="ec-auth-glow-crimson" aria-hidden="true" />
          <div className="ec-auth-glow-cobalt" aria-hidden="true" />

          {/* Top Logos + Back to Home */}
          <header className="ec-auth-topbar">
            <div className="ec-auth-brand-pill">
              <img
                src={parulLogo}
                alt="Parul University"
                className="ec-auth-brand-logo"
                loading="eager"
                fetchPriority="high"
                decoding="sync"
              />
              <span className="ec-auth-brand-sep" aria-hidden="true" />
              <img
                src={eclubLogo}
                alt="Parul University eClub"
                className="ec-auth-brand-logo"
                loading="eager"
                fetchPriority="high"
                decoding="sync"
              />
            </div>

            <Link to="/" className="ec-auth-return-btn">
              <span aria-hidden="true">&larr;</span>
              <span>Back to Home</span>
            </Link>
          </header>

          {/* Editorial Headline */}
          <div className="ec-auth-story">
            <div className="ec-auth-eyebrow">
              <span className="ec-auth-pulse" />
              <span>COHORT 2026 &bull; PIERC ECOSYSTEM</span>
            </div>

            <h1 className="ec-auth-headline">
              BUILD IDEAS
              <br />
              <span className="ec-auth-highlight">THAT MOVE</span>
              <br />
              PEOPLE.
            </h1>

            <p className="ec-auth-subcopy">
              Access your Member, Team Lead, or Admin workspace for founder
              sprints, attendance check-ins, and startup incubation resources.
            </p>
          </div>

          {/* Bottom Metrics Strip */}
          <footer className="ec-auth-metrics">
            <div className="ec-auth-metric-box">
              <strong>500+</strong>
              <span>Student Builders</span>
            </div>
            <div className="ec-auth-metric-box">
              <strong>50+</strong>
              <span>Startups Incubated</span>
            </div>
            <div className="ec-auth-metric-box">
              <strong>100+</strong>
              <span>Founder Sprints</span>
            </div>
          </footer>
        </aside>

        {/* RIGHT WORKSPACE PANEL: CRISP WHITE & #F8F8F8 SURFACE */}
        <main className="ec-auth-workspace">
          <div className="ec-auth-box">
            {/* Top Mode Links: Sign In vs Join E-Club */}
            <div className="ec-auth-switcher" role="navigation" aria-label="Portal access">
              <span className="ec-auth-switch-tab ec-is-active" style={{ textAlign: "center" }}>
                Member Sign In
              </span>
              <Link
                to="/join"
                className="ec-auth-switch-tab"
                style={{ textAlign: "center", textDecoration: "none" }}
              >
                New Member? Join
              </Link>
            </div>

            <div className="ec-auth-heading">
              <h2>E-Club Portal Login</h2>
              <p>
                Sign in to access your Member, Team Lead, or Admin dashboard
              </p>
            </div>

            {error && (
              <div className="ec-auth-banner ec-banner-error" role="alert">
                <span className="ec-auth-banner-dot" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="ec-auth-form">
              <div className="ec-auth-input-group">
                <label htmlFor="login-email">Email Address</label>
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@college.edu"
                  autoComplete="email"
                />
              </div>

              <div className="ec-auth-input-group">
                <div className="ec-auth-label-bar">
                  <label htmlFor="login-password">Password</label>
                </div>
                <div className="ec-auth-secret-field">
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    className="ec-auth-reveal-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="ec-auth-primary-cta"
              >
                <span>{loading ? "Signing in..." : "Sign In"}</span>
                <span className="ec-auth-cta-icon" aria-hidden="true">
                  &rarr;
                </span>
              </button>
            </form>

            <div className="ec-auth-separator">
              <span>NOT REGISTERED YET?</span>
            </div>

            <Link
              to="/join"
              className="ec-auth-google-btn"
              style={{ textDecoration: "none" }}
            >
              <span className="ec-auth-google-badge" aria-hidden="true" />
              <span>New member? Apply to Join E-Club &rarr;</span>
            </Link>
          </div>
        </main>
      </div>
    </div>
  );
}