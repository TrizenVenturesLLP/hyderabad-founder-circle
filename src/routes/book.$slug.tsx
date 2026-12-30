import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { BookingForm } from "@/components/rsvp/BookingForm";
import { getMeetupBySlug, isRsvpOpen, type TicketItemSelection } from "@/lib/events";
import { z } from "zod";

const ticketItemsSchema = z
  .array(
    z.object({
      ticketId: z.string().min(1),
      quantity: z.number().int().positive().max(1000),
    }),
  )
  .min(1)
  .max(25)
  .refine((items) => new Set(items.map((item) => item.ticketId)).size === items.length);

export const Route = createFileRoute("/book/$slug")({
  validateSearch: (
    search,
  ): {
    ticket?: string;
    quantity?: number;
    ticketItems?: TicketItemSelection[];
  } => {
    const quantity = Number(search.quantity);
    const ticketItemsResult =
      search.ticketItems === undefined
        ? undefined
        : ticketItemsSchema.safeParse(search.ticketItems);
    if (ticketItemsResult && !ticketItemsResult.success) {
      throw new Error(
        "Selected ticket quantities are invalid. Return to the event page and choose your passes again.",
      );
    }
    return {
      ...(typeof search.ticket === "string" ? { ticket: search.ticket } : {}),
      ...(Number.isInteger(quantity) && quantity > 0 ? { quantity } : {}),
      ...(ticketItemsResult?.success ? { ticketItems: ticketItemsResult.data } : {}),
    };
  },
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
  const { ticket, quantity, ticketItems } = Route.useSearch();
  return (
    <BookingForm
      key={event.slug}
      event={event}
      initialTicketId={ticket}
      initialQuantity={quantity}
      initialTicketItems={ticketItems}
    />
  );
}
