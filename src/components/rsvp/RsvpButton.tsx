import { useNavigate } from "@tanstack/react-router";
import { type ButtonHTMLAttributes } from "react";
import { CheckCircle2, Hourglass } from "lucide-react";
import type { Meetup, TicketItemSelection } from "@/lib/events";
import { isMeetupCompleted, isRsvpOpen } from "@/lib/events";
import { useDefaultBookingEvent } from "@/components/rsvp/rsvp-context";
import { cn } from "@/lib/utils";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  event?: Meetup;
  ticketId?: string;
  quantity?: number;
  ticketItems?: TicketItemSelection[];
};

export function RsvpButton({
  event,
  className,
  children,
  onClick,
  ticketId,
  quantity,
  ticketItems,
  ...props
}: Props) {
  const defaultEvent = useDefaultBookingEvent();
  const navigate = useNavigate();
  const target = event ?? defaultEvent;
  const closed = !isRsvpOpen(target);

  if (closed) {
    const completed = Boolean(event && isMeetupCompleted(event));
    const label = completed ? "Completed" : "Coming soon";
    const Icon = completed ? CheckCircle2 : Hourglass;
    return (
      <button
        type="button"
        disabled
        className={cn(
          className,
          "cursor-not-allowed gap-1.5 opacity-70 shadow-none hover:opacity-70",
        )}
        {...props}
      >
        <Icon className="size-3.5 shrink-0" strokeWidth={1.75} aria-hidden />
        {label}
      </button>
    );
  }

  return (
    <button
      type="button"
      className={cn(className)}
      onClick={(e) => {
        onClick?.(e);
        void navigate({
          to: "/book/$slug",
          params: { slug: target.slug },
          search: { ticket: ticketId, quantity, ticketItems },
        });
      }}
      {...props}
    >
      {children ?? "Register / RSVP"}
    </button>
  );
}
