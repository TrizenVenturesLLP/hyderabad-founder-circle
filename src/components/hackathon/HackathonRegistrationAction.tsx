import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Ticket } from "lucide-react";
import { isMeetupCompleted, type Meetup } from "@/lib/events";
import { hackathonRegistrationHref } from "@/lib/hackathons";

export function HackathonRegistrationAction({ event }: { event: Meetup }) {
  const registrationPath = `/hackathon/register?event=${encodeURIComponent(event.slug)}`;
  const href = hackathonRegistrationHref(event);
  if (isMeetupCompleted(event) || !href) {
    return (
      <button
        type="button"
        disabled
        className="hackathon-button btn-secondary disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isMeetupCompleted(event) ? "Completed" : "Coming Soon"}
      </button>
    );
  }
  return href.startsWith("/") ? (
    <Link to={registrationPath} className="hackathon-button is-primary btn-primary">
      <Ticket size={15} aria-hidden="true" /> Register <ArrowUpRight size={15} aria-hidden="true" />
    </Link>
  ) : (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="hackathon-button is-primary btn-primary"
    >
      <Ticket size={15} aria-hidden="true" /> Register <ArrowUpRight size={15} aria-hidden="true" />
    </a>
  );
}
