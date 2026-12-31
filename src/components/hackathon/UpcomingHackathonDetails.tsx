import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  Clock3,
  MapPin,
  Trophy,
  Users,
  Code2,
  Presentation,
} from "lucide-react";
import type { Meetup } from "@/lib/events";
import { meetupDateLabel, meetupStatusLabel } from "@/lib/events";
import { HackathonDomains } from "./HackathonDomains";
import { HackathonRegistrationAction } from "./HackathonRegistrationAction";
import { hackathonPosterForEvent } from "@/lib/hackathons";

export function UpcomingHackathonDetails({ event }: { event: Meetup }) {
  const content = event.hackathonContent!;
  const poster = hackathonPosterForEvent(event);
  const prize = `₹${content.prizePoolInr.toLocaleString("en-IN")}`;
  return (
    <main className="mrdu-detail-page niat-detail-page">
      <div className="page-container py-5">
        <Link to="/hackathon" className="inline-flex min-h-11 items-center gap-2 text-sm">
          <ArrowLeft size={16} />
          All hackathons
        </Link>
      </div>
      <section className="mrdu-hero border-b border-(--color-border)">
        <div className="page-container">
          <div className="niat-host-bar">
            <span>Trizen Community presents</span>
            <span className="mrdu-event-status">{meetupStatusLabel(event)}</span>
          </div>
          <div className="niat-hero-grid">
            <div>
              <p className="mrdu-eyebrow">AI & Emerging Technology Hackathon</p>
              <h1 className="mt-5">{event.title}</h1>
              <p className="mrdu-tagline">{content.theme}</p>
              <p className="niat-intro">
                Build a functional prototype, solve a real-world challenge and present your ideas.
                Two days of practical learning and teamwork, conducted by Trizen Community for
                NxtWave – NIAT.
              </p>
              <dl className="niat-facts">
                <div>
                  <dt>
                    <CalendarDays size={16} />
                    Dates
                  </dt>
                  <dd>{meetupDateLabel(event)}</dd>
                </div>
                <div>
                  <dt>
                    <Clock3 size={16} />
                    Daily timings
                  </dt>
                  <dd>{event.time}</dd>
                </div>
                <div>
                  <dt>
                    <MapPin size={16} />
                    Venue
                  </dt>
                  <dd>{event.venue}</dd>
                </div>
              </dl>
              <div className="niat-actions">
                <HackathonRegistrationAction event={event} />
                <a
                  className="btn-primary inline-flex items-center justify-center gap-2"
                  href="#domains"
                >
                  Explore {content.domains.length} domains{" "}
                  <ArrowUpRight size={15} aria-hidden="true" />
                </a>
                <a
                  className="btn-secondary inline-flex items-center justify-center"
                  href="#schedule"
                >
                  View schedule
                </a>
              </div>
            </div>
            {poster ? (
              <a
                href={poster}
                target="_blank"
                rel="noopener noreferrer"
                className="niat-poster-frame block overflow-hidden rounded-3xl border border-purple-950 bg-purple-950 p-2"
                aria-label={`View ${event.title} poster full size`}
              >
                <img
                  src={poster}
                  alt={`${event.title} — From AI Users to AI Builders. Two-day AI and emerging technology hackathon with a ₹20,000 prize pool.`}
                  className="niat-poster-image rounded-2xl"
                  fetchPriority="high"
                  onError={(event) => {
                    const image = event.currentTarget;
                    if (image.dataset.fallback) return;
                    image.dataset.fallback = "true";
                    image.src = "/trzn-niat-2027-poster.png";
                    image.closest("a")?.setAttribute("href", image.src);
                  }}
                />
              </a>
            ) : (
              <aside className="niat-event-art" aria-label="Event highlights">
                <span className="mrdu-section-label">From AI users to AI builders</span>
                <span className="niat-code" aria-hidden="true">
                  &#123; AI &#125;
                </span>
                <p className="niat-art-title">
                  Your ideas.
                  <br />
                  <em>Built for impact.</em>
                </p>
                <div className="niat-prize">
                  <Trophy size={28} />
                  <div>
                    <span>Prize pool</span>
                    <strong>{prize}</strong>
                  </div>
                </div>
                <p>2 days · 9 AM – 5 PM daily</p>
              </aside>
            )}
          </div>
        </div>
      </section>
      <nav className="mrdu-section-nav" aria-label="Hackathon sections">
        <div className="page-container">
          <a href="#overview">Overview</a>
          <a href="#domains">Competition tracks</a>
          <a href="#schedule">Schedule</a>
          <a href="#perks">Perks</a>
          <a href="#organizers">Organizers</a>
          <a href="#event-info">Participation & venue</a>
        </div>
      </nav>
      <section id="overview" className="mrdu-overview page-container">
        <div>
          <p className="mrdu-section-label">The challenge</p>
          <h2>
            Start with an idea.
            <br />
            <em>Build something real.</em>
          </h2>
          <p>
            Collaborate in teams to develop practical solutions with AI and emerging technologies.
            All teams build on Day 1; the top {content.finalistTeams} teams advance to live
            demonstrations and final evaluation on Day 2.
          </p>
        </div>
        <dl className="mrdu-summary">
          <div>
            <dt>Prize pool</dt>
            <dd>{prize}</dd>
          </div>
          <div>
            <dt>Competition tracks</dt>
            <dd>{content.domains.length} domains</dd>
          </div>
          <div>
            <dt>Team size</dt>
            <dd>Up to {content.maxTeamSize}</dd>
          </div>
          <div>
            <dt>Finalists</dt>
            <dd>Top {content.finalistTeams} teams</dd>
          </div>
        </dl>
      </section>
      <HackathonDomains
        domains={content.domains.map((domain) => ({
          ...domain,
          shortName: domain.name,
          tagline: "",
        }))}
      />
      <section id="schedule" className="niat-schedule page-container">
        <p className="mrdu-section-label">The programme</p>
        <h2>
          Two days.
          <br />
          <em>From prototype to presentation.</em>
        </h2>
        <div className="niat-schedule-grid">
          {content.schedule.map((day, index) => (
            <article key={day.title}>
              <span className="mrdu-section-label">Round {index + 1}</span>
              <h3>{day.title}</h3>
              <p>{day.description}</p>
            </article>
          ))}
        </div>
      </section>
      <section id="perks" className="niat-perks page-container" aria-labelledby="niat-perks-title">
        <p className="mrdu-section-label">The experience</p>
        <h2 id="niat-perks-title">
          Build, collaborate <em>and showcase.</em>
        </h2>
        <div className="niat-perks-grid">
          {content.perks?.map((perk, index) => {
            const Icon = [Trophy, Code2, Users, Presentation][index] || Code2;
            return (
              <article
                key={perk.title}
                className={`niat-perk-card${index === 0 ? " niat-perk-card--prize" : ""}`}
              >
                <span className="niat-perk-icon">
                  <Icon size={22} strokeWidth={1.75} aria-hidden="true" />
                </span>
                <h3>{perk.title}</h3>
                <p>{perk.description}</p>
              </article>
            );
          })}
        </div>
      </section>
      <section id="organizers" className="niat-organizers" aria-labelledby="niat-organizers-title">
        <div className="page-container niat-organizers-layout">
          <div>
            <p className="mrdu-section-label">People behind the event</p>
            <h2 id="niat-organizers-title">
              Brought <em>together by.</em>
            </h2>
          </div>
          <div className="niat-organizer-list">
            {content.organizers?.map((organizer) => (
              <article key={organizer.name} className="niat-organizer">
                <span className="niat-organizer-mark" aria-hidden="true">
                  {organizer.name
                    .split(/\s+/)
                    .filter((word) => /^[A-Za-z]/.test(word))
                    .slice(0, 2)
                    .map((word) => word[0])
                    .join("")}
                </span>
                <div>
                  <h3>{organizer.name}</h3>
                  <p>{organizer.role}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section id="event-info" className="niat-info">
        <div className="page-container">
          <p className="mrdu-section-label">Plan your participation</p>
          <h2>
            Bring your team.
            <br />
            <em>We’ll share the next steps.</em>
          </h2>
          <div className="niat-info-grid">
            <article>
              <Users />
              <h3>Who can participate?</h3>
              <p>
                {content.eligibility}. Teams may have up to {content.maxTeamSize} members, including
                the team lead.
              </p>
              <p>
                Initially planned for {event.seats} students, with capacity up to{" "}
                {content.potentialCapacity}, subject to venue capacity, infrastructure and
                operational arrangements.
              </p>
            </article>
            <article>
              <MapPin />
              <h3>{event.venue}</h3>
              <p>
                The venue is being finalized. Campus and arrival details will be announced once
                confirmed.
              </p>
              <p>{content.duration}. This is a daytime event with sessions on both days.</p>
            </article>
          </div>
        </div>
      </section>
    </main>
  );
}
