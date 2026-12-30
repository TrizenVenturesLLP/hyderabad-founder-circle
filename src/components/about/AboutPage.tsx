import { Link } from "@tanstack/react-router";
import { ArrowUpRight, CalendarDays, Compass, Mail, MapPin, Phone, UsersRound } from "lucide-react";
import { useInView } from "@/hooks/use-in-view";
import { links } from "@/lib/links";
import trizenMark from "@/assets/trizen-mark.png";
import "./about.css";

const revealOptions = {
  once: true,
  threshold: 0.12,
  rootMargin: "0px 0px -8% 0px",
} as const;

const audiences = [
  {
    id: "attendees",
    eyebrow: "For attendees",
    title: "For attendees.",
    description:
      "Browse events across communities, register in minutes and receive confirmation details — no public account required.",
    image: "/july-2026-1.jpeg",
    alt: "Hyderabad Founders Network members gathered at their July meetup",
    action: "Discover Events",
    href: "/events",
  },
  {
    id: "organizers",
    eyebrow: "For organizers",
    title: "For organizers.",
    description:
      "Host your community's events on one platform. Manage registrations, payments and attendee communication in one place.",
    image: "/september-2026-1.jpg",
    alt: "Hyderabad Founders Network members at a NanoSpace meetup",
    action: "Host an Event",
    href: "/host",
  },
  {
    id: "hyderabad",
    eyebrow: "For Hyderabad",
    title: "For Hyderabad.",
    description:
      "A shared home for founder meetups, music nights, workshops and gatherings — not limited to a single community.",
    image: "/july-2026-4.jpeg",
    alt: "Guest appreciation moment at a Hyderabad Founders Network gathering",
    action: "Explore the community",
    href: "/events",
  },
] as const;

const steps = [
  {
    number: "01",
    title: "Communities publish.",
    description: "Organizers list events with timings, venues, tickets and registration details.",
    Icon: CalendarDays,
    tone: "lavender",
  },
  {
    number: "02",
    title: "People discover.",
    description: "Attendees explore upcoming events by community, date or interest.",
    Icon: Compass,
    tone: "lime",
  },
  {
    number: "03",
    title: "Everyone shows up.",
    description: "Register, confirm and walk into the room with clear event information.",
    Icon: UsersRound,
    tone: "peach",
  },
] as const;

const experiencePhotos = [
  {
    image: "/july-2026-1.jpeg",
    alt: "Hyderabad Founders Network July meetup group photo",
    caption: "Hyderabad Founders Network",
    className: "about-experience-main",
  },
  {
    image: "/september-2026-1.jpg",
    alt: "Hyderabad Founders Network September meetup at NanoSpace",
    caption: "A NanoSpace community meetup",
    className: "about-experience-nanospace",
  },
  {
    image: "/july-2026-3.jpeg",
    alt: "Speaker recognition moment at the July founders meetup",
    caption: "Recognizing the people who share",
    className: "about-experience-speaker",
  },
  {
    image: "/july-2026-4.jpeg",
    alt: "Guest appreciation at Hyderabad Founders Network July",
    caption: "Good people, shared moments",
    className: "about-experience-community",
  },
] as const;

function Eyebrow({ children }: { children: string }) {
  return <p className="about-eyebrow">{children}</p>;
}

function AboutPage() {
  const hero = useInView<HTMLElement>(revealOptions);
  const intro = useInView<HTMLElement>(revealOptions);
  const audience = useInView<HTMLElement>(revealOptions);
  const how = useInView<HTMLElement>(revealOptions);
  const experiences = useInView<HTMLElement>(revealOptions);
  const built = useInView<HTMLElement>(revealOptions);
  const cta = useInView<HTMLElement>(revealOptions);

  return (
    <div className="about-page">
      <section ref={hero.ref} className="about-hero" aria-labelledby="about-title">
        <div className="about-wrap about-hero-grid">
          <div className={`about-hero-copy reveal-up ${hero.inView ? "is-visible" : ""}`}>
            <Eyebrow>Made in Hyderabad. Made for people.</Eyebrow>
            <h1 id="about-title">
              <span>Bringing people</span>
              <em>
                together.
                <svg viewBox="0 0 310 18" aria-hidden="true">
                  <path d="M4 13C86 3 216 3 306 11" />
                </svg>
              </em>
            </h1>
            <p>
              A home for Hyderabad&apos;s communities, local organizers and people looking for their
              next great experience.
            </p>
            <div className="about-hero-actions">
              <Link to="/events" className="about-button about-button-dark">
                Explore Events <ArrowUpRight size={17} aria-hidden="true" />
              </Link>
              <Link to="/host" className="about-button about-button-outline">
                Host an Event <ArrowUpRight size={17} aria-hidden="true" />
              </Link>
            </div>
          </div>
          <figure
            className={`about-hero-photo reveal-up ${hero.inView ? "is-visible" : ""}`}
            style={{ transitionDelay: hero.inView ? "100ms" : undefined }}
          >
            <img
              src="/july-2026-3.jpeg"
              alt="Speaker recognition moment at the July Hyderabad Founders Network meetup"
              width={1600}
              height={1100}
              fetchPriority="high"
              decoding="async"
            />
            <figcaption className="about-photo-sticker">Better together!</figcaption>
            <span className="about-photo-caption">Good people. Shared moments.</span>
          </figure>
        </div>
      </section>

      <section ref={intro.ref} className="about-intro" aria-labelledby="about-intro-title">
        <div
          className={`about-wrap about-intro-grid reveal-up ${intro.inView ? "is-visible" : ""}`}
        >
          <Eyebrow>Trizen Community</Eyebrow>
          <h2 id="about-intro-title">One platform. Endless possibilities.</h2>
          <p>
            Trizen Community helps organizers publish events and people discover and register for
            them — from founder meetups and workshops to music nights and more, all in one place.
          </p>
        </div>
      </section>

      <section ref={audience.ref} className="about-audience" aria-labelledby="about-audience-title">
        <div className="about-wrap">
          <div className={`about-section-heading reveal-up ${audience.inView ? "is-visible" : ""}`}>
            <Eyebrow>01 / Built for you</Eyebrow>
            <h2 id="about-audience-title">Good experiences start with good people.</h2>
          </div>
          <div className="about-audience-grid">
            {audiences.map((item, index) => (
              <article
                key={item.id}
                className={`about-audience-card about-audience-${item.id} reveal-up ${audience.inView ? "is-visible" : ""}`}
                style={{ transitionDelay: audience.inView ? `${index * 80}ms` : undefined }}
              >
                <div className="about-audience-image">
                  <img src={item.image} alt={item.alt} loading="lazy" decoding="async" />
                </div>
                <div className="about-audience-copy">
                  <Eyebrow>{item.eyebrow}</Eyebrow>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                  <Link to={item.href} className="about-text-link">
                    {item.action} <ArrowUpRight size={16} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section ref={how.ref} className="about-how" aria-labelledby="about-how-title">
        <div className="about-wrap">
          <div className={`about-section-heading reveal-up ${how.inView ? "is-visible" : ""}`}>
            <Eyebrow>02 / How it works</Eyebrow>
            <h2 id="about-how-title">From an idea to a room full of people.</h2>
          </div>
          <ol className="about-steps">
            {steps.map(({ number, title, description, Icon, tone }, index) => (
              <li
                key={number}
                className={`about-step reveal-up ${how.inView ? "is-visible" : ""}`}
                style={{ transitionDelay: how.inView ? `${index * 90}ms` : undefined }}
              >
                <span className={`about-step-icon is-${tone}`}>
                  <Icon size={34} strokeWidth={1.6} aria-hidden="true" />
                </span>
                <span className="about-step-number">{number}</span>
                <h3>{title}</h3>
                <p>{description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        ref={experiences.ref}
        className="about-experiences"
        aria-labelledby="about-experiences-title"
      >
        <div className="about-wrap">
          <div
            className={`about-section-heading about-experiences-heading reveal-up ${experiences.inView ? "is-visible" : ""}`}
          >
            <div>
              <Eyebrow>03 / Beyond the screen</Eyebrow>
              <h2 id="about-experiences-title">Real people. Real moments.</h2>
            </div>
            <p>
              From sharing ideas at founder meetups to building at hackathons and discovering new
              music — every gathering is an opportunity to connect.
            </p>
          </div>
          <div className="about-experience-grid">
            {experiencePhotos.map((photo, index) => (
              <figure
                key={photo.image}
                className={`about-experience-photo ${photo.className} reveal-up ${experiences.inView ? "is-visible" : ""}`}
                style={{ transitionDelay: experiences.inView ? `${index * 70}ms` : undefined }}
              >
                <img src={photo.image} alt={photo.alt} loading="lazy" decoding="async" />
                <figcaption>{photo.caption}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section ref={built.ref} className="about-built" aria-labelledby="about-built-title">
        <div className="about-wrap about-built-grid">
          <div className={`about-built-copy reveal-up ${built.inView ? "is-visible" : ""}`}>
            <Eyebrow>04 / The people behind the platform</Eyebrow>
            <h2 id="about-built-title">Built by Trizen Ventures.</h2>
            <p>
              Trizen Community is built by Trizen Ventures — a Hyderabad team focused on products
              that help communities and businesses move faster. Communities like Hyderabad Founders
              Network and NanoSpace host events here; the platform stays open for more organizers to
              join.
            </p>
            <a
              className="about-trizen-mark"
              href={links.sponsor.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Visit Trizen Ventures"
            >
              <img src={trizenMark} alt="" width={80} height={70} />
              <span>Trizen Ventures</span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
          <dl className={`about-contact-list reveal-up ${built.inView ? "is-visible" : ""}`}>
            <div>
              <dt>
                <Mail size={18} aria-hidden="true" /> Email
              </dt>
              <dd>
                <a href={`mailto:${links.email}`}>{links.email}</a>
              </dd>
            </div>
            <div>
              <dt>
                <Phone size={18} aria-hidden="true" /> Phone
              </dt>
              <dd>
                <a href={links.phoneHref}>{links.phone}</a>
              </dd>
            </div>
            <div>
              <dt>
                <MapPin size={18} aria-hidden="true" /> Hyderabad office
              </dt>
              <dd>
                <a href={links.address.mapsUrl} target="_blank" rel="noopener noreferrer">
                  {links.address.line}
                </a>
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section ref={cta.ref} className="about-final-cta" aria-labelledby="about-cta-title">
        <div
          className={`about-wrap about-final-cta-inner reveal-up ${cta.inView ? "is-visible" : ""}`}
        >
          <div>
            <Eyebrow>Let&apos;s make something memorable</Eyebrow>
            <h2 id="about-cta-title">Your people. Your city. Your next experience.</h2>
            <p>Discover something new or bring your own community together.</p>
          </div>
          <div className="about-final-actions">
            <Link to="/events" className="about-button about-button-dark">
              Explore Events <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
            <Link to="/contact" className="about-button about-button-cta-outline">
              Get in touch <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default AboutPage;
