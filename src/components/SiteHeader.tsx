import { Link } from "@tanstack/react-router";
import "./community-shell.css";
import { ArrowUpRight, CalendarPlus, LockKeyhole, Menu } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { BrandLogo } from "@/components/BrandLogo";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";

const nav = [
  { to: "/events", label: "Events", hash: undefined as string | undefined },
  { to: "/hackathon", label: "Hackathon", hash: undefined },
  { to: "/about", label: "About", hash: undefined },
  { to: "/contact", label: "Contact", hash: undefined },
] as const;

function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <>
      <BrandLogo
        className={cn(
          "shrink-0 transition-transform duration-200 group-hover:scale-105",
          compact ? "h-8 w-8" : "h-9 w-9",
        )}
      />
      <span className="flex min-w-0 flex-col leading-tight">
        <span
          className={cn(
            "font-semibold tracking-tight text-foreground transition-colors duration-200 group-hover:text-brand-accent",
            compact ? "text-[15px]" : "text-[15px] md:text-[16px]",
          )}
          style={{ fontFamily: "var(--font-brand)" }}
        >
          Trizen Community
        </span>
        <span
          className={cn(
            "truncate font-medium text-(--color-text-muted)",
            compact ? "text-[9.5px]" : "text-[9.5px] md:text-[10.5px]",
          )}
        >
          Event hosting platform
        </span>
      </span>
    </>
  );
}

export function SiteHeader({
  communityDesign = false,
  checkoutDesign = false,
  hideHostCta = false,
}: {
  communityDesign?: boolean;
  checkoutDesign?: boolean;
  hideHostCta?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let ticking = false;
    const update = () => {
      const next = window.scrollY > 8;
      setScrolled((prev) => (prev === next ? prev : next));
      ticking = false;
    };
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      data-community-header={communityDesign || undefined}
      data-checkout-header={checkoutDesign || undefined}
      className={cn(
        "sticky top-0 z-40 border-b transition-[background-color,border-color,box-shadow,backdrop-filter] duration-300 ease-out",
        scrolled
          ? "border-border/80 bg-white/92 shadow-[0_1px_0_rgba(15,23,42,0.04),0_8px_24px_-16px_rgba(15,23,42,0.12)] backdrop-blur-md"
          : "border-border/70 bg-white/75 backdrop-blur-[6px]",
      )}
    >
      <div
        className={cn(
          "page-container flex h-[68px] items-center justify-between md:h-[72px]",
          checkoutDesign && "h-16 md:h-16",
        )}
      >
        <Link
          to="/"
          className="group flex min-w-0 items-center gap-3"
          onClick={() => setOpen(false)}
        >
          <BrandMark />
        </Link>

        {!checkoutDesign ? (
          <nav className="hidden items-center gap-1 lg:flex">
            {nav.map((n) => (
              <Link
                key={n.label}
                to={n.to}
                hash={n.hash}
                className="group/nav relative px-4 py-2.5 text-[13.5px] font-semibold text-(--color-text-secondary) transition-colors duration-250 hover:text-foreground lg:text-[14px]"
                activeOptions={n.hash ? { exact: true, includeHash: true } : { exact: false }}
                activeProps={{
                  className:
                    "group/nav relative px-4 py-2.5 text-[13.5px] font-semibold text-foreground transition-colors duration-250 lg:text-[14px] [&_.nav-underline]:scale-x-100",
                }}
              >
                {n.label}
                <span
                  className="nav-underline pointer-events-none absolute inset-x-4 bottom-1 h-0.5 origin-left scale-x-0 rounded-full bg-brand-accent transition-transform duration-300 ease-out group-hover/nav:scale-x-100"
                  aria-hidden
                />
              </Link>
            ))}
            {!hideHostCta && (
              <Link
                to="/host"
                className="btn-primary ml-4 !min-h-10 !rounded-full !gap-2.5 px-5! text-[12.5px]! font-semibold!"
              >
                {!communityDesign && (
                  <CalendarPlus className="size-3.5" strokeWidth={1.75} aria-hidden />
                )}
                Host an Event
                {communityDesign && <ArrowUpRight size={16} aria-hidden />}
              </Link>
            )}
          </nav>
        ) : null}

        {checkoutDesign ? (
          <div className="checkout-header-security">
            <LockKeyhole className="size-4" strokeWidth={1.8} aria-hidden />
            <span>Secure checkout</span>
          </div>
        ) : null}

        {communityDesign && !checkoutDesign && !hideHostCta && (
          <Link to="/host" className="community-mobile-host lg:hidden">
            Host an Event <ArrowUpRight size={14} aria-hidden />
          </Link>
        )}
        {!checkoutDesign ? (
          <button
            type="button"
            aria-label="Open menu"
            aria-expanded={open}
            aria-controls="mobile-nav"
            className="relative flex h-11 w-11 items-center justify-center rounded-xl transition-colors duration-200 hover:bg-(--brand-primary-soft) lg:hidden"
            onClick={() => setOpen(true)}
          >
            <Menu className="h-5 w-5 text-foreground" strokeWidth={1.75} />
          </button>
        ) : null}
      </div>

      {!checkoutDesign ? (
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetContent
            id="mobile-nav"
            data-community-drawer={communityDesign || undefined}
            side="right"
            className="z-60 inset-0 flex h-dvh w-full max-w-none flex-col gap-0 border-0 bg-(--color-background) p-0 text-foreground shadow-none sm:max-w-none"
          >
            <SheetHeader className="flex flex-row items-center gap-2.5 border-b border-(--color-border) px-6 py-5 pr-14 text-left">
              <div className="group flex min-w-0 items-center gap-2.5">
                <BrandMark compact />
              </div>
              <SheetTitle className="sr-only">Trizen Community</SheetTitle>
              <SheetDescription className="sr-only">Site navigation links</SheetDescription>
            </SheetHeader>

            <nav className="flex flex-1 flex-col justify-center px-6 py-10">
              <ul className="divide-y divide-(--color-border) border-y border-(--color-border)">
                {nav.map((n) => (
                  <li key={n.label}>
                    <Link
                      to={n.to}
                      hash={n.hash}
                      className="group flex items-center justify-between py-5 font-display text-[1.5rem] leading-none tracking-tight text-foreground/75 transition-colors duration-200 hover:text-foreground"
                      onClick={() => setOpen(false)}
                    >
                      {n.label}
                      <span
                        className="translate-x-0 text-sm text-(--color-text-muted) transition-transform duration-250 group-hover:translate-x-1"
                        aria-hidden
                      >
                        →
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="border-t border-(--color-border) px-6 pt-5 pb-[max(1.75rem,env(safe-area-inset-bottom))]">
              <Link
                to="/host"
                className="btn-primary w-full gap-2 min-h-11! text-[13.5px]!"
                onClick={() => setOpen(false)}
              >
                <CalendarPlus className="size-4" strokeWidth={1.75} aria-hidden />
                Host an Event
              </Link>
            </div>
          </SheetContent>
        </Sheet>
      ) : null}
    </header>
  );
}
