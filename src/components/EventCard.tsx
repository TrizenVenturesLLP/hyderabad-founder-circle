import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Hourglass,
  MapPin,
  Ticket,
} from "lucide-react";
import { RsvpButton } from "@/components/rsvp/RsvpButton";
import {
  DATE_TBC_LABEL,
  isHackathonEvent,
  isMeetupCompleted,
  isMeetupDateConfirmed,
  isRsvpOpen,
  meetupCoverImage,
  meetupCoverObjectClass,
  meetupDateLabel,
  meetupStatusLabel,
  type Meetup,
} from "@/lib/events";
import { cn } from "@/lib/utils";
import { webpVariantForImage } from "@/lib/seo-images";

function statusMeta(meetup: Meetup) {
  if (isRsvpOpen(meetup)) {
    return {
      label: "Open",
      tone: "bg-[var(--brand-accent)] text-white",
      Icon: Ticket,
    };
  }
  if (isMeetupCompleted(meetup)) {
    return {
      label: meetupStatusLabel(meetup),
      tone: "bg-black/55 text-white",
      Icon: CheckCircle2,
    };
  }
  return {
    label: meetupStatusLabel(meetup),
    tone: "bg-black/55 text-white",
    Icon: Hourglass,
  };
}

export function EventCard({
  meetup,
  className,
  size = "default",
}: {
  meetup: Meetup;
  className?: string;
  size?: "default" | "compact";
}) {
  const compact = size === "compact";
  const buttonSize = compact
    ? "min-h-9! text-[12.5px]! rounded-xl!"
    : "min-h-10! text-[13px]! rounded-xl!";
  const confirmed = isMeetupDateConfirmed(meetup);
  const day = confirmed ? new Date(meetup.dateISO + "T12:00:00") : null;
  const endDay =
    confirmed && meetup.endDateISO && meetup.endDateISO !== meetup.dateISO
      ? new Date(meetup.endDateISO + "T12:00:00")
      : null;
  const monthOf = (date: Date) =>
    date.toLocaleDateString("en-IN", { month: "short" }).toUpperCase();
  const weekday = day?.toLocaleDateString("en-IN", { weekday: "short" });
  const dayRange = day
    ? !endDay
      ? `${day.getDate()} ${monthOf(day)}`
      : endDay.getMonth() === day.getMonth()
        ? `${day.getDate()}–${endDay.getDate()} ${monthOf(day)}`
        : `${day.getDate()} ${monthOf(day)} – ${endDay.getDate()} ${monthOf(endDay)}`
    : "";
  const { label, tone, Icon } = statusMeta(meetup);
  const cover = meetupCoverImage(meetup);
  const open = isRsvpOpen(meetup);
  const hackathon = isHackathonEvent(meetup);

  return (
    <article
      className={cn(
        "group flex h-full flex-col overflow-hidden border border-(--color-border) bg-(--color-surface) shadow-[0_1px_0_rgba(15,23,42,0.03)] transition-[border-color,box-shadow,transform] duration-300 ease-out hover:-translate-y-1 hover:border-(--color-border-strong) hover:shadow-[0_12px_28px_-18px_rgba(15,23,42,0.28)]",
        className,
      )}
    >
      <Link
        to="/events/$slug"
        params={{ slug: meetup.slug }}
        className={cn(
          "relative block overflow-hidden bg-(--color-background-alt)",
          compact ? "aspect-16/10 event-card-compact-art" : "aspect-4/3",
        )}
      >
        <picture className="absolute inset-0">
          {webpVariantForImage(cover) ? (
            <source type="image/webp" srcSet={webpVariantForImage(cover)} />
          ) : null}
          <img
            src={cover}
            alt=""
            width={800}
            height={600}
            loading="lazy"
            decoding="async"
            className={cn(
              "size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]",
              meetupCoverObjectClass(meetup),
            )}
            aria-hidden
          />
        </picture>
        <div
          className="absolute inset-0 bg-[linear-gradient(to_top,rgba(8,10,24,0.72)_0%,rgba(8,10,24,0.15)_42%,transparent_68%)]"
          aria-hidden
        />

        <span
          className={cn(
            "absolute left-3 top-3 inline-flex items-center gap-1 px-2 py-1 text-[10px] font-semibold tracking-[0.06em]",
            tone,
          )}
        >
          <Icon className="size-3" strokeWidth={2} aria-hidden />
          {label}
        </span>
        {meetup.category === "jam" ? (
          <span className="absolute right-3 top-3 rounded-md bg-white/90 px-2 py-1 text-[10px] font-bold tracking-[0.06em] text-[var(--brand-primary)]">
            JAM
          </span>
        ) : null}

        <div
          className={cn(
            compact ? "event-card-compact-copy" : "absolute inset-x-0 bottom-0 p-3.5 md:p-4",
          )}
        >
          {meetup.organization?.name ? (
            <p
              className={cn(
                "font-medium tracking-[0.04em] text-white/75",
                compact ? "text-[10.5px]" : "text-[11px]",
              )}
            >
              {meetup.organization.name}
            </p>
          ) : null}
          <h3
            id={`event-card-${meetup.slug}`}
            className={cn(
              "mt-1 line-clamp-2 font-display leading-snug tracking-tight text-white",
              compact ? "text-[0.95rem]" : "text-[1.05rem] md:text-[1.12rem]",
            )}
          >
            {meetup.title}
          </h3>
          <p
            className={cn(
              "font-medium text-white/85",
              compact ? "mt-1 text-[11.5px]" : "mt-1.5 text-[12px]",
            )}
          >
            {confirmed ? `${weekday} · ${dayRange}` : DATE_TBC_LABEL}
          </p>
        </div>
      </Link>

      <div
        className={cn(
          "flex flex-1 flex-col",
          compact ? "gap-2.5 p-3" : "gap-3 p-4 md:px-4 md:pb-4 md:pt-3.5",
        )}
      >
        <div
          className={cn(
            "text-(--color-text-secondary)",
            compact ? "space-y-1 text-[12.5px]" : "space-y-1.5 text-[13px]",
          )}
        >
          <p className="inline-flex min-w-0 items-center gap-1.5">
            <Clock className="size-3.5 shrink-0 text-brand-accent" strokeWidth={1.75} aria-hidden />
            <span className="truncate">{meetup.time}</span>
          </p>
          <p className="inline-flex min-w-0 items-center gap-1.5">
            <MapPin
              className="size-3.5 shrink-0 text-brand-accent"
              strokeWidth={1.75}
              aria-hidden
            />
            <span className="line-clamp-1">
              {meetup.venue}
              {meetup.area ? ` · ${meetup.area}` : `, ${meetup.city}`}
            </span>
          </p>
        </div>

        <div className="mt-auto flex items-center gap-2 pt-1">
          <Link
            to="/events/$slug"
            params={{ slug: meetup.slug }}
            className={cn(
              "btn-secondary group/details min-w-0 flex-1 justify-center gap-1.5 px-3!",
              buttonSize,
              !open && !hackathon && "flex-none",
            )}
          >
            {open ? "Details" : "View event"}
            <ArrowRight
              className="size-3.5 transition-transform duration-200 group-hover/details:translate-x-0.5"
              strokeWidth={1.75}
              aria-hidden
            />
          </Link>
          {open && hackathon ? (
            <Link
              to="/hackathon/register"
              search={{ event: meetup.slug }}
              className={cn("btn-primary min-w-0 flex-1 justify-center gap-1.5 px-3!", buttonSize)}
            >
              <Ticket className="size-3.5" strokeWidth={1.75} aria-hidden />
              Register
            </Link>
          ) : open ? (
            <RsvpButton
              event={meetup}
              className={cn("btn-primary min-w-0 flex-1 justify-center gap-1.5 px-3!", buttonSize)}
            >
              <CalendarCheck className="size-3.5" strokeWidth={1.75} aria-hidden />
              {meetup.slug === "casa-goa-new-year-rooftop-experience-2026"
                ? "Book Tickets"
                : "RSVP"}
            </RsvpButton>
          ) : hackathon ? (
            <button
              type="button"
              disabled
              className={cn(
                "btn-secondary min-w-0 flex-1 justify-center px-3! disabled:cursor-not-allowed disabled:opacity-70",
                buttonSize,
              )}
            >
              {isMeetupCompleted(meetup) ? "Completed" : "Coming Soon"}
            </button>
          ) : null}
        </div>

        <p className="sr-only">{meetupDateLabel(meetup)}</p>
      </div>
    </article>
  );
}
