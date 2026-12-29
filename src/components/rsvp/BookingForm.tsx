import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  ChevronDown,
  Clock,
  CreditCard,
  ImagePlus,
  Info,
  Landmark,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Smartphone,
  Wallet,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { meetupMapsUrl, meetupDateLabel, isMeetupDateConfirmed, type Meetup } from "@/lib/events";
import { getEventRoles } from "@/lib/event-page-content";
import { trackFunnel } from "@/lib/analytics";
import { googleCalendarUrl } from "@/lib/event-calendar";
import {
  HEARD_ABOUT_OTHER_LABEL,
  getHeardAboutEventOptions,
} from "@/lib/heard-about-options";
import {
  createPaymentOrder,
  eventFeeInr,
  fetchPaymentConfig,
  quoteCoupon,
  REGISTRATION_FEE_INR,
  submitManualPaymentRegistration,
  uploadPaymentProof,
  verifyPaymentAndRegister,
  type EventPaymentConfig,
  type PaymentMethod,
  type RsvpPayload,
} from "@/lib/api";
import { openRazorpayCheckout } from "@/lib/razorpay";
import {
  clearRsvpDraft,
  hasRsvpDraftContent,
  loadRsvpDraft,
  saveRsvpDraft,
} from "@/lib/rsvp-draft";
import { links } from "@/lib/links";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type Step = 1 | 2 | 3 | "processing" | "success";

const PAYMENT_OPTIONS: {
  id: PaymentMethod;
  label: string;
  hint: string;
  icon: typeof Smartphone;
}[] = [
  {
    id: "upi",
    label: "Pay with UPI",
    hint: "GPay · PhonePe · BHIM",
    icon: Smartphone,
  },
  {
    id: "card",
    label: "Pay with Cards",
    hint: "Visa · Mastercard · RuPay · Amex · via Razorpay",
    icon: CreditCard,
  },
  {
    id: "netbanking",
    label: "Pay with Net Banking",
    hint: "All major banks",
    icon: Landmark,
  },
  {
    id: "wallet",
    label: "Pay with Wallet",
    hint: "Paytm · Amazon Pay · more",
    icon: Wallet,
  },
];

type FormState = {
  name: string;
  email: string;
  phone: string;
  linkedin: string;
  role: string;
  company: string;
  startupStage: string;
  gtmChallenges: string[];
  leaveWith: string[];
  industry: string;
  lookingFor: string[];
  offerCommunity: string[];
  wantToMeet: string[];
  canHelpWith: string;
  biggestChallenge: string;
  joinWhatsapp: boolean;
  subscribeUpdates: boolean;
  questions: string;
  heardAboutEvent: string;
  heardAboutEventOther: string;
  guestName: string;
  guestPhone: string;
  guestEmail: string;
};

const emptyForm: FormState = {
  name: "",
  email: "",
  phone: "",
  linkedin: "",
  role: "",
  company: "",
  startupStage: "",
  gtmChallenges: [],
  leaveWith: [],
  industry: "",
  lookingFor: [],
  offerCommunity: [],
  wantToMeet: [],
  canHelpWith: "",
  biggestChallenge: "",
  joinWhatsapp: false,
  subscribeUpdates: false,
  questions: "",
  heardAboutEvent: "",
  heardAboutEventOther: "",
  guestName: "",
  guestPhone: "",
  guestEmail: "",
};

const roles = [
  "Founder / Co-founder",
  "Aspiring entrepreneur",
  "Product Manager",
  "Designer",
  "Operator / Growth",
  "Investor / Ecosystem",
  "Working professional",
  "Student",
  "Other",
] as const;

const startupStages = [
  "Idea stage",
  "MVP in development",
  "MVP launched",
  "Acquiring first customers",
  "Early revenue",
  "Scaling GTM",
  "Exploring a startup idea",
] as const;

const gtmChallengeOptions = [
  "Defining our Ideal Customer Profile (ICP)",
  "Positioning our product clearly in the market",
  "Validating product-market fit",
  "Finding our first paying customers",
  "Building a repeatable customer acquisition strategy",
  "Generating demand with a limited budget",
  "Pricing and packaging our product",
  "Scaling beyond founder-led sales",
  "Building an effective sales pipeline",
  "Choosing the right GTM strategy for our stage",
  "Preparing for launch",
  "Other",
] as const;

const leaveWithOptions = [
  "A clearer GTM strategy",
  "Better positioning",
  "Customer acquisition ideas",
  "Feedback on my current approach",
  "Founder connections",
  "Practical frameworks",
  "Other",
] as const;

const industries = [
  "SaaS / Software",
  "Fintech",
  "Health / Climate",
  "Consumer / D2C",
  "AI / Deep tech",
  "Marketplace",
  "Other",
] as const;

const lookingForOptions = [
  "Networking",
  "Mentors",
  "Investors",
  "Customers",
  "Hiring",
  "Collaboration",
  "Learning",
] as const;

const offerCommunityOptions = [
  "Mentorship",
  "Technical / engineering skills",
  "AI / ML expertise",
  "Product / design",
  "GTM / growth",
  "Hiring intros",
  "Investor intros",
  "Domain expertise",
  "Feedback / sounding board",
  "Other",
] as const;

const wantToMeetOptions = [
  "Founders",
  "AI builders",
  "Investors",
  "Designers",
  "Operators / growth",
  "Potential co-founders",
  "Engineers",
  "Product managers",
  "Mentors",
  "Other",
] as const;

/** Max lengths by field type */
const FIELD_LIMITS = {
  name: 80,
  email: 80,
  phone: 10,
  linkedin: 200,
  company: 80,
  canHelpWith: 400,
  biggestChallenge: 400,
  questions: 400,
  heardAboutEventOther: 120,
} as const;

const fieldClass =
  "h-[48px] w-full rounded-none border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 text-sm text-foreground shadow-none outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground/65 focus-visible:border-[var(--brand-accent)] focus-visible:ring-1 focus-visible:ring-[var(--brand-accent)]/30";

const textareaClass =
  "min-h-[88px] w-full resize-y rounded-none border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-3 text-sm text-foreground shadow-none outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground/65 focus-visible:border-[var(--brand-accent)] focus-visible:ring-1 focus-visible:ring-[var(--brand-accent)]/30";

const btnPrimaryClass =
  "inline-flex min-h-[46px] items-center justify-center gap-2 rounded-none bg-[var(--brand-accent)] px-5 text-sm font-medium text-white transition-[opacity,background-color] hover:bg-[var(--brand-accent-hover)] disabled:opacity-60 sm:px-6";

const btnSecondaryClass =
  "inline-flex min-h-[46px] items-center justify-center gap-2 rounded-none border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-4 text-sm font-medium text-foreground transition-colors hover:bg-[var(--color-background-alt)] sm:px-5";

const optionCardClass =
  "flex items-center gap-3 rounded-none border px-3.5 py-3 text-left text-sm transition-colors";

const checkBoxClass =
  "flex h-4 w-4 shrink-0 items-center justify-center rounded-none border";

const selectClass = cn(
  fieldClass,
  "cursor-pointer appearance-none bg-[length:12px_12px] bg-[right_14px_center] bg-no-repeat pr-10",
  "bg-[url('data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2712%27 height=%2712%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%23666%27 stroke-width=%272%27%3E%3Cpath d=%27m6 9 6 6 6-6%27/%3E%3C/svg%3E')]",
);

type FormErrorKey = keyof FormState;

const STEP1_FIELD_ORDER = [
  "name",
  "email",
  "phone",
  "linkedin",
  "role",
  "company",
  "startupStage",
  "gtmChallenges",
  "leaveWith",
  "industry",
] as const satisfies readonly FormErrorKey[];

const STEP2_FIELD_ORDER = [
  "heardAboutEvent",
  "heardAboutEventOther",
  "lookingFor",
  "offerCommunity",
  "wantToMeet",
] as const satisfies readonly FormErrorKey[];

export function BookingForm({ event, initialTicketId }: { event: Meetup; initialTicketId?: string }) {
  const roleOptions = event ? getEventRoles(roles, event) : [...roles];
  const heardAboutOptions = getHeardAboutEventOptions(event);
  const [step, setStep] = useState<Step>(1);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [errors, setErrors] = useState<Partial<Record<FormErrorKey, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("upi");
  const [paymentConfig, setPaymentConfig] = useState<EventPaymentConfig | null>(
    null,
  );
  const [manualProvider, setManualProvider] = useState("");
  const [ticketId, setTicketId] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [paymentProof, setPaymentProof] = useState("");
  const [paymentProofFile, setPaymentProofFile] = useState<File | null>(null);
  const [paymentProofName, setPaymentProofName] = useState("");
  const [paymentPendingReview, setPaymentPendingReview] = useState(false);
  const tickets =
    paymentConfig?.tickets?.length
      ? paymentConfig.tickets
      : event.payment?.tickets ?? [];
  const isCasaGoa = event.slug === "casa-goa-new-year-rooftop-experience-2026";
  const isMinimalRsvp =
    paymentConfig?.formMode === "minimal" ||
    event.slug === "band-explorers-vybe" ||
    tickets.length > 0;
  const isJamRsvp = event.category === "jam";
  const selectedTicket =
    tickets.find((ticket) => ticket.id === ticketId) || tickets[0] || null;
  const [quantities, setQuantities] = useState<Record<string, number> | null>(null);
  const multi = isCasaGoa && tickets.length > 0;
  const hasTicketStep = isMinimalRsvp && tickets.length > 0 && !isJamRsvp;
  const counts = quantities ?? (selectedTicket ? { [selectedTicket.id]: 1 } : {});
  const lines = tickets.flatMap(ticket => counts[ticket.id] > 0
    ? [{ ticket, quantity: counts[ticket.id] }] : []);
  const ticketItems = multi ? lines.map(({ ticket, quantity }) => ({ ticketId: ticket.id, quantity })) : undefined;
  const guests = lines.reduce((sum, line) => sum + line.quantity * line.ticket.memberCount, 0);
  const capacity = typeof event.seats === "number" ? event.seats : 70;
  const passLabel = multi ? lines.map(({ticket, quantity}) => `${ticket.label} × ${quantity}`).join(", ") : selectedTicket?.label;
  const needsGuest = !isCasaGoa && (selectedTicket?.memberCount || 1) > 1;
  const [quote, setQuote] = useState<{ key: string; discountInr: number; totalInr: number } | null>(null);
  const quoteKey = JSON.stringify([event.slug, selectedTicket?.id, ticketItems, couponCode.trim()]);
  const applied = quote?.key === quoteKey ? quote : null;
  const subtotal = multi ? lines.reduce((sum, line) => sum + line.quantity * line.ticket.amountInr, 0) :
    selectedTicket?.amountInr ||
    paymentConfig?.amountInr ||
    eventFeeInr(event) ||
    REGISTRATION_FEE_INR;
  const feeInr = applied?.totalInr ?? subtotal;
  const isManualCheckout =
    paymentConfig?.checkoutMode === "manual" ||
    (paymentConfig?.hasManualMethods && !paymentConfig?.hasRazorpay);
  const manualQrMethod = paymentConfig?.methods.find(
    (method) => method.type !== "razorpay" && method.qrImageUrl,
  );
  const [draftRestored, setDraftRestored] = useState(false);
  
  const [stepAnim, setStepAnim] = useState<
    "enter-forward" | "enter-back" | "exit-forward" | "exit-back" | null
  >(null);
  const [panelStep, setPanelStep] = useState<1 | 2 | 3>(1);
  const formScrollRef = useRef<HTMLDivElement>(null);
  const skipNextSaveRef = useRef(false);
  const stepAnimTimerRef = useRef<number | null>(null);
  const stepAnimatingRef = useRef(false);
  const funnelFiredRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (initialTicketId) setTicketId(initialTicketId);
  }, [initialTicketId]);

  function fireFunnel(name: Parameters<typeof trackFunnel>[0]) {
    if (!event?.slug) return;
    const key = `${event.slug}:${name}`;
    if (funnelFiredRef.current.has(key)) return;
    funnelFiredRef.current.add(key);
    trackFunnel(name, event.slug);
  }

  useEffect(() => {
    if (!event?.slug) return;
    fireFunnel("rsvp_open");
  }, [event?.slug]);

  useEffect(() => {
    if (!event?.slug) return;
    if (typeof step === "number") {
      if (step === 2) fireFunnel("rsvp_details");
      if (step === 3) {
        if (isMinimalRsvp || isJamRsvp) fireFunnel("rsvp_details");
        fireFunnel("rsvp_payment");
      }
    }
    if (step === "success") fireFunnel("rsvp_success");
  }, [event?.slug, step, isMinimalRsvp, isJamRsvp]);

  useEffect(() => {
    if (!event?.slug) return;
    let cancelled = false;
    void fetchPaymentConfig(event.slug)
      .then((config) => {
        if (cancelled) return;
        setPaymentConfig(config);
        const firstManual = config.methods.find((m) => m.type !== "razorpay");
        if (firstManual) setManualProvider(firstManual.type);
        if (config.tickets?.length) {
          setTicketId((current) => current || config.tickets![0].id);
        }
      })
      .catch(() => {
        if (!cancelled) setPaymentConfig(null);
      });
    return () => {
      cancelled = true;
    };
  }, [event?.slug]);

  useEffect(() => {
    const el = formScrollRef.current;
    if (!el) return;
    el.scrollTop = 0;
  }, [panelStep]);

  useEffect(() => {
    return () => {
      if (stepAnimTimerRef.current) window.clearTimeout(stepAnimTimerRef.current);
    };
  }, []);

  function moveToStep(next: 1 | 2 | 3, opts?: { instant?: boolean }) {
    const current = typeof step === "number" ? step : panelStep;
    if (next === current && next === panelStep) return;
    if (stepAnimatingRef.current && !opts?.instant) return;

    if (stepAnimTimerRef.current) window.clearTimeout(stepAnimTimerRef.current);

    if (opts?.instant) {
      stepAnimatingRef.current = false;
      setStep(next);
      setPanelStep(next);
      setStepAnim(null);
      return;
    }

    const dir = next >= current ? "forward" : "back";
    setStep(next);
    stepAnimatingRef.current = true;
    setStepAnim(dir === "forward" ? "exit-forward" : "exit-back");

    stepAnimTimerRef.current = window.setTimeout(() => {
      setPanelStep(next);
      setStepAnim(dir === "forward" ? "enter-forward" : "enter-back");
      stepAnimTimerRef.current = window.setTimeout(() => {
        setStepAnim(null);
        stepAnimatingRef.current = false;
        stepAnimTimerRef.current = null;
      }, 340);
    }, 200);
  }

  useEffect(() => {

    skipNextSaveRef.current = true;
    const draft = loadRsvpDraft(event.slug);
    if (draft && hasRsvpDraftContent(draft.form)) {
      setForm({ ...emptyForm, ...draft.form } satisfies FormState);
      setStep(hasTicketStep ? 1 : draft.step);
      setPanelStep(hasTicketStep ? 1 : draft.step);
      setStepAnim(null);
      stepAnimatingRef.current = false;
      setPaymentMethod(draft.paymentMethod);
      setPaymentPendingReview(false);
      setDraftRestored(true);
      setErrors({});
      setSubmitting(false);
    } else {
      setStep(1);
      setPanelStep(1);
      setStepAnim(null);
      stepAnimatingRef.current = false;
      setForm(emptyForm);
      setErrors({});
      setSubmitting(false);
      setPaymentMethod("upi");
      setPaymentProof("");
      setPaymentProofFile(null);
      setPaymentProofName("");
      setPaymentPendingReview(false);
      setDraftRestored(false);
    }
  }, [event.slug, hasTicketStep]);

  useEffect(() => {
    if (step === "success" || step === "processing") return;
    if (skipNextSaveRef.current) {
      skipNextSaveRef.current = false;
      return;
    }

    const timer = window.setTimeout(() => {
      saveRsvpDraft(event.slug, {
        form,
        step,
        paymentMethod,
      });
      setDraftRestored(hasRsvpDraftContent(form));
    }, 250);

    return () => window.clearTimeout(timer);
  }, [event.slug, form, step, paymentMethod]);

  function resetAll() {
    setStep(1);
    setPanelStep(1);
    setStepAnim(null);
    stepAnimatingRef.current = false;
    setForm(emptyForm);
    setErrors({});
    setSubmitting(false);
    setPaymentMethod("upi");
    setQuantities(null);
    setTicketId("");
    setCouponCode("");
    setQuote(null);
    setPaymentProof("");
    setPaymentProofFile(null);
    setPaymentProofName("");
    setPaymentPendingReview(false);
    setDraftRestored(false);

  }

  function clearSavedDetails() {
    clearRsvpDraft(event.slug);
    skipNextSaveRef.current = true;
    resetAll();
    toast.message("Saved details cleared.");
  }

  function buildRsvpPayload(): RsvpPayload {
    if (isJamRsvp) {
      return {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        countryCode: "+91",
        heardAboutEvent: form.heardAboutEvent,
        event: eventPayload(event),
      };
    }

    if (isMinimalRsvp) {
      const guests =
        needsGuest
          ? [
              {
                name: form.guestName.trim(),
                phone: form.guestPhone.trim(),
                email: form.guestEmail.trim().toLowerCase(),
              },
            ]
          : [];

      return {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        countryCode: "+91",
        linkedin: "https://www.linkedin.com/in/not-provided",
        role: "Other",
        company: "Guest",
        startupStage: "Exploring a startup idea",
        gtmChallenges: [
          "Preparing for launch",
          "Finding our first paying customers",
          "Other",
        ],
        leaveWith: ["Other"],
        industry: "Other",
        lookingFor: ["Networking"],
        offerCommunity: ["Other"],
        wantToMeet: ["Other"],
        heardAboutEvent: "Trizen Community",
        guests,
        event: eventPayload(event),
      };
    }

    return {
      name: form.name,
      email: form.email,
      phone: form.phone,
      countryCode: "+91",
      linkedin: form.linkedin,
      role: form.role,
      company: form.company,
      startupStage: form.startupStage,
      gtmChallenges: form.gtmChallenges,
      leaveWith: form.leaveWith,
      industry: form.industry,
      lookingFor: form.lookingFor,
      offerCommunity: form.offerCommunity,
      wantToMeet: form.wantToMeet,
      canHelpWith: form.canHelpWith,
      biggestChallenge: form.biggestChallenge,
      joinWhatsapp: form.joinWhatsapp,
      subscribeUpdates: form.subscribeUpdates,
      questions: form.questions,
      heardAboutEvent: form.heardAboutEvent,
      heardAboutEventOther:
        form.heardAboutEvent === HEARD_ABOUT_OTHER_LABEL
          ? form.heardAboutEventOther.trim()
          : "",
      event: eventPayload(event),
    };
  }

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  function toggleLookingFor(option: string) {
    setForm((prev) => {
      const has = prev.lookingFor.includes(option);
      return {
        ...prev,
        lookingFor: has
          ? prev.lookingFor.filter((x) => x !== option)
          : [...prev.lookingFor, option],
      };
    });
    setErrors((prev) => ({ ...prev, lookingFor: undefined }));
  }

  function toggleOfferCommunity(option: string) {
    setForm((prev) => {
      const has = prev.offerCommunity.includes(option);
      return {
        ...prev,
        offerCommunity: has
          ? prev.offerCommunity.filter((x) => x !== option)
          : [...prev.offerCommunity, option],
      };
    });
    setErrors((prev) => ({ ...prev, offerCommunity: undefined }));
  }

  function toggleWantToMeet(option: string) {
    setForm((prev) => {
      const has = prev.wantToMeet.includes(option);
      return {
        ...prev,
        wantToMeet: has
          ? prev.wantToMeet.filter((x) => x !== option)
          : [...prev.wantToMeet, option],
      };
    });
    setErrors((prev) => ({ ...prev, wantToMeet: undefined }));
  }

  function toggleGtmChallenge(option: string) {
    setForm((prev) => {
      const has = prev.gtmChallenges.includes(option);
      if (has) {
        return {
          ...prev,
          gtmChallenges: prev.gtmChallenges.filter((x) => x !== option),
        };
      }
      if (prev.gtmChallenges.length >= 3) {
        toast.message("Please select exactly 3 options.");
        return prev;
      }
      return { ...prev, gtmChallenges: [...prev.gtmChallenges, option] };
    });
    setErrors((prev) => ({ ...prev, gtmChallenges: undefined }));
  }

  function toggleLeaveWith(option: string) {
    setForm((prev) => {
      const has = prev.leaveWith.includes(option);
      return {
        ...prev,
        leaveWith: has
          ? prev.leaveWith.filter((x) => x !== option)
          : [...prev.leaveWith, option],
      };
    });
    setErrors((prev) => ({ ...prev, leaveWith: undefined }));
  }

  function validateStep1() {
    const next: Partial<Record<FormErrorKey, string>> = {};
    if (!form.name.trim()) next.name = "Please enter your full name.";
    if (!form.phone.trim()) next.phone = "Please enter your mobile number.";
    else if (!/^\d{10}$/.test(form.phone.trim())) {
      next.phone = "Please enter a valid 10-digit mobile number.";
    }

    if (isJamRsvp) {
      if (
        form.email.trim() &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
      ) {
        next.email = "Please enter a valid email.";
      }
      return next;
    }

    if (isMinimalRsvp) {
      if (!form.email.trim()) next.email = "Please enter your email.";
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
        next.email = "Please enter a valid email.";
      }
      if (!selectedTicket || (multi && (!lines.length || guests > capacity))) {
        next.company = "Please select a ticket option.";
      }
      if (needsGuest) {
        if (!form.guestName.trim()) {
          next.guestName = "Please enter the second member's name.";
        }
        if (!form.guestPhone.trim()) {
          next.guestPhone = "Please enter the second member's mobile number.";
        } else if (!/^\d{10}$/.test(form.guestPhone.trim())) {
          next.guestPhone = "Please enter a valid 10-digit mobile number.";
        }
        if (!form.guestEmail.trim()) {
          next.guestEmail = "Please enter the second member's email.";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.guestEmail.trim())) {
          next.guestEmail = "Please enter a valid email.";
        }
      }
      return next;
    }

    if (!form.email.trim()) next.email = "Please enter your email.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = "Please enter a valid email.";
    }
    if (!form.linkedin.trim()) next.linkedin = "Please enter your LinkedIn profile URL.";
    else if (form.linkedin.trim().length > FIELD_LIMITS.linkedin) {
      next.linkedin = `LinkedIn URL must be under ${FIELD_LIMITS.linkedin} characters.`;
    }
    else if (
      !/^https?:\/\/(www\.)?linkedin\.com\/.+/i.test(form.linkedin.trim()) &&
      !/^linkedin\.com\/.+/i.test(form.linkedin.trim())
    ) {
      next.linkedin = "Please enter a valid LinkedIn URL.";
    }
    if (!form.role) next.role = "Please select your role.";
    if (!form.company.trim()) next.company = "Please enter your startup or company.";
    if (!form.startupStage) next.startupStage = "Please select your startup stage.";
    if (form.gtmChallenges.length !== 3) {
      next.gtmChallenges = "Please select exactly 3 options.";
    }
    if (form.leaveWith.length === 0) {
      next.leaveWith = "Please select at least one option.";
    }
    if (!form.industry) next.industry = "Please select your industry.";
    return next;
  }

  function validateTicketStep() {
    const next: Partial<Record<FormErrorKey, string>> = {};
    if (!selectedTicket || (multi && (!lines.length || guests > capacity))) {
      next.company = "Please select a ticket option.";
    }
    return next;
  }

  function validateStep2() {
    const next: Partial<Record<FormErrorKey, string>> = {};
    if (!form.heardAboutEvent) {
      next.heardAboutEvent = "Please select how you heard about this event.";
    }
    if (
      form.heardAboutEvent === HEARD_ABOUT_OTHER_LABEL &&
      !form.heardAboutEventOther.trim()
    ) {
      next.heardAboutEventOther = "Please tell us how you heard about this event.";
    }
    if (form.lookingFor.length === 0) {
      next.lookingFor = "Please select at least one option.";
    }
    if (form.offerCommunity.length === 0) {
      next.offerCommunity = "Please select at least one option.";
    }
    if (form.wantToMeet.length === 0) {
      next.wantToMeet = "Please select at least one option.";
    }
    return next;
  }

  function firstErrorKey(
    next: Partial<Record<FormErrorKey, string>>,
    order: readonly FormErrorKey[],
  ) {
    return order.find((key) => Boolean(next[key]));
  }

  function scrollToField(key: FormErrorKey) {
    const root = formScrollRef.current;
    if (!root) return;

    const run = () => {
      const section = root.querySelector(
        `[data-rsvp-field="${key}"]`,
      ) as HTMLElement | null;
      if (!section) return;

      section.scrollIntoView({ behavior: "smooth", block: "center" });

      const control = (section.querySelector(
        "[data-rsvp-control]",
      ) ||
        section.querySelector("input, select, textarea") ||
        section.querySelector("button")) as HTMLElement | null;

      if (!control) return;

      control.classList.remove("rsvp-field-flash");
      // Restart animation if triggered again quickly
      void control.offsetWidth;
      control.classList.add("rsvp-field-flash");
      window.setTimeout(() => control.classList.remove("rsvp-field-flash"), 900);
      control.focus({ preventScroll: true });
    };

    requestAnimationFrame(() => requestAnimationFrame(run));
  }

  function goNext() {
    if (hasTicketStep) {
      const next = validateTicketStep();
      setErrors(next);
      if (firstErrorKey(next, ["company"])) {
        scrollToField("company");
        return;
      }
      setErrors({});
      moveToStep(2);
      return;
    }

    const next = validateStep1();
    setErrors(next);
    const key = firstErrorKey(
      next,
      isJamRsvp
        ? (["name", "phone", "email"] as const)
        : isMinimalRsvp
        ? ([
            "name",
            "email",
            "phone",
            "company",
            "guestName",
            "guestEmail",
            "guestPhone",
          ] as const)
        : STEP1_FIELD_ORDER,
    );
    if (key) {
      scrollToField(key);
      return;
    }
    setErrors({});
    moveToStep(isMinimalRsvp || isJamRsvp ? 3 : 2);
  }

  function goToPayment() {
    if (step !== 2) return;
    if (hasTicketStep) {
      const next = validateStep1();
      setErrors(next);
      const key = firstErrorKey(next, [
        "name",
        "email",
        "phone",
        "guestName",
        "guestEmail",
        "guestPhone",
        "company",
      ]);
      if (key) {
        scrollToField(key);
        return;
      }
      setErrors({});
      moveToStep(3);
      return;
    }

    const next = validateStep2();
    setErrors(next);
    const key = firstErrorKey(next, STEP2_FIELD_ORDER);
    if (key) {
      scrollToField(key);
      return;
    }
    setErrors({});
    moveToStep(3);
  }

  async function payAndRegister() {
    if (step !== 3) return;

    const proofFile = paymentProofFile;
    if (isManualCheckout && !proofFile) {
      toast.error("Upload your payment screenshot before submitting.");
      return;
    }

    fireFunnel("rsvp_submit");
    setSubmitting(true);
    toast.dismiss();
    try {
      if (!isManualCheckout && couponCode.trim() && !applied) throw new Error("Apply your coupon or clear the code before paying.");
      const payload = {
        ...buildRsvpPayload(),
        formMode: isMinimalRsvp ? "minimal" as const : "full" as const,
        ticketId: selectedTicket?.id,
        ticketItems,
        couponCode: !isManualCheckout && applied ? couponCode.trim() : undefined,
      };

      if (isManualCheckout) {
        if (!proofFile) {
          throw new Error("Upload your payment screenshot before submitting.");
        }
        const provider =
          manualProvider ||
          paymentConfig?.methods.find((m) => m.type !== "razorpay")?.type ||
          "other";
        setStep("processing");
        const proofKey = await uploadPaymentProof(proofFile);
        await submitManualPaymentRegistration({
          ...payload,
          provider,
          proofKey,
        });
        setPaymentPendingReview(true);
        setStep("success");
        clearRsvpDraft(event.slug);
        setDraftRestored(false);
        toast.success(
          "Application submitted. Payment is pending organizer review.",
        );
        setSubmitting(false);
        return;
      }

      const order = await createPaymentOrder({
        ...payload,
        paymentMethod,
      });


      await openRazorpayCheckout({
        keyId: order.keyId,
        orderId: order.orderId,
        amount: order.amount,
        currency: order.currency,
        name: "Trizen Community",
        description: `${event.title} · Event Pass`,
        method: paymentMethod,
        prefill: order.prefill,
        onDismiss: () => {
      
          setSubmitting(false);
          toast.message("Payment cancelled. You can try again when ready.");
        },
        onSuccess: (response) => {
      
          void (async () => {
            try {
              setStep("processing");
              await verifyPaymentAndRegister({
                ...payload,
                paymentMethod,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              });
              setPaymentPendingReview(false);
              setStep("success");
              clearRsvpDraft(event.slug);
              setDraftRestored(false);
            } catch (err) {
              setStep(3);
              setPanelStep(3);
              setStepAnim(null);
              stepAnimatingRef.current = false;
              const message =
                err instanceof Error
                  ? err.message
                  : "Payment received but registration failed. Please contact support.";
              toast.error(message, { duration: 4500, closeButton: true });
            } finally {
              setSubmitting(false);
            }
          })();
        },
      });
    } catch (err) {
  
      setStep(3);
      setPanelStep(3);
      const message =
        err instanceof TypeError && /fetch/i.test(err.message)
          ? "Could not reach the server. Please try again."
          : err instanceof Error
            ? err.message
            : "Could not start payment.";
      toast.error(message, { duration: 3500, closeButton: true });
      setSubmitting(false);
    }
  }

  function selectPaymentProof(file?: File) {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Upload a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      toast.error("Payment screenshot must be smaller than 3 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setPaymentProof(String(reader.result || ""));
      setPaymentProofFile(file);
      setPaymentProofName(file.name);
    };
    reader.onerror = () => toast.error("Could not read that image.");
    reader.readAsDataURL(file);
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
  }

  const dateConfirmed = isMeetupDateConfirmed(event);
  const day = dateConfirmed ? new Date(event.dateISO + "T12:00:00") : null;
  const dayNum = day?.getDate();
  const monthShort = day
    ?.toLocaleDateString("en-IN", { month: "short" })
    .toUpperCase();
  const weekday = day?.toLocaleDateString("en-IN", { weekday: "long" });
  const ticketStepHeight = 320 + tickets.length * 68;

  const ticketSelector = (
    <Field
      fieldKey="company"
      label="Ticket"
      required
      error={errors.company}
    >
      {multi ? (
        <div className="divide-y rounded-lg border px-4">
          {tickets.map((ticket) => {
            const quantity = counts[ticket.id] || 0;
            const change = (delta: number) => {
              setQuantities({ ...counts, [ticket.id]: quantity + delta });
              setErrors((previous) => ({ ...previous, company: undefined }));
            };
            return (
              <div
                key={ticket.id}
                className="flex items-center justify-between gap-3 py-3"
              >
                <div>
                  <p className="font-medium">{ticket.label}</p>
                  <p className="text-sm text-muted-foreground">
                    ₹{ticket.amountInr.toLocaleString("en-IN")}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    className="size-9 rounded-full border disabled:opacity-30"
                    type="button"
                    aria-label={`Remove one ${ticket.label}`}
                    disabled={!quantity}
                    onClick={() => change(-1)}
                  >
                    −
                  </button>
                  <span className="min-w-5 text-center tabular-nums">
                    {quantity}
                  </span>
                  <button
                    className="size-9 rounded-full border disabled:opacity-30"
                    type="button"
                    aria-label={`Add one ${ticket.label}`}
                    disabled={guests + ticket.memberCount > capacity}
                    onClick={() => change(1)}
                  >
                    +
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid gap-2 sm:grid-cols-2">
          {tickets.map((ticket) => {
            const selected = (ticketId || selectedTicket?.id) === ticket.id;
            return (
              <button
                key={ticket.id}
                type="button"
                onClick={() => {
                  setTicketId(ticket.id);
                  setErrors((previous) => ({
                    ...previous,
                    company: undefined,
                    guestName: undefined,
                    guestPhone: undefined,
                    guestEmail: undefined,
                  }));
                }}
                className={cn(
                  "border px-4 py-3.5 text-left transition-colors",
                  selected
                    ? "border-[var(--brand-accent)] bg-[color-mix(in_oklab,var(--brand-accent)_8%,transparent)]"
                    : "border-[var(--color-border)] bg-[var(--color-surface)]",
                )}
              >
                <p className="text-sm font-medium text-foreground">
                  ₹{ticket.amountInr}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {ticket.label}
                </p>
              </button>
            );
          })}
        </div>
      )}
    </Field>
  );

  return (
    <main className="page-container flex h-[calc(100dvh-69px)] min-h-0 flex-col overflow-hidden py-1 md:h-[calc(100dvh-73px)] md:py-5">
      <Link
        to="/events/$slug"
        params={{ slug: event.slug }}
        className="inline-flex -ml-2 shrink-0 items-center gap-2 text-xs text-muted-foreground sm:text-sm"
      >
        <ArrowLeft className="size-4" />
        Event details
      </Link>
      <div
        className="min-h-0 flex-1 overflow-hidden rounded-xl border border-[var(--color-border-strong)] bg-white"
        style={
          hasTicketStep && panelStep === 1
            ? {
                flex: "0 1 auto",
                height: `${ticketStepHeight}px`,
                maxHeight: "100%",
              }
            : undefined
        }
      >
        {step === "success" ? (
          <SuccessView
            event={event}
            registrantName={form.name}
            pendingReview={paymentPendingReview}
          />
        ) : step === "processing" ? (
          <ProcessingView />
        ) : (
          <div className="grid h-full min-h-0 grid-cols-1 md:grid-cols-12">
            <div className="flex h-full min-h-0 min-w-0 flex-col md:col-span-8 md:border-r md:border-border/70">
                <header className="shrink-0 border-b border-[var(--color-border)] px-3 pb-2 pt-2 sm:px-6 sm:pb-2 sm:pt-3">
                <div className={cn("hidden items-center gap-2.5 sm:flex", hasTicketStep && "sm:hidden")}>
                  <span className="h-px w-6 bg-[var(--brand-accent)]" aria-hidden />
                  <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--brand-accent)]">
                    Registration
                  </p>
                </div>
                <h2 className="mt-0 break-words font-display text-base leading-tight tracking-tight text-foreground sm:mt-2 sm:text-[1.45rem]">
                  {event.title}
                </h2>
                <p className="mt-1 line-clamp-1 text-[11px] leading-relaxed text-muted-foreground sm:mt-1 sm:line-clamp-none sm:text-sm">
                  {meetupDateLabel(event)} · {isCasaGoa ? "7:30 PM – 1:00 AM (1 January)" : event.time} · {event.venue}
                </p>
                {draftRestored || hasRsvpDraftContent(form) ? (
                  <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <p className="text-xs text-[var(--brand-accent)]/90">
                      Your details are saved — reopen anytime to continue.
                    </p>
                    <button
                      type="button"
                      onClick={clearSavedDetails}
                      className="text-xs font-medium text-muted-foreground underline underline-offset-2 transition-colors hover:text-foreground"
                    >
                      Clear saved details
                    </button>
                  </div>
                ) : null}
                <Stepper
                  step={typeof step === "number" ? step : panelStep}
                  minimal={isMinimalRsvp || isJamRsvp}
                  ticketFlow={hasTicketStep}
                />
              </header>

              <form onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col">
                <div
                  ref={formScrollRef}
                  className="rsvp-step-viewport scrollbar-none min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain px-4 py-4 pb-5 [-webkit-overflow-scrolling:touch] sm:px-6 sm:py-5"
                >
                  {!hasTicketStep ? (
                    <MobileEventSummary
                      event={event}
                      monthShort={monthShort}
                      dayNum={dayNum}
                      weekday={weekday}
                      dateConfirmed={dateConfirmed}
                    />
                  ) : null}

                  <div
                    key={panelStep}
                    className={cn(
                      "rsvp-step",
                      stepAnim === "exit-forward" && "rsvp-step-exit-forward",
                      stepAnim === "exit-back" && "rsvp-step-exit-back",
                      stepAnim === "enter-forward" && "rsvp-step-enter-forward",
                      stepAnim === "enter-back" && "rsvp-step-enter-back",
                    )}
                  >
                  {panelStep === 1 && hasTicketStep ? (
                    <section className="space-y-5">
                      <div>
                        <h3 className="text-base font-medium text-foreground">
                          Select tickets
                        </h3>
                      </div>
                      {ticketSelector}
                    </section>
                  ) : null}

                  {((panelStep === 1 && !hasTicketStep) ||
                    (panelStep === 2 && hasTicketStep)) ? (
                    <section className="space-y-5">
                      <div>
                        <h3 className="text-base font-medium text-foreground">
                          {hasTicketStep
                            ? "Your details"
                            : isMinimalRsvp
                            ? "Register for the evening"
                            : "Your details"}
                        </h3>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {isJamRsvp
                            ? "Enter your name and mobile number. Email is optional."
                            : isCasaGoa
                            ? hasTicketStep
                              ? "Enter your details to continue with your booking."
                              : "Enter your details, select your preferred pass and complete payment to confirm your booking."
                            : isMinimalRsvp
                            ? hasTicketStep
                              ? "Enter your details to continue with your booking."
                              : "Choose your pass, enter your details and complete payment to secure your place."
                            : "Tell us a bit about yourself to continue."}
                        </p>
                      </div>

                      <Field
                        fieldKey="name"
                        label="Name"
                        required
                        error={errors.name}
                        count={form.name.length}
                        max={FIELD_LIMITS.name}
                      >
                        <Input
                          value={form.name}
                          onChange={(e) => update("name", e.target.value)}
                          placeholder="Enter your full name"
                          autoComplete="name"
                          maxLength={FIELD_LIMITS.name}
                          className={fieldClass}
                        />
                      </Field>

                      <Field
                        fieldKey="email"
                        label={isJamRsvp ? "Email (optional)" : "Email"}
                        required={!isJamRsvp}
                        error={errors.email}
                        count={form.email.length}
                        max={FIELD_LIMITS.email}
                      >
                        <Input
                          type="email"
                          value={form.email}
                          onChange={(e) => update("email", e.target.value)}
                          placeholder="you@email.com"
                          autoComplete="email"
                          maxLength={FIELD_LIMITS.email}
                          className={fieldClass}
                        />
                      </Field>

                      <Field
                        fieldKey="phone"
                        label="Mobile number"
                        required
                        error={errors.phone}
                        hint="10-digit Indian mobile number"
                        count={form.phone.length}
                        max={FIELD_LIMITS.phone}
                      >
                        <div className="flex gap-1.5">
                          <span
                            className={cn(
                              fieldClass,
                              "inline-flex w-[3.25rem] shrink-0 items-center justify-center px-0 text-sm text-muted-foreground",
                            )}
                            aria-label="Country code +91"
                          >
                            +91
                          </span>
                          <Input
                            type="tel"
                            inputMode="numeric"
                            value={form.phone}
                            onChange={(e) =>
                              update(
                                "phone",
                                e.target.value.replace(/\D/g, "").slice(0, FIELD_LIMITS.phone),
                              )
                            }
                            placeholder="9876543210"
                            autoComplete="tel-national"
                            maxLength={FIELD_LIMITS.phone}
                            className={cn(fieldClass, "min-w-0 flex-1")}
                          />
                        </div>
                      </Field>

                      {isMinimalRsvp && !isJamRsvp ? (
                        <>
                        {!hasTicketStep ? ticketSelector : null}

                        {needsGuest ? (
                          <div className="space-y-4 border border-[var(--color-border)] bg-[var(--color-background-alt)] p-4">
                            <div>
                              <p className="text-sm font-medium text-foreground">
                                Second member details
                              </p>
                              <p className="mt-1 text-xs text-muted-foreground">
                                Required for the 2 members ticket.
                              </p>
                            </div>
                            <Field
                              fieldKey="guestName"
                              label="Second member name"
                              required
                              error={errors.guestName}
                              count={form.guestName.length}
                              max={FIELD_LIMITS.name}
                            >
                              <Input
                                value={form.guestName}
                                onChange={(e) =>
                                  update("guestName", e.target.value)
                                }
                                placeholder="Enter second member name"
                                maxLength={FIELD_LIMITS.name}
                                className={fieldClass}
                              />
                            </Field>
                            <Field
                              fieldKey="guestEmail"
                              label="Second member email"
                              required
                              error={errors.guestEmail}
                              count={form.guestEmail.length}
                              max={FIELD_LIMITS.email}
                            >
                              <Input
                                type="email"
                                value={form.guestEmail}
                                onChange={(e) =>
                                  update("guestEmail", e.target.value)
                                }
                                placeholder="second@email.com"
                                maxLength={FIELD_LIMITS.email}
                                className={fieldClass}
                              />
                            </Field>
                            <Field
                              fieldKey="guestPhone"
                              label="Second member mobile"
                              required
                              error={errors.guestPhone}
                              count={form.guestPhone.length}
                              max={FIELD_LIMITS.phone}
                            >
                              <div className="flex gap-1.5">
                                <span
                                  className={cn(
                                    fieldClass,
                                    "inline-flex w-[3.25rem] shrink-0 items-center justify-center px-0 text-sm text-muted-foreground",
                                  )}
                                  aria-label="Country code +91"
                                >
                                  +91
                                </span>
                                <Input
                                  type="tel"
                                  inputMode="numeric"
                                  value={form.guestPhone}
                                  onChange={(e) =>
                                    update(
                                      "guestPhone",
                                      e.target.value
                                        .replace(/\D/g, "")
                                        .slice(0, FIELD_LIMITS.phone),
                                    )
                                  }
                                  placeholder="9876543210"
                                  maxLength={FIELD_LIMITS.phone}
                                  className={cn(fieldClass, "min-w-0 flex-1")}
                                />
                              </div>
                            </Field>
                          </div>
                        ) : null}
                        </>
                      ) : isJamRsvp ? null : (
                        <>
                      <Field
                        fieldKey="linkedin"
                        label="What is your LinkedIn profile URL?"
                        required
                        error={errors.linkedin}
                        count={form.linkedin.length}
                        max={FIELD_LIMITS.linkedin}
                      >
                        <Input
                          value={form.linkedin}
                          onChange={(e) => update("linkedin", e.target.value)}
                          placeholder="https://linkedin.com/in/username"
                          maxLength={FIELD_LIMITS.linkedin}
                          className={fieldClass}
                        />
                      </Field>

                      <Field
                        fieldKey="role"
                        label="What best describes your role?"
                        required
                        error={errors.role}
                      >
                        <select
                          value={form.role}
                          onChange={(e) => update("role", e.target.value)}
                          className={cn(selectClass, !form.role && "text-muted-foreground/65")}
                        >
                          <option value="">Select your role</option>
                          {roleOptions.map((role) => (
                            <option key={role} value={role}>
                              {role}
                            </option>
                          ))}
                        </select>
                      </Field>

                      <Field
                        fieldKey="company"
                        label="What is your startup or company name?"
                        required
                        error={errors.company}
                        count={form.company.length}
                        max={FIELD_LIMITS.company}
                      >
                        <Input
                          value={form.company}
                          onChange={(e) => update("company", e.target.value)}
                          placeholder="Enter your startup or company name"
                          maxLength={FIELD_LIMITS.company}
                          className={fieldClass}
                        />
                      </Field>

                      <Field
                        fieldKey="startupStage"
                        label="What stage is your startup or venture currently in?"
                        required
                        error={errors.startupStage}
                      >
                        <select
                          value={form.startupStage}
                          onChange={(e) => update("startupStage", e.target.value)}
                          className={cn(
                            selectClass,
                            !form.startupStage && "text-muted-foreground/65",
                          )}
                        >
                          <option value="">Select an option</option>
                          {startupStages.map((stage) => (
                            <option key={stage} value={stage}>
                              {stage}
                            </option>
                          ))}
                        </select>
                      </Field>

                      <Field
                        fieldKey="gtmChallenges"
                        label="Which go-to-market challenges are most relevant to your startup today? Select 3 options."
                        required
                        error={errors.gtmChallenges}
                        hint={`${form.gtmChallenges.length}/3 selected`}
                      >
                        <MultiSelectDropdown
                          options={gtmChallengeOptions}
                          selected={form.gtmChallenges}
                          onToggle={toggleGtmChallenge}
                          max={3}
                          placeholder="Select 3 challenges"
                        />
                      </Field>

                      <Field
                        fieldKey="leaveWith"
                        label="What are you hoping to leave this session with?"
                        required
                        error={errors.leaveWith}
                      >
                        <MultiSelectDropdown
                          options={leaveWithOptions}
                          selected={form.leaveWith}
                          onToggle={toggleLeaveWith}
                          placeholder="Select one or more"
                        />
                      </Field>

                      <Field
                        fieldKey="industry"
                        label="What industry is your startup or company in?"
                        required
                        error={errors.industry}
                      >
                        <select
                          value={form.industry}
                          onChange={(e) => update("industry", e.target.value)}
                          className={cn(
                            selectClass,
                            !form.industry && "text-muted-foreground/65",
                          )}
                        >
                          <option value="">Select industry</option>
                          {industries.map((industry) => (
                            <option key={industry} value={industry}>
                              {industry}
                            </option>
                          ))}
                        </select>
                      </Field>
                        </>
                      )}
                    </section>
                  ) : null}

                  {panelStep === 2 && !hasTicketStep ? (
                    <section className="space-y-6">
                      <div data-rsvp-field="heardAboutEvent">
                        <Label className="text-[13px] font-medium text-foreground/90">
                          How did you hear about this event?{" "}
                          <span className="text-primary">*</span>
                        </Label>
                        <div
                          data-rsvp-control
                          className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2"
                        >
                          {heardAboutOptions.map((option) => {
                            const selected = form.heardAboutEvent === option;
                            return (
                              <button
                                key={option}
                                type="button"
                                onClick={() => {
                                  update("heardAboutEvent", option);
                                  if (option !== HEARD_ABOUT_OTHER_LABEL) {
                                    update("heardAboutEventOther", "");
                                  }
                                }}
                                className={cn(
                                  optionCardClass,
                                  selected
                                    ? "border-[var(--brand-accent)] bg-[color-mix(in_oklab,var(--brand-accent)_8%,transparent)] text-foreground"
                                    : "border-[var(--color-border)] bg-[var(--color-surface)] text-foreground/85 hover:border-[var(--brand-accent)]/35",
                                )}
                              >
                                <span
                                  className={cn(
                                    "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                                    selected
                                      ? "border-[var(--brand-accent)]"
                                      : "border-[var(--color-border)]",
                                  )}
                                  aria-hidden
                                >
                                  {selected ? (
                                    <span className="h-2 w-2 rounded-full bg-[var(--brand-accent)]" />
                                  ) : null}
                                </span>
                                <span className="min-w-0 text-left">{option}</span>
                              </button>
                            );
                          })}
                        </div>
                        {errors.heardAboutEvent ? (
                          <p className="mt-1.5 text-xs text-destructive">
                            {errors.heardAboutEvent}
                          </p>
                        ) : null}
                      </div>

                      {form.heardAboutEvent === HEARD_ABOUT_OTHER_LABEL ? (
                        <Field
                          fieldKey="heardAboutEventOther"
                          label="Please specify"
                          required
                          error={errors.heardAboutEventOther}
                          count={form.heardAboutEventOther.length}
                          max={FIELD_LIMITS.heardAboutEventOther}
                        >
                          <input
                            value={form.heardAboutEventOther}
                            onChange={(e) =>
                              update("heardAboutEventOther", e.target.value)
                            }
                            placeholder="Friend, newsletter, event page, etc."
                            maxLength={FIELD_LIMITS.heardAboutEventOther}
                            className={fieldClass}
                          />
                        </Field>
                      ) : null}

                      <div data-rsvp-field="lookingFor">
                        <Label className="text-[13px] font-medium text-foreground/90">
                          What are you looking for today?{" "}
                          <span className="text-primary">*</span>
                        </Label>
                        <div
                          data-rsvp-control
                          className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2"
                        >
                          {lookingForOptions.map((option) => {
                            const selected = form.lookingFor.includes(option);
                            return (
                              <button
                                key={option}
                                type="button"
                                onClick={() => toggleLookingFor(option)}
                                className={cn(
                                  optionCardClass,
                                  selected
                                    ? "border-[var(--brand-accent)] bg-[color-mix(in_oklab,var(--brand-accent)_8%,transparent)] text-foreground"
                                    : "border-[var(--color-border)] bg-[var(--color-surface)] text-foreground/85 hover:border-[var(--brand-accent)]/35",
                                )}
                              >
                                <span
                                  className={cn(
                                    checkBoxClass,
                                    selected
                                      ? "border-[var(--brand-accent)] bg-[var(--brand-accent)] text-white"
                                      : "border-[var(--color-border)]",
                                  )}
                                  aria-hidden
                                >
                                  {selected ? (
                                    <Check className="h-3 w-3" strokeWidth={3} />
                                  ) : null}
                                </span>
                                {option}
                              </button>
                            );
                          })}
                        </div>
                        {errors.lookingFor ? (
                          <p className="mt-1.5 text-xs text-destructive">{errors.lookingFor}</p>
                        ) : null}
                      </div>

                      <div data-rsvp-field="offerCommunity">
                        <Label className="text-[13px] font-medium text-foreground/90">
                          What can you offer the community?{" "}
                          <span className="text-primary">*</span>
                        </Label>
                        <p className="mt-1 text-xs text-muted-foreground">
                          Skills, experience, mentoring — how you can help others.
                        </p>
                        <div
                          data-rsvp-control
                          className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2"
                        >
                          {offerCommunityOptions.map((option) => {
                            const selected = form.offerCommunity.includes(option);
                            return (
                              <button
                                key={option}
                                type="button"
                                onClick={() => toggleOfferCommunity(option)}
                                className={cn(
                                  optionCardClass,
                                  selected
                                    ? "border-[var(--brand-accent)] bg-[color-mix(in_oklab,var(--brand-accent)_8%,transparent)] text-foreground"
                                    : "border-[var(--color-border)] bg-[var(--color-surface)] text-foreground/85 hover:border-[var(--brand-accent)]/35",
                                )}
                              >
                                <span
                                  className={cn(
                                    checkBoxClass,
                                    selected
                                      ? "border-[var(--brand-accent)] bg-[var(--brand-accent)] text-white"
                                      : "border-[var(--color-border)]",
                                  )}
                                  aria-hidden
                                >
                                  {selected ? (
                                    <Check className="h-3 w-3" strokeWidth={3} />
                                  ) : null}
                                </span>
                                {option}
                              </button>
                            );
                          })}
                        </div>
                        {errors.offerCommunity ? (
                          <p className="mt-1.5 text-xs text-destructive">
                            {errors.offerCommunity}
                          </p>
                        ) : null}
                      </div>

                      <div data-rsvp-field="wantToMeet">
                        <Label className="text-[13px] font-medium text-foreground/90">
                          Who would you like to meet?{" "}
                          <span className="text-primary">*</span>
                        </Label>
                        <p className="mt-1 text-xs text-muted-foreground">
                          Founders, builders, investors, operators — who should we connect you with?
                        </p>
                        <div
                          data-rsvp-control
                          className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2"
                        >
                          {wantToMeetOptions.map((option) => {
                            const selected = form.wantToMeet.includes(option);
                            return (
                              <button
                                key={option}
                                type="button"
                                onClick={() => toggleWantToMeet(option)}
                                className={cn(
                                  optionCardClass,
                                  selected
                                    ? "border-[var(--brand-accent)] bg-[color-mix(in_oklab,var(--brand-accent)_8%,transparent)] text-foreground"
                                    : "border-[var(--color-border)] bg-[var(--color-surface)] text-foreground/85 hover:border-[var(--brand-accent)]/35",
                                )}
                              >
                                <span
                                  className={cn(
                                    checkBoxClass,
                                    selected
                                      ? "border-[var(--brand-accent)] bg-[var(--brand-accent)] text-white"
                                      : "border-[var(--color-border)]",
                                  )}
                                  aria-hidden
                                >
                                  {selected ? (
                                    <Check className="h-3 w-3" strokeWidth={3} />
                                  ) : null}
                                </span>
                                {option}
                              </button>
                            );
                          })}
                        </div>
                        {errors.wantToMeet ? (
                          <p className="mt-1.5 text-xs text-destructive">{errors.wantToMeet}</p>
                        ) : null}
                      </div>

                      <Field
                        label="Anything else about what you can offer? (optional)"
                        count={form.canHelpWith.length}
                        max={FIELD_LIMITS.canHelpWith}
                      >
                        <textarea
                          value={form.canHelpWith}
                          onChange={(e) => update("canHelpWith", e.target.value)}
                          placeholder="A short note on skills, intros, or experience…"
                          maxLength={FIELD_LIMITS.canHelpWith}
                          className={textareaClass}
                        />
                      </Field>

                      <Field
                        label="Biggest challenge you're facing"
                        count={form.biggestChallenge.length}
                        max={FIELD_LIMITS.biggestChallenge}
                      >
                        <textarea
                          value={form.biggestChallenge}
                          onChange={(e) => update("biggestChallenge", e.target.value)}
                          placeholder="Hiring, pricing, distribution, fundraising…"
                          maxLength={FIELD_LIMITS.biggestChallenge}
                          className={textareaClass}
                        />
                      </Field>

                      <div className="space-y-3">
                        <div className="border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
                          <div className="flex items-start gap-3">
                            <button
                              type="button"
                              onClick={() => {
                                update("joinWhatsapp", !form.joinWhatsapp);
                              }}
                              className={cn(
                                checkBoxClass,
                                "mt-0.5",
                                form.joinWhatsapp
                                  ? "border-[var(--brand-accent)] bg-[var(--brand-accent)] text-white"
                                  : "border-[var(--color-border)] bg-[var(--color-surface)]",
                              )}
                              aria-pressed={form.joinWhatsapp}
                              aria-label="Join our WhatsApp Community"
                            >
                              {form.joinWhatsapp ? (
                                <Check className="h-3 w-3" strokeWidth={3} />
                              ) : null}
                            </button>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-medium text-foreground">
                                Join our WhatsApp Community?
                              </p>
                              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                                Get meetup updates and connect with other founders.
                              </p>
                              <a
                                href={links.community}
                                target="_blank"
                                rel="noreferrer"
                                onClick={() => update("joinWhatsapp", true)}
                                className="mt-2.5 inline-flex items-center gap-2 border border-[var(--brand-accent)]/30 bg-[color-mix(in_oklab,var(--brand-accent)_8%,transparent)] px-3 py-1.5 text-xs font-medium text-[var(--brand-accent)] transition-colors hover:bg-[color-mix(in_oklab,var(--brand-accent)_12%,transparent)]"
                              >
                                <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.75} />
                                Open community invite
                              </a>
                            </div>
                          </div>
                        </div>

                        <div className="border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
                          <CheckboxRow
                            checked={form.subscribeUpdates}
                            onChange={(checked) => update("subscribeUpdates", checked)}
                            label="Subscribe to monthly updates?"
                          />
                        </div>
                      </div>

                      <Field
                        label="Any questions?"
                        count={form.questions.length}
                        max={FIELD_LIMITS.questions}
                      >
                        <textarea
                          value={form.questions}
                          onChange={(e) => update("questions", e.target.value)}
                          placeholder="Anything else we should know…"
                          maxLength={FIELD_LIMITS.questions}
                          className={textareaClass}
                        />
                      </Field>
                    </section>
                  ) : null}

                  {panelStep === 3 ? (
                    <section className="space-y-5">
                      {!isManualCheckout && <div className="rounded-xl border p-4">
                        <label htmlFor="checkout-coupon" className="text-sm font-medium">Coupon code (optional)</label>
                        <div className="mt-2 flex gap-2"><input id="checkout-coupon" className={fieldClass} value={couponCode} maxLength={40} onChange={e => {setCouponCode(e.target.value.toUpperCase()); setQuote(null);}} />
                        <button type="button" className="btn-secondary" disabled={!couponCode.trim()} onClick={async () => {
                          if (applied) { setCouponCode(""); setQuote(null); return; }
                          try { setQuote({ ...await quoteCoupon(event.slug, selectedTicket?.id, couponCode.trim(), ticketItems), key: quoteKey }); }
                          catch (error) { setQuote(null); toast.error(error instanceof Error ? error.message : "Could not apply coupon."); }
                        }}>{applied ? "Remove" : "Apply"}</button></div>
                        {applied && <p role="status" className="mt-2 text-sm">Discount ₹{applied.discountInr} · Pay ₹{feeInr}</p>}
                      </div>}
                      <div>
                        <h3 className="text-base font-medium text-foreground">
                          {isManualCheckout
                            ? "Complete payment"
                            : "Select a payment method"}
                        </h3>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {isManualCheckout
                            ? manualQrMethod
                              ? `Scan the payment QR code, pay ₹${feeInr}${passLabel ? ` for ${passLabel}` : ""}, then upload your payment screenshot below.`
                              : `Pay ₹${feeInr} using one of the options below, then upload your payment screenshot.`
                            : `Complete your ₹${feeInr} registration fee securely via Razorpay.`}
                        </p>
                      </div>

                      {isManualCheckout ? (
                        <div className="space-y-3">
                          {manualQrMethod ? (
                            <div className="border border-[var(--color-border)] bg-[var(--color-surface)] p-4 md:hidden">
                              <p className="text-xs font-medium text-foreground">
                                Scan this QR code to pay ₹{feeInr}
                              </p>
                              <img
                                src={manualQrMethod.qrImageUrl}
                                alt={`Payment QR for ${event.title}`}
                                className="mx-auto mt-3 max-h-64 w-auto object-contain"
                              />
                            </div>
                          ) : null}
                          {(paymentConfig?.methods || [])
                            .filter((m) => m.type !== "razorpay")
                            .map((method) => {
                              const selected = manualProvider === method.type;
                              return (
                                <button
                                  key={method.type}
                                  type="button"
                                  onClick={() => setManualProvider(method.type)}
                                  className={cn(
                                    "w-full border border-[var(--color-border)] px-4 py-3.5 text-left transition-colors",
                                    selected
                                      ? "bg-[color-mix(in_oklab,var(--brand-accent)_8%,transparent)]"
                                      : "bg-[var(--color-surface)]",
                                  )}
                                >
                                  <p className="text-sm font-medium capitalize text-foreground">
                                    {method.label ||
                                      method.type.replace(/_/g, " ")}
                                  </p>
                                  {method.upiId ? (
                                    <p className="mt-1 text-xs text-muted-foreground">
                                      UPI: {method.upiId}
                                    </p>
                                  ) : null}
                                  {method.paymentNumber ? (
                                    <p className="mt-1 text-xs text-muted-foreground">
                                      Number: {method.paymentNumber}
                                    </p>
                                  ) : null}
                                  {method.paymentLink ? (
                                    <a
                                      href={method.paymentLink}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="mt-1 block text-xs text-[var(--brand-accent)] underline"
                                      onClick={(e) => e.stopPropagation()}
                                    >
                                      Open payment link
                                    </a>
                                  ) : null}
                                  {method.instructions ? (
                                    <p className="mt-2 text-xs text-muted-foreground">
                                      {method.instructions}
                                    </p>
                                  ) : null}
                                </button>
                              );
                            })}
                          <Field label="Payment screenshot" required>
                            <label className="flex cursor-pointer items-center gap-3 border border-dashed border-[var(--color-border)] bg-[var(--color-background-alt)] px-4 py-3 transition-colors hover:border-[var(--brand-accent)]">
                              <ImagePlus className="size-5 shrink-0 text-[var(--brand-accent)]" />
                              <span className="min-w-0 text-sm text-foreground">
                                {paymentProofName || "Upload payment proof"}
                                <span className="mt-0.5 block text-xs text-muted-foreground">
                                  JPG, PNG, or WebP · maximum 3 MB
                                </span>
                              </span>
                              <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                className="sr-only"
                                onChange={(e) =>
                                  selectPaymentProof(e.target.files?.[0])
                                }
                                required={!paymentProof}
                              />
                            </label>
                            {paymentProof ? (
                              <div className="relative mt-3 w-fit">
                                <img
                                  src={paymentProof}
                                  alt="Selected payment proof"
                                  className="max-h-48 w-auto border border-[var(--color-border)] object-contain"
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    setPaymentProof("");
                                    setPaymentProofFile(null);
                                    setPaymentProofName("");
                                  }}
                                  className="absolute right-2 top-2 inline-flex size-7 items-center justify-center rounded-full bg-black/75 text-white shadow-sm transition-colors hover:bg-black"
                                  aria-label="Remove payment screenshot"
                                  title="Remove image"
                                >
                                  <X className="size-4" aria-hidden />
                                </button>
                              </div>
                            ) : null}
                          </Field>
                        </div>
                      ) : (
                      <div className="overflow-hidden border border-[var(--color-border)]">
                        {PAYMENT_OPTIONS.map((option, index) => {
                          const Icon = option.icon;
                          const selected = paymentMethod === option.id;
                          return (
                            <button
                              key={option.id}
                              type="button"
                              onClick={() => setPaymentMethod(option.id)}
                              className={cn(
                                "flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors",
                                index > 0 && "border-t border-[var(--color-border)]",
                                selected
                                  ? "bg-[color-mix(in_oklab,var(--brand-accent)_8%,transparent)]"
                                  : "bg-[var(--color-surface)] hover:bg-[var(--color-background-alt)]",
                              )}
                            >
                              <span
                                className={cn(
                                  checkBoxClass,
                                  selected
                                    ? "border-[var(--brand-accent)]"
                                    : "border-[var(--color-border)]",
                                )}
                                aria-hidden
                              >
                                {selected ? (
                                  <span className="h-2 w-2 bg-[var(--brand-accent)]" />
                                ) : null}
                              </span>
                              <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-[var(--color-border)] bg-[var(--color-background-alt)] text-[var(--brand-accent)]">
                                <Icon className="h-4 w-4" strokeWidth={1.75} />
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block text-sm font-medium text-foreground">
                                  {option.label}
                                </span>
                                <span className="mt-0.5 block break-words text-xs text-muted-foreground">
                                  {option.hint}
                                </span>
                              </span>
                              {option.id === "card" ? (
                                <span className="hidden text-[11px] font-medium text-[var(--brand-accent)] sm:inline">
                                  via Razorpay
                                </span>
                              ) : null}
                            </button>
                          );
                        })}
                      </div>
                      )}

                    </section>
                  ) : null}
                  </div>
                </div>

                <footer className="shrink-0 border-t border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 sm:px-6 sm:py-3.5">
                  {hasTicketStep && step === 1 ? (
                    <div className="flex items-center justify-between gap-3 text-sm md:hidden">
                      <span className="min-w-0 truncate text-muted-foreground">
                        {multi
                          ? `${lines.reduce((sum, line) => sum + line.quantity, 0)} tickets · ${guests} guests`
                          : passLabel || "Select a ticket"}
                        <span className="block font-semibold text-foreground">
                          ₹{feeInr.toLocaleString("en-IN")}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={goNext}
                        className={cn(btnPrimaryClass, "min-h-10 shrink-0 px-4")}
                      >
                        Continue
                        <ArrowRight className="size-3.5" aria-hidden />
                      </button>
                    </div>
                  ) : null}
                  <div
                    className={cn(
                      "flex min-w-0 items-stretch gap-2 sm:gap-3",
                      hasTicketStep && step === 1 && "hidden md:flex",
                    )}
                  >
                    {step === 2 || step === 3 ? (
                      <button
                        type="button"
                        onClick={() =>
                          moveToStep(
                            step === 3
                              ? (hasTicketStep ? 2 : isMinimalRsvp || isJamRsvp ? 1 : 2)
                              : 1,
                          )
                        }
                        className={cn(btnSecondaryClass, "shrink-0 px-3 sm:px-5")}
                      >
                        <ArrowLeft
                          className="size-3.5"
                          strokeWidth={1.75}
                          aria-hidden
                        />
                        Back
                      </button>
                    ) : (
                      <span />
                    )}
                    {step === 1 ? (
                      <button
                        type="button"
                        onClick={goNext}
                        className={cn(btnPrimaryClass, "min-w-0 flex-1 px-3 sm:flex-none sm:px-6")}
                      >
                        {isMinimalRsvp || isJamRsvp
                          ? hasTicketStep
                            ? "Continue to details"
                            : "Continue to payment"
                          : "Next step"}
                        <ArrowRight
                          className="size-3.5 shrink-0"
                          strokeWidth={1.75}
                          aria-hidden
                        />
                      </button>
                    ) : step === 2 ? (
                      <button
                        type="button"
                        onClick={goToPayment}
                        className={cn(btnPrimaryClass, "min-w-0 flex-1 px-3 sm:flex-none sm:px-6")}
                      >
                        {hasTicketStep ? "Continue to payment" : "Next step"}
                        <ArrowRight
                          className="size-3.5 shrink-0"
                          strokeWidth={1.75}
                          aria-hidden
                        />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void payAndRegister()}
                        disabled={
                          submitting ||
                          (isManualCheckout && !paymentProofFile)
                        }
                        className={cn(
                          btnPrimaryClass,
                          "min-w-0 flex-1 px-3 text-[13px] sm:flex-none sm:px-6 sm:text-sm",
                        )}
                      >
                        {submitting ? (
                          <>
                            <Loader2
                              className="size-3.5 shrink-0 animate-spin"
                              strokeWidth={1.75}
                              aria-hidden
                            />
                            <span className="truncate">
                              {isManualCheckout
                                ? "Submitting…"
                                : "Opening checkout…"}
                            </span>
                          </>
                        ) : (
                          <>
                            <CreditCard
                              className="size-3.5 shrink-0"
                              strokeWidth={1.75}
                              aria-hidden
                            />
                            <span className="truncate">
                              {isManualCheckout
                                ? paymentProofFile
                                  ? "I've paid — submit"
                                  : "Upload proof to continue"
                                : "Proceed to payment"}
                            </span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </footer>
              </form>
            </div>

            <aside className="hidden min-h-0 flex-col overflow-y-auto bg-secondary/40 md:col-span-4 md:flex">
              <div className="flex min-h-0 flex-col px-7 py-8 lg:px-8 lg:py-10">
                {step === 3 || hasTicketStep ? (
                  <>
                    <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-primary">
                      Booking summary
                    </p>
                    <h3 className="mt-4 font-display text-[1.45rem] leading-snug tracking-tight text-foreground">
                      {event.title}
                    </h3>
                    <div className="mt-6 space-y-3 text-sm">
                      {multi && <p className="text-sm text-muted-foreground">{lines.reduce((sum, line) => sum + line.quantity, 0)} passes · {guests} guests</p>}
                      {multi ? lines.map(({ticket, quantity}) => <div key={ticket.id} className="flex justify-between gap-3"><span>{ticket.label} × {quantity}</span><span>₹{(ticket.amountInr * quantity).toLocaleString("en-IN")}</span></div>) : (
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-muted-foreground">
                          {passLabel
                            ? passLabel
                            : "Event Pass × 1"}
                        </span>
                        <span className="font-medium text-foreground">
                          ₹{subtotal}
                        </span>
                      </div>
                      )}
                      {applied && <div className="flex justify-between text-emerald-700"><span>{couponCode} discount</span><span>−₹{applied.discountInr}</span></div>}
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-muted-foreground">Sub total</span>
                        <span className="font-medium text-foreground">
                          ₹{subtotal}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3 border-t border-border/70 pt-3">
                        <span className="font-medium text-foreground">Total</span>
                        <span className="font-display text-2xl text-foreground">
                          ₹{feeInr}
                        </span>
                      </div>
                    </div>
                    {step === 3 && isManualCheckout && manualQrMethod ? (
                      <div className="mt-6 hidden border border-border/70 bg-card p-4 text-center md:block">
                        <p className="text-xs font-medium text-foreground">
                          Scan to pay ₹{feeInr}
                        </p>
                        <img
                          src={manualQrMethod.qrImageUrl}
                          alt={`Payment QR for ${event.title}`}
                          className="mx-auto mt-3 max-h-64 w-auto object-contain"
                        />
                        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                          Complete the payment, then upload the payment
                          screenshot in the form.
                        </p>
                      </div>
                    ) : null}
                    <div className="mt-6 flex items-start gap-2.5 rounded-none border border-border/70 bg-card/80 px-3.5 py-3 text-xs leading-relaxed text-muted-foreground">
                      <Info
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary"
                        strokeWidth={1.75}
                      />
                      <p>
                        {isManualCheckout
                          ? "Your registration will remain under review until the organizer verifies your payment proof."
                          : "We do not store your card details or financial information. Payments are processed securely by Razorpay."}
                      </p>
                    </div>
                    <p className="mt-auto pt-10 text-xs leading-relaxed text-muted-foreground">
                      By proceeding, you agree to share registration details with
                      {event.organization?.name || event.title} for event
                      coordination.
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-primary">
                      Event summary
                    </p>
                    <div className="mt-5 flex h-[4.75rem] w-[4.75rem] flex-col items-center justify-center rounded-none bg-card px-1 text-center shadow-sm ring-1 ring-border/80">
                      {dateConfirmed ? (
                        <>
                          <span className="text-[11px] font-medium uppercase tracking-wider text-primary">
                            {monthShort}
                          </span>
                          <span className="font-display text-3xl leading-none text-foreground">
                            {dayNum}
                          </span>
                        </>
                      ) : (
                        <span className="text-[9px] font-semibold uppercase leading-[1.2] tracking-[0.06em] text-foreground">
                          To be confirmed
                        </span>
                      )}
                    </div>
                    <span className="mt-5 inline-flex w-fit rounded-none bg-primary/10 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-primary">
                      Registration open
                    </span>
                    <h3 className="mt-3 font-display text-[1.65rem] leading-snug tracking-tight text-foreground">
                      {event.title}
                    </h3>
                    <ul className="mt-6 space-y-3.5 text-sm text-muted-foreground">
                      <li className="flex items-start gap-2.5">
                        <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-primary" strokeWidth={1.75} />
                        <span>
                          <span className="block text-[11px] uppercase tracking-[0.12em] text-muted-foreground/80">
                            Date
                          </span>
                          <span className="font-medium text-foreground">{meetupDateLabel(event)}</span>
                        </span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <Clock className="mt-0.5 h-4 w-4 shrink-0 text-primary" strokeWidth={1.75} />
                        <span>
                          <span className="block text-[11px] uppercase tracking-[0.12em] text-muted-foreground/80">
                            Time
                          </span>
                          <span className="font-medium text-foreground">
                            {dateConfirmed && weekday ? `${weekday} · ${event.time}` : event.time}
                          </span>
                        </span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" strokeWidth={1.75} />
                        <span>
                          <span className="block text-[11px] uppercase tracking-[0.12em] text-muted-foreground/80">
                            Venue
                          </span>
                          <span className="font-medium text-foreground">
                            {event.venue}
                            {event.space ? ` · ${event.space}` : ""}
                          </span>
                          {event.address ? (
                            <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
                              {event.address}
                            </span>
                          ) : (
                            <span className="mt-0.5 block text-xs text-muted-foreground">
                              {event.city}
                            </span>
                          )}
                        </span>
                      </li>
                    </ul>
                    <p className="mt-auto pt-10 text-xs text-muted-foreground">
                      {isCasaGoa ? "Passes from ₹3,999 · Limited to 70 guests · New Year's Eve celebration" : <>₹{feeInr} registration ·{" "}
                      {typeof event.seats === "number" ? `${event.seats} seats` : "Limited seats"}
                      {isMinimalRsvp ? " · Live music evening" : " · No pitching"}</>}
                    </p>
                  </>
                )}
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}

function CheckboxRow({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex w-full items-center gap-3 text-left text-sm text-foreground"
    >
      <span
        className={cn(
          checkBoxClass,
          checked
            ? "border-[var(--brand-accent)] bg-[var(--brand-accent)] text-white"
            : "border-[var(--color-border)] bg-[var(--color-surface)]",
        )}
        aria-hidden
      >
        {checked ? <Check className="h-3 w-3" strokeWidth={3} /> : null}
      </span>
      {label}
    </button>
  );
}

function MobileEventSummary({
  event,
  monthShort,
  dayNum,
  weekday,
  dateConfirmed,
}: {
  event: Meetup;
  monthShort?: string;
  dayNum?: number;
  weekday?: string;
  dateConfirmed: boolean;
}) {
  return (
    <div className="mb-6 flex gap-3 rounded-none border border-border/80 bg-secondary/30 p-3 md:hidden">
      <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-none bg-card text-center ring-1 ring-border/80">
        {dateConfirmed ? (
          <>
            <span className="text-[9px] font-medium uppercase tracking-wider text-primary">
              {monthShort}
            </span>
            <span className="font-display text-xl leading-none text-foreground">{dayNum}</span>
          </>
        ) : (
          <span className="px-1 text-center text-[8px] font-semibold uppercase leading-[1.15] tracking-[0.05em] text-foreground">
            To be confirmed
          </span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-foreground">{event.title}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {dateConfirmed && weekday ? `${weekday} · ${event.time}` : event.time}
        </p>
        <p className="text-xs text-muted-foreground">
          {event.space ? `${event.venue} · ${event.space}` : `${event.venue}, ${event.city}`}
        </p>
      </div>
    </div>
  );
}

function Stepper({
  step,
  minimal = false,
  ticketFlow = false,
}: {
  step: 1 | 2 | 3;
  minimal?: boolean;
  ticketFlow?: boolean;
}) {
  if (ticketFlow) {
    return (
      <ol className="mt-2 flex min-w-0 items-center gap-1.5 overflow-x-auto text-xs sm:mt-5 sm:gap-3 sm:text-sm">
        <StepItem n={1} label="Select tickets" active={step === 1} done={step > 1} />
        <span className="h-px min-w-3 flex-1 bg-[var(--color-border)] sm:max-w-8" aria-hidden />
        <StepItem n={2} label="Your details" active={step === 2} done={step > 2} />
        <span className="h-px min-w-3 flex-1 bg-[var(--color-border)] sm:max-w-8" aria-hidden />
        <StepItem n={3} label="Payment" active={step === 3} done={false} />
      </ol>
    );
  }

  if (minimal) {
    return (
      <ol className="mt-4 flex min-w-0 items-center gap-1.5 overflow-x-auto text-sm sm:mt-5 sm:gap-3">
        <StepItem n={1} label="Details" active={step === 1} done={step > 1} />
        <span className="h-px min-w-3 flex-1 bg-[var(--color-border)] sm:max-w-8" aria-hidden />
        <StepItem n={2} label="Payment" active={step === 3} done={false} />
      </ol>
    );
  }

  return (
    <ol className="mt-4 flex min-w-0 items-center gap-1.5 overflow-x-auto text-sm sm:mt-5 sm:gap-3">
      <StepItem n={1} label="Your details" active={step === 1} done={step > 1} />
      <span className="h-px min-w-3 flex-1 bg-[var(--color-border)] sm:max-w-8" aria-hidden />
      <StepItem n={2} label="Your goals" active={step === 2} done={step > 2} />
      <span className="h-px min-w-3 flex-1 bg-[var(--color-border)] sm:max-w-8" aria-hidden />
      <StepItem n={3} label="Payment" active={step === 3} done={false} />
    </ol>
  );
}

function StepItem({
  n,
  label,
  active,
  done,
}: {
  n: number;
  label: string;
  active: boolean;
  done: boolean;
}) {
  return (
    <li
      className={cn(
        "flex shrink-0 items-center gap-1.5 sm:gap-2",
        active || done ? "text-foreground" : "text-muted-foreground",
      )}
    >
      <span
        className={cn(
          "flex h-6 w-6 items-center justify-center rounded-none text-[11px] font-medium transition-colors duration-300",
          done && "bg-[var(--brand-accent)] text-white",
          active && !done && "bg-[var(--brand-accent)] text-white",
          !active && !done && "border border-[var(--color-border)] bg-[var(--color-surface)]",
        )}
      >
        {done ? <Check className="h-3.5 w-3.5" strokeWidth={2.5} /> : `0${n}`}
      </span>
      <span
        className={cn(
          "text-xs font-medium transition-colors duration-300 sm:text-sm",
          active && "text-[var(--brand-accent)]",
          !active && "max-sm:sr-only",
        )}
      >
        {label}
      </span>
    </li>
  );
}

function ProcessingView() {
  return (
    <div className="relative flex min-h-[320px] flex-1 flex-col items-center justify-center gap-6 px-8 py-12">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,color-mix(in_oklab,var(--saffron)_10%,transparent),transparent_55%)]"
      />
      <div className="relative flex flex-col items-center gap-4">
        {/* Animated spinner */}
        <span className="relative flex h-16 w-16 items-center justify-center">
          <span
            aria-hidden
            className="absolute inset-0 animate-[hero-pulse_1.8s_ease-in-out_infinite] rounded-none bg-primary/20"
          />
          <svg
            className="relative h-10 w-10 animate-spin text-primary"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden
          >
            <circle
              className="opacity-20"
              cx="12" cy="12" r="10"
              stroke="currentColor"
              strokeWidth="3"
            />
            <path
              className="opacity-90"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
        </span>
        <div className="text-center">
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-primary">
            Processing
          </p>
          <h2 className="mt-2 font-display text-[1.5rem] font-semibold leading-tight tracking-tight text-foreground">
            Confirming your registration…
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Please wait while we lock in your seat. Do not close this window.
          </p>
        </div>
      </div>
    </div>
  );
}

function SuccessView({
  event,
  registrantName,
  pendingReview,
}: {
  event: Meetup;
  registrantName: string;
  pendingReview: boolean;
}) {
  const dateConfirmed = isMeetupDateConfirmed(event);
  const day = dateConfirmed ? new Date(event.dateISO + "T12:00:00") : null;
  const dayNum = day?.getDate();
  const monthShort = day
    ?.toLocaleDateString("en-IN", { month: "short" })
    .toUpperCase();

  const badgeSearch = {
    event: event.slug,
    ...(registrantName.trim()
      ? { name: registrantName.trim() }
      : {}),
  };

  const eventCard = (
    <div className="h-full w-full overflow-hidden rounded-none border border-border/70 bg-background/90 text-left shadow-[0_16px_36px_-26px_rgba(0,0,0,0.35)]">
      <div className="flex items-center justify-center gap-2 border-b border-border/70 bg-primary px-4 py-3 text-primary-foreground">
        {dateConfirmed ? (
          <>
            <span className="text-[11px] font-medium uppercase tracking-[0.14em]">
              {monthShort}
            </span>
            <span className="font-display text-xl leading-none">{dayNum}</span>
          </>
        ) : (
          <span className="text-[10px] font-medium uppercase tracking-[0.1em]">
            To be confirmed
          </span>
        )}
      </div>
      <div className="divide-y divide-border/70">
        <SuccessMeta
          icon={CalendarDays}
          label="Event"
          value={event.title}
          hint={meetupDateLabel(event)}
        />
        <SuccessMeta
          icon={MapPin}
          label="Location"
          value={
            event.space
              ? `${event.venue} · ${event.space}`
              : `${event.venue}, ${event.city}`
          }
          hint={event.address}
        />
        <SuccessMeta icon={Clock} label="Time" value={event.time} />
      </div>
    </div>
  );

  const actions = (
    <div className="flex w-full flex-col gap-2">
      <Link
        to="/badge"
        search={badgeSearch}
        className={cn(btnPrimaryClass, "w-full gap-2 px-3.5 text-[13px] sm:px-4 sm:text-sm")}
      >
        <ImagePlus className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" strokeWidth={1.75} />
        Create badge
      </Link>
      <a
        href={links.community}
        target="_blank"
        rel="noreferrer"
        className={cn(btnSecondaryClass, "w-full gap-2 px-3.5 text-[13px] sm:px-4 sm:text-sm")}
      >
        <MessageCircle className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" strokeWidth={1.75} />
        WhatsApp
      </a>
      {dateConfirmed ? (
        <>
          <a
            href={googleCalendarUrl(event)}
            target="_blank"
            rel="noreferrer"
            className={cn(btnSecondaryClass, "w-full gap-2 px-3.5 text-[13px] sm:px-4 sm:text-sm")}
          >
            <CalendarDays className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" strokeWidth={1.75} />
            Add to Google Calendar
          </a>
        </>
      ) : null}
    </div>
  );

  return (
    <div className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain [-webkit-overflow-scrolling:touch]">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,color-mix(in_oklab,var(--saffron)_14%,transparent),transparent_52%),radial-gradient(ellipse_at_85%_100%,color-mix(in_oklab,var(--terracotta)_8%,transparent),transparent_50%)]"
      />

      <div className="relative px-4 pb-5 pt-12 sm:px-6 sm:pb-6 sm:pt-14">
        {/* Desktop: copy + actions | card · Mobile: header, then card | actions */}
        <div className="grid gap-4 md:grid-cols-2 md:items-stretch md:gap-6">
          <div className="flex min-w-0 flex-col">
            <div className="flex flex-col items-center text-center md:items-start md:text-left">
              <div className="mb-2.5 inline-flex items-center gap-2.5">
                <span className="relative inline-flex h-10 w-10 shrink-0 items-center justify-center">
                  <span
                    aria-hidden
                    className={cn(
                      "absolute inset-0 animate-[hero-pulse_2.4s_ease-in-out_infinite] rounded-none",
                      pendingReview ? "bg-amber-500/20" : "bg-primary/20",
                    )}
                  />
                  <span
                    className={cn(
                      "relative flex h-9 w-9 items-center justify-center rounded-none text-white",
                      pendingReview ? "bg-amber-600" : "bg-primary",
                    )}
                  >
                    {pendingReview ? (
                      <Clock className="h-4 w-4" strokeWidth={2.2} />
                    ) : (
                      <Check className="h-4 w-4" strokeWidth={2.5} />
                    )}
                  </span>
                </span>
                <p
                  className={cn(
                    "text-[10px] font-medium uppercase tracking-[0.18em] sm:text-[11px]",
                    pendingReview ? "text-amber-700" : "text-primary",
                  )}
                >
                  {pendingReview ? "Under review" : "Confirmed"}
                </p>
              </div>
              <h2 className="font-display text-[1.45rem] leading-tight tracking-tight text-foreground sm:text-[1.7rem]">
                {pendingReview
                  ? "Your application is under review"
                  : "You’re Registered!"}
              </h2>
              <p className="mt-1.5 max-w-sm text-[13px] leading-relaxed text-muted-foreground sm:text-sm">
                {pendingReview
                  ? "We received your application and payment proof. Our team will verify the payment before confirming your seat. We’ve also sent you an email."
                  : "Seat locked in. Create a badge, join WhatsApp, and save the date."}
              </p>
            </div>

            {/* Actions are available only after payment is confirmed. */}
            {!pendingReview ? (
              <div className="mt-auto hidden pt-5 md:block">{actions}</div>
            ) : null}
            <p className="mt-3 hidden items-center gap-2 text-left text-[12px] text-muted-foreground md:inline-flex">
              <Mail className="h-3.5 w-3.5 shrink-0 text-primary" strokeWidth={1.75} />
              {pendingReview
                ? "Confirmation will be emailed after payment verification."
                : "Confirmation + badge link sent to your email."}
            </p>
          </div>

          {/* Card + actions — stacked on mobile, side-by-side on desktop */}
          <div className="flex min-w-0 flex-col gap-3 md:contents">
            <div className="min-w-0">{eventCard}</div>
            {!pendingReview ? (
              <div className="min-w-0 md:hidden">{actions}</div>
            ) : null}
          </div>
        </div>

        <p className="mt-3.5 flex items-center justify-center gap-2 text-center text-[11px] text-muted-foreground md:hidden">
          <Mail className="h-3.5 w-3.5 shrink-0 text-primary" strokeWidth={1.75} />
          {pendingReview
            ? "Confirmation will be emailed after payment verification."
            : "Confirmation + badge link sent to your email."}
        </p>
      </div>
    </div>
  );
}

function SuccessMeta({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: typeof CalendarDays;
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="flex items-start justify-center gap-2.5 px-4 py-3.5 text-center">
      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-none bg-primary/10 text-primary">
        <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
      </span>
      <div className="min-w-0 flex-1 text-left">
        <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
          {label}
        </p>
        <p className="mt-0.5 text-sm font-medium leading-snug text-foreground">{value}</p>
        {hint ? <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p> : null}
      </div>
    </div>
  );
}

function MultiSelectDropdown({
  options,
  selected,
  onToggle,
  max,
  placeholder,
}: {
  options: readonly string[];
  selected: string[];
  onToggle: (option: string) => void;
  max?: number;
  placeholder: string;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const atMax = typeof max === "number" && selected.length >= max;

  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: MouseEvent | TouchEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const summary =
    selected.length === 0
      ? placeholder
      : selected.length <= 2
        ? selected.join(", ")
        : `${selected.length} selected`;

  return (
    <div ref={rootRef} className="relative w-full min-w-0">
      <button
        type="button"
        data-rsvp-control
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          fieldClass,
          "flex items-center justify-between gap-3 text-left",
          selected.length === 0 && "text-muted-foreground/65",
          open && "border-[var(--brand-accent)] ring-1 ring-[var(--brand-accent)]/30",
        )}
      >
        <span className="min-w-0 flex-1 truncate pr-2">{summary}</span>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200",
            open && "rotate-180",
          )}
          strokeWidth={1.75}
          aria-hidden
        />
      </button>

      {open ? (
        <div
          role="listbox"
          aria-multiselectable="true"
          className="absolute left-0 right-0 z-30 mt-1 max-h-56 overflow-y-auto border border-[var(--color-border)] bg-[var(--color-surface)] py-1 shadow-[0_16px_40px_-24px_rgba(0,0,0,0.45)]"
        >
          {options.map((option) => {
            const isSelected = selected.includes(option);
            const disabled = atMax && !isSelected;
            return (
              <button
                key={option}
                type="button"
                role="option"
                aria-selected={isSelected}
                disabled={disabled}
                onClick={() => onToggle(option)}
                className={cn(
                  "flex w-full items-start gap-3 px-3.5 py-2.5 text-left text-sm transition-colors",
                  isSelected
                    ? "bg-[color-mix(in_oklab,var(--brand-accent)_8%,transparent)] text-foreground"
                    : "text-foreground/85 hover:bg-[var(--color-background-alt)]",
                  disabled && "cursor-not-allowed opacity-40 hover:bg-transparent",
                )}
              >
                <span
                  className={cn(
                    checkBoxClass,
                    "mt-0.5",
                    isSelected
                      ? "border-[var(--brand-accent)] bg-[var(--brand-accent)] text-white"
                      : "border-[var(--color-border)] bg-[var(--color-surface)]",
                  )}
                  aria-hidden
                >
                  {isSelected ? <Check className="h-3 w-3" strokeWidth={3} /> : null}
                </span>
                <span className="min-w-0 flex-1 leading-snug">{option}</span>
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

function Field({
  fieldKey,
  label,
  required,
  error,
  hint,
  count,
  max,
  className,
  children,
}: {
  fieldKey?: FormErrorKey;
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  count?: number;
  max?: number;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn("space-y-1.5", className)}
      data-rsvp-field={fieldKey}
    >
      <div className="flex items-start justify-between gap-3">
        <Label className="min-w-0 flex-1 text-[13px] font-medium leading-snug text-foreground/90">
          {label}
          {required ? <span className="text-primary"> *</span> : null}
        </Label>
        {typeof count === "number" && typeof max === "number" ? (
          <span
            className={cn(
              "shrink-0 pt-0.5 text-[11px] tabular-nums text-muted-foreground",
              count >= max && "text-primary",
            )}
          >
            {count}/{max}
          </span>
        ) : null}
      </div>
      {children}
      {hint && !error ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  );
}

function eventPayload(event: Meetup) {
  return {
    slug: event.slug,
    category: event.category || "general",
    title: event.title,
    dateISO: event.dateISO,
    dateLabel: event.dateLabel,
    time: event.time,
    venue: event.venue,
    city: event.city,
    format: event.format,
    mapsUrl: meetupMapsUrl(event),
  };
}
