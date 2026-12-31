import { useEffect, useMemo, useState } from "react";
import { Link, useRouter } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Clock3,
  MapPin,
  Trophy,
  Users,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { MallaReddyEmblem } from "@/components/hackathon/MallaReddyEmblem";
import type { HackathonDetails } from "@/lib/hackathon";
import { getHackathonDetails, subscribeToHackathonData } from "@/lib/hackathon-storage";
import {
  hackathonDetailsForEvent,
  hackathonDetailsSlug,
  hackathonPosterForEvent,
  hackathonRegistrationHref,
} from "@/lib/hackathons";
import {
  isHackathonEvent,
  isMeetupCompleted,
  isRsvpOpen,
  meetupDateLabel,
  meetupShortDateLabel,
  type Meetup,
} from "@/lib/events";
import { cn } from "@/lib/utils";
import "./hackathon-listing.css";

type HackathonFilter = "all" | "upcoming" | "completed";
type HackathonEntry = { event: Meetup; details: HackathonDetails | null };

const filters: { id: HackathonFilter; label: string }[] = [
  { id: "all", label: "All Hackathons" },
  { id: "upcoming", label: "Upcoming" },
  { id: "completed", label: "Completed" },
];

function eventDateValue(event: Meetup) {
  const date = Date.parse(`${event.endDateISO || event.dateISO}T12:00:00`);
  return Number.isFinite(date) ? date : 0;
}

function statusForEvent(event: Meetup) {
  if (isMeetupCompleted(event)) return { label: "Completed", tone: "completed" };
  if (event.status === "coming-soon") return { label: "Coming soon", tone: "soon" };
  if (isRsvpOpen(event)) return { label: "Registration open", tone: "open" };
  return { label: "Registration closed", tone: "closed" };
}

function HackathonArtwork({ event, priority = false }: { event: Meetup; priority?: boolean }) {
  const source = hackathonPosterForEvent(event);
  const [failedSource, setFailedSource] = useState<string | null>(null);

  useEffect(() => {
    setFailedSource(null);
  }, [source]);

  if (!source || failedSource === source) {
    return (
      <div className="hackathon-artwork-placeholder" aria-label={`${event.title} artwork`}>
        <span className="hackathon-artwork-bracket" aria-hidden="true">
          {"{ }"}
        </span>
        <span className="hackathon-artwork-kicker">TRIZEN HACKATHONS</span>
        <strong>{event.title}</strong>
      </div>
    );
  }

  return (
    <img
      src={source}
      alt={`${event.title} official hackathon poster`}
      width={900}
      height={1200}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
      onError={() => setFailedSource(source)}
    />
  );
}

function HackathonCard({ entry, featured = false }: { entry: HackathonEntry; featured?: boolean }) {
  const { event, details } = entry;
  const status = statusForEvent(event);
  const registrationUrl = hackathonRegistrationHref(event);
  const detailSlug = hackathonDetailsSlug(event);
  const stats = details
    ? [
        { label: "Prize pool", value: details.prizePool, Icon: Trophy },
        {
          label: "Duration",
          value: details.durationBadge.replace(/\s+HACKATHON$/i, ""),
          Icon: Clock3,
        },
        { label: "Team size", value: details.venue.teamSize, Icon: Users },
      ]
    : event.hackathonContent
      ? [
          {
            label: "Prize pool",
            value: `₹${event.hackathonContent.prizePoolInr.toLocaleString("en-IN")}`,
            Icon: Trophy,
          },
          { label: "Duration", value: "2 days · 9 AM–5 PM", Icon: Clock3 },
          {
            label: "Team size",
            value: `Up to ${event.hackathonContent.maxTeamSize} members`,
            Icon: Users,
          },
        ]
      : [];
  const tracks =
    details?.domains ??
    event.hackathonContent?.domains.map((domain) => ({
      id: domain.id,
      shortName: domain.name.split(" & ")[0],
    })) ??
    [];
  const tagline = details?.tagline || event.hackathonContent?.theme;

  return (
    <article
      className={cn(
        "hackathon-card",
        featured && "hackathon-card-featured",
        event.slug === "ai-hack-x-mrdu-2026" && "hackathon-card-mrdu",
      )}
      aria-labelledby={`hackathon-title-${event.slug}`}
    >
      <Link
        to="/hackathon/$slug"
        params={{ slug: detailSlug }}
        className={cn("hackathon-card-art", event.hackathonContent && "hackathon-card-art-dark")}
        aria-label={`View details for ${event.title}`}
      >
        <HackathonArtwork event={event} priority={featured} />
      </Link>
      <div className="hackathon-card-body">
        <div className="hackathon-card-meta">
          <span className={cn("hackathon-status", `is-${status.tone}`)}>{status.label}</span>
          <span className="hackathon-card-date">
            <CalendarDays size={14} aria-hidden="true" />
            {meetupShortDateLabel(event)}
          </span>
        </div>
        <div>
          <h3 id={`hackathon-title-${event.slug}`}>{event.title}</h3>
          {tagline ? <p className="hackathon-card-tagline">{tagline}</p> : null}
          <p className="hackathon-card-description">
            {event.hackathonContent
              ? "A two-day AI and emerging technology hackathon by Trizen Community for NxtWave – NIAT. Build on Day 1; the top 10 teams present in the final round on Day 2."
              : event.blurb ||
                details?.blurb ||
                "Explore the hackathon details and event information."}
          </p>
        </div>
        <div className="hackathon-card-location">
          <MapPin size={15} aria-hidden="true" />
          <span>{[event.venue, event.area, event.city].filter(Boolean).join(" · ")}</span>
        </div>
        {stats.length > 0 ? (
          <dl className="hackathon-card-stats">
            {stats.map(({ label, value, Icon }) => (
              <div key={label}>
                <dt>
                  <Icon size={14} aria-hidden="true" />
                  {label}
                </dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
        {tracks.length > 0 ? (
          <ul className="hackathon-track-list" aria-label="Competition tracks">
            {tracks.map((track) => (
              <li key={track.id}>{track.shortName}</li>
            ))}
          </ul>
        ) : null}
        <div className="hackathon-card-actions">
          {registrationUrl ? (
            registrationUrl.startsWith("/") ? (
              <Link
                to="/hackathon/register"
                search={{ event: event.slug }}
                className="hackathon-button is-primary"
              >
                Register Now <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            ) : (
              <a
                href={registrationUrl}
                className="hackathon-button is-primary"
                target="_blank"
                rel="noopener noreferrer"
              >
                Register Now <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            )
          ) : (
            <button
              type="button"
              disabled
              className="hackathon-button disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isMeetupCompleted(event) ? "Completed" : "Coming Soon"}
            </button>
          )}
          <Link to="/hackathon/$slug" params={{ slug: detailSlug }} className="hackathon-button">
            {isMeetupCompleted(event) ? "Explore Hackathon" : "View Details"}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}

function HackathonEmptyState({
  title,
  description,
  compact = false,
}: {
  title: string;
  description: string;
  compact?: boolean;
}) {
  return (
    <div className={cn("hackathon-empty-state", compact && "is-compact")}>
      <span className="hackathon-empty-art" aria-hidden="true">
        <span>?</span>
        <i />
      </span>
      <div>
        <span className="hackathon-listing-eyebrow">TO BE ANNOUNCED</span>
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
    </div>
  );
}

function HackathonLoadingSkeleton() {
  return (
    <main className="hackathon-listing-page">
      <div className="hackathon-listing-wrap">
        <div className="hackathon-hero-skeleton" aria-hidden="true">
          <div>
            <span />
            <span />
            <span />
          </div>
          <i />
        </div>
        <div className="hackathon-skeleton-card" aria-hidden="true">
          <i />
          <div>
            <span />
            <span />
            <span />
          </div>
        </div>
      </div>
    </main>
  );
}

function HackathonPartners({ entries }: { entries: HackathonEntry[] }) {
  const mrdu = entries.find((entry) => entry.details);
  const trizen = entries.find(
    (entry) =>
      entry.event.organization?.slug === "trizen-ventures" ||
      entry.details?.partners.some((partner) => partner.name.toLowerCase().includes("trizen")),
  );
  if (!mrdu && !trizen) return null;

  return (
    <section className="hackathon-partners">
      <div className="hackathon-listing-wrap">
        <div className="hackathon-section-heading">
          <div>
            <span className="hackathon-listing-eyebrow">UNIVERSITY & ECOSYSTEM</span>
            <h2>
              Building <em>together.</em>
            </h2>
            <p>
              Universities and communities working together to create meaningful innovation
              experiences.
            </p>
          </div>
        </div>
        <div className="hackathon-partner-grid">
          {mrdu ? (
            <div className="hackathon-partner-mark">
              <MallaReddyEmblem className="h-12" />
              <span>{mrdu.details?.venue.campus}</span>
            </div>
          ) : null}
          {trizen ? (
            <div className="hackathon-partner-mark">
              <BrandLogo className="size-12" />
              <span>{trizen.event.organization?.name || "Trizen Community"}</span>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function HostHackathonCta() {
  return (
    <section className="hackathon-host-cta">
      <div className="hackathon-listing-wrap hackathon-host-cta-inner">
        <div>
          <span>UNIVERSITIES · COMPANIES · COMMUNITIES</span>
          <h2>Let&apos;s host the next big thing.</h2>
          <p>
            Partner with Trizen to bring talented minds together and create a meaningful innovation
            experience.
          </p>
        </div>
        <div className="hackathon-host-actions">
          <Link to="/host">
            Host a Hackathon <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
          <Link to="/contact">
            Contact Us <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export function HackathonListingPage({
  events,
  loadError,
}: {
  events: Meetup[];
  loadError: string | null;
}) {
  const router = useRouter();
  const [filter, setFilter] = useState<HackathonFilter>("all");
  const [details, setDetails] = useState(getHackathonDetails);

  useEffect(() => {
    const syncDetails = () => setDetails(getHackathonDetails());
    const unsubscribe = subscribeToHackathonData(syncDetails);
    return unsubscribe;
  }, []);

  const entries = useMemo(
    () =>
      events
        .filter(isHackathonEvent)
        .map((event) => ({ event, details: hackathonDetailsForEvent(event, details) })),
    [details, events],
  );
  const upcoming = entries
    .filter(({ event }) => !isMeetupCompleted(event))
    .sort((a, b) => eventDateValue(a.event) - eventDateValue(b.event));
  const completed = entries
    .filter(({ event }) => isMeetupCompleted(event))
    .sort((a, b) => eventDateValue(b.event) - eventDateValue(a.event));
  const visibleUpcoming = filter !== "completed";
  const visibleCompleted = filter !== "upcoming";
  const filterCounts: Record<HackathonFilter, number> = {
    all: entries.length,
    upcoming: upcoming.length,
    completed: completed.length,
  };

  function scrollToListing() {
    const listing = document.getElementById("hackathon-listing");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    listing?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }

  return (
    <main className="hackathon-listing-page">
      <section className="hackathon-listing-hero">
        <div className="hackathon-listing-wrap hackathon-hero-grid">
          <div className="hackathon-hero-copy">
            <span className="hackathon-listing-eyebrow">THE TRIZEN HACKATHON SERIES</span>
            <h1>
              Where ideas become
              <br />
              <em>something bigger.</em>
            </h1>
            <p>
              Discover upcoming hackathons, compete with brilliant minds and explore what our
              community has already built.
            </p>
            <div className="hackathon-hero-actions">
              <button
                type="button"
                className="hackathon-button is-primary"
                onClick={scrollToListing}
              >
                Explore Hackathons <ArrowDown size={16} aria-hidden="true" />
              </button>
              <Link to="/host" className="hackathon-button">
                Partner with us <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
          <div className="hackathon-hero-art" aria-hidden="true">
            <svg viewBox="0 0 360 260" role="presentation">
              <rect x="34" y="34" width="286" height="192" rx="28" fill="#EFE8FF" />
              <circle cx="285" cy="68" r="22" fill="#D6FF12" />
              <path
                d="M92 96 62 130l30 34M268 96l30 34-30 34"
                fill="none"
                stroke="#6A0CE2"
                strokeWidth="9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="m205 88-47 84"
                fill="none"
                stroke="#281444"
                strokeWidth="8"
                strokeLinecap="round"
              />
              <rect
                x="124"
                y="51"
                width="112"
                height="158"
                rx="18"
                fill="#fff"
                stroke="#E5DED6"
                strokeWidth="2"
              />
              <path
                d="M151 102h58M151 124h38M151 146h50"
                stroke="#DBC0FF"
                strokeWidth="7"
                strokeLinecap="round"
              />
              <circle cx="177" cy="177" r="9" fill="#D6FF12" />
              <path d="M53 207h46" stroke="#FFB797" strokeWidth="8" strokeLinecap="round" />
              <circle cx="306" cy="196" r="7" fill="#FFB797" />
            </svg>
            <span className="hackathon-hero-art-note">build · learn · launch</span>
          </div>
        </div>
      </section>

      <section id="hackathon-listing" className="hackathon-discovery">
        <div className="hackathon-listing-wrap">
          <div className="hackathon-discovery-heading">
            <div>
              <span className="hackathon-listing-eyebrow">FIND YOUR NEXT CHALLENGE</span>
              <h2>Explore Hackathons.</h2>
              <p>Find your next challenge or revisit our previous editions.</p>
            </div>
            <div className="hackathon-filter-list" role="group" aria-label="Filter hackathons">
              {filters.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={filter === id}
                  className={cn("hackathon-filter", filter === id && "is-active")}
                  onClick={() => setFilter(id)}
                >
                  {label} <span>{filterCounts[id]}</span>
                </button>
              ))}
            </div>
          </div>

          {loadError ? (
            <div className="hackathon-load-error" role="alert">
              <div>
                <h3>Couldn&apos;t load hackathons.</h3>
                <p>Something went wrong while loading hackathons.</p>
              </div>
              <button type="button" onClick={() => void router.invalidate()}>
                Try again <ArrowRight size={15} aria-hidden="true" />
              </button>
            </div>
          ) : entries.length === 0 ? (
            <div className="hackathon-empty-results">
              <h3>No hackathons found.</h3>
              <p>Check back soon for new challenges and community editions.</p>
            </div>
          ) : (
            <>
              {visibleUpcoming ? (
                <section className="hackathon-listing-section" aria-labelledby="hackathon-upcoming">
                  <div className="hackathon-section-heading">
                    <div>
                      <span className="hackathon-listing-eyebrow">OPEN THE NEXT CHAPTER</span>
                      <h2 id="hackathon-upcoming">
                        Coming up <em>next.</em>
                      </h2>
                      <p>
                        New challenges, new ideas and new opportunities to build something
                        extraordinary.
                      </p>
                    </div>
                    {upcoming.length ? (
                      <span className="hackathon-section-count">
                        {upcoming.length} {upcoming.length === 1 ? "hackathon" : "hackathons"}
                      </span>
                    ) : null}
                  </div>
                  {upcoming.length === 0 ? (
                    <HackathonEmptyState
                      title="A new challenge awaits."
                      description="Our next hackathon will be announced here. Stay tuned for the details."
                    />
                  ) : upcoming.length === 1 ? (
                    <HackathonCard entry={upcoming[0]} featured />
                  ) : (
                    <div className={cn("hackathon-card-grid", upcoming.length === 2 && "is-two")}>
                      {upcoming.map((entry) => (
                        <HackathonCard key={entry.event.slug} entry={entry} />
                      ))}
                    </div>
                  )}
                </section>
              ) : null}

              {visibleCompleted ? (
                <section
                  className="hackathon-listing-section hackathon-completed-section"
                  aria-labelledby="hackathon-completed"
                >
                  <div className="hackathon-section-heading">
                    <div>
                      <span className="hackathon-listing-eyebrow">
                        THE BUILDER COMMUNITY ARCHIVE
                      </span>
                      <h2 id="hackathon-completed">
                        Previously at <em>Trizen.</em>
                      </h2>
                      <p>
                        Explore the challenges, ideas and experiences that brought our builder
                        community together.
                      </p>
                    </div>
                    {completed.length ? (
                      <span className="hackathon-section-count">
                        {completed.length} {completed.length === 1 ? "edition" : "editions"}
                      </span>
                    ) : null}
                  </div>
                  {completed.length === 0 ? (
                    <div className="hackathon-empty-results is-compact">
                      <h3>No completed hackathons yet.</h3>
                      <p>Completed editions will be collected here.</p>
                    </div>
                  ) : completed.length === 1 ? (
                    <HackathonCard entry={completed[0]} featured />
                  ) : (
                    <div className={cn("hackathon-card-grid", completed.length === 2 && "is-two")}>
                      {completed.map((entry) => (
                        <HackathonCard key={entry.event.slug} entry={entry} />
                      ))}
                    </div>
                  )}
                </section>
              ) : null}
            </>
          )}
        </div>
      </section>

      <HackathonPartners entries={entries} />
      <HostHackathonCta />
    </main>
  );
}

export { HackathonLoadingSkeleton };
