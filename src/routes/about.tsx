import { createFileRoute } from "@tanstack/react-router";
import AboutPage from "@/components/about/AboutPage";

export const Route = createFileRoute("/about")({
  head: () => {
    const siteUrl = "https://community.trizenventures.com";
    const title = "About — Trizen Community";
    const description =
      "A home for Hyderabad's communities, local organizers and people looking for their next great experience.";

    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:url", content: `${siteUrl}/about` },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
      ],
      links: [{ rel: "canonical", href: `${siteUrl}/about` }],
    };
  },
  component: AboutPage,
});
