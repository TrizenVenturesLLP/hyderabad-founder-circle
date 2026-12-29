import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { BookingForm } from "@/components/rsvp/BookingForm";
import { getMeetupBySlug, isRsvpOpen } from "@/lib/events";

export const Route = createFileRoute("/book/$slug")({
  validateSearch: (search): { ticket?: string } =>
    typeof search.ticket === "string" ? { ticket: search.ticket } : {},
  loader: async ({ params }) => {
    const event = await getMeetupBySlug(params.slug);
    if (!event) throw notFound();
    if (!isRsvpOpen(event)) throw redirect({ to: "/events/$slug", params });
    return event;
  },
  component: BookingPage,
});

function BookingPage() {
  const event = Route.useLoaderData();
  const { ticket } = Route.useSearch();
  return <BookingForm key={event.slug} event={event} initialTicketId={ticket} />;
}
