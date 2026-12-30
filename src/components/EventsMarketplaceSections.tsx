import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Clock3, MapPin } from "lucide-react";
import { eventFeeInr } from "@/lib/api";
import {
  isMeetupCompleted,
  meetupCoverImage,
  meetupCoverObjectClass,
  meetupShortDateLabel,
  meetupStatusLabel,
  type Meetup,
} from "@/lib/events";

const CASA_GOA_LISTING_IMAGE = "/design/casa-goa-listing.png";
const CASA_GOA_SPOTLIGHT_IMAGE = "/design/p3.jpg";

function listingImage(event: Meetup) {
  return event.slug === "casa-goa-new-year-rooftop-experience-2026"
    ? CASA_GOA_LISTING_IMAGE
    : meetupCoverImage(event);
}

function eventPrice(event: Meetup) {
  if (!event.payment?.enabled) return "Free";
  const ticketPrices = event.payment.tickets?.map((ticket) => ticket.amountInr);
  const amount = ticketPrices?.length ? Math.min(...ticketPrices) : eventFeeInr(event);
  return amount > 0 ? `From ₹${amount.toLocaleString("en-IN")}` : "Free";
}

function eventLocation(event: Meetup) {
  return [event.venue, event.area, event.city].filter(Boolean).join(", ");
}

export function EventsMarketplaceHeader() {
  return (
    <header className="discover-wrap events-market-header">
      <span className="events-market-eyebrow">The Hyderabad Edit</span>
      <h1>
        Find something <em>worth</em>
        <br />
        going out for.
      </h1>
      <p>Discover experiences, meet your people and explore your city.</p>
    </header>
  );
}

export function FeaturedEventSpotlight({ event }: { event: Meetup }) {
  const image =
    event.slug === "casa-goa-new-year-rooftop-experience-2026"
      ? CASA_GOA_SPOTLIGHT_IMAGE
      : meetupCoverImage(event);

  return (
    <article className="events-market-spotlight">
      <img
        className="events-market-spotlight-image"
        src={image}
        alt=""
        aria-hidden="true"
        width="1600"
        height="800"
        fetchPriority="high"
      />
      <div className="events-market-spotlight-overlay" aria-hidden="true" />
      <div className="events-market-spotlight-copy">
        <span className="events-market-spotlight-label">
          Spotlight · {meetupShortDateLabel(event)}
        </span>
        <h2>{event.title}</h2>
        <p>{event.blurb}</p>
        <div className="events-market-spotlight-meta">
          <span>
            <MapPin size={16} aria-hidden="true" />
            {eventLocation(event)}
          </span>
          {event.organization?.name ? <span>{event.organization.name}</span> : null}
          <span>{eventPrice(event)}</span>
        </div>
        <Link
          className="events-market-spotlight-cta"
          to="/events/$slug"
          params={{ slug: event.slug }}
        >
          Explore Experience <ArrowUpRight size={17} aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}

export function MarketplaceEventCard({ event }: { event: Meetup }) {
  const image = listingImage(event);
  const completed = isMeetupCompleted(event);

  return (
    <article className="events-market-card">
      <Link
        to="/events/$slug"
        params={{ slug: event.slug }}
        className="events-market-card-art"
        aria-label={`View ${event.title}`}
      >
        <img
          src={image}
          alt=""
          aria-hidden="true"
          loading="lazy"
          width="800"
          height="600"
          className={
            event.slug === "casa-goa-new-year-rooftop-experience-2026"
              ? "events-market-card-image-casa"
              : meetupCoverObjectClass(event)
          }
        />
      </Link>
      <div className="events-market-card-content">
        <div className="events-market-card-meta">
          <span className="events-market-card-date">{meetupShortDateLabel(event)}</span>
          <span
            className={completed ? "events-market-status is-completed" : "events-market-status"}
          >
            {meetupStatusLabel(event)}
          </span>
        </div>
        <h3>
          <Link to="/events/$slug" params={{ slug: event.slug }}>
            {event.title}
          </Link>
        </h3>
        {event.blurb ? <p className="events-market-card-description">{event.blurb}</p> : null}
        <div className="events-market-card-details">
          <span>
            <Clock3 size={15} aria-hidden="true" />
            {event.time}
          </span>
          <span>
            <MapPin size={15} aria-hidden="true" />
            {eventLocation(event)}
          </span>
          {event.organization?.name ? (
            <span className="events-market-organizer">Hosted by {event.organization.name}</span>
          ) : null}
        </div>
        <div className="events-market-card-footer">
          <strong>{eventPrice(event)}</strong>
          <Link to="/events/$slug" params={{ slug: event.slug }}>
            View Event <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function PreviousExperiencesGallery({ events }: { events: Meetup[] }) {
  return (
    <section className="discover-wrap events-market-previous">
      <div className="events-market-section-heading">
        <div>
          <span className="events-market-eyebrow">Past events</span>
          <h2>You should&apos;ve been there.</h2>
          <p>Explore the experiences and memories from our previous gatherings.</p>
        </div>
      </div>
      {events.length > 0 ? (
        <div className="events-market-past-gallery">
          {events.slice(0, 4).map((event) => (
            <article key={event.slug} className="events-market-past-card">
              <Link
                to="/events/$slug"
                params={{ slug: event.slug }}
                className="events-market-past-art"
              >
                <img
                  src={meetupCoverImage(event)}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  width="800"
                  height="600"
                  className={meetupCoverObjectClass(event)}
                />
                <span>Completed</span>
              </Link>
              <div>
                <small>{meetupShortDateLabel(event)}</small>
                <h3>
                  <Link to="/events/$slug" params={{ slug: event.slug }}>
                    {event.title}
                  </Link>
                </h3>
                <Link
                  className="events-market-past-link"
                  to="/events/$slug"
                  params={{ slug: event.slug }}
                >
                  View Event <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="events-market-empty-past">Previous experiences will appear here.</p>
      )}
    </section>
  );
}

export function EventsOrganizerCta() {
  return (
    <section className="discover-wrap events-market-organizer-cta">
      <div>
        <span className="events-market-eyebrow">For organizers</span>
        <h2>Your next event starts here.</h2>
        <p>Create an experience worth showing up for. Bring your community together with Trizen.</p>
      </div>
      <div className="events-market-organizer-actions">
        <Link to="/host">
          Host an Event <ArrowUpRight size={17} aria-hidden="true" />
        </Link>
        <Link to="/org-login">
          Organizer Login <ArrowUpRight size={15} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
