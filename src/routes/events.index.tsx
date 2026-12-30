import { useEffect, useMemo, useState } from "react";
import { createFileRoute, useRouterState } from "@tanstack/react-router";
import { Search, SlidersHorizontal, X } from "lucide-react";
import {
  EventsMarketplaceHeader,
  EventsOrganizerCta,
  FeaturedEventSpotlight,
  MarketplaceEventCard,
  PreviousExperiencesGallery,
} from "@/components/EventsMarketplaceSections";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { getMeetups, getEventOrganizations, type Meetup, isMeetupCompleted } from "@/lib/events";
import "@/discovery.css";

export const Route = createFileRoute("/events/")({
  loader: async () => {
    const [meetups, organizations] = await Promise.all([getMeetups(), getEventOrganizations()]);
    return { meetups, organizations };
  },
  head: () => {
    const siteUrl = "https://community.trizenventures.com";
    const title = "Events — Trizen Community";
    const desc =
      "Browse upcoming and past community events in Hyderabad. Register per event; no public signup is required.";
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:url", content: `${siteUrl}/events` },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: desc },
      ],
      links: [{ rel: "canonical", href: `${siteUrl}/events` }],
    };
  },
  pendingComponent: EventsLoading,
  component: EventsIndex,
});

const filters = ["Upcoming", "Past", "All"] as const;
type Filter = (typeof filters)[number];
type EventCategory = "all" | "jam" | "general";

const categoryOptions: { id: EventCategory; label: string }[] = [
  { id: "all", label: "All Events" },
  { id: "jam", label: "Live Music" },
  { id: "general", label: "Community Events" },
];

function EventsLoading() {
  return (
    <main className="discovery-page events-page events-market-page" aria-busy="true">
      <div className="discover-wrap events-market-header-skeleton">
        <span />
        <span />
        <span />
      </div>
      <div className="discover-wrap events-market-search-skeleton" />
      <section className="discover-wrap events-market-results-skeleton">
        <div className="events-market-skeleton-sidebar" />
        <div className="events-market-skeleton-list">
          {[0, 1, 2].map((item) => (
            <div className="events-market-skeleton-card" key={item}>
              <span />
              <div>
                <i />
                <i />
                <i />
                <i />
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

function EventFilterControls({
  organizations,
  orgFilter,
  onOrgChange,
  onClear,
  selectId,
}: {
  organizations: { id: string; slug: string; name: string }[];
  orgFilter: string;
  onOrgChange: (value: string) => void;
  onClear: () => void;
  selectId: string;
}) {
  return (
    <>
      <div className="events-market-filter-heading">
        <h3>Organizers</h3>
        {orgFilter !== "all" ? (
          <button type="button" onClick={onClear}>
            Clear
          </button>
        ) : null}
      </div>
      {organizations.length > 0 ? (
        <div className="events-market-filter-group">
          <label htmlFor={selectId}>Community</label>
          <select
            id={selectId}
            value={orgFilter}
            onChange={(event) => onOrgChange(event.target.value)}
          >
            <option value="all">All organizers</option>
            {organizations.map((organization) => (
              <option key={organization.id} value={organization.slug}>
                {organization.name}
              </option>
            ))}
          </select>
        </div>
      ) : (
        <p className="events-market-filter-hint">No organizers are available right now.</p>
      )}
    </>
  );
}

function EventsIndex() {
  const { meetups, organizations } = Route.useLoaderData();
  const searchStr = useRouterState({
    select: (state) => state.location.searchStr,
  });
  const organizationFromSearch = useMemo(() => {
    const value = new URLSearchParams(searchStr).get("organization");
    return value?.trim() || undefined;
  }, [searchStr]);
  const [filter, setFilter] = useState<Filter>("Upcoming");
  const [orgFilter, setOrgFilter] = useState<string>(organizationFromSearch || "all");
  const [category, setCategory] = useState<EventCategory>("all");
  const [query, setQuery] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    setOrgFilter(organizationFromSearch || "all");
  }, [organizationFromSearch]);

  function updateOrgFilter(next: string) {
    setOrgFilter(next);
    const url = next === "all" ? "/events" : `/events?organization=${encodeURIComponent(next)}`;
    window.history.replaceState(window.history.state, "", url);
  }

  const matchingMeetups = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    return meetups.filter((meetup) => {
      if (orgFilter !== "all" && meetup.organization?.slug !== orgFilter) return false;
      if (category !== "all" && meetup.category !== category) return false;
      if (!normalizedQuery) return true;
      const searchable = [
        meetup.title,
        meetup.blurb,
        meetup.venue,
        meetup.area,
        meetup.city,
        meetup.organization?.name,
      ]
        .filter(Boolean)
        .join(" ")
        .toLocaleLowerCase();
      return searchable.includes(normalizedQuery);
    });
  }, [category, meetups, orgFilter, query]);

  const panels = useMemo(() => {
    const sortedAsc = [...matchingMeetups].sort((a, b) => a.dateISO.localeCompare(b.dateISO));
    const upcoming = sortedAsc.filter((meetup) => !isMeetupCompleted(meetup));
    const past = sortedAsc
      .filter((meetup) => isMeetupCompleted(meetup))
      .sort((a, b) => b.dateISO.localeCompare(a.dateISO));

    return {
      Upcoming: upcoming,
      Past: past,
      All: sortedAsc,
    } satisfies Record<Filter, Meetup[]>;
  }, [matchingMeetups]);

  const items = panels[filter];
  const featuredEvent =
    filter === "Past" ? undefined : items.find((meetup) => !isMeetupCompleted(meetup));
  const pastGalleryEvents = filter === "Upcoming" ? panels.Past : [];
  const hasActiveFilters = orgFilter !== "all" || category !== "all" || query.trim().length > 0;
  const countLabel =
    items.length === 0
      ? "0 events"
      : `${items.length} ${filter === "All" ? "" : filter.toLowerCase() + " "}event${
          items.length === 1 ? "" : "s"
        }`;

  function clearFilters() {
    setFilter("Upcoming");
    setCategory("all");
    setQuery("");
    updateOrgFilter("all");
  }

  function showPastEvents() {
    setFilter("Past");
    document.getElementById("events-results")?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "start",
    });
  }

  const noUpcomingEvents =
    filter === "Upcoming" && panels.Upcoming.length === 0 && !hasActiveFilters;
  const emptyTitle = noUpcomingEvents
    ? "Nothing on the calendar just yet."
    : filter === "Past" && items.length === 0 && !hasActiveFilters
      ? "No previous events yet."
      : "No matching events.";
  const emptyDescription = noUpcomingEvents
    ? "New experiences are coming soon. Explore our previous events in the meantime."
    : "Try changing your filters to discover more experiences.";

  return (
    <main className="discovery-page events-page events-market-page">
      <EventsMarketplaceHeader />

      <section className="discover-wrap events-market-search-section" aria-label="Search events">
        <div className="events-market-searchbar">
          <Search size={20} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search events, experiences, organizers..."
            aria-label="Search events, experiences, and organizers"
          />
          {query ? (
            <button
              type="button"
              className="events-market-clear-search"
              onClick={() => setQuery("")}
            >
              <X size={17} aria-hidden="true" />
              <span className="sr-only">Clear search</span>
            </button>
          ) : null}
          <button
            type="button"
            className="events-market-filter-trigger"
            onClick={() => setFiltersOpen(true)}
            aria-label="Choose an organizer"
          >
            <SlidersHorizontal size={19} aria-hidden="true" />
          </button>
        </div>
        <div className="events-market-categories" aria-label="Filter by event category">
          {categoryOptions.map((option) => (
            <button
              key={option.id}
              type="button"
              aria-pressed={category === option.id}
              className={category === option.id ? "is-active" : ""}
              onClick={() => setCategory(option.id)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </section>

      {featuredEvent ? (
        <section
          className="discover-wrap events-market-featured-section"
          aria-label="Featured event"
        >
          <FeaturedEventSpotlight event={featuredEvent} />
        </section>
      ) : null}

      <section
        id="events-results"
        className="discover-wrap events-market-results"
        aria-live="polite"
      >
        <aside className="events-market-sidebar" aria-label="Event filters">
          <EventFilterControls
            organizations={organizations}
            orgFilter={orgFilter}
            onOrgChange={updateOrgFilter}
            onClear={() => updateOrgFilter("all")}
            selectId="events-organizer-filter-desktop"
          />
        </aside>

        <div className="events-market-results-content">
          <div className="events-market-results-heading">
            <div>
              <span className="events-market-eyebrow">Find your next plan</span>
              <h2>Discover events.</h2>
            </div>
            <p>{countLabel}</p>
          </div>

          <div className="events-market-tabs" role="tablist" aria-label="Event status">
            {filters.map((item) => (
              <button
                key={item}
                type="button"
                role="tab"
                id={`events-status-${item.toLowerCase()}`}
                aria-controls="events-result-panel"
                aria-selected={filter === item}
                className={filter === item ? "is-active" : ""}
                onClick={() => setFilter(item)}
              >
                {item === "All" ? "All Events" : item === "Past" ? "Past Events" : "Upcoming"}
                <span>{panels[item].length}</span>
              </button>
            ))}
          </div>

          <div
            id="events-result-panel"
            role="tabpanel"
            aria-labelledby={`events-status-${filter.toLowerCase()}`}
          >
            {items.length > 0 ? (
              <div className="events-market-card-list">
                {items.map((event) => (
                  <MarketplaceEventCard event={event} key={event.slug} />
                ))}
              </div>
            ) : (
              <div className="events-market-empty">
                <h3>{emptyTitle}</h3>
                <p>{emptyDescription}</p>
                {noUpcomingEvents && panels.Past.length > 0 ? (
                  <button type="button" onClick={showPastEvents}>
                    Explore Past Events
                  </button>
                ) : hasActiveFilters ? (
                  <button type="button" onClick={clearFilters}>
                    Clear Filters
                  </button>
                ) : null}
              </div>
            )}
          </div>
        </div>
      </section>

      {filter === "Upcoming" ? <PreviousExperiencesGallery events={pastGalleryEvents} /> : null}
      <EventsOrganizerCta />

      <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
        <SheetContent side="bottom" className="events-market-filter-sheet">
          <SheetHeader>
            <SheetTitle>Organizers</SheetTitle>
            <SheetDescription>Choose a community to see its events.</SheetDescription>
          </SheetHeader>
          <EventFilterControls
            organizations={organizations}
            orgFilter={orgFilter}
            onOrgChange={updateOrgFilter}
            onClear={() => updateOrgFilter("all")}
            selectId="events-organizer-filter-mobile"
          />
          <SheetFooter>
            <button
              type="button"
              className="events-market-show-results"
              onClick={() => setFiltersOpen(false)}
            >
              Show {items.length} {items.length === 1 ? "event" : "events"}
            </button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </main>
  );
}
