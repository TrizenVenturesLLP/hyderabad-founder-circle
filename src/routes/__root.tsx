import { QueryClient } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { trackPageview } from "../lib/analytics";
import { SiteHeader } from "../components/SiteHeader";
import { SiteFooter } from "../components/SiteFooter";
import { Toaster } from "../components/ui/sonner";
import { links } from "../lib/links";

function NotFoundComponent() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <p className="font-display text-7xl text-foreground">404</p>
        <h1 className="mt-4 text-xl font-semibold text-foreground">Page not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          That page doesn't exist — but our next meetup probably does.
        </p>
        <div className="mt-6 flex justify-center gap-2">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            Go home
          </Link>
          <Link
            to="/events"
            className="inline-flex items-center justify-center rounded-full border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted"
          >
            See events
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-dvh items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">Try again, or head back home.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-full border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => {
    const siteUrl = "https://community.trizenventures.com";
    const ogImage = `${siteUrl}/og-image.png`;
    const phone = links.phoneHref.replace(/^tel:/, "");
    const description =
      "Discover and register for events in Hyderabad — or apply to host your own. Trizen Community is an event hosting platform for communities and organizers.";

    return {
      meta: [
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        { title: "Trizen Community — Event Hosting Platform" },
        { name: "description", content: description },
        { name: "author", content: "Trizen Community" },
        { property: "og:site_name", content: "Trizen Community" },
        { property: "og:type", content: "website" },
        { property: "og:locale", content: "en_IN" },
        { property: "og:url", content: siteUrl },
        {
          property: "og:title",
          content: "Trizen Community — Discover & Host Events in Hyderabad",
        },
        { property: "og:description", content: description },
        { property: "og:image", content: ogImage },
        { property: "og:image:type", content: "image/png" },
        { property: "og:image:width", content: "1200" },
        { property: "og:image:height", content: "1200" },
        {
          property: "og:image:alt",
          content: "Trizen Community — Event hosting platform",
        },
        { name: "twitter:card", content: "summary_large_image" },
        {
          name: "twitter:title",
          content: "Trizen Community — Event Hosting Platform",
        },
        { name: "twitter:description", content: description },
        { name: "twitter:image", content: ogImage },
      ],
      links: [
        { rel: "stylesheet", href: appCss },
        { rel: "icon", type: "image/png", href: "/favicon.png" },
        { rel: "apple-touch-icon", href: "/favicon.png" },
        {
          rel: "sitemap",
          type: "application/xml",
          href: "/sitemap.xml",
        },
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        {
          rel: "preconnect",
          href: "https://fonts.gstatic.com",
          crossOrigin: "anonymous",
        },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@400;500;600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&family=Instrument+Serif:ital@0;1&family=Poppins:wght@500;600;700&display=swap",
        },
      ],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "Organization",
                "@id": `${siteUrl}/#organization`,
                name: "Trizen Community",
                alternateName: "Trizen",
                url: siteUrl,
                description:
                  "Trizen Community helps people find and host local events in Hyderabad, India.",
                logo: {
                  "@type": "ImageObject",
                  url: `${siteUrl}/favicon.png`,
                },
                image: {
                  "@type": "ImageObject",
                  url: ogImage,
                },
                parentOrganization: {
                  "@type": "Organization",
                  name: links.sponsor.name,
                  url: links.sponsor.url,
                },
                sameAs: [links.instagram, links.linkedin, links.twitter],
                email: links.email,
                telephone: phone,
                address: {
                  "@type": "PostalAddress",
                  streetAddress: "Nihal Heights, Janmabhoomi Colony, Chaitanya Enclave, Khajaguda",
                  addressLocality: "Hyderabad",
                  addressRegion: "Telangana",
                  postalCode: "500104",
                  addressCountry: "IN",
                },
                areaServed: {
                  "@type": "City",
                  name: "Hyderabad",
                },
                knowsAbout: [
                  "Community events",
                  "Event discovery",
                  "Event hosting",
                  "Meetups in Hyderabad",
                ],
                contactPoint: {
                  "@type": "ContactPoint",
                  contactType: "customer support",
                  email: links.email,
                  telephone: phone,
                  url: `${siteUrl}/contact`,
                  areaServed: "IN-TG",
                  availableLanguage: "English",
                },
              },
              {
                "@type": "WebSite",
                "@id": `${siteUrl}/#website`,
                name: "Trizen Community",
                url: siteUrl,
                description:
                  "Find meetups, workshops, music events, and other community events in Hyderabad.",
                inLanguage: "en-IN",
                publisher: {
                  "@id": `${siteUrl}/#organization`,
                },
              },
            ],
          }),
        },
      ],
    };
  },
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    // Devtools/tagger inject `data-tsd-source` in development; those attrs can
    // differ between SSR and client (esp. after HMR). Suppress only here.
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body suppressHydrationWarning>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isBookingPage = pathname.startsWith("/book/");
  const communityDesign = !isBookingPage;
  const isAuthShell =
    pathname.startsWith("/admin") ||
    pathname.startsWith("/admin-login") ||
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/jury") ||
    pathname.startsWith("/hackathon/problems/") ||
    pathname === "/hackathon/register" ||
    pathname === "/hackathon/login" ||
    pathname === "/hackathon/set-password";
  useEffect(() => {
    if (
      pathname.startsWith("/admin") ||
      pathname.startsWith("/admin-login") ||
      pathname === "/org-login" ||
      pathname.startsWith("/jury")
    ) {
      return;
    }
    const eventSlug = pathname.startsWith("/events/")
      ? pathname.slice("/events/".length).split("/")[0] || ""
      : "";
    trackPageview(pathname, eventSlug || undefined);
  }, [pathname]);

  if (isAuthShell) {
    return (
      <>
        <Outlet />
        <Toaster />
      </>
    );
  }

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <div className="flex min-h-dvh flex-col overflow-x-clip">
        <SiteHeader
          communityDesign={communityDesign}
          checkoutDesign={isBookingPage}
          hideHostCta={pathname === "/host" || pathname === "/org-login"}
        />
        <main id="main-content" className="min-w-0 flex-1">
          <Outlet />
        </main>
        {!isBookingPage ? (
          <SiteFooter
            communityDesign={communityDesign}
            showCommunityCta={
              pathname !== "/about" &&
              pathname !== "/about/" &&
              pathname !== "/host" &&
              pathname !== "/org-login"
            }
          />
        ) : null}
      </div>
      <Toaster />
    </>
  );
}
