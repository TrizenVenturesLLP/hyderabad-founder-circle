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
import "@/discovery.css";
import trizenMark from "@/assets/trizen-mark.png";
import nanospaceLogo from "@/assets/nanospace-logo.jpg";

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
    const title = "Trizen Community — Discover Events in Hyderabad";
    const desc = "Discover free and paid events in Hyderabad from communities on Trizen Community.";
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        {
          property: "og:description",
          content:
            "Find meetups, workshops, networking events, and experiences happening in Hyderabad.",
        },
        { property: "og:url", content: siteUrl },
        { property: "og:site_name", content: "Trizen Community" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: desc },
      ],
      links: [{ rel: "canonical", href: siteUrl }],
    };
  },
  component: Home,
});

const faqs = [
  {
    q: "What is Trizen Community?",
    a: "Trizen Community is where communities publish events, and people discover and register for the ones they want to attend.",
  },
  {
    q: "How do I register for an event?",
    a: "Open an event page, complete the registration form, and follow the payment or confirmation steps shown for that event. No public attendee account is required.",
  },
  {
    q: "Are events free or paid?",
    a: "Both. Events may be free or paid depending on the event. Details appear on each event page.",
  },
  {
    q: "Do I need an account to register?",
    a: "No. Attendees register per event — there is no public signup or login for attendees.",
  },
  { q: "Can my community host an event?", a: "Yes. Use Host an Event to apply as an organizer." },
  {
    q: "Where can I ask a question about an event?",
    a: "Check the event page for organizer details, or reach the Trizen team through Contact.",
  },
];

function StickyExploreBar() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const hero = document.getElementById("hero");
      if (!hero) return;
      setVisible(window.scrollY > hero.offsetHeight * 0.65);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      className={cn(
        "pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-[opacity,transform] duration-300 md:hidden",
        visible ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0",
      )}
      aria-hidden={!visible}
      inert={!visible}
    >
      <div
        className={cn(
          "pointer-events-auto mx-auto flex max-w-md items-center gap-3 rounded-2xl border border-[var(--color-border)] bg-white/95 px-3.5 py-2.5 shadow-[0_12px_40px_rgba(15,23,42,0.12)] backdrop-blur-md",
          !visible && "pointer-events-none",
        )}
      >
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-medium tracking-[0.04em] text-[var(--color-text-muted)]">
            Trizen Community
          </p>
          <p className="truncate text-[13px] font-medium text-foreground">
            Discover events in Hyderabad
          </p>
        </div>
        <Link
          to="/events"
          className="btn-primary shrink-0 gap-1.5 !min-h-10 !rounded-full !px-4 !text-[13px] !shadow-none"
        >
          Explore
        </Link>
      </div>
    </div>
  );
}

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
        <h1>
          Go out.
          <br />
          Meet people.
          <br />
          <em>Make memories.</em>
        </h1>
        <p>From rooftop gigs to founder meetups, find your people in Hyderabad.</p>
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
            <img
              src={src}
              alt={["Community gathering", "Live music", "Collaborating at a meetup"][i]}
            />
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

function DiscoveryArtwork({ event, featured = false }: { event: Meetup; featured?: boolean }) {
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
  return src ? (
    <img
      src={src}
      alt=""
      loading="lazy"
      onError={() => setFailed((previous) => [...previous, src])}
    />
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
        <DiscoveryArtwork event={event} featured />
      </Link>
      <div>
        <strong>
          {meetupDateLabel(event)} · {event.time}
        </strong>
        <h3>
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
              <Link to="/hackathon/register">Register →</Link>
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
    <section className="discover-wrap interest-panel" data-reveal>
      <h2>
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
            <img src={item.image} alt="" loading="lazy" />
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
      <section className="discover-wrap discover-section">
        <div className="discover-heading" data-reveal>
          <h2>
            What's happening <em>next?</em>
          </h2>
          <Link to="/events">All events ↗</Link>
        </div>
        {upcoming.length === 1 ? (
          <div data-reveal>
            <FeaturedEvent event={upcoming[0]} />
          </div>
        ) : upcoming.length ? (
          <div className="event-tiles" data-reveal>
            {upcoming.map((e) => (
              <EventCard key={e.slug} meetup={e} />
            ))}
          </div>
        ) : (
          <div className="discover-empty" data-reveal>
            <h3>Something good is in the works.</h3>
            <p>New experiences are on the way. Explore our previous events in the meantime.</p>
            <a href="#previous">Explore past events →</a>
          </div>
        )}
      </section>
      <InterestGallery events={meetups} />
      <section className="discover-wrap discover-section">
        <div className="discover-heading" data-reveal>
          <h2>
            Meet the <em>organizers.</em>
          </h2>
          <Link to="/communities">View all ↗</Link>
        </div>
        <div className="org-rows" data-reveal>
          {communities.slice(0, 6).map((org) => (
            <Link to="/communities/$slug" params={{ slug: org.slug }} key={org.slug}>
              {/trizen|nanospace/i.test(org.name) ? (
                <img
                  src={/nanospace/i.test(org.name) ? nanospaceLogo : trizenMark}
                  loading="lazy"
                  alt=""
                />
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
      <section id="previous" className="discover-wrap discover-section">
        <h2 data-reveal>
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
                <h3>{e.title}</h3>
                <p>{e.venue}</p>
                <b>View event ↗</b>
              </div>
            </Link>
          ))}
        </div>
        {!past.length && <p>Previous events will appear here after they wrap up.</p>}
      </section>
      <section className="discover-wrap discover-section">
        <h2 data-reveal>
          From scrolling to <em>showing up.</em>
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
              <h3>{title}</h3>
              <p>{body}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className="discover-wrap host-panel" data-reveal>
        <div>
          <h2>Bring your crowd together.</h2>
          <p>Post an event, collect registrations and manage payments with Trizen.</p>
        </div>
        <div className="discover-actions">
          <Link className="discover-button" to="/host">
            Host an Event ↗
          </Link>
          <Link to="/org-login">Organizer Login →</Link>
        </div>
      </section>
      <section className="discover-wrap discover-section discover-faq">
        <h2 data-reveal>
          Before you <em>go.</em>
        </h2>
        <div data-reveal>
          {faqs.map(({ q, a }) => (
            <details key={q} name="community-faq">
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>
      <StickyExploreBar />
    </div>
  );
}
