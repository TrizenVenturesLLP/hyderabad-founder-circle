import { Link } from "@tanstack/react-router";
import { CalendarDays, MapPin } from "lucide-react";
import { useState } from "react";
import { EventFaqItems } from "@/components/EventFaqItems";
import { EventShareBar } from "@/components/EventShareBar";
import { RsvpButton } from "@/components/rsvp/RsvpButton";
import mark from "@/assets/trizen-mark.png";
import { eventFeeInr } from "@/lib/api";
import { getEventPageContent } from "@/lib/event-page-content";
import { calendarDates } from "@/lib/event-calendar";
import {
  isMeetupDateConfirmed,
  isRsvpOpen,
  meetupDateLabel,
  meetupMapsEmbedUrl,
  meetupMapsUrl,
  meetupStatusLabel,
  type Meetup,
} from "@/lib/events";
import "./casa-goa.css";

const art = {
  poster: "/design/casa.jpg",
  night: "/design/night.jpg",
  guitar: "/design/g2.jpg",
  sunset: "/design/p3.jpg",
  concert: "/design/p1.jpg",
};
const money = (value: number) => "₹" + value.toLocaleString("en-IN", { maximumFractionDigits: 2 });

function localTimes(event: Meetup) {
  if (!isMeetupDateConfirmed(event)) return null;
  const { start, end } = calendarDates(event);
  const toDate = (stamp: string) =>
    new Date(stamp.replace(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/, "$1-$2-$3T$4:$5:$6Z"));
  const first = toDate(start);
  const last = toDate(end);
  if (!Number.isFinite(first.getTime()) || !Number.isFinite(last.getTime())) return null;
  const format = (date: Date, options: Intl.DateTimeFormatOptions) =>
    date.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", ...options });
  const time = (date: Date) =>
    format(date, { hour: "numeric", minute: "2-digit", hour12: true }).toUpperCase();
  const day = (date: Date) => format(date, { day: "numeric", month: "short" });
  return {
    start: time(first),
    end: time(last),
    day: day(first),
    next: day(last),
    year: format(last, { year: "numeric" }),
  };
}

export function CasaGoaEvent({ event }: { event: Meetup }) {
  const open = isRsvpOpen(event);
  const tickets = event.payment?.tickets ?? [];
  const [ticketQuantities, setTicketQuantities] = useState<Record<string, number>>({});
  const [loadedUpload, setLoadedUpload] = useState<string>();
  const [failedUpload, setFailedUpload] = useState<string>();
  const capacity = event.seats ?? 70;
  const selectedTickets = tickets.flatMap((ticket) =>
    ticketQuantities[ticket.id] > 0 ? [{ ticket, quantity: ticketQuantities[ticket.id] }] : [],
  );
  const ticketItems = selectedTickets.map(({ ticket, quantity }) => ({
    ticketId: ticket.id,
    quantity,
  }));
  const selectedGuests = selectedTickets.reduce(
    (total, { ticket, quantity }) => total + ticket.memberCount * quantity,
    0,
  );
  const selectedCount = selectedTickets.reduce((total, item) => total + item.quantity, 0);
  const total = selectedTickets.reduce(
    (amount, { ticket, quantity }) => amount + ticket.amountInr * quantity,
    0,
  );
  const firstSelected = selectedTickets[0];
  const maxQuantityFor = (target: (typeof tickets)[number]) => {
    const otherGuests = selectedTickets.reduce(
      (count, { ticket, quantity }) =>
        ticket.id === target.id ? count : count + ticket.memberCount * quantity,
      0,
    );
    return Math.max(0, Math.floor((capacity - otherGuests) / Math.max(1, target.memberCount)));
  };
  const changeTicketQuantity = (target: (typeof tickets)[number], delta: number) => {
    setTicketQuantities((current) => {
      if (!open) return current;
      const currentQuantity = current[target.id] ?? 0;
      const otherGuests = tickets.reduce(
        (count, ticket) =>
          ticket.id === target.id ? count : count + (current[ticket.id] ?? 0) * ticket.memberCount,
        0,
      );
      const maxQuantity = Math.max(
        0,
        Math.floor((capacity - otherGuests) / Math.max(1, target.memberCount)),
      );
      const nextQuantity = Math.min(maxQuantity, Math.max(0, currentQuantity + delta));
      const next = { ...current };
      if (nextQuantity === 0) delete next[target.id];
      else next[target.id] = nextQuantity;
      return next;
    });
  };
  const ready =
    open && (!tickets.length || (selectedTickets.length > 0 && selectedGuests <= capacity));
  const starting = tickets.length
    ? Math.min(...tickets.map((item) => item.amountInr))
    : eventFeeInr(event);
  const [name, ...subtitle] = event.title.split(/\s+[-–—]\s+/);
  const org = event.organization;
  const maps = meetupMapsUrl(event);
  const timing = localTimes(event);
  const eventUrl = "https://community.trizenventures.com/events/" + event.slug;
  const share = "https://wa.me/?text=" + encodeURIComponent(event.title + " " + eventUrl);
  const { faqs, takeaways } = getEventPageContent(event);
  const upload =
    event.slug === "casa-goa-new-year-rooftop-experience-2026" ? undefined : event.coverImage;
  return (
    <article className="casa-event">
      <div className="casa-wrap">
        <nav aria-label="Breadcrumb" className="casa-back">
          <Link to="/events">← All events</Link>
        </nav>
        <header className="casa-intro">
          <div>
            <div className="casa-art">
              <img
                className="casa-poster"
                src={art.poster}
                width="900"
                height="900"
                fetchPriority="high"
                alt={event.title + " poster"}
              />
              {upload && failedUpload !== upload && (
                <img
                  className="casa-upload"
                  data-ready={loadedUpload === upload}
                  src={upload}
                  width="900"
                  height="900"
                  alt=""
                  onLoad={() => setLoadedUpload(upload)}
                  onError={() => setFailedUpload(upload)}
                  ref={(node) => {
                    if (node?.complete) {
                      if (node.naturalWidth) setLoadedUpload(upload);
                      else setFailedUpload(upload);
                    }
                  }}
                />
              )}
            </div>
            {org?.slug && (
              <Link className="casa-host" to="/communities/$slug" params={{ slug: org.slug }}>
                {org.slug === "trizen-ventures" ? (
                  <img src={mark} alt="" width="40" height="40" />
                ) : null}{" "}
                Hosted by {org.name} ↗
              </Link>
            )}
          </div>
          <div>
            <span className="casa-badge">
              {open ? "Bookings open" : meetupStatusLabel(event)}
              {typeof event.seats === "number" && " · " + event.seats + " guests max"}
            </span>
            <h1>{name}</h1>
            {subtitle.length > 0 && <p className="casa-tag">{subtitle.join(" – ")}</p>}
            <div className="casa-fact">
              <CalendarDays aria-hidden="true" />
              <div>
                <strong>{meetupDateLabel(event)}</strong>
                <br />
                {timing
                  ? timing.start + " – " + timing.end + " IST (" + timing.next + ")"
                  : event.time}
              </div>
            </div>
            <a className="casa-fact" href={maps} target="_blank" rel="noreferrer">
              <MapPin aria-hidden="true" />
              <div>
                <strong>{event.venue}</strong>
                <br />
                {[event.area, event.city].filter(Boolean).join(", ")} ↗
              </div>
            </a>
            <div className="casa-box">
              <div className="casa-cost">
                <span>
                  {tickets.some((item) => item.memberCount === 1) ? "Individual passes" : "Passes"}
                </span>
                <b>From {money(starting)}</b>
              </div>
              {open ? (
                <a
                  className="casa-pill purple"
                  href="#passes"
                  onClick={() =>
                    document.getElementById("passes")?.scrollIntoView({
                      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
                        ? "auto"
                        : "smooth",
                      block: "start",
                    })
                  }
                >
                  Choose passes ↓
                </a>
              ) : (
                <p>{meetupStatusLabel(event)}</p>
              )}
            </div>
            <div className="casa-quick">
              <EventShareBar meetup={event} eventUrl={eventUrl} />
              <a href={maps} target="_blank" rel="noreferrer">
                Directions ↗
              </a>
            </div>
            <section className="casa-story">
              <h2>About the night</h2>
              <p>{event.blurb}</p>
            </section>
          </div>
        </header>
        <section>
          <h2>
            Goa vibes, <i>Hyderabad skies.</i>
          </h2>
          <figure>
            <div className="casa-gallery">
              {[
                [art.night, "Friends dancing under rooftop lights"],
                [art.guitar, "Acoustic guitar"],
                [art.sunset, "Tropical rooftop at sunset"],
              ].map(([src, alt]) => (
                <div key={src}>
                  <img src={src} alt={alt} width="800" height="540" loading="lazy" />
                </div>
              ))}
            </div>
            <figcaption>Illustrative artwork and photography.</figcaption>
          </figure>
        </section>
        <section className="casa-includes">
          <img
            src={art.concert}
            alt="Illustration of a live set under purple lights"
            loading="lazy"
            width="800"
            height="540"
          />
          <div>
            <small>Included with every pass</small>
            <h2>
              One rooftop, <i>one last dance.</i>
            </h2>
            {takeaways?.items.map((item) => (
              <div key={item.title}>
                <h3>{item.title}</h3>
                <p>
                  {item.body}
                  {/food and drinks/i.test(item.title) &&
                    " Check alcoholic drink inclusions with the organizer."}
                </p>
              </div>
            ))}
          </div>
        </section>
        {timing && (
          <section className="casa-timeline" aria-label="Event schedule in Hyderabad local time">
            <div>
              <b>{timing.start}</b>
              {timing.day} · Start
            </div>
            <div>
              <b>Midnight</b>Hello, {timing.year}!
            </div>
            <div>
              <b>{timing.end}</b>
              {timing.next} · Finish
            </div>
          </section>
        )}
        <section id="passes" className="casa-passes">
          <span id="register" />
          <h2>
            Choose your <i>passes.</i>
          </h2>
          <p className="casa-pass-instructions">
            Select any combination of pass types and set the quantity for each.
          </p>
          {tickets.length > 0 && (
            <fieldset>
              <legend className="sr-only">Select one or more passes</legend>
              {tickets.map((ticket) => {
                const quantity = ticketQuantities[ticket.id] ?? 0;
                const maxQuantity = maxQuantityFor(ticket);
                return (
                  <div className="casa-pass-option" key={ticket.id}>
                    <div className="casa-pass-option-copy">
                      <strong>{ticket.label}</strong>
                      <small>
                        {money(ticket.amountInr)} · {ticket.memberCount}{" "}
                        {ticket.memberCount === 1 ? "guest" : "guests"} per pass
                      </small>
                    </div>
                    <div className="casa-ticket-quantity">
                      <div role="group" aria-label={`${ticket.label} quantity`}>
                        <button
                          type="button"
                          aria-label={`Remove one ${ticket.label}`}
                          disabled={quantity === 0}
                          onClick={() => changeTicketQuantity(ticket, -1)}
                        >
                          −
                        </button>
                        <output aria-live="polite">{quantity}</output>
                        <button
                          type="button"
                          aria-label={`Add one ${ticket.label}`}
                          disabled={!open || quantity >= maxQuantity}
                          onClick={() => changeTicketQuantity(ticket, 1)}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </fieldset>
          )}
          <div className="casa-cost">
            <output aria-live="polite">
              {selectedTickets.length
                ? `${selectedCount} ${selectedCount === 1 ? "ticket" : "tickets"} · ${selectedGuests} ${
                    selectedGuests === 1 ? "guest" : "guests"
                  } · ${money(total)}`
                : open && tickets.length
                  ? "Select one or more passes to book"
                  : meetupStatusLabel(event)}
            </output>
            <RsvpButton
              event={event}
              ticketId={firstSelected?.ticket.id}
              quantity={firstSelected?.quantity}
              ticketItems={ticketItems}
              disabled={!ready}
              className="casa-pill purple"
            >
              Book Now ↗
            </RsvpButton>
          </div>
        </section>
        <section className="casa-venue">
          <div>
            <small>Venue{event.area && " · " + event.area}</small>
            <h2>{event.venue}</h2>
            <p>
              {event.address || [event.venue, event.area, event.city].filter(Boolean).join(", ")}
            </p>
            <p>Check seating, parking and accessibility with the venue before booking.</p>
            <a className="casa-pill gold" href={maps} target="_blank" rel="noreferrer">
              Get directions ↗
            </a>
          </div>
          <iframe
            src={meetupMapsEmbedUrl(event)}
            title={"Map of " + event.venue}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </section>
        <section className="casa-prep">
          <h2>
            Plan your <i>night.</i>
          </h2>
          <div>
            <h3>Before you book</h3>
            <p>
              Confirm age limits, entry requirements and drink inclusions with the organizer. Refund
              requests are reviewed individually.
            </p>
            <Link to="/contact">Contact Trizen ↗</Link>
          </div>
          <div>
            <h3>After you book</h3>
            <p>
              Check your email for confirmation after payment verification. Save your venue
              instructions and plan your ride home
              {timing ? " for " + timing.end + " on " + timing.next : ""}.
            </p>
          </div>
        </section>
        {event.hosts?.length || event.guestFounder || event.speakers?.length ? (
          <section>
            <h2>Meet the people</h2>
            {event.hosts?.map((host) => (
              <p key={host.name}>
                <a href={host.linkedin} target="_blank" rel="noreferrer">
                  {host.name} ↗
                </a>{" "}
                · {host.role} {host.startup}
              </p>
            ))}
            {event.guestFounder && (
              <p>
                <strong>{event.guestFounder.name}</strong> · {event.guestFounder.bio}
              </p>
            )}
            {event.speakers?.map((speaker) => (
              <p key={speaker.name}>
                <strong>{speaker.name}</strong> · {speaker.role} {speaker.org} {speaker.bio}{" "}
                {speaker.linkedin && (
                  <a href={speaker.linkedin} target="_blank" rel="noreferrer">
                    LinkedIn ↗
                  </a>
                )}{" "}
                {speaker.website && (
                  <a href={speaker.website} target="_blank" rel="noreferrer">
                    Website ↗
                  </a>
                )}
              </p>
            ))}
          </section>
        ) : null}
        <section className="casa-faq">
          <h2>
            Before you <i>go.</i>
          </h2>
          <EventFaqItems items={faqs ?? []} name="event-faq" />
        </section>
        <section className="casa-invite">
          <h2>
            Send it to <i>the group chat.</i>
          </h2>
          <p>
            {name} · {meetupDateLabel(event)} · {event.venue}
          </p>
          <a className="casa-pill" href={share} target="_blank" rel="noreferrer">
            Share on WhatsApp ↗
          </a>
          {open && (
            <a className="casa-pill purple" href="#passes">
              View passes ↑
            </a>
          )}
        </section>
      </div>
      {open && (
        <div className="casa-mobile">
          <span>
            {selectedCount ? `${selectedCount} passes` : "Passes from"}{" "}
            <b>{money(selectedCount ? total : starting)}</b>
          </span>
          {selectedTickets.length > 0 ? (
            <RsvpButton
              event={event}
              ticketId={firstSelected.ticket.id}
              quantity={firstSelected.quantity}
              ticketItems={ticketItems}
              disabled={!ready}
              className="casa-pill purple"
            >
              Book Now ↗
            </RsvpButton>
          ) : (
            <a className="casa-pill purple" href="#passes">
              Choose passes ↓
            </a>
          )}
        </div>
      )}
    </article>
  );
}
