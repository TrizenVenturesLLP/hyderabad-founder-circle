import type { HackathonDetails } from "./hackathon";
import { POSTER_HACKATHON_DETAILS } from "./hackathon-data";
import { isRsvpOpen, meetupCoverImage, type Meetup } from "./events";

export const AI_HACK_X_MRDU_DETAILS_SLUG = "ai-hack-x-mrdu";

export function hackathonDetailsSlug(event: Pick<Meetup, "slug">) {
  return event.slug === POSTER_HACKATHON_DETAILS.id ? AI_HACK_X_MRDU_DETAILS_SLUG : event.slug;
}

export function matchesHackathonDetailsSlug(event: Pick<Meetup, "slug">, slug: string) {
  return event.slug === slug || hackathonDetailsSlug(event) === slug;
}

export function hackathonDetailsForEvent(
  event: Pick<Meetup, "slug">,
  currentDetails: HackathonDetails,
) {
  return event.slug === POSTER_HACKATHON_DETAILS.id ? currentDetails : null;
}

export function hackathonPosterForEvent(event: Meetup) {
  if (event.coverImage) return event.coverImage;
  if (event.slug === "trzn-niat-2027") return "/trzn-niat-2027-poster.png";
  return event.slug === POSTER_HACKATHON_DETAILS.id ? meetupCoverImage(event) : undefined;
}

export function hackathonRegistrationHref(event: Meetup) {
  if (!isRsvpOpen(event)) return null;
  if (event.slug === POSTER_HACKATHON_DETAILS.id) return "/hackathon/register";
  if (!event.ticketLink) return `/hackathon/register?event=${encodeURIComponent(event.slug)}`;

  try {
    const url = new URL(event.ticketLink);
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}
