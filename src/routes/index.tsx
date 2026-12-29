import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  CalendarPlus,
  ClipboardList,
  Clock3,
  MapPin,
  Megaphone,
  Network,
  Radio,
  Sparkles,
  Users,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { EventCard } from "@/components/EventCard";
import { useInView } from "@/hooks/use-in-view";
import { cn } from "@/lib/utils";
import { buildCommunityCards } from "@/lib/communities";
import {
  getEventOrganizations,
  getMeetups,
  isMeetupCompleted,
  isRsvpOpen,
  meetupDateLabel,
  meetupShortDateLabel,
  type Meetup,
} from "@/lib/events";

export const Route = createFileRoute("/")({
  loader: async () => {
    const [meetups, organizations] = await Promise.all([getMeetups(), getEventOrganizations()]);
    const upcoming = meetups.filter((m) => !isMeetupCompleted(m));
    const featured = (upcoming.length > 0 ? upcoming : meetups).slice(0, 6);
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

const scrollRevealOpts = {
  once: true,
  threshold: 0.2,
  rootMargin: "0px 0px -12% 0px",
} as const;

const eventTypes = [
  {
    title: "Startup & Founder Meetups",
    desc: "Peer conversations for people building companies.",
    Icon: Sparkles,
  },
  {
    title: "Networking Events",
    desc: "Meet collaborators, mentors, and local professionals.",
    Icon: Network,
  },
  {
    title: "Technology Events",
    desc: "Talks and sessions around products, AI, and builders.",
    Icon: Radio,
  },
  {
    title: "Workshops",
    desc: "Hands-on learning with practical takeaways.",
    Icon: Wrench,
  },
  {
    title: "Business Events",
    desc: "Growth, operations, and operator-focused sessions.",
    Icon: ClipboardList,
  },
  {
    title: "Community Gatherings",
    desc: "Experiences that bring local communities together.",
    Icon: Users,
  },
];

const attendeeSteps = [
  {
    step: "01",
    title: "Discover",
    body: "Find events that match your interests.",
  },
  {
    step: "02",
    title: "Register",
    body: "Choose your event and complete your registration.",
  },
  {
    step: "03",
    title: "Attend",
    body: "Get your confirmation and event details.",
  },
];

const whyPoints = [
  {
    title: "Many communities, one place",
    body: "Founder meetups, workshops, music nights, and more — without hopping between separate sites.",
  },
  {
    title: "No attendee account",
    body: "Register per event with your details and confirmation. No public signup required to browse or book.",
  },
  {
    title: "Built for organizers too",
    body: "Communities can host listings, take registrations, and manage payments from one dashboard.",
  },
];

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
];

function HeroEventFact({
  Icon,
  label,
  value,
  className,
}: {
  Icon: LucideIcon;
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div className={cn("flex items-start gap-3", className)}>
      <Icon
        className="mt-0.5 size-4 shrink-0 text-[var(--brand-accent)]"
        strokeWidth={1.75}
        aria-hidden
      />
      <div className="min-w-0">
        <dt className="text-[11.5px] font-medium text-[var(--color-text-muted)]">{label}</dt>
        <dd className="mt-0.5 font-medium text-foreground">{value}</dd>
      </div>
    </div>
  );
}

function SectionLabel({ children }: { children: string }) {
  return (
    <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--brand-accent)]">
      {children}
    </p>
  );
}

function HeroSection({ event }: { event: Meetup | null }) {
  return (
    <section
      id="hero"
      className="relative overflow-hidden border-b border-[var(--color-border)] bg-[var(--color-background)]"
    >
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden
        style={{
          background:
            "radial-gradient(ellipse 80% 55% at 85% 10%, color-mix(in oklab, var(--brand-accent) 14%, transparent) 0%, transparent 55%), radial-gradient(ellipse 50% 40% at 0% 100%, color-mix(in oklab, var(--brand-primary) 8%, transparent) 0%, transparent 50%)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.32] [mask-image:linear-gradient(to_bottom,black,transparent_78%)]"
        aria-hidden
        style={{
          backgroundImage:
            "linear-gradient(to right, color-mix(in oklab, var(--color-border) 55%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in oklab, var(--color-border) 55%, transparent) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
        }}
      />

      <div className="page-container relative grid min-h-[calc(100svh-68px)] items-center gap-7 py-10 md:min-h-[calc(100svh-72px)] md:gap-8 md:py-12 lg:grid-cols-12 lg:gap-10 lg:py-14">
        <div className="lg:col-span-6">
          <p className="hero-reveal inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-white/80 px-3 py-1 text-[12px] font-medium text-[var(--color-text-secondary)] shadow-[var(--shadow-small)] backdrop-blur-sm">
            <Megaphone className="size-3.5 text-[var(--brand-accent)]" />
            Event hosting platform · Hyderabad-first
          </p>
          <h1
            className="hero-reveal hero-reveal-delay-1 mt-4 max-w-[14ch] font-semibold leading-[1.06] tracking-[-0.03em] text-foreground"
            style={{
              fontFamily: "var(--font-brand)",
              fontSize: "clamp(1.9rem, 4.6vw, 2.85rem)",
            }}
          >
            Discover events that bring people together.
          </h1>
          <p className="hero-reveal hero-reveal-delay-2 mt-3 max-w-[34rem] text-[14px] leading-relaxed text-[var(--color-text-secondary)] md:text-[15px]">
            Find meetups, workshops, networking events, and experiences happening in Hyderabad — all
            in one place.
          </p>
          <div className="hero-reveal hero-reveal-delay-3 mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              to="/events"
              className="btn-primary group/cta inline-flex !min-h-11 items-center justify-center gap-2 !rounded-full px-5 text-[14px] font-medium"
            >
              Explore Events
              <ArrowRight className="btn-arrow size-4" strokeWidth={1.75} />
            </Link>
          </div>
          <p className="hero-reveal hero-reveal-delay-4 mt-3 text-[12.5px] text-[var(--color-text-muted)]">
            Free and paid events from communities across Hyderabad.
          </p>
        </div>

        {event ? (
          <div className="hero-card-reveal hero-reveal-delay-2 lg:col-span-6 lg:border-l lg:border-[var(--color-border)] lg:pl-10">
            <p className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.08em] text-[var(--brand-accent)] uppercase">
              {!isMeetupCompleted(event) ? (
                <span className="relative flex size-2" aria-hidden>
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-[var(--brand-accent)] opacity-60" />
                  <span className="relative inline-flex size-2 rounded-full bg-[var(--brand-accent)]" />
                </span>
              ) : null}
              {isMeetupCompleted(event) ? "Latest event" : "Upcoming event"}
              {event.organization?.name ? (
                <span className="font-medium text-[var(--color-text-muted)] normal-case tracking-normal">
                  · by {event.organization.name}
                </span>
              ) : null}
            </p>
            <h2 className="mt-2.5 font-display text-[clamp(1.4rem,2.5vw,1.9rem)] leading-[1.12] tracking-[-0.025em] text-foreground">
              {event.title}
            </h2>
            {event.blurb ? (
              <p className="mt-2.5 max-w-[46ch] text-[13.5px] leading-relaxed text-[var(--color-text-secondary)]">
                {event.blurb}
              </p>
            ) : null}

            <dl className="mt-5 grid gap-3 text-[13px] sm:grid-cols-2">
              <HeroEventFact Icon={CalendarDays} label="Date" value={meetupShortDateLabel(event)} />
              {event.time ? <HeroEventFact Icon={Clock3} label="Time" value={event.time} /> : null}
              <HeroEventFact
                Icon={MapPin}
                label="Venue"
                value={[event.venue, event.area || event.city].filter(Boolean).join(", ")}
                className="sm:col-span-2"
              />
            </dl>

            <Link
              to="/events/$slug"
              params={{ slug: event.slug }}
              className="group/cta mt-5 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[var(--brand-accent)] hover:underline"
            >
              {isRsvpOpen(event) ? "Register now" : "View event details"}
              <ArrowRight className="btn-arrow size-4" strokeWidth={1.75} />
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  );
}

function DiscoverySection({ events }: { events: Meetup[] }) {
  const { ref, inView } = useInView<HTMLElement>(scrollRevealOpts);

  return (
    <section
      ref={ref}
      id="discover"
      className="py-9 md:py-12 border-b border-[var(--color-border)] bg-[var(--color-surface)]"
    >
      <div className="page-container">
        <div
          className={cn(
            "reveal-up flex flex-col gap-3 md:flex-row md:items-end md:justify-between md:gap-6",
            inView && "is-visible",
          )}
        >
          <div className="max-w-2xl">
            <SectionLabel>Upcoming events</SectionLabel>
            <h2 className="mt-2.5 font-display text-[clamp(1.4rem,2.3vw,1.8rem)] leading-[1.12] tracking-[-0.03em] text-foreground">
              Happening in Hyderabad
            </h2>
            <p className="mt-2 max-w-[42ch] text-[13.5px] leading-relaxed text-[var(--color-text-secondary)]">
              Register in minutes — open events from communities on the platform.
            </p>
          </div>
          <Link
            to="/events"
            className="btn-secondary group/cta inline-flex gap-2 !min-h-10 !rounded-full !text-[13.5px] self-start md:self-auto"
          >
            Explore All Events
            <ArrowRight className="btn-arrow size-4" strokeWidth={1.75} />
          </Link>
        </div>

        {events.length > 0 ? (
          <ul
            className={cn(
              "stagger-in mt-6 flex list-none gap-3.5 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] sm:grid sm:grid-cols-2 sm:overflow-visible sm:pb-0 sm:[&::-webkit-scrollbar]:hidden xl:grid-cols-3 [&::-webkit-scrollbar]:hidden",
              inView && "is-visible",
            )}
          >
            {events.map((meetup) => (
              <li key={meetup.slug} className="w-[min(80vw,290px)] shrink-0 sm:w-auto sm:shrink">
                <EventCard meetup={meetup} size="compact" />
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-6 border border-[var(--color-border)] bg-[var(--color-background)] px-5 py-8 text-center">
            <p className="font-display text-[1rem] text-foreground">No upcoming events right now</p>
            <p className="mx-auto mt-2 max-w-md text-[14px] text-[var(--color-text-secondary)]">
              Check the events page for past sessions, or apply to host the next one.
            </p>
            <Link to="/events" className="btn-primary mt-5 !rounded-full">
              Go to Events
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

function EventTypesSection() {
  const { ref, inView } = useInView<HTMLElement>(scrollRevealOpts);

  return (
    <section
      ref={ref}
      id="event-types"
      className="py-9 md:py-12 border-t border-[var(--color-border)]"
    >
      <div className="page-container">
        <div className={cn("reveal-up mx-auto max-w-2xl text-center", inView && "is-visible")}>
          <SectionLabel>What kind of events?</SectionLabel>
          <h2 className="mt-2.5 font-display text-[clamp(1.4rem,2.3vw,1.8rem)] leading-[1.12] tracking-[-0.03em] text-foreground">
            Something for everyone
          </h2>
        </div>

        <ul
          className={cn(
            "stagger-in mt-6 grid list-none gap-3 sm:grid-cols-2 lg:grid-cols-3",
            inView && "is-visible",
          )}
        >
          {eventTypes.map(({ title, desc, Icon }) => (
            <li
              key={title}
              className="group border border-[var(--color-border)] bg-[var(--color-surface)] p-4 transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-1 hover:border-[var(--color-border-strong)] hover:shadow-[0_12px_28px_-18px_rgba(15,23,42,0.22)]"
            >
              <span className="inline-flex size-8 items-center justify-center bg-[var(--brand-accent-soft)] text-[var(--brand-accent)] transition-colors duration-300 group-hover:bg-[var(--brand-accent)] group-hover:text-white">
                <Icon className="size-4" strokeWidth={1.75} aria-hidden />
              </span>
              <h3 className="mt-3 font-display text-[0.95rem] tracking-tight text-foreground">
                {title}
              </h3>
              <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--color-text-secondary)]">
                {desc}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function CommunitiesSection({
  organizations,
  events,
}: {
  organizations: { id: string; name: string; slug: string }[];
  events: Meetup[];
}) {
  const { ref, inView } = useInView<HTMLElement>(scrollRevealOpts);

  const communities = useMemo(
    () => buildCommunityCards(organizations, events),
    [organizations, events],
  );

  if (communities.length === 0) return null;

  return (
    <section ref={ref} id="communities" className="py-9 md:py-12">
      <div className="page-container">
        <div
          className={cn(
            "reveal-up flex flex-col gap-3 md:flex-row md:items-end md:justify-between",
            inView && "is-visible",
          )}
        >
          <div className="max-w-xl">
            <SectionLabel>Communities</SectionLabel>
            <h2 className="mt-2.5 font-display text-[clamp(1.4rem,2.3vw,1.8rem)] leading-[1.12] tracking-[-0.03em] text-foreground">
              Communities &amp; organizers
            </h2>
            <p className="mt-2 max-w-[44ch] text-[13.5px] leading-relaxed text-[var(--color-text-secondary)]">
              Browse events by the communities hosting on Trizen Community.
            </p>
          </div>
          <Link
            to="/communities"
            className="group/cta inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--brand-accent)] hover:underline"
          >
            View all
            <ArrowRight className="btn-arrow size-3.5" strokeWidth={1.75} />
          </Link>
        </div>

        <ul
          className={cn(
            "stagger-in mt-6 grid list-none gap-3.5 sm:grid-cols-2 lg:grid-cols-3",
            inView && "is-visible",
          )}
        >
          {communities.slice(0, 6).map((org) => (
            <li key={org.slug}>
              <Link
                to="/communities/$slug"
                params={{ slug: org.slug }}
                className="group flex h-full flex-col overflow-hidden border border-[var(--color-border)] bg-[var(--color-surface)] transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-1 hover:border-[var(--color-border-strong)] hover:shadow-[0_12px_28px_-18px_rgba(15,23,42,0.22)]"
              >
                <div className="relative aspect-[16/9] overflow-hidden bg-[var(--color-background-alt)]">
                  <img
                    src={org.cover}
                    alt=""
                    className={cn(
                      "size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]",
                      org.coverObject,
                    )}
                    loading="lazy"
                    aria-hidden
                  />
                  <div
                    className="absolute inset-0 bg-[linear-gradient(to_top,rgba(8,10,24,0.55)_0%,transparent_50%)]"
                    aria-hidden
                  />
                </div>
                <div className="flex flex-1 flex-col p-3.5 md:p-4">
                  <h3 className="font-display text-[0.98rem] tracking-tight text-foreground transition-colors group-hover:text-[var(--brand-accent)]">
                    {org.name}
                  </h3>
                  <p className="mt-1 text-[12.5px] text-[var(--color-text-secondary)]">
                    {org.eventCount === 0
                      ? "No events listed yet"
                      : org.upcomingCount > 0
                        ? `${org.upcomingCount} upcoming · ${org.eventCount} total`
                        : `${org.eventCount} past event${org.eventCount === 1 ? "" : "s"}`}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--brand-accent)]">
                    View community
                    <ArrowRight
                      className="size-3.5 transition-transform group-hover:translate-x-0.5"
                      strokeWidth={1.75}
                    />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function AttendeeStepsSection() {
  const { ref, inView } = useInView<HTMLElement>(scrollRevealOpts);

  return (
    <section
      ref={ref}
      id="how-attendees"
      className="py-9 md:py-12 border-y border-[var(--color-border)] bg-[var(--color-background-alt)]"
    >
      <div className="page-container">
        <div
          className={cn(
            "reveal-up grid gap-6 lg:grid-cols-12 lg:items-start lg:gap-10",
            inView && "is-visible",
          )}
        >
          <div className="lg:col-span-4">
            <SectionLabel>How Trizen Community works</SectionLabel>
            <h2 className="mt-2.5 max-w-[14ch] font-display text-[clamp(1.4rem,2.3vw,1.8rem)] leading-[1.12] tracking-[-0.03em] text-foreground">
              From discovery to attendance
            </h2>
            <p className="mt-2 max-w-[34ch] text-[13.5px] leading-relaxed text-[var(--color-text-secondary)]">
              Three steps. No account required — register per event and show up.
            </p>
          </div>

          <ol
            className={cn(
              "stagger-in relative grid list-none gap-5 lg:col-span-8 lg:grid-cols-3 lg:gap-0",
              inView && "is-visible",
            )}
          >
            <div
              className={cn(
                "steps-progress pointer-events-none absolute top-4 right-4 left-4 hidden lg:block",
                inView && "is-visible",
              )}
              aria-hidden
            >
              <div className="steps-progress-fill" />
            </div>
            {attendeeSteps.map((item, index) => (
              <li
                key={item.step}
                className={cn(
                  "relative pt-0 lg:px-5",
                  index === 0 && "lg:pl-0",
                  index === attendeeSteps.length - 1 && "lg:pr-0",
                )}
              >
                <span className="relative z-[1] inline-flex size-8 items-center justify-center border border-[var(--color-border)] bg-[var(--color-background-alt)] font-display text-[0.85rem] font-semibold tabular-nums text-[var(--brand-accent)]">
                  {item.step}
                </span>
                <h3 className="mt-3 font-display text-[1rem] tracking-tight text-foreground">
                  {item.title}
                </h3>
                <p className="mt-1.5 max-w-[28ch] text-[13px] leading-relaxed text-[var(--color-text-secondary)]">
                  {item.body}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function HostCtaSection() {
  const { ref, inView } = useInView<HTMLElement>(scrollRevealOpts);

  return (
    <section ref={ref} id="host" className="py-9 md:py-12 border-y border-[var(--color-border)]">
      <div className="page-container">
        <div
          className={cn(
            "reveal-up grid gap-6 overflow-hidden border border-[var(--color-border)] bg-[var(--color-surface)] lg:grid-cols-12 lg:gap-0",
            inView && "is-visible",
          )}
        >
          <div className="flex flex-col justify-center p-5 md:p-7 lg:col-span-7 lg:p-8">
            <SectionLabel>For organizers</SectionLabel>
            <h2 className="mt-2.5 max-w-[18ch] font-display text-[clamp(1.4rem,2.3vw,1.8rem)] leading-[1.12] tracking-[-0.03em] text-foreground">
              Host your community’s next event here.
            </h2>
            <p className="mt-2 max-w-[42ch] text-[13.5px] leading-relaxed text-[var(--color-text-secondary)]">
              Publish a listing, take registrations and payments, and keep attendees informed —
              without standing up a separate site.
            </p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                to="/host"
                className="btn-primary group/cta inline-flex gap-2 !min-h-10 !rounded-full !text-[13.5px]"
              >
                <CalendarPlus className="size-4" strokeWidth={1.75} aria-hidden />
                Host an Event
                <ArrowRight className="btn-arrow size-4" strokeWidth={1.75} />
              </Link>
              <Link
                to="/org-login"
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--brand-accent)] hover:underline"
              >
                Organizer login
                <ArrowRight className="size-3.5" strokeWidth={1.75} />
              </Link>
            </div>
          </div>
          <ul
            className={cn(
              "stagger-in divide-y divide-[var(--color-border)] border-t border-[var(--color-border)] bg-[var(--color-background-alt)] lg:col-span-5 lg:border-t-0 lg:border-l",
              inView && "is-visible",
            )}
          >
            {whyPoints.map((item) => (
              <li key={item.title} className="px-5 py-4 md:px-6">
                <h3 className="text-[13.5px] font-semibold tracking-tight text-foreground">
                  {item.title}
                </h3>
                <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--color-text-secondary)]">
                  {item.body}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function FaqSection() {
  const { ref, inView } = useInView<HTMLElement>(scrollRevealOpts);
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section ref={ref} id="faq" className="py-9 md:py-12 bg-[var(--color-background-alt)]">
      <div className="page-container">
        <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-12 lg:gap-10">
          <div className={cn("reveal-left lg:col-span-4", inView && "is-visible")}>
            <SectionLabel>FAQ</SectionLabel>
            <h2 className="mt-2.5 font-display text-[clamp(1.4rem,2.3vw,1.8rem)] tracking-tight text-foreground">
              Questions, answered
            </h2>
            <p className="mt-2 max-w-[30ch] text-[13px] leading-relaxed text-[var(--color-text-secondary)]">
              Straight answers about finding and registering for events.
            </p>
          </div>
          <div className={cn("stagger-in-fast lg:col-span-8", inView && "is-visible")}>
            {faqs.map((item, i) => {
              const open = openIndex === i;
              return (
                <div key={item.q} className="border-t border-[var(--color-border)] last:border-b">
                  <button
                    type="button"
                    aria-expanded={open}
                    className="flex w-full items-center justify-between gap-4 py-3.5 text-left transition-colors hover:text-[var(--brand-accent)]"
                    onClick={() => setOpenIndex(open ? null : i)}
                  >
                    <span className="font-display text-[0.95rem] tracking-tight text-foreground">
                      {item.q}
                    </span>
                    <span
                      className={cn(
                        "shrink-0 text-[1.2rem] leading-none text-[var(--brand-accent)] transition-transform duration-200",
                        open && "rotate-45",
                      )}
                      aria-hidden
                    >
                      +
                    </span>
                  </button>
                  <div
                    className={cn(
                      "grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                      open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                    )}
                  >
                    <div className="overflow-hidden">
                      <p className="pb-3.5 pr-8 text-[13px] leading-[1.65] text-[var(--color-text-secondary)]">
                        {item.a}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

function FinalCtaSection() {
  const { ref, inView } = useInView<HTMLElement>(scrollRevealOpts);

  return (
    <section ref={ref} className="border-t border-[var(--color-border)] bg-[var(--brand-primary)]">
      <div className="page-container py-10 md:py-12">
        <div className={cn("reveal-up mx-auto max-w-2xl text-center", inView && "is-visible")}>
          <h2 className="mx-auto max-w-[16ch] font-display text-[clamp(1.55rem,3vw,2.1rem)] leading-[1.1] tracking-[-0.03em] text-white">
            Find your next event.
          </h2>
          <p className="mx-auto mt-3 max-w-md text-[14px] leading-[1.6] text-white/75">
            Browse what&apos;s happening in Hyderabad and register for an experience worth showing
            up for.
          </p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to="/events"
              className="group/cta inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-white px-5 text-[14px] font-medium text-[var(--brand-primary)] transition-opacity hover:opacity-90"
            >
              Explore Events
              <ArrowRight className="btn-arrow size-4" strokeWidth={1.75} />
            </Link>
            <Link
              to="/host"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/30 px-5 text-[14px] font-medium text-white transition-colors hover:bg-white/10"
            >
              <CalendarPlus className="size-4" strokeWidth={1.75} aria-hidden />
              Host an Event
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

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

function Home() {
  const { upcoming, meetups, organizations } = Route.useLoaderData();
  const heroEvent = useMemo(() => {
    const byDate = (m: Meetup) => m.endDateISO || m.dateISO;
    const next = meetups
      .filter((m) => !isMeetupCompleted(m))
      .sort((a, b) => a.dateISO.localeCompare(b.dateISO))[0];
    return next ?? [...meetups].sort((a, b) => byDate(b).localeCompare(byDate(a)))[0] ?? null;
  }, [meetups]);

  return (
    <div className="relative bg-[var(--color-background)] pb-24 md:pb-0">
      <HeroSection event={heroEvent} />
      <DiscoverySection events={upcoming} />
      <CommunitiesSection organizations={organizations} events={meetups} />
      <AttendeeStepsSection />
      <EventTypesSection />
      <HostCtaSection />
      <FaqSection />
      <FinalCtaSection />
      <StickyExploreBar />
    </div>
  );
}
