import { Link } from "@tanstack/react-router";
import { isMeetupCompleted, type Meetup } from "@/lib/events";
import { hackathonRegistrationHref } from "@/lib/hackathons";

export function HackathonRegistrationAction({ event }: { event: Meetup }) {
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
    <Link to="/hackathon/register" className="hackathon-button is-primary btn-primary">
      Register
    </Link>
  ) : (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="hackathon-button is-primary btn-primary"
    >
      Register
    </a>
  );
}
