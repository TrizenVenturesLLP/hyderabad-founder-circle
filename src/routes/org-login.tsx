import { createFileRoute, Link, redirect, useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff, Lock } from "lucide-react";
import { useState, type FormEvent } from "react";
import { orgLogin } from "@/lib/admin-api";
import { getAdminToken, setAdminToken } from "@/lib/admin-auth";
import "@/discovery.css";

export const Route = createFileRoute("/org-login")({
  ssr: false,
  beforeLoad: () => {
    if (getAdminToken()) {
      throw redirect({ to: "/admin/registrations" });
    }
  },
  component: OrgLoginPage,
  head: () => ({
    meta: [
      { title: "Organization Login — Trizen Community" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
});

function OrgLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await orgLogin(email.trim(), password);
      setAdminToken(data.token);
      await navigate({ to: "/admin/events" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="discovery-page host-page org-login-page">
      <nav className="host-auth-tabs host-auth-tabs-bar" aria-label="Organizer account pages">
        <Link to="/host">Apply to host</Link>
        <Link to="/org-login" aria-current="page">
          Log in
        </Link>
      </nav>
      <section className="host-hero discover-wrap" aria-labelledby="org-login-title">
        <div className="host-intro">
          <span className="host-eyebrow">Approved organizers · Trizen Community</span>
          <h1 id="org-login-title">
            Your next event
            <br />
            <em>starts here.</em>
          </h1>
          <p>
            Sign in to publish events, track RSVPs, and manage registrations for your community.
          </p>
          <div className="host-process">
            <h2>Everything for your events, in one place</h2>
            <ol>
              <li>
                <span>01</span>
                <div>
                  <strong>Publish your events</strong>
                  <p>Share the details and plans with the local community.</p>
                </div>
              </li>
              <li>
                <span>02</span>
                <div>
                  <strong>Track RSVPs and registrations</strong>
                  <p>Keep attendee responses and event information together.</p>
                </div>
              </li>
              <li>
                <span>03</span>
                <div>
                  <strong>Keep your community connected</strong>
                  <p>Manage your organizer account from one place.</p>
                </div>
              </li>
            </ol>
          </div>
        </div>

        <section className="host-form-card" aria-labelledby="org-login-form-title">
          <div className="host-form-art">
            <picture>
              <source type="image/webp" srcSet="/july-2026-1.webp" />
              <img
                src="/july-2026-1.jpeg"
                alt=""
                width={4160}
                height={3120}
                loading="eager"
                decoding="async"
              />
            </picture>
            <div className="host-form-art-overlay" aria-hidden="true" />
            <span>Welcome back · Hyderabad</span>
          </div>
          <div className="host-form-content">
            <p className="host-eyebrow">Organization sign in</p>
            <h2 id="org-login-form-title">Welcome back.</h2>
            <p className="host-form-description">
              Sign in with your organization email and password.
            </p>

            <form onSubmit={onSubmit} className="host-application-form">
              <label className="block">
                <span className="host-field-label">Organization email</span>
                <input
                  type="email"
                  required
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="hello@yourorg.com"
                  className="host-input"
                />
              </label>

              <label className="block">
                <span className="host-field-label">Password</span>
                <span className="host-password-wrap">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="host-input"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff className="size-4" strokeWidth={1.75} />
                    ) : (
                      <Eye className="size-4" strokeWidth={1.75} />
                    )}
                  </button>
                </span>
              </label>

              {error ? (
                <p className="host-form-error" role="alert">
                  {error}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={loading}
                className="btn-primary host-submit-button disabled:opacity-60"
              >
                <Lock className="size-4" strokeWidth={2} aria-hidden />
                {loading ? "Signing in…" : "Sign in"}
              </button>
            </form>

            <p className="host-login-note">
              Need an account? <Link to="/host">Create organization account</Link>
            </p>
          </div>
        </section>
      </section>
    </div>
  );
}
