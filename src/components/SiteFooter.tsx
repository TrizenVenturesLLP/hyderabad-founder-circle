import { Link } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { links } from "@/lib/links";
import { BrandLogo } from "@/components/BrandLogo";

const linkClassName =
  "inline-block whitespace-nowrap text-[14px] text-[var(--color-text-secondary)] transition-colors duration-200 hover:text-[var(--brand-accent)]";

const labelClassName = "text-[12px] font-medium tracking-[0.06em] text-[var(--brand-accent)]";

const footerGroups = [
  {
    title: "Explore",
    links: [
      ["Events", "/events"],
      ["Communities", "/communities"],
      ["Hackathon", "/hackathon"],
    ],
  },
  {
    title: "Organizers",
    links: [
      ["Host an Event", "/host"],
      ["Organizer Login", "/org-login"],
      ["Jury Login", "/jury/login"],
    ],
  },
  {
    title: "Trizen",
    links: [
      ["About", "/about"],
      ["Contact", "/contact"],
      ["Privacy", "/privacy"],
      ["Terms", "/terms"],
    ],
  },
] as const;

type WordmarkDot = {
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
};

function CommunityFooterWordmark() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const mask = document.createElement("canvas");
    const maskContext = mask.getContext("2d");
    if (!maskContext) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dots: WordmarkDot[] = [];
    const buckets: WordmarkDot[][] = Array.from({ length: 6 }, () => []);
    let width = 0;
    let height = 0;
    let pixelRatio = 1;
    let frame = 0;
    let started = false;
    let disposed = false;
    let pointerX = -1000;
    let pointerY = -1000;
    let pointerPending = false;

    const colors = Array.from({ length: 6 }, (_, index) => {
      const amount = index / 5;
      const channel = (base: number, target: number) => Math.round(base + (target - base) * amount);
      return `rgb(${channel(255, 175)}, ${channel(255, 130)}, ${channel(255, 255)})`;
    });

    const render = () => {
      frame = 0;
      if (!width || !height) return;
      context.clearRect(0, 0, width, height);
      buckets.forEach((bucket) => (bucket.length = 0));
      let moving = false;

      dots.forEach((dot) => {
        if (pointerPending) {
          const dx = dot.x - pointerX;
          const dy = dot.y - pointerY;
          const distance = Math.hypot(dx, dy);
          const radius = 86;
          if (distance > 0 && distance < radius) {
            const force = (1 - distance / radius) * 2.5;
            dot.vx += (dx / distance) * force;
            dot.vy += (dy / distance) * force;
          }
        }

        dot.vx = (dot.vx + (dot.homeX - dot.x) * 0.045) * 0.84;
        dot.vy = (dot.vy + (dot.homeY - dot.y) * 0.045) * 0.84;
        dot.x += dot.vx;
        dot.y += dot.vy;
        if (
          Math.abs(dot.vx) > 0.025 ||
          Math.abs(dot.vy) > 0.025 ||
          Math.abs(dot.homeX - dot.x) > 0.08 ||
          Math.abs(dot.homeY - dot.y) > 0.08
        ) {
          moving = true;
        }

        const warmth = Math.min(1, Math.hypot(dot.x - dot.homeX, dot.y - dot.homeY) / 32);
        buckets[Math.round(warmth * 5)].push(dot);
      });
      pointerPending = false;

      buckets.forEach((bucket, index) => {
        if (!bucket.length) return;
        context.fillStyle = colors[index];
        context.beginPath();
        bucket.forEach((dot) => {
          context.moveTo(dot.x + dot.radius, dot.y);
          context.arc(dot.x, dot.y, dot.radius, 0, Math.PI * 2);
        });
        context.fill();
      });

      if (moving) frame = window.requestAnimationFrame(render);
    };

    const scheduleRender = () => {
      if (!frame) frame = window.requestAnimationFrame(render);
    };

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      if (!width || !height) return;

      pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      mask.width = Math.ceil(width);
      mask.height = Math.ceil(height);
      maskContext.clearRect(0, 0, width, height);
      maskContext.fillStyle = "#fff";
      maskContext.textAlign = "center";
      maskContext.font = '850 100px "Bricolage Grotesque", Arial, sans-serif';
      const mobile = width < 768;
      const measuredWidth = mobile
        ? Math.max(
            maskContext.measureText("Trizen").width,
            maskContext.measureText("Community.").width,
          )
        : maskContext.measureText("Trizen Community.").width;
      if (!measuredWidth) return;

      const fontSize = mobile
        ? Math.min((width * 0.98 * 100) / measuredWidth, height / 2.05)
        : Math.min(height * 1.28, (width * 0.96 * 100) / measuredWidth);
      maskContext.font = `850 ${fontSize}px "Bricolage Grotesque", Arial, sans-serif`;
      if (mobile) {
        maskContext.textBaseline = "middle";
        const lineGap = fontSize * 1.08;
        const firstLineY = (height - lineGap) / 2;
        maskContext.fillText("Trizen", width / 2, firstLineY);
        maskContext.fillText("Community.", width / 2, firstLineY + lineGap);
      } else {
        maskContext.textBaseline = "alphabetic";
        maskContext.fillText("Trizen Community.", width / 2, height * 0.94);
      }

      const image = maskContext.getImageData(0, 0, mask.width, mask.height).data;
      const gap = 6;
      dots.length = 0;
      for (let y = 0; y < height; y += gap) {
        for (let x = 0; x < width; x += gap) {
          let coverage = 0;
          let samples = 0;
          for (let sy = 1; sy <= 3; sy++) {
            for (let sx = 1; sx <= 3; sx++) {
              const sampleX = Math.min(mask.width - 1, Math.floor(x + (sx * gap) / 4));
              const sampleY = Math.min(mask.height - 1, Math.floor(y + (sy * gap) / 4));
              if (image[(sampleY * mask.width + sampleX) * 4 + 3] > 32) coverage += 1;
              samples += 1;
            }
          }
          if (!coverage) continue;

          const homeX = x + gap / 2;
          const homeY = y + gap / 2;
          const scatter = started || reducedMotion ? 0 : (Math.random() - 0.5) * height * 0.2;
          dots.push({
            homeX,
            homeY,
            x: homeX,
            y: homeY + scatter,
            vx: 0,
            vy: 0,
            radius: Math.sqrt(coverage / samples) * gap * 0.54,
          });
        }
      }

      if (started || reducedMotion) scheduleRender();
    };

    const reveal = () => {
      if (started) return;
      started = true;
      scheduleRender();
    };

    const onPointerMove = (event: PointerEvent) => {
      const bounds = canvas.getBoundingClientRect();
      pointerX = event.clientX - bounds.left;
      pointerY = event.clientY - bounds.top;
      pointerPending = true;
      scheduleRender();
    };
    const onPointerLeave = () => {
      pointerX = -1000;
      pointerY = -1000;
      pointerPending = true;
      scheduleRender();
    };

    resize();
    const resizeObserver = "ResizeObserver" in window ? new ResizeObserver(resize) : undefined;
    resizeObserver?.observe(canvas);
    window.addEventListener("resize", resize);
    document.fonts.ready.then(() => {
      if (!disposed) resize();
    });

    let intersectionObserver: IntersectionObserver | undefined;
    if (reducedMotion || !("IntersectionObserver" in window)) {
      reveal();
    } else {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            reveal();
            intersectionObserver?.disconnect();
          }
        },
        { threshold: 0.1 },
      );
      intersectionObserver.observe(canvas);
    }

    if (!reducedMotion) {
      canvas.addEventListener("pointermove", onPointerMove);
      canvas.addEventListener("pointerleave", onPointerLeave);
    }

    return () => {
      disposed = true;
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="community-footer-wordmark">
      <canvas ref={canvasRef} role="img" aria-label="Trizen Community">
        Trizen Community.
      </canvas>
    </div>
  );
}

export function SiteFooter({
  communityDesign = false,
  showCommunityCta = true,
}: {
  communityDesign?: boolean;
  showCommunityCta?: boolean;
}) {
  if (communityDesign) {
    return (
      <footer className="community-footer">
        <div className="community-footer-watermark" aria-hidden="true">
          <BrandLogo className="size-full" loading="lazy" />
        </div>
        {showCommunityCta ? (
          <div className="community-footer-cta">
            <div>
              <strong>Make room for something memorable.</strong>
              <p>Find your next meetup, workshop, or night out in Hyderabad.</p>
            </div>
            <Link to="/events">Explore events ↗</Link>
          </div>
        ) : null}
        <div className="community-footer-inner">
          <div className="community-footer-brand">
            <p className="community-footer-description">
              A home for Hyderabad’s communities, local organizers, and people looking for their
              next great experience.
            </p>
            <a href={`mailto:${links.email}`}>{links.email}</a>
            <div className="community-socials">
              <a href={links.instagram} target="_blank" rel="noopener noreferrer">
                Instagram ↗
              </a>
              <a href={links.linkedin} target="_blank" rel="noopener noreferrer">
                LinkedIn ↗
              </a>
            </div>
            <small>© {new Date().getFullYear()} Trizen Community · Made in Hyderabad</small>
          </div>
          {footerGroups.map((group) => (
            <nav aria-label={`Footer ${group.title}`} key={group.title}>
              <h2 id={`footer-${group.title.toLowerCase()}`}>{group.title}</h2>
              <ul>
                {group.links.map(([label, to]) => (
                  <li key={to}>
                    <Link to={to}>{label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <CommunityFooterWordmark />
      </footer>
    );
  }
  return (
    <footer className="border-t border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-primary)]">
      <div className="page-container py-10 md:py-14">
        <div className="grid gap-8 sm:grid-cols-2 sm:gap-8 lg:grid-cols-12 lg:gap-x-8">
          <div className="sm:col-span-2 lg:col-span-4">
            <Link to="/" className="group inline-flex items-center gap-2.5">
              <BrandLogo
                className="h-8 w-8 shrink-0 transition-transform duration-200 group-hover:scale-105"
                loading="lazy"
              />
              <span className="flex min-w-0 flex-col leading-tight">
                <span
                  className="text-[16px] font-semibold tracking-tight text-[var(--color-text-primary)] transition-colors duration-200 group-hover:text-[var(--brand-accent)] md:text-[17px]"
                  style={{ fontFamily: "var(--font-brand)" }}
                >
                  Trizen Community
                </span>
                <span className="text-[10.5px] font-medium text-[var(--color-text-muted)]">
                  Event hosting platform
                </span>
              </span>
            </Link>
            <p className="mt-3 max-w-[38ch] text-[13px] leading-relaxed text-[var(--color-text-secondary)]">
              Discover events from communities across Hyderabad. Register per event — no public
              attendee account required.
            </p>
          </div>

          <div className="lg:col-span-2">
            <p className={labelClassName}>Explore</p>
            <ul className="mt-3 space-y-2">
              <li>
                <Link to="/events" className={linkClassName}>
                  Events
                </Link>
              </li>
              <li>
                <Link to="/communities" className={linkClassName}>
                  Communities
                </Link>
              </li>
              <li>
                <Link to="/host" className={linkClassName}>
                  Host an Event
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <p className={labelClassName}>Account</p>
            <ul className="mt-3 space-y-2">
              <li>
                <Link to="/org-login" className={linkClassName}>
                  Organizer Login
                </Link>
              </li>
              <li>
                <Link to="/jury/login" className={linkClassName}>
                  Jury Login
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <p className={labelClassName}>Company</p>
            <ul className="mt-3 space-y-2">
              <li>
                <Link to="/about" className={linkClassName}>
                  About
                </Link>
              </li>
              <li>
                <Link to="/contact" className={linkClassName}>
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <p className={labelClassName}>Legal</p>
            <ul className="mt-3 space-y-2">
              <li>
                <Link to="/privacy" className={linkClassName}>
                  Privacy
                </Link>
              </li>
              <li>
                <Link to="/terms" className={linkClassName}>
                  Terms
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-[var(--color-border)] pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[13px] text-[var(--color-text-secondary)]">
            © {new Date().getFullYear()} Trizen Community · Made in Hyderabad
          </p>
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            <a
              href={links.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className={linkClassName}
            >
              LinkedIn
            </a>
            <a
              href={links.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className={linkClassName}
            >
              Instagram
            </a>
            <a href={`mailto:${links.email}`} className={linkClassName}>
              {links.email}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
