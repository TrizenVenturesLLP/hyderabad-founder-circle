import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight, CalendarDays, MapPin } from "lucide-react";
import { useEffect, useState } from "react";
import "@/components/hackathon/hackathon-detail.css";
import { UpcomingHackathonDetails } from "@/components/hackathon/UpcomingHackathonDetails";
import { HackathonDomains } from "@/components/hackathon/HackathonDomains";
import { HackathonHero } from "@/components/hackathon/HackathonHero";
import { HackathonVenueSection } from "@/components/hackathon/HackathonVenue";
import {
  hackathonDetailsForEvent,
  hackathonPosterForEvent,
  hackathonRegistrationHref,
  hackathonDetailsSlug,
  matchesHackathonDetailsSlug,
} from "@/lib/hackathons";
import { getHackathonDetails, subscribeToHackathonData } from "@/lib/hackathon-storage";
import {
  getMeetups,
  isHackathonEvent,
  isMeetupCompleted,
  meetupDateLabel,
  meetupStatusLabel,
  type Meetup,
} from "@/lib/events";

const siteUrl = "https://community.trizenventures.com";

export const Route = createFileRoute("/hackathon/$slug")({
  loader: async ({ params }) => {
    const events = await getMeetups();
    const event = events.find(
      (item) => isHackathonEvent(item) && matchesHackathonDetailsSlug(item, params.slug),
    );
    if (!event) throw notFound();

    const canonicalSlug = hackathonDetailsSlug(event);
    if (params.slug !== canonicalSlug) {
      throw redirect({
        to: "/hackathon/$slug",
        params: { slug: canonicalSlug },
        replace: true,
      });
    }

    return { event };
  },
  head: ({ loaderData }) => {
    const event = loaderData?.event;
    const title = event ? `${event.title} — Trizen Hackathons` : "Hackathon — Trizen Community";
    const description = event?.blurb || "Explore hackathon details from Trizen Community.";
    const canonicalUrl = `${siteUrl}/hackathon/${event ? hackathonDetailsSlug(event) : ""}`;
    const poster = event ? hackathonPosterForEvent(event) : undefined;
    const image = poster
      ? poster.startsWith("http")
        ? poster
        : `${siteUrl}${poster}`
      : `${siteUrl}/og-image.png`;

    return {
      meta: [
        { title },
        { name: "description", content: description },
        { name: "robots", content: "index,follow" },
        { property: "og:site_name", content: "Trizen Community" },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "event" },
        { property: "og:url", content: canonicalUrl },
        { property: "og:image", content: image },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
        { name: "twitter:image", content: image },
      ],
      links: [{ rel: "canonical", href: canonicalUrl }],
      scripts: event
        ? [
            {
              type: "application/ld+json",
              children: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "Event",
                name: event.title,
                description: event.blurb,
                url: canonicalUrl,
                image: [image],
                ...(event.dateConfirmed ? { startDate: event.dateISO } : {}),
                ...(event.endDateISO ? { endDate: event.endDateISO } : {}),
                eventAttendanceMode:
                  event.format === "Online"
                    ? "https://schema.org/OnlineEventAttendanceMode"
                    : event.format === "Hybrid"
                      ? "https://schema.org/MixedEventAttendanceMode"
                      : "https://schema.org/OfflineEventAttendanceMode",
                eventStatus: isMeetupCompleted(event)
                  ? "https://schema.org/EventCompleted"
                  : "https://schema.org/EventScheduled",
                location: {
                  "@type": "Place",
                  name: event.venue,
                  address: event.address ?? `${event.venue}, ${event.city}, India`,
                },
                organizer: {
                  "@type": "Organization",
                  name: event.organization?.name || "Trizen Community",
                  url: siteUrl,
                },
              }),
            },
          ]
        : [],
    };
  },
  component: HackathonDetailsPage,
});

function HackathonDetailsPage() {
  const { event } = Route.useLoaderData();
  const [currentDetails, setCurrentDetails] = useState(getHackathonDetails);
  const details = hackathonDetailsForEvent(event, currentDetails);

  useEffect(() => {
    const unsubscribe = subscribeToHackathonData(() => setCurrentDetails(getHackathonDetails()));
    return unsubscribe;
  }, []);

  if (details) {
    return (
      <main className="mrdu-detail-page">
        <div className="page-container py-4">
          <Link
            to="/hackathon"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-(--color-text-secondary) transition-colors hover:text-(--brand-accent)"
          >
            <ArrowLeft className="size-3.5" strokeWidth={1.75} />
            All hackathons
          </Link>
        </div>
        <HackathonHero
          details={details}
          registrationOpen={hackathonRegistrationHref(event) !== null}
          registrationStatus={isMeetupCompleted(event) ? "Completed" : "Coming Soon"}
        />
        <nav className="mrdu-section-nav" aria-label="Hackathon sections">
          <div className="page-container">
            <a href="#overview">Overview</a>
            <a href="#domains">Competition tracks</a>
            <a href="#experience">Experience</a>
            <a href="#venue">Venue & contacts</a>
            <span className="mrdu-event-status">{meetupStatusLabel(event)}</span>
          </div>
        </nav>
        <section id="overview" className="mrdu-overview page-container">
          <div>
            <p className="mrdu-section-label">The challenge</p>
            <h2>
              One idea.
              <br />
              <em>A working prototype.</em>
            </h2>
            <p>
              Choose a competition track, bring your team and build a solution to a real-world
              problem. Explore the domains below and contact the organizers for event queries.
            </p>
          </div>
          <dl className="mrdu-summary">
            <div>
              <dt>Prize pool</dt>
              <dd>{details.prizePool}</dd>
            </div>
            <div>
              <dt>Competition tracks</dt>
              <dd>{details.domains.length} domains</dd>
            </div>
            <div>
              <dt>Team size</dt>
              <dd>{details.venue.teamSize}</dd>
            </div>
            <div>
              <dt>Event format</dt>
              <dd>{details.venue.format}</dd>
            </div>
          </dl>
        </section>
        <HackathonDomains domains={details.domains} />
        <HackathonVenueSection venue={details.venue} coordinators={details.coordinators} />
      </main>
    );
  }

  if (event.hackathonContent) return <UpcomingHackathonDetails event={event} />;
  return <GenericHackathonDetails event={event} />;
}

function GenericHackathonDetails({ event }: { event: Meetup }) {
  const poster = hackathonPosterForEvent(event);
  const registrationHref = hackathonRegistrationHref(event);
  const status = meetupStatusLabel(event);

  return (
    <main className="hackathon-generic-details">
      <div className="hackathon-listing-wrap">
        <Link to="/hackathon" className="hackathon-generic-back">
          <ArrowLeft size={15} aria-hidden="true" />
          All hackathons
        </Link>
        <article className="hackathon-generic-card">
          <div className="hackathon-generic-art">
            {poster ? (
              <img src={poster} alt={`${event.title} hackathon poster`} />
            ) : (
              <div className="hackathon-generic-placeholder">
                <span aria-hidden="true">{"{ }"}</span>
                <strong>{event.title}</strong>
              </div>
            )}
          </div>
          <div className="hackathon-generic-content">
            <span className="hackathon-generic-status">{status}</span>
            <h1>{event.title}</h1>
            {event.blurb ? <p className="hackathon-generic-description">{event.blurb}</p> : null}
            <dl className="hackathon-generic-facts">
              <div>
                <dt>
                  <CalendarDays size={15} aria-hidden="true" />
                  Date
                </dt>
                <dd>{meetupDateLabel(event)}</dd>
              </div>
              <div>
                <dt>
                  <MapPin size={15} aria-hidden="true" />
                  Venue
                </dt>
                <dd>{[event.venue, event.area, event.city].filter(Boolean).join(" · ")}</dd>
              </div>
            </dl>
            {event.hackathonContent ? (
              <div className="space-y-8 mt-8">
                <section aria-label="Event details">
                  <h2 className="text-xl font-bold">{event.hackathonContent.theme}</h2>
                  <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div>
                      <dt>Prize pool</dt>
                      <dd className="text-2xl font-bold">
                        ₹{event.hackathonContent.prizePoolInr.toLocaleString("en-IN")}
                      </dd>
                    </div>
                    <div>
                      <dt>Duration</dt>
                      <dd>{event.hackathonContent.duration}</dd>
                    </div>
                    <div>
                      <dt>Team size</dt>
                      <dd>Up to {event.hackathonContent.maxTeamSize} participants</dd>
                    </div>
                    <div>
                      <dt>Eligibility</dt>
                      <dd>{event.hackathonContent.eligibility}</dd>
                    </div>
                  </dl>
                </section>
                <section aria-label="Hackathon domains">
                  <h2 className="text-xl font-bold">Hackathon domains</h2>
                  <div className="mt-4 grid gap-4">
                    {event.hackathonContent.domains.map((domain) => (
                      <article
                        key={domain.id}
                        className="rounded-2xl border border-purple-200 bg-purple-50 p-5"
                      >
                        <h3 className="font-bold">{domain.name}</h3>
                        <p className="mt-2 text-sm leading-relaxed">{domain.description}</p>
                      </article>
                    ))}
                  </div>
                </section>
                <section aria-label="Two-day schedule">
                  <h2 className="text-xl font-bold">Two days to build and present</h2>
                  {event.hackathonContent.schedule.map((day) => (
                    <article key={day.title} className="mt-4">
                      <h3 className="font-bold">{day.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed">{day.description}</p>
                    </article>
                  ))}
                </section>
                <section>
                  <h2 className="text-xl font-bold">Problem statements</h2>
                  <p className="mt-2 text-sm">{event.hackathonContent.problemStatementsNotice}</p>
                </section>
              </div>
            ) : null}
            <div className="hackathon-generic-actions">
              {registrationHref ? (
                registrationHref.startsWith("/") ? (
                  <Link to="/hackathon/register" className="hackathon-button is-primary">
                    Register now <ArrowUpRight size={16} aria-hidden="true" />
                  </Link>
                ) : (
                  <a
                    href={registrationHref}
                    className="hackathon-button is-primary"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Register now <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                )
              ) : null}
            </div>
          </div>
        </article>
      </div>
    </main>
  );
}
