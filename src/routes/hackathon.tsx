import { createFileRoute, Outlet, useRouterState } from "@tanstack/react-router";
import {
  HackathonListingPage,
  HackathonLoadingSkeleton,
} from "@/components/hackathon/HackathonListingPage";
import { getMeetups, isHackathonEvent } from "@/lib/events";

const siteUrl = "https://community.trizenventures.com";
const listingUrl = `${siteUrl}/hackathon`;
const listingTitle = "Hackathons — Trizen Community";
const listingDescription =
  "Discover upcoming Trizen Community hackathons and explore completed editions, projects and event details.";

export const Route = createFileRoute("/hackathon")({
  loader: async ({ location }) => {
    if (location.pathname !== "/hackathon" && location.pathname !== "/hackathon/") {
      return { events: [], loadError: null, isListing: false };
    }

    try {
      const events = await getMeetups({ strict: true });
      return { events: events.filter(isHackathonEvent), loadError: null, isListing: true };
    } catch (error) {
      console.error("Could not load hackathon listings:", error);
      return {
        events: [],
        loadError: error instanceof Error ? error.message : "Could not load hackathons.",
        isListing: true,
      };
    }
  },
  pendingComponent: HackathonLoadingSkeleton,
  component: HackathonPublicPage,
  head: ({ loaderData }) =>
    loaderData?.isListing
      ? {
          meta: [
            { title: listingTitle },
            { name: "description", content: listingDescription },
            { name: "robots", content: "index,follow" },
            { property: "og:site_name", content: "Trizen Community" },
            { property: "og:title", content: listingTitle },
            { property: "og:description", content: listingDescription },
            { property: "og:type", content: "website" },
            { property: "og:url", content: listingUrl },
            { property: "og:image", content: `${siteUrl}/og-image.png` },
            { name: "twitter:card", content: "summary_large_image" },
            { name: "twitter:title", content: listingTitle },
            { name: "twitter:description", content: listingDescription },
          ],
          links: [{ rel: "canonical", href: listingUrl }],
        }
      : { meta: [], links: [] },
});

function HackathonPublicPage() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const { events, loadError } = Route.useLoaderData();

  if (pathname !== "/hackathon" && pathname !== "/hackathon/") {
    return <Outlet />;
  }

  return <HackathonListingPage events={events} loadError={loadError} />;
}
