import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/LoginPage.css";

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
      <div
        className="ec-auth-frame"
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          maxWidth: "500px",
          width: "100%",
          margin: "0 auto",
        }}
      >
        {/* FORM-ONLY WORKSPACE PANEL */}
        <main className="ec-auth-workspace" style={{ width: "100%" }}>
          <div className="ec-auth-box" style={{ margin: "0 auto" }}>
            <div style={{ marginBottom: "14px" }}>
              <Link
                to="/"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  fontSize: "13px",
                  fontWeight: 600,
                  color: "#52525b",
                  textDecoration: "none",
                }}
              >
                <span aria-hidden="true">&larr;</span>
                <span>Back to Home</span>
              </Link>
            </div>

            {/* Top Mode Links: Sign In vs Join E-Club */}
            <div
              className="ec-auth-switcher"
              role="navigation"
              aria-label="Portal access"
            >
              <span
                className="ec-auth-switch-tab ec-is-active"
                style={{ textAlign: "center" }}
              >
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