import { createFileRoute, Link } from "@tanstack/react-router";
import { useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import {
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Send,
} from "lucide-react";
import { toast } from "sonner";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { submitContact } from "@/lib/api";
import { useInView } from "@/hooks/use-in-view";
import { links } from "@/lib/links";
import { cn } from "@/lib/utils";
import "./contact.css";

export const Route = createFileRoute("/contact")({
  head: () => {
    const siteUrl = "https://community.trizenventures.com";
    const title = "Contact — Trizen Community";
    const description =
      "Have an idea, a question or something exciting in mind? Get in touch with Trizen Community.";

    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:url", content: `${siteUrl}/contact` },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
      ],
      links: [{ rel: "canonical", href: `${siteUrl}/contact` }],
    };
  },
  component: ContactPage,
});

const enquiryCategories = [
  {
    label: "Host an event",
    description: "Publish your community's meetup, workshop or experience on the platform.",
  },
  {
    label: "Partnerships",
    description: "Venue, marketing, university or community collaborations.",
  },
  {
    label: "Event support",
    description: "Questions about registrations, payments or existing event listings.",
  },
  {
    label: "General",
    description: "Anything else about Trizen Community.",
  },
] as const;

const frequentlyAskedQuestions = [
  {
    question: "How can I host an event on Trizen Community?",
    answer:
      "Use Host an Event to submit an organization application. Once approved, you can publish your community's events.",
  },
  {
    question: "Who should I contact for registration or payment issues?",
    answer:
      "Select Event support and include the event name and relevant booking details so our team can understand your enquiry.",
  },
  {
    question: "Can my university collaborate on a hackathon?",
    answer:
      "Select Partnerships and tell us about your university and proposed event. Our team can review the request with you.",
  },
  {
    question: "Can I collaborate with Trizen Community?",
    answer:
      "Choose Partnerships in the form and send us a message describing your collaboration idea.",
  },
] as const;

const fieldClass = "contact-field";

function ContactIllustration() {
  return (
    <svg
      className="contact-illustration"
      viewBox="0 0 360 270"
      role="img"
      aria-label="Playful overlapping conversation bubbles"
    >
      <path
        className="contact-illustration-shadow"
        d="M56 70c0-20 16-36 36-36h143c20 0 36 16 36 36v77c0 20-16 36-36 36h-74l-39 35v-35H92c-20 0-36-16-36-36V70Z"
      />
      <path
        className="contact-bubble-lavender"
        d="M46 58c0-18 15-33 33-33h149c18 0 33 15 33 33v79c0 18-15 33-33 33h-74l-38 34v-34H79c-18 0-33-15-33-33V58Z"
      />
      <path
        className="contact-bubble-lime"
        d="M186 137c0-17 14-31 31-31h92c17 0 31 14 31 31v42c0 17-14 31-31 31h-37l-29 26v-26h-26c-17 0-31-14-31-31v-42Z"
      />
      <path d="M95 85h77M95 108h48" className="contact-illustration-lines" strokeLinecap="round" />
      <circle cx="258" cy="153" r="3.5" className="contact-face-feature" />
      <circle cx="283" cy="153" r="3.5" className="contact-face-feature" />
      <path d="M259 168c7 8 17 8 24 0" className="contact-face-smile" strokeLinecap="round" />
      <path
        d="m295 40 4-10 4 10 10 4-10 4-4 10-4-10-10-4 10-4ZM55 195l3-7 3 7 7 3-7 3-3 7-3-7-7-3 7-3Z"
        className="contact-star"
      />
      <circle cx="319" cy="82" r="4" className="contact-dot" />
      <circle cx="38" cy="111" r="3" className="contact-dot" />
    </svg>
  );
}

function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [category, setCategory] = useState<(typeof enquiryCategories)[number]["label"]>("General");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const submitLock = useRef(false);
  const categoryButtons = useRef<Array<HTMLButtonElement | null>>([]);

  const hero = useInView<HTMLElement>({
    once: true,
    threshold: 0.12,
    rootMargin: "0px 0px -8% 0px",
  });
  const content = useInView<HTMLElement>({
    once: true,
    threshold: 0.12,
    rootMargin: "0px 0px -8% 0px",
  });
  const faq = useInView<HTMLElement>({
    once: true,
    threshold: 0.12,
    rootMargin: "0px 0px -8% 0px",
  });

  const selectedCategory = enquiryCategories.find((item) => item.label === category)!;
  const canSend =
    !submitting && name.trim().length > 0 && email.trim().length > 0 && message.trim().length > 0;

  function onCategoryKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const currentIndex = categoryButtons.current.findIndex(
      (button) => button === document.activeElement,
    );
    if (currentIndex < 0) return;

    let nextIndex: number | undefined;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = (currentIndex + 1) % enquiryCategories.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex = (currentIndex - 1 + enquiryCategories.length) % enquiryCategories.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = enquiryCategories.length - 1;
    }

    if (nextIndex === undefined) return;
    event.preventDefault();
    const nextCategory = enquiryCategories[nextIndex];
    setCategory(nextCategory.label);
    categoryButtons.current[nextIndex]?.focus();
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitLock.current || submitting) return;

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();
    if (!trimmedName || !trimmedEmail || !trimmedMessage) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setSubmitError("Please enter a valid email address.");
      toast.error("Please enter a valid email address.");
      return;
    }

    submitLock.current = true;
    setSubmitting(true);
    setSubmitError("");
    setSuccess(false);
    try {
      await submitContact({
        name: trimmedName,
        email: trimmedEmail,
        message: `Enquiry: ${category}\n\n${trimmedMessage}`,
      });
      setName("");
      setEmail("");
      setMessage("");
      setSuccess(true);
      toast.success("Message sent. We'll get back to you soon.");
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Could not send message. Try again.";
      setSubmitError(errorMessage);
      toast.error(errorMessage);
    } finally {
      submitLock.current = false;
      setSubmitting(false);
    }
  }

  return (
    <div className="contact-page">
      <section ref={hero.ref} className="contact-hero" aria-labelledby="contact-title">
        <div className="contact-wrap contact-hero-grid">
          <div className={cn("contact-hero-copy reveal-up", hero.inView && "is-visible")}>
            <p className="contact-eyebrow">Good things start with a conversation</p>
            <h1 id="contact-title">
              <span>Let&apos;s make</span>
              <em>
                it happen.
                <svg viewBox="0 0 280 16" aria-hidden="true">
                  <path d="M4 11C82 3 196 2 275 10" />
                </svg>
              </em>
            </h1>
            <p className="contact-hero-description">
              Have an idea, a question or something exciting in mind? We&apos;d love to hear from
              you.
            </p>
          </div>
          <div
            className={cn("contact-hero-art reveal-up", hero.inView && "is-visible")}
            style={{ transitionDelay: hero.inView ? "100ms" : undefined }}
          >
            <ContactIllustration />
          </div>
        </div>
      </section>

      <section
        ref={content.ref}
        className="contact-content"
        aria-label="Send a message or contact us directly"
      >
        <div className="contact-wrap contact-layout">
          <div className={cn("contact-form-card reveal-up", content.inView && "is-visible")}>
            <p className="contact-eyebrow">Drop us a message</p>
            <h2>What&apos;s on your mind?</h2>
            <p className="contact-card-intro">
              Tell us a little about what you&apos;re looking for.
            </p>

            <div className="contact-category-block">
              <span className="contact-field-label" id="enquiry-category-label">
                I&apos;m reaching out about
              </span>
              <div
                className="contact-category-options"
                role="radiogroup"
                aria-labelledby="enquiry-category-label"
                onKeyDown={onCategoryKeyDown}
              >
                {enquiryCategories.map((item, index) => {
                  const isSelected = category === item.label;
                  return (
                    <button
                      key={item.label}
                      ref={(element) => {
                        categoryButtons.current[index] = element;
                      }}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      tabIndex={isSelected ? 0 : -1}
                      className={cn("contact-category-pill", isSelected && "is-selected")}
                      onClick={() => {
                        setCategory(item.label);
                        setSuccess(false);
                        setSubmitError("");
                      }}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
              <p className="contact-category-description" aria-live="polite">
                {selectedCategory.description}
              </p>
            </div>

            <form className="contact-form" onSubmit={(event) => void onSubmit(event)}>
              <div className="contact-field-grid">
                <div className="contact-field-wrap">
                  <label className="contact-field-label" htmlFor="contact-name">
                    Your name <span aria-hidden="true">*</span>
                  </label>
                  <input
                    className={fieldClass}
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    maxLength={100}
                    autoComplete="name"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(event) => {
                      setName(event.target.value);
                      setSuccess(false);
                      setSubmitError("");
                    }}
                  />
                </div>
                <div className="contact-field-wrap">
                  <label className="contact-field-label" htmlFor="contact-email">
                    Email address <span aria-hidden="true">*</span>
                  </label>
                  <input
                    className={fieldClass}
                    id="contact-email"
                    name="email"
                    type="email"
                    inputMode="email"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    required
                    maxLength={255}
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      setSuccess(false);
                      setSubmitError("");
                    }}
                  />
                </div>
              </div>

              <div className="contact-field-wrap">
                <label className="contact-field-label" htmlFor="contact-message">
                  Your message <span aria-hidden="true">*</span>
                </label>
                <textarea
                  className={cn(fieldClass, "contact-message-field")}
                  id="contact-message"
                  name="message"
                  required
                  rows={5}
                  maxLength={2000}
                  autoComplete="off"
                  placeholder="Tell us what you have in mind..."
                  value={message}
                  onChange={(event) => {
                    setMessage(event.target.value);
                    setSuccess(false);
                    setSubmitError("");
                  }}
                />
              </div>

              {submitError ? (
                <p className="contact-form-error" role="alert">
                  {submitError}
                </p>
              ) : null}
              {success ? (
                <div className="contact-form-success" role="status">
                  <CheckCircle2 size={20} aria-hidden="true" />
                  <span>
                    <strong>Thanks for reaching out!</strong>
                    <span>Your message has been received.</span>
                  </span>
                </div>
              ) : null}

              <button
                className="contact-submit"
                type="submit"
                disabled={!canSend}
                aria-busy={submitting}
                aria-live="polite"
              >
                <Send size={17} aria-hidden="true" />
                {submitting ? "Sending message..." : "Send message"}
                {!submitting ? <ArrowUpRight size={17} aria-hidden="true" /> : null}
              </button>
              <p className="contact-required-note">* Required fields</p>
            </form>
          </div>

          <aside
            className={cn("contact-side-column reveal-up", content.inView && "is-visible")}
            style={{ transitionDelay: content.inView ? "90ms" : undefined }}
          >
            <section className="contact-info-card" aria-labelledby="contact-info-title">
              <p className="contact-eyebrow">Here when you need us</p>
              <h2 id="contact-info-title">Prefer to reach us directly?</h2>

              <div className="contact-info-item">
                <span className="contact-info-icon">
                  <Mail size={19} aria-hidden="true" />
                </span>
                <div>
                  <p className="contact-info-label">Email us</p>
                  <a href={`mailto:${links.email}`}>{links.email}</a>
                </div>
              </div>
              <div className="contact-info-item">
                <span className="contact-info-icon">
                  <Phone size={19} aria-hidden="true" />
                </span>
                <div>
                  <p className="contact-info-label">Give us a call</p>
                  <a href={links.phoneHref}>+91 86396 48822</a>
                </div>
              </div>
              <div className="contact-info-item contact-info-address">
                <span className="contact-info-icon">
                  <MapPin size={19} aria-hidden="true" />
                </span>
                <div>
                  <p className="contact-info-label">Our home</p>
                  <p className="contact-info-city">Hyderabad, India</p>
                  <a
                    className="contact-info-full-address"
                    href={links.address.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {links.address.line}
                  </a>
                </div>
              </div>
            </section>

            <section className="contact-host-card" aria-labelledby="contact-host-title">
              <span className="contact-host-icon">
                <CalendarDays size={26} strokeWidth={1.7} aria-hidden="true" />
              </span>
              <h2 id="contact-host-title">Have an event in mind?</h2>
              <p>Bring your community together. We&apos;ll help you get started.</p>
              <Link to="/host" className="contact-host-link">
                Host an Event <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </section>

            <section className="contact-social" aria-labelledby="contact-social-title">
              <div>
                <h2 id="contact-social-title">Find us elsewhere.</h2>
                <p>Let&apos;s stay connected.</p>
              </div>
              <div className="contact-social-links">
                <a
                  href={links.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Trizen Community on Instagram (opens in a new tab)"
                >
                  <Instagram size={19} aria-hidden="true" />
                </a>
                <a
                  href={links.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Trizen Community on LinkedIn (opens in a new tab)"
                >
                  <Linkedin size={19} aria-hidden="true" />
                </a>
              </div>
            </section>
          </aside>
        </div>
      </section>

      <section ref={faq.ref} className="contact-faq" aria-labelledby="contact-faq-title">
        <div className="contact-wrap contact-faq-grid">
          <div className={cn("contact-faq-heading reveal-up", faq.inView && "is-visible")}>
            <p className="contact-eyebrow">A little help before you reach out</p>
            <h2 id="contact-faq-title">
              Good to <em>know.</em>
            </h2>
            <p>Quick answers to a few common questions.</p>
          </div>
          <div
            className={cn("contact-faq-list reveal-up", faq.inView && "is-visible")}
            style={{ transitionDelay: faq.inView ? "90ms" : undefined }}
          >
            <Accordion type="single" collapsible>
              {frequentlyAskedQuestions.map((item, index) => (
                <AccordionItem
                  key={item.question}
                  value={`question-${index}`}
                  className="contact-faq-item"
                >
                  <AccordionTrigger className="contact-faq-trigger">
                    {item.question}
                  </AccordionTrigger>
                  <AccordionContent className="contact-faq-answer">{item.answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>
    </div>
  );
}
