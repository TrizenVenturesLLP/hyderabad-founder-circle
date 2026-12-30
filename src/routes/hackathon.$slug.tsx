import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight, CalendarDays, MapPin } from "lucide-react";
import { useEffect, useState } from "react";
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
      <main className="bg-(--color-background)">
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
        />
        <HackathonDomains domains={details.domains} />
        <HackathonVenueSection venue={details.venue} coordinators={details.coordinators} />
      </main>
    );
  }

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
