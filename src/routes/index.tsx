import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect, useRef } from "react";
import { MapPin, ArrowUpRight } from "lucide-react";
import { EventCard } from "@/components/EventCard";
import { InterestMarquee } from "@/components/InterestMarquee";
import { RsvpButton } from "@/components/rsvp/RsvpButton";
import { cn } from "@/lib/utils";
import { buildCommunityCards } from "@/lib/communities";
import { eventFeeInr } from "@/lib/api";
import {
  getEventOrganizations,
  getMeetups,
  isMeetupCompleted,
  isRsvpOpen,
  isHackathonEvent,
  meetupDateLabel,
  meetupCoverImage,
  type Meetup,
} from "@/lib/events";
import { webpVariantForImage } from "@/lib/seo-images";
import { links } from "@/lib/links";
import "@/discovery.css";
import trizenMark from "@/assets/trizen-mark.png";
import trizenMarkWebp from "@/assets/trizen-mark.webp";
import nanospaceLogo from "@/assets/nanospace-logo.jpg";
import nanospaceLogoWebp from "@/assets/nanospace-logo.webp";

const homeContentUpdated = "2026-12-30";

const faqs = [
  {
    q: "What is Trizen Community?",
    a: "Trizen Community is a website for finding and hosting events in Hyderabad. Local groups share meetups, workshops, music shows, and tech events. Each event page lists the date, place, ticket price, and steps to join. The host sets the details and updates them when plans change.",
  },
  {
    q: "How do I register for an event in Hyderabad?",
    a: "Choose an event and open its page. Check the date, place, ticket price, and any entry rules. Fill in the form and follow the steps shown. Pay only if the page lists a fee. You do not need an attendee account. Keep the sign-up message you receive.",
  },
  {
    q: "Are events free or paid?",
    a: "Some events are free; others have a fee. The event page shows ticket types, prices, and how to pay. Read it before you sign up. Prices and open spots can change. Each host sets the cost and rules for their event. Check again if you plan to book later.",
  },
  {
    q: "Do I need an account to attend?",
    a: "You do not need an attendee account. Sign up on the page for each event you want to join. Give only the details the form asks for. Keep your sign-up message. Host accounts are separate and are only for people who run events.",
  },
  {
    q: "Can I host an event with my community?",
    a: "Yes. Use the Host an Event page to apply. Tell us about your group and the event you want to run. The team reviews each request. If your group is approved, you can post events and manage sign-ups. Applying does not mean your group will be approved.",
  },
  {
    q: "How can I get help with an event?",
    a: "For help with an event, use the Contact page and choose Event support. Share the event name and booking code, if you have one. Do not send passwords or card numbers. For host or partner help, choose the matching topic. The team can then find the right details.",
  },
];

export const Route = createFileRoute("/")({
  loader: async () => {
    const [meetups, organizations] = await Promise.all([getMeetups(), getEventOrganizations()]);
    const upcoming = meetups.filter((m) => !isMeetupCompleted(m));
    const featured = upcoming.slice(0, 6);
    return {
      meetups,
      upcoming: featured,
      organizations,
    };
  },
  head: () => {
    const siteUrl = "https://community.trizenventures.com";
    const title = "Hyderabad Events & Meetups | Trizen Community";
    const desc =
      "Find Hyderabad events and meetups with Trizen Community. Browse workshops, live music, and tech gatherings. Check event details and sign up online.";
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { name: "author", content: "Trizen Community" },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:url", content: siteUrl },
        { property: "og:site_name", content: "Trizen Community" },
        { property: "og:type", content: "website" },
        { property: "og:locale", content: "en_IN" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: desc },
      ],
      links: [{ rel: "canonical", href: siteUrl }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "WebPage",
                "@id": `${siteUrl}/#webpage`,
                url: siteUrl,
                name: title,
                description: desc,
                dateModified: homeContentUpdated,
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
                hasPart: { "@id": `${siteUrl}/#home-faq` },
                keywords: [
                  "Hyderabad events",
                  "events in Hyderabad",
                  "Hyderabad meetups",
                  "community events",
                ],
                primaryImageOfPage: {
                  "@type": "ImageObject",
                  url: `${siteUrl}/og-image.png`,
                },
                speakable: {
                  "@type": "SpeakableSpecification",
                  cssSelector: ["#home-answer", "#home-event-types-answer", "#home-faq-title"],
                },
              },
              {
                "@type": "FAQPage",
                "@id": `${siteUrl}/#home-faq`,
                url: `${siteUrl}/#home-faq`,
                inLanguage: "en-IN",
                isPartOf: { "@id": `${siteUrl}/#webpage` },
                publisher: { "@id": `${siteUrl}/#organization` },
                mainEntity: faqs.map(({ q, a }) => ({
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
  component: Home,
});

const photos = {
  rooftop: "/design/p0.jpg",
  music: "/design/p1.jpg",
  tech: "/design/p2.jpg",
  workshop: "/design/g0.jpg",
  founders: "/design/g1.jpg",
};

const interests = [
  { title: "Workshops", image: photos.workshop, match: /workshop|hands-on|pottery/i },
  { title: "Founders", image: photos.founders, match: /founder|startup|entrepreneur/i },
  { title: "Live Music", image: "/design/g2.jpg", match: /music|band|jam|gig|concert/i },
  { title: "Tech & AI", image: "/design/g3.jpg", match: /hackathon|technology|\bAI\b|developer/i },
];

function HeroSection() {
  return (
    <section id="hero" className="discovery-hero discover-wrap">
      <div data-reveal>
        <span className="city-label">
          <MapPin size={17} /> Hyderabad, India
        </span>
        <h1 id="home-title">
          Hyderabad events.
          <br />
          Meet people.
          <br />
          <em>Make memories.</em>
        </h1>
        <p>
          Find meetups, workshops, live music, and tech events in Hyderabad. Check each event page
          for dates, prices, and how to join.
        </p>
        <div className="discover-actions">
          <Link className="discover-button" to="/events">
            Explore Events ↗
          </Link>
          <Link to="/host">Host an Event →</Link>
        </div>
      </div>
      <div className="photo-pile" data-reveal aria-label="Hyderabad community gatherings">
        {[photos.rooftop, photos.music, photos.tech].map((src, i) => (
          <figure key={src}>
            <picture>
              {webpVariantForImage(src) ? (
                <source type="image/webp" srcSet={webpVariantForImage(src)} />
              ) : null}
              <img
                src={src}
                alt={["Community gathering", "Live music", "Collaborating at a meetup"][i]}
                width={768}
                height={512}
                loading={i === 0 ? "eager" : "lazy"}
                decoding="async"
              />
            </picture>
          </figure>
        ))}
        <svg className="smile-sticker" viewBox="0 0 100 100" aria-hidden="true">
          <path
            fill="#d6ff12"
            d="M50 0L60 17 77 5 78 25 99 23 88 43 100 55 82 63 89 86 66 79 57 100 45 84 26 98 24 77 4 78 13 60 0 47 18 39 10 17 35 22Z"
          />
          <g
            transform="rotate(12 50 50)"
            stroke="black"
            strokeWidth="5"
            strokeLinecap="round"
            fill="none"
          >
            <path d="M38 35v9M61 35v9M28 56Q50 87 72 56" />
          </g>
        </svg>
        <span className="photo-note" aria-hidden="true">
          ↖<br />
          See you
          <br />
          there!
        </span>
      </div>
    </section>
  );
}

function DiscoveryArtwork({ event }: { event: Meetup }) {
  const existingArtwork = meetupCoverImage(event);
  const isCasaGoa = event.slug === "casa-goa-new-year-rooftop-experience-2026";
  const primary = isCasaGoa
    ? undefined
    : !event.coverImage && existingArtwork === "/july-2026-1.jpeg"
      ? undefined
      : existingArtwork;
  const fallback = isCasaGoa ? "/design/p3.jpg" : undefined;
  const [failed, setFailed] = useState<string[]>([]);
  const src = [primary, fallback].find((candidate) => candidate && !failed.includes(candidate));
  const webpSource = src ? webpVariantForImage(src) : undefined;
  return src ? (
    <picture className="discovery-artwork">
      {webpSource ? <source type="image/webp" srcSet={webpSource} /> : null}
      <img
        src={src}
        alt=""
        width={800}
        height={600}
        loading="lazy"
        decoding="async"
        onError={() => setFailed((previous) => [...previous, src])}
      />
    </picture>
  ) : (
    <span className="type-poster">{event.title}</span>
  );
}

function FeaturedEvent({ event }: { event: Meetup }) {
  const prices = event.payment?.tickets?.map((ticket) => ticket.amountInr);
  const amount = prices?.length ? Math.min(...prices) : eventFeeInr(event);
  const isCasaGoa = event.slug === "casa-goa-new-year-rooftop-experience-2026";
  const casaTitle = event.title.match(/^(.+?)\s*[-–—]\s*(.+)$/);
  return (
    <article className={cn("featured-event", isCasaGoa && "featured-event-casa")}>
      <Link to="/events/$slug" params={{ slug: event.slug }} aria-label={event.title}>
        <DiscoveryArtwork event={event} />
      </Link>
      <div>
        <strong>
          {meetupDateLabel(event)} · {event.time}
        </strong>
        <h3 id={`featured-event-${event.slug}`}>
          {isCasaGoa && casaTitle ? (
            <>
              <span className="featured-casa-name">{casaTitle[1]}</span>
              <span className="featured-casa-suffix">{casaTitle[2]}</span>
            </>
          ) : (
            event.title
          )}
        </h3>
        <p>{event.blurb}</p>
        <p>{[event.venue, event.city, event.organization?.name].filter(Boolean).join(" · ")}</p>
        {event.payment?.enabled && <p>From ₹{amount.toLocaleString("en-IN")}</p>}
        <div className="discover-actions">
          <Link className="discover-button" to="/events/$slug" params={{ slug: event.slug }}>
            Event details ↗
          </Link>
          {!isCasaGoa &&
            isRsvpOpen(event) &&
            (isHackathonEvent(event) ? (
              <Link to="/hackathon/register" search={{ event: event.slug }}>
                Register →
              </Link>
            ) : (
              <RsvpButton event={event}>RSVP →</RsvpButton>
            ))}
        </div>
      </div>
    </article>
  );
}

function InterestGallery({ events }: { events: Meetup[] }) {
  const [index, setIndex] = useState(2);
  const interest = interests[index];
  const match = events.find((e) =>
    interest.match.test([e.title, e.blurb, e.category, e.kind].join(" ")),
  );
  return (
    <section
      className="discover-wrap interest-panel"
      aria-labelledby="home-interests-title"
      data-reveal
    >
      <h2 id="home-interests-title">
        What's your <em>kind of day?</em>
      </h2>
      <p>Choose an interest to explore events and past gatherings.</p>
      <div className="interest-photos">
        {interests.map((item, i) => (
          <button
            key={item.title}
            type="button"
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
          >
            <picture>
              {webpVariantForImage(item.image) ? (
                <source type="image/webp" srcSet={webpVariantForImage(item.image)} />
              ) : null}
              <img
                src={item.image}
                alt=""
                width={768}
                height={512}
                loading="lazy"
                decoding="async"
              />
            </picture>
            {item.title}
          </button>
        ))}
      </div>
      <div className="interest-result" aria-live="polite">
        <strong>{interest.title}</strong>
        {match ? (
          <Link to="/events/$slug" params={{ slug: match.slug }}>
            {match.title} ↗
          </Link>
        ) : (
          <Link to="/events">Explore the event directory ↗</Link>
        )}
      </div>
    </section>
  );
}

function Home() {
  const pageRef = useRef<HTMLDivElement>(null);
  const { meetups, upcoming, organizations } = Route.useLoaderData();
  const past = meetups.filter(isMeetupCompleted);
  const communities = buildCommunityCards(organizations, meetups);
  useEffect(() => {
    const page = pageRef.current;
    if (!page || !("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const elements = page.querySelectorAll<HTMLElement>("[data-reveal]");
    elements.forEach((element, index) => {
      element.style.setProperty("--reveal-delay", `${(index % 4) * 80}ms`);
    });
    page.dataset.revealReady = "true";

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );
    elements.forEach((element) => observer.observe(element));

    return () => {
      observer.disconnect();
      delete page.dataset.revealReady;
    };
  }, []);
  return (
    <div className="discovery-page" ref={pageRef}>
      <HeroSection />
      <InterestMarquee />
      <section
        className="discover-wrap discover-section home-answer-section"
        aria-labelledby="home-about-title"
        data-reveal
      >
        <h2 id="home-about-title">Events in Hyderabad, made for meeting people.</h2>
        <p id="home-answer">
          Trizen Community is a Hyderabad-based event discovery and hosting platform. Local
          organizers publish meetups, workshops, music events and tech gatherings. Browse each
          event&apos;s date, venue, ticket details and registration steps before choosing your next
          experience.
        </p>
        <p className="home-last-updated">
          Page content updated <time dateTime={homeContentUpdated}>30 December 2026</time>.
        </p>
        <Link to="/about">How Trizen Community works ↗</Link>
        <nav className="home-section-links" aria-label="On this page">
          <a href="#home-events-title">Upcoming events</a>
          <a href="#home-interests-title">Browse by interest</a>
          <a href="#home-steps-title">How to attend</a>
          <a href="#home-faq-title">Common questions</a>
        </nav>
      </section>
      <section className="discover-wrap discover-section" aria-labelledby="home-events-title">
        <div className="discover-heading" data-reveal>
          <h2 id="home-events-title">
            What's happening <em>next?</em>
          </h2>
          <Link to="/events">All events ↗</Link>
        </div>
        {upcoming.length === 1 ? (
          <div
            className="event-tiles upcoming-event-rail"
            data-reveal
            tabIndex={0}
            role="region"
            aria-label="Upcoming events"
          >
            <EventCard meetup={upcoming[0]} size="compact" />
          </div>
        ) : upcoming.length ? (
          <div
            className="event-tiles upcoming-event-rail"
            data-reveal
            tabIndex={0}
            role="region"
            aria-label="Upcoming events"
          >
            {upcoming.map((e) => (
              <EventCard key={e.slug} meetup={e} size="compact" />
            ))}
          </div>
        ) : (
          <div className="discover-empty" data-reveal>
            <h3 id="home-no-upcoming-events">Something good is in the works.</h3>
            <p>New experiences are on the way. Explore our previous events in the meantime.</p>
            <a href="#previous">Explore past events →</a>
          </div>
        )}
      </section>
      <section
        className="discover-wrap discover-section event-definitions"
        aria-labelledby="home-event-types-title"
      >
        <h2 id="home-event-types-title">What kinds of events can I find?</h2>
        <p id="home-event-types-answer">
          Trizen Community lists events hosted by local groups in Hyderabad. Find sessions for
          learning, work, music, and social time. Each event has its own page with the time, venue,
          price, and sign-up steps. Hosts set those details, so check the listing before you go.
        </p>
        <dl data-reveal>
          <div>
            <dt>Meetup</dt>
            <dd>A meetup is a casual gathering where people with a shared interest can connect.</dd>
          </div>
          <div>
            <dt>Workshop</dt>
            <dd>
              A workshop is a hands-on session where a host teaches a skill or guides an activity.
            </dd>
          </div>
          <div>
            <dt>Community event</dt>
            <dd>A community event is a gathering planned by a local group, club, or organizer.</dd>
          </div>
        </dl>
      </section>
      <InterestGallery events={meetups} />
      <section className="discover-wrap discover-section" aria-labelledby="home-organizers-title">
        <div className="discover-heading" data-reveal>
          <h2 id="home-organizers-title">
            Meet the <em>organizers.</em>
          </h2>
          <Link to="/communities">View all ↗</Link>
        </div>
        <div className="org-rows" data-reveal>
          {communities.slice(0, 6).map((org) => (
            <Link to="/communities/$slug" params={{ slug: org.slug }} key={org.slug}>
              {/trizen|nanospace/i.test(org.name) ? (
                <picture>
                  <source
                    type="image/webp"
                    srcSet={/nanospace/i.test(org.name) ? nanospaceLogoWebp : trizenMarkWebp}
                  />
                  <img
                    src={/nanospace/i.test(org.name) ? nanospaceLogo : trizenMark}
                    width={60}
                    height={60}
                    loading="lazy"
                    decoding="async"
                    alt=""
                  />
                </picture>
              ) : (
                <span className="org-initial" aria-hidden="true">
                  {org.name.slice(0, 1)}
                </span>
              )}
              <span>
                <b>{org.name}</b>
                <small>
                  {org.eventCount} listed · {org.upcomingCount} upcoming
                </small>
              </span>
              <ArrowUpRight />
            </Link>
          ))}
        </div>
      </section>
      <section
        id="previous"
        className="discover-wrap discover-section"
        aria-labelledby="home-past-title"
      >
        <h2 id="home-past-title" data-reveal>
          Previously in <em>Hyderabad.</em>
        </h2>
        <div className="past-posters" data-reveal>
          {past.slice(0, 6).map((e) => (
            <Link to="/events/$slug" params={{ slug: e.slug }} key={e.slug}>
              <div className="past-art">
                <DiscoveryArtwork event={e} />
              </div>
              <div className="past-copy">
                <small>Completed · {meetupDateLabel(e)}</small>
                <h3 id={`past-event-${e.slug}`}>{e.title}</h3>
                <p>{e.venue}</p>
                <b>View event ↗</b>
              </div>
            </Link>
          ))}
        </div>
        {!past.length && <p>Previous events will appear here after they wrap up.</p>}
      </section>
      <section className="discover-wrap discover-section" aria-labelledby="home-steps-title">
        <h2 id="home-steps-title" data-reveal>
          How to find and attend an event
        </h2>
        <ol className="discover-steps" data-reveal>
          {[
            ["Pick a plan", "Check the date, venue and price on the event page."],
            [
              "Save your spot",
              "Register with your details and pay if required. No attendee account needed.",
            ],
            [
              "Head out",
              "Keep your confirmation handy and check the host’s instructions before you leave.",
            ],
          ].map(([title, body], i) => (
            <li key={title}>
              <span>0{i + 1}</span>
              <h3 id={`home-step-${i + 1}`}>{title}</h3>
              <p>{body}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className="discover-wrap host-panel" aria-labelledby="home-host-title" data-reveal>
        <div className="host-panel-intro">
          <h2 id="home-host-title">Bring your crowd together.</h2>
          <p>Post an event, collect registrations and manage payments with Trizen.</p>
          <div className="discover-actions">
            <Link className="discover-button" to="/host">
              Host an Event ↗
            </Link>
            <Link to="/org-login">Organizer Login →</Link>
          </div>
        </div>
        <div className="host-how-to">
          <h3 id="home-host-how-to-title">How to host a community event</h3>
          <ol className="discover-steps" aria-labelledby="home-host-how-to-title">
            <li>
              <span>01</span>
              <p>Apply with your organization name and contact details.</p>
            </li>
            <li>
              <span>02</span>
              <p>Wait for the team to review your request.</p>
            </li>
            <li>
              <span>03</span>
              <p>After approval, sign in to publish events and manage sign-ups.</p>
            </li>
          </ol>
        </div>
      </section>
      <section
        id="home-faq"
        className="discover-wrap discover-section discover-faq"
        aria-labelledby="home-faq-title"
      >
        <h2 id="home-faq-title" data-reveal>
          Before you <em>go.</em>
        </h2>
        <div data-reveal>
          {faqs.map(({ q, a }, index) => (
            <details key={q} name="community-faq">
              <summary>
                <h3 id={`home-faq-question-${index + 1}`}>{q}</h3>
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
