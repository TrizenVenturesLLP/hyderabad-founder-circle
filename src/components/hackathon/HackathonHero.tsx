import mrduPoster from "@/assets/poster.jpg";
import {
  ArrowRight,
  CalendarDays,
  Clock3,
  Flame,
  GraduationCap,
  MapPin,
  Music2,
  Store,
  Trophy,
  Users,
  Utensils,
  Zap,
} from "lucide-react";
import type { HackathonDetails } from "@/lib/hackathon";
import { MallaReddyEmblem } from "@/components/hackathon/MallaReddyEmblem";
import { Link } from "@tanstack/react-router";
import { useInView } from "@/hooks/use-in-view";
import { cn } from "@/lib/utils";

interface HackathonHeroProps {
  details: HackathonDetails;
  registrationOpen?: boolean;
  registrationStatus?: "Completed" | "Coming Soon";
}

const scrollRevealOpts = {
  once: true,
  threshold: 0.12,
  rootMargin: "0px 0px -8% 0px",
} as const;

const experienceHighlights = [
  {
    title: "Stipend Based Internship",
    description: "Startup hiring tracks",
    Icon: GraduationCap,
  },
  { title: "Cultural Night", description: "Live entertainment", Icon: Music2 },
  { title: "Innovation Stalls", description: "Demo & sponsor booths", Icon: Store },
  { title: "Bonfire", description: "Founder discussions", Icon: Flame },
  { title: "Food Provided", description: "Meals & Red Bull drinks", Icon: Utensils },
];

export function HackathonHero({
  details,
  registrationOpen = true,
  registrationStatus = "Coming Soon",
}: HackathonHeroProps) {
  const {
    university,
    accreditation,
    school,
    department,
    title,
    durationBadge,
    tagline,
    motto,
    blurb,
    prizePool,
    venue,
    partners,
  } = details;

  const facts = [
    { label: "Dates", value: venue.dateLabel, Icon: CalendarDays },
    { label: "Venue", value: venue.name, Icon: MapPin },
    { label: "Team size", value: venue.teamSize, Icon: Users },
  ];
  const perksReveal = useInView<HTMLDivElement>(scrollRevealOpts);
  const partnersReveal = useInView<HTMLDivElement>(scrollRevealOpts);

  return (
    <section className="mrdu-hero relative overflow-hidden border-b border-(--color-border) bg-(--color-background)">
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden
        style={{
          background:
            "radial-gradient(ellipse 75% 55% at 85% 5%, color-mix(in oklab, var(--brand-accent) 6%, transparent) 0%, transparent 55%), radial-gradient(ellipse 50% 40% at 0% 100%, color-mix(in oklab, var(--brand-primary) 4%, transparent) 0%, transparent 50%)",
        }}
      />

      <div className="page-container relative">
        <div className="hero-reveal flex flex-col gap-3 border-b border-(--color-border) py-3.5 md:flex-row md:items-center md:justify-between">
          <div className="flex min-w-0 items-center gap-2.5">
            <MallaReddyEmblem className="h-11" />
            <div className="min-w-0">
              <p className="text-[10px] font-semibold tracking-[0.08em] text-(--brand-accent) uppercase">
                {accreditation}
              </p>
              <h2 className="font-display text-sm font-bold text-foreground">{university}</h2>
              <p className="text-xs text-(--color-text-secondary)">
                {school} <span aria-hidden="true">·</span> {department}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <div className="flex items-center gap-2 rounded-md border border-(--color-border) bg-white px-3 py-1.5">
              <Trophy className="size-4 text-amber-500" strokeWidth={1.75} />
              <div>
                <p className="text-[9.5px] font-semibold tracking-[0.06em] text-(--color-text-muted) uppercase">
                  Prize pool
                </p>
                <p className="font-display text-sm leading-tight font-bold text-foreground">
                  {prizePool}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-md border border-(--color-border) bg-white px-3 py-1.5">
              <Clock3 className="size-4 text-(--brand-accent)" strokeWidth={1.75} />
              <div>
                <p className="text-[9.5px] font-semibold tracking-[0.06em] text-(--color-text-muted) uppercase">
                  Duration
                </p>
                <p className="font-display text-sm leading-tight font-bold text-(--brand-accent)">
                  {durationBadge}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid items-center gap-10 py-10 md:py-14 lg:grid-cols-[minmax(0,1fr)_minmax(280px,380px)] lg:gap-16">
          <div>
            <p className="mrdu-eyebrow hero-reveal inline-flex items-center gap-1.5 rounded border border-(--color-border) bg-white px-2 py-0.5 text-[11px] font-medium text-(--color-text-secondary)">
              <Zap className="size-3 text-(--brand-accent)" />
              {motto}
            </p>

            <h1 className="hero-reveal hero-reveal-delay-1 mt-5 max-w-[14ch] text-balance font-display text-4xl leading-[1.02] font-bold tracking-[-0.045em] text-foreground sm:text-5xl lg:text-6xl">
              {title}
            </h1>

            <p className="mrdu-tagline hero-reveal hero-reveal-delay-1 mt-2.5 font-display text-base font-semibold text-(--brand-accent) sm:text-lg">
              {tagline}
            </p>

            <p className="hero-reveal hero-reveal-delay-2 mt-4 max-w-xl text-base leading-7 text-(--color-text-secondary)">
              {blurb}
            </p>

            <dl className="hero-reveal hero-reveal-delay-2 mt-7 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {facts.map(({ label, value, Icon }) => (
                <div
                  key={label}
                  className="min-w-0 rounded-xl border border-(--color-border) bg-white p-4"
                >
                  <dt className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.06em] text-(--color-text-muted) uppercase">
                    <span className="grid size-5 place-items-center rounded bg-(--brand-accent-soft) text-(--brand-accent)">
                      <Icon className="size-3" />
                    </span>
                    {label}
                  </dt>
                  <dd className="mt-1.5 text-[13px] leading-snug font-semibold text-foreground">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="hero-reveal hero-reveal-delay-3 mt-5 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
              {registrationOpen ? (
                <Link
                  to="/hackathon/register"
                  className="btn-primary group/cta inline-flex min-h-12 items-center justify-center gap-2 px-6 text-sm font-semibold"
                >
                  Register for Hackathon
                  <ArrowRight className="size-4 transition-transform group-hover/cta:translate-x-0.5" />
                </Link>
              ) : (
                <button
                  type="button"
                  disabled
                  className="btn-secondary inline-flex min-h-12 items-center justify-center px-6 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {registrationStatus}
                </button>
              )}
              <a
                href="#domains"
                className="btn-secondary inline-flex min-h-12 items-center justify-center px-6 text-sm font-semibold"
              >
                Explore {details.domains.length} domains
              </a>
              <a
                href="#venue"
                className="inline-flex min-h-12 items-center justify-center gap-1.5 px-2 text-sm font-semibold text-(--brand-accent) hover:underline"
              >
                <MapPin className="size-4" /> Venue & campus info
              </a>
            </div>
          </div>

          <div className="mrdu-poster hero-card-reveal hero-reveal-delay-2 relative mx-auto w-full max-w-[380px]">
            <div className="relative overflow-hidden rounded-2xl border border-(--color-border) bg-white p-2 shadow-(--shadow-card)">
              <img
                src={mrduPoster}
                alt={`${title} official event poster`}
                className="block h-auto w-full rounded-md bg-(--brand-primary)"
                loading="eager"
              />
            </div>
          </div>
        </div>

        <div
          id="experience"
          ref={perksReveal.ref}
          className="mrdu-experience border-t border-(--color-border) py-5"
        >
          <p
            className={cn(
              "reveal-fade text-[11px] font-semibold tracking-[0.08em] text-(--brand-accent) uppercase",
              perksReveal.inView && "is-visible",
            )}
          >
            Perks & experience
          </p>
          <div
            className={cn(
              "stagger-in-fast mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5",
              perksReveal.inView && "is-visible",
            )}
          >
            {experienceHighlights.map(({ title: highlightTitle, description, Icon }) => (
              <div
                key={highlightTitle}
                className="group flex items-center gap-2.5 rounded-md border border-(--color-border) bg-white p-2.5 hover:border-(--brand-accent)/30"
              >
                <span className="grid size-7 shrink-0 place-items-center rounded-md bg-(--brand-accent-soft) text-(--brand-accent)">
                  <Icon className="size-3.5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold text-foreground">{highlightTitle}</p>
                  <p className="text-[11.5px] text-(--color-text-secondary)">{description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div ref={partnersReveal.ref} className="pb-6">
          <div
            className={cn(
              "reveal-up rounded-md border border-(--color-border) bg-white px-4 py-3 sm:px-5",
              partnersReveal.inView && "is-visible",
            )}
          >
            <p className="text-center text-[10.5px] font-semibold tracking-[0.08em] text-(--color-text-muted) uppercase">
              In collaboration with
            </p>
            <div
              className="mrdu-partners mt-2.5"
              role="region"
              aria-label="Collaboration partners"
              tabIndex={0}
            >
              <div>
                {[false].map((isDuplicate) => (
                  <ul
                    key={String(isDuplicate)}
                    className="mrdu-partner-list"
                    aria-hidden={isDuplicate || undefined}
                  >
                    {partners.map((partner) => (
                      <li
                        key={partner.name}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded border border-(--color-border) bg-(--color-background-alt) px-3 py-1.5"
                      >
                        <span className="font-display text-xs font-bold whitespace-nowrap text-foreground">
                          {partner.name}
                        </span>
                        {partner.role && (
                          <span className="text-[11px] whitespace-nowrap text-(--color-text-muted)">
                            {partner.role}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
