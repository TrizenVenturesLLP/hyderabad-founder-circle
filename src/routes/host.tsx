import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { submitOrgApplication } from "@/lib/admin-api";
import { links } from "@/lib/links";
import "@/discovery.css";

const hostFaqs = [
  {
    q: "Who can apply for an organizer account?",
    a: "Community groups and organizations that want to host events can request an account. The form asks for an organization name and email. A website and a short description of planned events are optional. Trizen reviews each request, and approval is needed before the group can publish events.",
  },
  {
    q: "What information do I need to apply?",
    a: "Enter your organization name and a valid organization email. The website and a short note about your events are optional. Use an email your team can access, because it becomes the sign-in email for the account. Do not include passwords or payment details in the form.",
  },
  {
    q: "What happens after I submit the application?",
    a: "Trizen reviews your request. If it is approved, use your organization email to sign in. You can then publish events and manage sign-ups through your organizer account. The form does not grant access right away, so wait for approval before trying to sign in.",
  },
];

export const Route = createFileRoute("/host")({
  component: HostApplyPage,
  head: () => {
    const siteUrl = "https://community.trizenventures.com";
    const url = `${siteUrl}/host`;
    const webpageId = `${url}#webpage`;
    const faqId = `${url}#host-faq`;
    const title = "Host Events in Hyderabad | Trizen Community";
    const description =
      "Apply to host events in Hyderabad with Trizen Community. Request an organizer account for your group. Applications are reviewed before event access is approved.";

    return {
      meta: [
        { title },
        { name: "description", content: description },
        { name: "author", content: "Trizen Community" },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:url", content: url },
        { property: "og:site_name", content: "Trizen Community" },
        { property: "og:type", content: "website" },
        { property: "og:locale", content: "en_IN" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "WebPage",
                "@id": webpageId,
                url,
                name: title,
                description,
                inLanguage: "en-IN",
                isPartOf: { "@id": `${siteUrl}/#website` },
                about: { "@id": `${siteUrl}/#organization` },
                author: {
                  "@type": "Organization",
                  "@id": `${siteUrl}/#organization`,
                  name: "Trizen Community",
                  url: siteUrl,
                  sameAs: [links.instagram, links.linkedin, links.twitter],
                },
                publisher: { "@id": `${siteUrl}/#organization` },
                hasPart: { "@id": faqId },
                speakable: {
                  "@type": "SpeakableSpecification",
                  cssSelector: ["#host-summary", "#host-process-title", "#host-faq-title"],
                },
              },
              {
                "@type": "FAQPage",
                "@id": faqId,
                url: faqId,
                inLanguage: "en-IN",
                isPartOf: { "@id": webpageId },
                publisher: { "@id": `${siteUrl}/#organization` },
                mainEntity: hostFaqs.map(({ q, a }) => ({
                  "@type": "Question",
                  name: q,
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: a,
                  },
                })),
              },
            ],
          }),
        },
      ],
    };
  },
});

const inputClass = "host-input";

function HostApplyPage() {
  const [form, setForm] = useState({
    organizationName: "",
    email: "",
    website: "",
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await submitOrgApplication({
        organizationName: form.organizationName,
        email: form.email,
        contactName: form.organizationName,
        website: form.website,
        message: form.message,
      });
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="discovery-page host-page">
      <nav className="host-auth-tabs host-auth-tabs-bar" aria-label="Organizer account pages">
        <Link to="/host" aria-current="page">
          Apply to host
        </Link>
        <Link to="/org-login">Log in</Link>
      </nav>
      <section className="host-hero discover-wrap" aria-labelledby="host-title">
        <div className="host-intro">
          <span className="host-eyebrow">For community organizers · Hyderabad</span>
          <h1 id="host-title">
            Host events in Hyderabad.
            <br />
            <em>Bring people together.</em>
          </h1>
          <p id="host-summary">
            Apply for an organizer account to publish your community events and manage sign-ups.
            Applications are reviewed before access is approved.
          </p>
          <div className="host-process">
            <h2 id="host-process-title">From application to your first event</h2>
            <ol>
              <li>
                <span>01</span>
                <div>
                  <strong>Tell us about your organization</strong>
                  <p>Share your group name and a team email.</p>
                </div>
              </li>
              <li>
                <span>02</span>
                <div>
                  <strong>We review your application</strong>
                  <p>We’ll get back to you after reviewing the request.</p>
                </div>
              </li>
              <li>
                <span>03</span>
                <div>
                  <strong>Publish and manage events</strong>
                  <p>Once approved, sign in to manage your events and sign-ups.</p>
                </div>
              </li>
            </ol>
          </div>
        </div>

        <section className="host-form-card" aria-labelledby="host-form-title">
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
            <span>Trizen Community · Hyderabad</span>
          </div>
          <div className="host-form-content">
            <p className="host-eyebrow">Organizer application</p>
            <h2 id="host-form-title">Start with your organization.</h2>
            <p className="host-form-description">
              A few details are all we need to review your request.
            </p>

            {done ? (
              <div className="host-success" role="status" aria-live="polite">
                <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden />
                <div>
                  <p className="font-semibold">Application submitted</p>
                  <p>
                    We’ll review your request. Once approved, sign in with your organization email.
                  </p>
                  <Link to="/org-login">Go to organization login →</Link>
                </div>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="host-application-form">
                <label className="block">
                  <span className="host-field-label">Organization name</span>
                  <input
                    required
                    value={form.organizationName}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        organizationName: e.target.value,
                      }))
                    }
                    className={inputClass}
                    placeholder="e.g. NanoSpace"
                  />
                </label>
                <label className="block">
                  <span className="host-field-label">Organization email</span>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                    className={inputClass}
                    placeholder="hello@yourorg.com"
                  />
                  <span className="host-field-hint">
                    This email becomes the login for your organization account.
                  </span>
                </label>
                <label className="block">
                  <span className="host-field-label">
                    Website <span>(optional)</span>
                  </span>
                  <input
                    value={form.website}
                    onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))}
                    className={inputClass}
                    placeholder="https://"
                  />
                </label>
                <label className="block">
                  <span className="host-field-label">
                    About your events <span>(optional)</span>
                  </span>
                  <textarea
                    value={form.message}
                    onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                    rows={3}
                    className={`${inputClass} min-h-24 resize-y`}
                    placeholder="What kinds of events does your group host?"
                  />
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
                  {loading ? "Submitting…" : "Request organization account"}
                </button>
              </form>
            )}

            <p className="host-login-note">
              Already have an account? <Link to="/org-login">Organization login</Link>
            </p>
          </div>
        </section>
      </section>
      <section id="host-faq" className="host-faq-section" aria-labelledby="host-faq-title">
        <div className="discover-wrap host-faq-layout">
          <div className="host-faq-heading">
            <span className="host-eyebrow">Good to know</span>
            <h2 id="host-faq-title">Organizer questions, answered.</h2>
            <p>Learn what to expect when you apply to host with Trizen.</p>
          </div>
          <div className="host-faq-list">
            {hostFaqs.map(({ q, a }) => (
              <details key={q} className="host-faq-card">
                <summary>
                  <h3>{q}</h3>
                  <span aria-hidden="true">+</span>
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
