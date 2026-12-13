import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Camera, Upload, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { teamApi } from "../services/api";
import { cdnUrl } from "../utils/cdnUrl";
import "../styles/LoginPage.css";

const parulLogo = cdnUrl("assets/parul_logo.png");
const eclubLogo = cdnUrl("assets/eclub_logo.png");

export default function JoinClub() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [teams, setTeams] = useState([]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
    phone: "",
    enrollment_no: "",
    department: "",
    academic_year: 1,
    team_id: "",
    membership_type: "member",
    avatar_url: "",
  });

  useEffect(() => {
    teamApi.getAll().then((res) => setTeams(res.data.teams)).catch(() => {});
  }, []);

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please upload a valid image file (JPG, PNG, or WEBP).");
      return;
    }

    setError("");
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxSize = 480;
        const scale = Math.min(maxSize / img.width, maxSize / img.height, 1);

        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);

        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        const compressedDataUrl = canvas.toDataURL("image/jpeg", 0.82);
        setForm((prev) => ({ ...prev, avatar_url: compressedDataUrl }));
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.avatar_url) {
      setError(
        "Please upload your portrait photo for the E-Club Virtual ID card."
      );
      return;
    }

    try {
      setSubmitting(true);
      await register(form);
      navigate("/dashboard/user");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setSubmitting(false);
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
              <span>OFFICIAL MEMBERSHIP &bull; VIRTUAL ID CARD</span>
            </div>

            <h1 className="ec-auth-headline">
              JOIN THE
              <br />
              <span className="ec-auth-highlight">BUILDERS</span>
              <br />
              NETWORK.
            </h1>

            <p className="ec-auth-subcopy">
              Claim your official eCLUB Digital ID, join domain squads, check
              into campus workshops via QR, and collaborate with student
              founders across Parul University.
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

        {/* RIGHT WORKSPACE PANEL: REGISTRATION FORM */}
        <main className="ec-auth-workspace">
          <div className="ec-auth-box ec-auth-box-wide">
            {/* Top Mode Links: Sign In vs Join E-Club */}
            <div
              className="ec-auth-switcher"
              role="navigation"
              aria-label="Portal access"
            >
              <Link
                to="/login"
                className="ec-auth-switch-tab"
                style={{ textAlign: "center", textDecoration: "none" }}
              >
                Member Sign In
              </Link>
              <span
                className="ec-auth-switch-tab ec-is-active"
                style={{ textAlign: "center" }}
              >
                Join E-Club
              </span>
            </div>

            <div className="ec-auth-heading">
              <h2>Join E-Club Membership</h2>
              <p>
                Complete your builder profile to generate your official E-Club
                Virtual ID Card
              </p>
            </div>

            {error && (
              <div className="ec-auth-banner ec-banner-error" role="alert">
                <span className="ec-auth-banner-dot" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="ec-auth-form">
              {/* ID Card Photo Upload */}
              <div className="ec-auth-photo-drop">
                <div className="ec-auth-photo-preview">
                  {form.avatar_url ? (
                    <img
                      src={form.avatar_url}
                      alt="ID Preview"
                      className="ec-auth-photo-img"
                    />
                  ) : (
                    <Camera size={22} />
                  )}
                </div>

                <div className="ec-auth-photo-meta">
                  <span className="ec-auth-photo-title">
                    ID Card Portrait Photo{" "}
                    <strong style={{ color: "#ef4444" }}>*</strong>
                  </span>
                  <p className="ec-auth-photo-hint">
                    Front-facing portrait photo for your Virtual ID Card.
                  </p>
                  <label className="ec-auth-upload-trigger">
                    <Upload size={13} />
                    <span>
                      {form.avatar_url ? "Change Photo" : "Upload Photo"}
                    </span>
                    <input
                      type="file"
                      accept="image/png, image/jpeg, image/webp"
                      onChange={handlePhotoUpload}
                      style={{ display: "none" }}
                    />
                  </label>
                </div>
              </div>

              {/* Full Name */}
              <div className="ec-auth-input-group">
                <label htmlFor="join-name">Full Name</label>
                <input
                  id="join-name"
                  required
                  placeholder="Aarav Shah"
                  value={form.full_name}
                  onChange={(e) =>
                    setForm({ ...form, full_name: e.target.value })
                  }
                  autoComplete="name"
                />
              </div>

              {/* College Email & Password */}
              <div className="ec-auth-grid-two">
                <div className="ec-auth-input-group">
                  <label htmlFor="join-email">College Email</label>
                  <input
                    id="join-email"
                    required
                    type="email"
                    placeholder="you@paruluniversity.ac.in"
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    autoComplete="email"
                  />
                </div>

                <div className="ec-auth-input-group">
                  <label htmlFor="join-password">Create Password</label>
                  <div className="ec-auth-secret-field">
                    <input
                      id="join-password"
                      required
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      value={form.password}
                      onChange={(e) =>
                        setForm({ ...form, password: e.target.value })
                      }
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      className="ec-auth-reveal-btn"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Enrollment No & Phone */}
              <div className="ec-auth-grid-two">
                <div className="ec-auth-input-group">
                  <label htmlFor="join-enrollment">Enrollment No.</label>
                  <input
                    id="join-enrollment"
                    required
                    placeholder="230303105001"
                    value={form.enrollment_no}
                    onChange={(e) =>
                      setForm({ ...form, enrollment_no: e.target.value })
                    }
                  />
                </div>

                <div className="ec-auth-input-group">
                  <label htmlFor="join-phone">Phone Number</label>
                  <input
                    id="join-phone"
                    required
                    placeholder="+91 98765 43210"
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value })
                    }
                    autoComplete="tel"
                  />
                </div>
              </div>

              {/* Department & Academic Year */}
              <div className="ec-auth-grid-two">
                <div className="ec-auth-input-group">
                  <label htmlFor="join-dept">Department</label>
                  <input
                    id="join-dept"
                    required
                    placeholder="e.g., CSE / BBA"
                    value={form.department}
                    onChange={(e) =>
                      setForm({ ...form, department: e.target.value })
                    }
                  />
                </div>

                <div className="ec-auth-input-group">
                  <label htmlFor="join-year">Academic Year</label>
                  <select
                    id="join-year"
                    value={form.academic_year}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        academic_year: Number(e.target.value),
                      })
                    }
                  >
                    <option value={1}>1st Year</option>
                    <option value={2}>2nd Year</option>
                    <option value={3}>3rd Year</option>
                    <option value={4}>4th Year</option>
                  </select>
                </div>
              </div>

              {/* Preferred Team */}
              <div className="ec-auth-input-group">
                <label htmlFor="join-team">Preferred Team (Optional)</label>
                <select
                  id="join-team"
                  value={form.team_id}
                  onChange={(e) =>
                    setForm({ ...form, team_id: e.target.value })
                  }
                >
                  <option value="">Preferred Team (Optional)</option>
                  {teams.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="ec-auth-primary-cta"
              >
                <span>
                  {submitting
                    ? "Registering..."
                    : "Register & Get Virtual ID"}
                </span>
                <span className="ec-auth-cta-icon" aria-hidden="true">
                  &rarr;
                </span>
              </button>
            </form>

            <div className="ec-auth-separator">
              <span>ALREADY A MEMBER?</span>
            </div>

            <Link
              to="/login"
              className="ec-auth-google-btn"
              style={{ textDecoration: "none" }}
            >
              <span className="ec-auth-google-badge" aria-hidden="true" />
              <span>Sign in to Existing Account &rarr;</span>
            </Link>
          </div>
        </main>
      </div>
    </div>
  );
}