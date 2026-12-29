import { createFileRoute, getRouteApi } from "@tanstack/react-router";
import {
  CalendarDays,
  ImagePlus,
  Loader2,
  MapPin,
  Plus,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import {
  createAdminEvent,
  deleteAdminEvent,
  fetchAdminEvents,
  fetchAdminOrganizations,
  uploadAdminEventCover,
  uploadAdminPaymentQr,
  updateAdminEvent,
  type AdminEvent,
  type AdminGuestFounder,
  type AdminHost,
  type AdminOrganization,
  type AdminPaymentMethod,
  type AdminSpeaker,
  type AdminSessionUser,
} from "@/lib/admin-api";
import { eventCoverImageUrl, invalidateMeetupsCache } from "@/lib/events";
import { cn } from "@/lib/utils";
import { AdminPageHeader } from "@/components/admin/AdminPageChrome";
import { AppSelect } from "@/components/AppSelect";
import { toast } from "sonner";

const editorSelectClass =
  "mt-[0.4rem] rounded-[0.7rem] bg-(--color-background-alt) font-normal data-[state=open]:bg-white";

const adminRoute = getRouteApi("/admin");

export const Route = createFileRoute("/admin/events")({
  component: AdminEventsPage,
  head: () => ({
    meta: [{ title: "Events — Admin" }],
  }),
});

const METHOD_TYPES: AdminPaymentMethod["type"][] = [
  "razorpay",
  "upi_qr",
  "upi_id",
  "payment_link",
  "qiyu",
  "other",
];

const emptyPaymentMethod = (
  type: AdminPaymentMethod["type"] = "razorpay",
): AdminPaymentMethod => ({
  type,
  enabled: true,
  label: type === "razorpay" ? "Razorpay" : type.replace(/_/g, " "),
  upiId: "",
  paymentNumber: "",
  paymentLink: "",
  qrImageUrl: "",
  razorpayKeyId: "",
  qiyuMerchantId: "",
  qiyuApiKey: "",
  instructions: "",
});

const emptySpeaker = (): AdminSpeaker => ({
  name: "",
  role: "",
  org: "",
  badge: "",
  bio: "",
  linkedin: "",
  website: "",
  photo: "",
  photoPosition: "",
  photoPaddingBottom: "",
});

const emptyHost = (): AdminHost => ({
  name: "",
  role: "",
  startup: "",
  linkedin: "",
  photo: "",
});

const emptyGuest = (): AdminGuestFounder => ({
  name: "",
  bio: "",
  photo: "",
});

const emptyForm = (): AdminEvent => ({
  category: "general",
  ticketLink: "",
  coverImage: "",
  slug: "",
  title: "",
  dateISO: "",
  dateLabel: "",
  dateConfirmed: false,
  time: "",
  venue: "",
  space: "",
  area: "",
  address: "",
  mapsUrl: "",
  mapsEmbedUrl: "",
  city: "",
  seats: 40,
  format: "Offline",
  status: "open",
  blurb: "",
  speakers: [],
  hosts: [],
  guestFounder: emptyGuest(),
  published: true,
  sortOrder: 0,
  organizationId: "",
  payment: {
    enabled: true,
    amountInr: 99,
    currency: "INR",
    methods: [emptyPaymentMethod("razorpay")],
    tickets: [],
  },
});

function AdminEventsPage() {
  const { admin } = adminRoute.useRouteContext() as {
    admin?: AdminSessionUser;
  };
  const isPlatform = admin?.role === "platform_admin";
  const [items, setItems] = useState<AdminEvent[]>([]);
  const [orgs, setOrgs] = useState<AdminOrganization[]>([]);
  const [orgFilter, setOrgFilter] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<AdminEvent | null>(null);
  const [form, setForm] = useState<AdminEvent>(emptyForm);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [data, orgData] = await Promise.all([
        fetchAdminEvents(orgFilter === "all" ? undefined : orgFilter),
        isPlatform
          ? fetchAdminOrganizations()
          : Promise.resolve({ items: [] as AdminOrganization[] }),
      ]);
      setItems(data.items);
      if (isPlatform) setOrgs(orgData.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orgFilter]);

  function startCreate() {
    setEditing(null);
    const defaultOrg =
      isPlatform && orgs.length
        ? orgs.find((o) => o.slug === "admin")?.id || orgs[0].id
        : admin?.organizationId || "";
    setForm({
      ...emptyForm(),
      sortOrder: items.length,
      organizationId: defaultOrg,
    });
    setEditorOpen(true);
  }

  function startEdit(item: AdminEvent) {
    setEditing(item);
    setForm({
      ...emptyForm(),
      ...item,
      category: item.category || "general",
      ticketLink: item.ticketLink || "",
      coverImage: item.coverImage || "",
      organizationId: item.organizationId || item.organization?.id || "",
      payment: {
        enabled: item.payment?.enabled !== false,
        amountInr: item.payment?.amountInr ?? 99,
        currency: item.payment?.currency || "INR",
        tickets: item.payment?.tickets?.length
          ? item.payment.tickets.map((ticket) => ({ ...ticket }))
          : [],
        methods: item.payment?.methods?.length
          ? item.payment.methods.map((m) => ({
              ...emptyPaymentMethod(m.type),
              ...m,
            }))
          : [emptyPaymentMethod("razorpay")],
      },
      speakers: item.speakers?.length
        ? item.speakers.map((s) => ({ ...emptySpeaker(), ...s }))
        : [],
      hosts: item.hosts?.length
        ? item.hosts.map((h) => ({ ...emptyHost(), ...h }))
        : [],
      guestFounder: { ...emptyGuest(), ...(item.guestFounder || {}) },
    });
    setEditorOpen(true);
  }

  function closeEditor() {
    setEditorOpen(false);
    setEditing(null);
    setForm(emptyForm());
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload: AdminEvent = {
        ...form,
        speakers: (form.speakers || []).filter((s) => s.name.trim()),
        hosts: (form.hosts || []).filter((h) => h.name.trim()),
        guestFounder: form.guestFounder?.name?.trim()
          ? form.guestFounder
          : {},
        payment: {
          enabled: form.payment?.enabled !== false,
          amountInr: Number(form.payment?.amountInr) || 99,
          currency: form.payment?.currency || "INR",
          methods: form.payment?.methods || [],
        },
      };
      if (editing?._id) {
        await updateAdminEvent(editing._id, payload);
      } else {
        await createAdminEvent(payload);
      }
      invalidateMeetupsCache();
      closeEditor();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function onDelete(id: string) {
    if (!confirm("Delete this event?")) return;
    try {
      await deleteAdminEvent(id);
      invalidateMeetupsCache();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    }
  }

  function updateField<K extends keyof AdminEvent>(key: K, value: AdminEvent[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function updateSpeaker(index: number, key: keyof AdminSpeaker, value: string) {
    setForm((prev) => {
      const speakers = [...(prev.speakers || [])];
      speakers[index] = { ...speakers[index], [key]: value };
      return { ...prev, speakers };
    });
  }

  function updateHost(index: number, key: keyof AdminHost, value: string) {
    setForm((prev) => {
      const hosts = [...(prev.hosts || [])];
      hosts[index] = { ...hosts[index], [key]: value };
      return { ...prev, hosts };
    });
  }

  return (
    <div className="h-full overflow-y-auto p-4 sm:p-5 md:p-6">
      <AdminPageHeader
        title={isPlatform ? "All Events" : "My Events"}
        description={
          loading
            ? "Loading…"
            : `${items.length} event(s)${
                isPlatform
                  ? " — filter by organization or manage payment methods."
                  : " — create and manage your organization’s events."
              }`
        }
        actions={
          <>
            {isPlatform ? (
              <AppSelect
                ariaLabel="Filter by organization"
                value={orgFilter}
                onValueChange={setOrgFilter}
                options={[
                  { value: "all", label: "All organizations" },
                  ...orgs.map((o) => ({ value: o.id, label: o.name })),
                ]}
                shape="pill"
                className="w-auto min-w-48"
              />
            ) : null}
            <button type="button" className="btn-primary" onClick={startCreate}>
              <Plus className="size-4" strokeWidth={1.75} />
              Add event
            </button>
          </>
        }
      />

      {error && !editorOpen ? (
        <p className="mt-4 text-sm text-red-600">{error}</p>
      ) : null}

      <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
        {items.map((item) => {
          const day = item.dateISO
            ? new Date(`${item.dateISO}T12:00:00`)
            : null;
          const dayNum = day ? day.getDate() : "—";
          const monthShort = day
            ? day.toLocaleDateString("en-IN", { month: "short" }).toUpperCase()
            : "";
          const year = day ? day.getFullYear() : "";

          return (
            <li
              key={item._id}
              className="flex aspect-square flex-col rounded-2xl border border-[var(--color-border)] bg-white p-4 shadow-(--shadow-small) transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-1 hover:border-[var(--color-border-strong)] hover:shadow-(--shadow-card-hover)"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p
                    className={
                      item.dateConfirmed || item.status === "completed"
                        ? "font-display text-[2rem] leading-none tracking-tight text-foreground"
                        : "font-display text-[0.85rem] font-semibold uppercase leading-[1.15] tracking-[0.06em] text-foreground"
                    }
                  >
                    {item.dateConfirmed || item.status === "completed"
                      ? dayNum
                      : "To be confirmed"}
                  </p>
                  <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--color-text-muted)]">
                    {item.dateConfirmed || item.status === "completed"
                      ? `${monthShort} ${year}`
                      : "Not confirmed"}
                  </p>
                </div>
                <StatusPill status={item.status} published={item.published} />
              </div>

              <div className="mt-3 min-h-0 flex-1">
                <h2 className="line-clamp-2 font-display text-[0.95rem] leading-snug tracking-tight text-foreground sm:text-base">
                  {item.title}
                </h2>
                <p className="mt-1.5 truncate text-[11px] text-[var(--color-text-muted)]">
                  /{item.slug}
                  {item.organization?.name
                    ? ` · ${item.organization.name}`
                    : ""}
                </p>
                <div className="mt-2.5 space-y-1 text-[12px] text-[var(--color-text-secondary)]">
                  <p className="flex items-center gap-1.5 truncate">
                    <CalendarDays className="size-3.5 shrink-0" strokeWidth={1.75} />
                    <span className="truncate">{item.time}</span>
                  </p>
                  <p className="flex items-center gap-1.5 truncate">
                    <MapPin className="size-3.5 shrink-0" strokeWidth={1.75} />
                    <span className="truncate">
                      {item.venue}
                      {item.area ? ` · ${item.area}` : ""}
                    </span>
                  </p>
                  <p className="flex items-center gap-1.5 truncate">
                    <Users className="size-3.5 shrink-0" strokeWidth={1.75} />
                    <span className="truncate">
                      {item.speakers?.length || 0} speakers ·{" "}
                      {item.hosts?.length || 0} hosts
                    </span>
                  </p>
                </div>
              </div>

              <div className="mt-3 flex gap-2 border-t border-[var(--color-border)] pt-3">
                <button
                  type="button"
                  className="btn-secondary flex-1 !px-2 !py-2 text-xs sm:text-sm"
                  onClick={() => startEdit(item)}
                >
                  Edit
                </button>
                {item._id ? (
                  <button
                    type="button"
                    className="flex-1 rounded-xl border border-red-200 bg-red-50 px-2 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 sm:text-sm"
                    onClick={() => void onDelete(item._id!)}
                  >
                    Delete
                  </button>
                ) : null}
              </div>
            </li>
          );
        })}

        {!loading && items.length === 0 ? (
          <li className="col-span-full rounded-2xl border border-dashed border-[var(--color-border)] bg-white px-5 py-14 text-center">
            <p className="text-sm text-[var(--color-text-secondary)]">
              No events yet. Add one to publish on the site.
            </p>
            <button
              type="button"
              className="btn-primary mt-4"
              onClick={startCreate}
            >
              Add event
            </button>
          </li>
        ) : null}
      </ul>

      {editorOpen ? (
        <EventEditorModal
          form={form}
          editing={!!editing}
          saving={saving}
          error={error}
          isPlatform={isPlatform}
          organizations={orgs}
          onClose={closeEditor}
          onSubmit={onSubmit}
          updateField={updateField}
          updateSpeaker={updateSpeaker}
          updateHost={updateHost}
          addSpeaker={() =>
            updateField("speakers", [...(form.speakers || []), emptySpeaker()])
          }
          removeSpeaker={(i) =>
            updateField(
              "speakers",
              (form.speakers || []).filter((_, idx) => idx !== i),
            )
          }
          addHost={() =>
            updateField("hosts", [...(form.hosts || []), emptyHost()])
          }
          removeHost={(i) =>
            updateField(
              "hosts",
              (form.hosts || []).filter((_, idx) => idx !== i),
            )
          }
        />
      ) : null}
    </div>
  );
}

function StatusPill({
  status,
  published,
}: {
  status: string;
  published?: boolean;
}) {
  return (
    <span className="flex max-w-[46%] flex-col items-end gap-1">
      <span
        className={cn(
          "rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider",
          status === "open"
            ? "bg-emerald-50 text-emerald-700"
            : status === "completed"
              ? "bg-zinc-100 text-zinc-600"
              : "bg-amber-50 text-amber-700",
        )}
      >
        {status === "coming-soon"
          ? "soon"
          : status === "completed"
            ? "done"
            : status}
      </span>
      <span
        className={cn(
          "rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider",
          published !== false
            ? "bg-[var(--brand-accent-soft)] text-[var(--brand-primary)]"
            : "bg-zinc-100 text-zinc-500",
        )}
      >
        {published !== false ? "Live" : "Draft"}
      </span>
    </span>
  );
}

function EventEditorModal({
  form,
  editing,
  saving,
  error,
  isPlatform,
  organizations,
  onClose,
  onSubmit,
  updateField,
  updateSpeaker,
  updateHost,
  addSpeaker,
  removeSpeaker,
  addHost,
  removeHost,
}: {
  form: AdminEvent;
  editing: boolean;
  saving: boolean;
  error: string;
  isPlatform: boolean;
  organizations: AdminOrganization[];
  onClose: () => void;
  onSubmit: (e: FormEvent) => void;
  updateField: <K extends keyof AdminEvent>(key: K, value: AdminEvent[K]) => void;
  updateSpeaker: (i: number, key: keyof AdminSpeaker, value: string) => void;
  updateHost: (i: number, key: keyof AdminHost, value: string) => void;
  addSpeaker: () => void;
  removeSpeaker: (i: number) => void;
  addHost: () => void;
  removeHost: (i: number) => void;
}) {
  const [qrUploadingIndex, setQrUploadingIndex] = useState<number | null>(null);
  const [tab, setTab] = useState<EditorTab>("details");
  const [localError, setLocalError] = useState("");
  const [coverUploading, setCoverUploading] = useState(false);

  const isJam = form.category === "jam";
  const tabs: { id: EditorTab; label: string; hint?: string }[] = [
    { id: "details", label: "Details" },
    { id: "venue", label: "Venue" },
    { id: "payment", label: "Payment" },
    ...(isJam
      ? []
      : [
          {
            id: "speakers" as EditorTab,
            label: "Speakers",
            hint: String(form.speakers?.length || 0),
          },
          {
            id: "hosts" as EditorTab,
            label: "Hosts",
            hint: String(form.hosts?.length || 0),
          },
          { id: "guest" as EditorTab, label: "Guest" },
        ]),
  ];

  function updatePaymentField<K extends keyof NonNullable<AdminEvent["payment"]>>(
    key: K,
    value: NonNullable<AdminEvent["payment"]>[K],
  ) {
    updateField("payment", {
      enabled: true,
      amountInr: 99,
      currency: "INR",
      methods: [],
      ...(form.payment || {}),
      [key]: value,
    });
  }

  function updateMethod(
    index: number,
    key: keyof AdminPaymentMethod,
    value: string | boolean,
  ) {
    const methods = [...(form.payment?.methods || [])];
    methods[index] = { ...methods[index], [key]: value };
    updatePaymentField("methods", methods);
  }

  async function uploadPaymentQr(index: number, file?: File) {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Upload a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      toast.error("QR image must be smaller than 3 MB.");
      return;
    }
    setQrUploadingIndex(index);
    try {
      const { key } = await uploadAdminPaymentQr(file);
      updateMethod(index, "qrImageUrl", key);
      toast.success("Payment QR uploaded");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "QR upload failed");
    } finally {
      setQrUploadingIndex(null);
    }
  }

  async function uploadCoverImage(file?: File) {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Upload a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      toast.error("Image must be smaller than 3 MB.");
      return;
    }
    setCoverUploading(true);
    try {
      const { key } = await uploadAdminEventCover(file);
      updateField("coverImage", key);
      toast.success("Event image uploaded");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Image upload failed");
    } finally {
      setCoverUploading(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLocalError("");
    if (isJam) {
      if (!form.title.trim() || !form.dateISO.trim() || !form.time.trim()) {
        setTab("details");
        setLocalError("Fill in title, date, and time.");
        return;
      }
      if (!form.venue.trim() || !form.city.trim()) {
        setTab("venue");
        setLocalError("Venue name and city are required.");
        return;
      }
      onSubmit(e);
      return;
    }
    if (
      !form.title.trim() ||
      !form.slug.trim() ||
      !form.dateISO.trim() ||
      !form.dateLabel.trim() ||
      !form.time.trim()
    ) {
      setTab("details");
      setLocalError("Fill in title, slug, date, date label, and time.");
      return;
    }
    if (!form.venue.trim() || !form.city.trim()) {
      setTab("venue");
      setLocalError("Venue name and city are required.");
      return;
    }
    onSubmit(e);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center sm:p-5">
      <div className="flex max-h-[94dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-[0_24px_80px_-24px_rgba(59,35,24,0.45)] sm:rounded-2xl">
        <header className="shrink-0 border-b border-[var(--color-border)] px-5 pt-5 pb-0">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-xl tracking-tight text-foreground">
                {editing ? "Edit event" : "New event"}
              </h2>
              <p className="mt-0.5 text-sm text-[var(--color-text-secondary)]">
                {form.title?.trim() || "Untitled event"}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-[var(--color-text-muted)] hover:bg-[var(--color-background-warm)] hover:text-foreground"
              aria-label="Close"
            >
              <X className="size-5" />
            </button>
          </div>

          <nav className="-mx-1 mt-4 flex gap-0.5 overflow-x-auto pb-px">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={cn(
                  "relative shrink-0 rounded-t-lg px-3.5 py-2.5 text-sm font-medium transition-colors",
                  tab === t.id
                    ? "text-[var(--brand-primary)]"
                    : "text-[var(--color-text-muted)] hover:text-foreground",
                )}
              >
                <span className="inline-flex items-center gap-1.5">
                  {t.label}
                  {t.hint && t.hint !== "0" ? (
                    <span className="rounded-md bg-[var(--brand-accent-soft)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--brand-primary)]">
                      {t.hint}
                    </span>
                  ) : null}
                </span>
                {tab === t.id ? (
                  <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-[var(--brand-accent)]" />
                ) : null}
              </button>
            ))}
          </nav>
        </header>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
            {tab === "details" ? (
              <div className="space-y-4">
                {isPlatform ? (
                  <Field label="Organization owner">
                    <AppSelect
                      value={form.organizationId || ""}
                      onValueChange={(value) =>
                        updateField("organizationId", value)
                      }
                      placeholder="Select organization"
                      options={organizations.map((o) => ({
                        value: o.id,
                        label: o.name,
                      }))}
                      className={editorSelectClass}
                    />
                  </Field>
                ) : null}
                <Field label="Category">
                  <AppSelect
                    value={form.category || "general"}
                    onValueChange={(value) => {
                      const category = value as "general" | "jam";
                      updateField("category", category);
                      if (category === "jam") {
                        updateField("format", "Offline");
                        updateField("payment", {
                          enabled: false,
                          amountInr: form.payment?.amountInr ?? 99,
                          currency: form.payment?.currency || "INR",
                          methods: form.payment?.methods || [],
                        });
                      }
                    }}
                    options={[
                      { value: "general", label: "General" },
                      { value: "jam", label: "Jam" },
                    ]}
                    className={editorSelectClass}
                  />
                </Field>
                <Field label="Title">
                  <input
                    value={form.title}
                    onChange={(e) => updateField("title", e.target.value)}
                    className="field"
                    placeholder="Enter the event title"
                  />
                </Field>
                <Field label="Short description">
                  <textarea
                    value={form.blurb}
                    onChange={(e) => updateField("blurb", e.target.value)}
                    rows={3}
                    className="field"
                    placeholder="Brief summary shown on the event page"
                  />
                </Field>
                <Field label="Event image (optional)">
                  {form.coverImage ? (
                    <div className="mb-2 flex items-center gap-3">
                      <img
                        src={eventCoverImageUrl(form.coverImage)}
                        alt="Event cover preview"
                        className="size-16 rounded-lg object-cover"
                      />
                      <button
                        type="button"
                        className="text-sm font-medium text-red-600"
                        onClick={() => updateField("coverImage", "")}
                      >
                        Remove image
                      </button>
                    </div>
                  ) : null}
                  <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-[var(--color-border)] px-3 py-2.5 text-sm hover:border-[var(--brand-accent)]">
                    {coverUploading ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <ImagePlus className="size-4" />
                    )}
                    <span>
                      {coverUploading
                        ? "Uploading image…"
                        : form.coverImage
                          ? "Replace image"
                          : "Upload image"}
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="sr-only"
                      disabled={coverUploading}
                      onChange={(e) => void uploadCoverImage(e.target.files?.[0])}
                    />
                  </label>
                  <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                    JPG, PNG, or WebP; up to 3 MB.
                  </p>
                </Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  {!isJam ? (
                    <Field label="URL slug">
                      <input
                        value={form.slug}
                        onChange={(e) => updateField("slug", e.target.value)}
                        className="field"
                        placeholder="event-name-in-url"
                      />
                    </Field>
                  ) : null}
                  <Field label="Date">
                    <input
                      type="date"
                      value={form.dateISO}
                      onChange={(e) => updateField("dateISO", e.target.value)}
                      className="field"
                    />
                  </Field>
                  {!isJam ? (
                    <>
                      <Field label="Date label (display)">
                        <input
                          value={form.dateLabel}
                          onChange={(e) => updateField("dateLabel", e.target.value)}
                          className="field"
                          placeholder="How the date appears publicly"
                        />
                      </Field>
                      <label className="flex items-start gap-3 sm:col-span-2">
                        <input
                          type="checkbox"
                          className="mt-1 size-4 shrink-0 rounded-none border-[var(--color-border)] accent-[var(--brand-accent)]"
                          checked={form.dateConfirmed === true}
                          onChange={(e) =>
                            updateField("dateConfirmed", e.target.checked)
                          }
                        />
                        <span>
                          <span className="block text-[13px] font-medium text-foreground">
                            Date confirmed
                          </span>
                          <span className="mt-0.5 block text-[12px] leading-relaxed text-[var(--color-text-muted)]">
                            Until this is checked, the public site shows “TO BE
                            CONFIRMED” with “Date to be confirmed” underneath.
                          </span>
                        </span>
                      </label>
                    </>
                  ) : null}
                  <Field label="Time">
                    <input
                      value={form.time}
                      onChange={(e) => updateField("time", e.target.value)}
                      className="field"
                      placeholder="e.g. 11:00 AM – 1:00 PM"
                    />
                  </Field>
                  {isJam ? (
                    <Field label="Ticket link (optional)">
                      <input
                        value={form.ticketLink || ""}
                        onChange={(e) => updateField("ticketLink", e.target.value)}
                        className="field"
                        placeholder="https://..."
                      />
                    </Field>
                  ) : null}
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <Field label="Status">
                    <AppSelect
                      value={form.status}
                      onValueChange={(value) =>
                        updateField("status", value as AdminEvent["status"])
                      }
                      options={[
                        { value: "open", label: "Open" },
                        { value: "coming-soon", label: "Coming soon" },
                        { value: "completed", label: "Completed" },
                      ]}
                      className={editorSelectClass}
                    />
                  </Field>
                  {!isJam ? (
                    <>
                      <Field label="Format">
                        <AppSelect
                          value={form.format}
                          onValueChange={(value) =>
                            updateField("format", value as AdminEvent["format"])
                          }
                          options={[
                            { value: "Offline", label: "Offline" },
                            { value: "Online", label: "Online" },
                            { value: "Hybrid", label: "Hybrid" },
                          ]}
                          className={editorSelectClass}
                        />
                      </Field>
                      <Field label="Seats">
                        <input
                          type="number"
                          value={form.seats ?? 40}
                          onChange={(e) =>
                            updateField("seats", Number(e.target.value))
                          }
                          className="field"
                        />
                      </Field>
                      <Field label="Sort">
                        <input
                          type="number"
                          value={form.sortOrder ?? 0}
                          onChange={(e) =>
                            updateField("sortOrder", Number(e.target.value))
                          }
                          className="field"
                        />
                      </Field>
                    </>
                  ) : null}
                </div>

                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-background-alt)] px-4 py-3 text-sm">
                  <input
                    type="checkbox"
                    className="size-4 accent-[var(--brand-accent)]"
                    checked={form.published !== false}
                    onChange={(e) => updateField("published", e.target.checked)}
                  />
                  <span>
                    <span className="font-medium text-foreground">
                      Published on website
                    </span>
                    <span className="mt-0.5 block text-xs text-[var(--color-text-muted)]">
                      Uncheck to keep as draft
                    </span>
                  </span>
                </label>
              </div>
            ) : null}

            {tab === "venue" ? (
              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Venue name">
                    <input
                      value={form.venue}
                      onChange={(e) => updateField("venue", e.target.value)}
                      className="field"
                      placeholder="Building or venue name"
                    />
                  </Field>
                  {!isJam ? (
                    <Field label="Space / floor">
                      <input
                        value={form.space || ""}
                        onChange={(e) => updateField("space", e.target.value)}
                        className="field"
                        placeholder="Floor, hall, or room"
                      />
                    </Field>
                  ) : null}
                  <Field label="Area">
                    <input
                      value={form.area || ""}
                      onChange={(e) => updateField("area", e.target.value)}
                      className="field"
                      placeholder="Neighborhood or locality"
                    />
                  </Field>
                  <Field label="City">
                    <input
                      value={form.city}
                      onChange={(e) => updateField("city", e.target.value)}
                      className="field"
                      placeholder="City"
                    />
                  </Field>
                </div>
                {!isJam ? (
                  <Field label="Full address">
                    <textarea
                      value={form.address || ""}
                      onChange={(e) => updateField("address", e.target.value)}
                      rows={2}
                      className="field"
                      placeholder="Complete street address for attendees"
                    />
                  </Field>
                ) : null}
                <Field label="Maps link">
                  <input
                    value={form.mapsUrl || ""}
                    onChange={(e) => updateField("mapsUrl", e.target.value)}
                    className="field"
                    placeholder="Google Maps share link"
                  />
                </Field>
                {!isJam ? (
                  <Field label="Maps embed URL">
                    <input
                      value={form.mapsEmbedUrl || ""}
                      onChange={(e) =>
                        updateField("mapsEmbedUrl", e.target.value)
                      }
                      className="field"
                      placeholder="Google Maps embed URL"
                    />
                  </Field>
                ) : null}
              </div>
            ) : null}

            {tab === "payment" ? (
              <div className="space-y-4">
                <label className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    className="mt-1 size-4"
                    checked={form.payment?.enabled !== false}
                    onChange={(e) =>
                      updatePaymentField("enabled", e.target.checked)
                    }
                  />
                  <span className="text-sm">
                    <span className="font-medium">Payments enabled</span>
                    <span className="mt-0.5 block text-[12px] text-[var(--color-text-muted)]">
                      Configure fee and how attendees can pay for this event.
                    </span>
                  </span>
                </label>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Amount (INR)">
                    <input
                      type="number"
                      min={0}
                      value={form.payment?.amountInr ?? 99}
                      onChange={(e) =>
                        updatePaymentField(
                          "amountInr",
                          Number(e.target.value) || 0,
                        )
                      }
                      className="field"
                    />
                  </Field>
                  <Field label="Currency">
                    <input
                      value={form.payment?.currency || "INR"}
                      onChange={(e) =>
                        updatePaymentField("currency", e.target.value)
                      }
                      className="field"
                    />
                  </Field>
                </div>

                <div className="space-y-3 border-t border-[var(--color-border)] pt-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-foreground">Ticket prices</p>
                      <p className="text-[12px] text-[var(--color-text-muted)]">Add every pass available for this event.</p>
                    </div>
                    <button
                      type="button"
                      className="btn-secondary min-h-9! gap-1.5 px-3! text-xs!"
                      onClick={() => updatePaymentField("tickets", [...(form.payment?.tickets || []), { id: `ticket-${Date.now()}`, label: "New ticket", amountInr: 0, memberCount: 1 }])}
                    >
                      <Plus className="size-3.5" /> Add ticket
                    </button>
                  </div>
                  {(form.payment?.tickets || []).length > 0 ? (
                    <div className="space-y-2">
                      {(form.payment?.tickets || []).map((ticket, index) => (
                        <div key={ticket.id} className="grid gap-2 rounded-lg border border-[var(--color-border)] p-3 sm:grid-cols-[1fr_1fr_120px_auto]">
                          <input className="field" value={ticket.label} placeholder="Ticket name" onChange={(e) => updatePaymentField("tickets", (form.payment?.tickets || []).map((t, i) => i === index ? { ...t, label: e.target.value } : t))} />
                          <input className="field" value={ticket.id} placeholder="Ticket ID" onChange={(e) => updatePaymentField("tickets", (form.payment?.tickets || []).map((t, i) => i === index ? { ...t, id: e.target.value.toLowerCase().replace(/\s+/g, "-") } : t))} />
                          <input className="field" type="number" min={0} value={ticket.amountInr} placeholder="Amount" onChange={(e) => updatePaymentField("tickets", (form.payment?.tickets || []).map((t, i) => i === index ? { ...t, amountInr: Number(e.target.value) || 0 } : t))} />
                          <button type="button" className="text-sm text-red-600" onClick={() => updatePaymentField("tickets", (form.payment?.tickets || []).filter((_, i) => i !== index))}>Remove</button>
                        </div>
                      ))}
                    </div>
                  ) : <p className="text-xs text-[var(--color-text-muted)]">No ticket options added yet.</p>}
                </div>

                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-foreground">
                    Payment methods
                  </p>
                  <AppSelect
                    ariaLabel="Add payment method"
                    value=""
                    placeholder="Add method…"
                    onValueChange={(value) => {
                      const type = value as AdminPaymentMethod["type"];
                      if (!type) return;
                      updatePaymentField("methods", [
                        ...(form.payment?.methods || []),
                        emptyPaymentMethod(type),
                      ]);
                    }}
                    options={METHOD_TYPES.map((t) => ({
                      value: t,
                      label: <span className="capitalize">{t.replace(/_/g, " ")}</span>,
                    }))}
                    shape="pill"
                    size="sm"
                    icon={<Plus className="size-3.5" />}
                    className="w-auto min-w-40"
                  />
                </div>

                {(form.payment?.methods || []).length === 0 ? (
                  <p className="rounded-xl border border-dashed border-[var(--color-border)] px-4 py-8 text-center text-sm text-[var(--color-text-muted)]">
                    No methods yet. Add Razorpay, UPI QR, UPI ID, payment link,
                    or QIYU.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {(form.payment?.methods || []).map((method, index) => (
                      <div
                        key={`${method.type}-${index}`}
                        className="rounded-xl border border-[var(--color-border)] p-4"
                      >
                        <div className="mb-3 flex items-center justify-between gap-2">
                          <p className="text-sm font-semibold capitalize">
                            {method.label || method.type.replace(/_/g, " ")}
                          </p>
                          <div className="flex items-center gap-2">
                            <label className="flex items-center gap-1.5 text-xs">
                              <input
                                type="checkbox"
                                checked={method.enabled !== false}
                                onChange={(e) =>
                                  updateMethod(index, "enabled", e.target.checked)
                                }
                              />
                              Enabled
                            </label>
                            <button
                              type="button"
                              className="text-xs text-red-600"
                              onClick={() =>
                                updatePaymentField(
                                  "methods",
                                  (form.payment?.methods || []).filter(
                                    (_, i) => i !== index,
                                  ),
                                )
                              }
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <Field label="Label">
                            <input
                              value={method.label || ""}
                              onChange={(e) =>
                                updateMethod(index, "label", e.target.value)
                              }
                              className="field"
                            />
                          </Field>
                          {method.type === "razorpay" ? (
                            <Field label="Razorpay Key ID (optional override)">
                              <input
                                value={method.razorpayKeyId || ""}
                                onChange={(e) =>
                                  updateMethod(
                                    index,
                                    "razorpayKeyId",
                                    e.target.value,
                                  )
                                }
                                className="field"
                                placeholder="Optional Razorpay key"
                              />
                            </Field>
                          ) : null}
                          {method.type === "upi_id" || method.type === "upi_qr" ? (
                            <>
                              <Field label="UPI ID">
                                <input
                                  value={method.upiId || ""}
                                  onChange={(e) =>
                                    updateMethod(index, "upiId", e.target.value)
                                  }
                                  className="field"
                                  placeholder="yourorg@upi"
                                />
                              </Field>
                              <Field label="Payment number">
                                <input
                                  value={method.paymentNumber || ""}
                                  onChange={(e) =>
                                    updateMethod(
                                      index,
                                      "paymentNumber",
                                      e.target.value,
                                    )
                                  }
                                  className="field"
                                  placeholder="Phone number for UPI"
                                />
                              </Field>
                            </>
                          ) : null}
                          {method.type === "upi_qr" ? (
                            <Field label="Payment QR image">
                              <label className="flex cursor-pointer items-center gap-2 border border-dashed border-[var(--color-border)] px-3 py-2.5 text-sm hover:border-[var(--brand-accent)]">
                                {qrUploadingIndex === index ? (
                                  <Loader2 className="size-4 animate-spin" />
                                ) : (
                                  <ImagePlus className="size-4" />
                                )}
                                <span>
                                  {method.qrImageUrl
                                    ? "Replace QR image"
                                    : "Upload QR image"}
                                </span>
                                <input
                                  type="file"
                                  accept="image/jpeg,image/png,image/webp"
                                  className="sr-only"
                                  disabled={qrUploadingIndex === index}
                                  onChange={(e) =>
                                    void uploadPaymentQr(
                                      index,
                                      e.target.files?.[0],
                                    )
                                  }
                                />
                              </label>
                              {method.qrImageUrl ? (
                                <p className="mt-1 text-xs text-emerald-700">
                                  QR image uploaded
                                </p>
                              ) : null}
                            </Field>
                          ) : null}
                          {method.type === "payment_link" ? (
                            <Field label="Payment link">
                              <input
                                value={method.paymentLink || ""}
                                onChange={(e) =>
                                  updateMethod(
                                    index,
                                    "paymentLink",
                                    e.target.value,
                                  )
                                }
                                className="field"
                                placeholder="Payment page URL"
                              />
                            </Field>
                          ) : null}
                          {method.type === "qiyu" ? (
                            <Field label="QIYU merchant ID">
                              <input
                                value={method.qiyuMerchantId || ""}
                                onChange={(e) =>
                                  updateMethod(
                                    index,
                                    "qiyuMerchantId",
                                    e.target.value,
                                  )
                                }
                                className="field"
                                placeholder="Merchant ID"
                              />
                            </Field>
                          ) : null}
                          <Field label="Instructions">
                            <textarea
                              value={method.instructions || ""}
                              onChange={(e) =>
                                updateMethod(
                                  index,
                                  "instructions",
                                  e.target.value,
                                )
                              }
                              rows={2}
                              className="field"
                              placeholder="Payment notes shown during registration"
                            />
                          </Field>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : null}

            {tab === "speakers" ? (
              <PeopleTab
                emptyLabel="No speakers yet"
                addLabel="Add speaker"
                onAdd={addSpeaker}
                count={form.speakers?.length || 0}
              >
                {(form.speakers || []).map((speaker, i) => (
                  <PersonCard
                    key={i}
                    title={speaker.name?.trim() || `Speaker ${i + 1}`}
                    onRemove={() => removeSpeaker(i)}
                  >
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Field label="Name">
                        <input
                          value={speaker.name}
                          onChange={(e) =>
                            updateSpeaker(i, "name", e.target.value)
                          }
                          className="field"
                          placeholder="Speaker full name"
                        />
                      </Field>
                      <Field label="Role">
                        <input
                          value={speaker.role}
                          onChange={(e) =>
                            updateSpeaker(i, "role", e.target.value)
                          }
                          className="field"
                          placeholder="Job title or role"
                        />
                      </Field>
                      <Field label="Org">
                        <input
                          value={speaker.org || ""}
                          onChange={(e) =>
                            updateSpeaker(i, "org", e.target.value)
                          }
                          className="field"
                          placeholder="Company or organization"
                        />
                      </Field>
                      <Field label="Badge">
                        <input
                          value={speaker.badge || ""}
                          onChange={(e) =>
                            updateSpeaker(i, "badge", e.target.value)
                          }
                          className="field"
                          placeholder="Short label, e.g. Keynote"
                        />
                      </Field>
                      <Field label="Bio" className="sm:col-span-2">
                        <textarea
                          value={speaker.bio || ""}
                          onChange={(e) =>
                            updateSpeaker(i, "bio", e.target.value)
                          }
                          rows={2}
                          className="field"
                          placeholder="Short speaker bio"
                        />
                      </Field>
                      <Field label="LinkedIn">
                        <input
                          value={speaker.linkedin || ""}
                          onChange={(e) =>
                            updateSpeaker(i, "linkedin", e.target.value)
                          }
                          className="field"
                          placeholder="LinkedIn profile URL"
                        />
                      </Field>
                      <Field label="Website">
                        <input
                          value={speaker.website || ""}
                          onChange={(e) =>
                            updateSpeaker(i, "website", e.target.value)
                          }
                          className="field"
                          placeholder="Personal or company website"
                        />
                      </Field>
                      <Field label="Photo" className="sm:col-span-2">
                        <input
                          value={speaker.photo || ""}
                          onChange={(e) =>
                            updateSpeaker(i, "photo", e.target.value)
                          }
                          className="field"
                          placeholder="Photo URL or image file name"
                        />
                      </Field>
                    </div>
                    <details className="mt-3">
                      <summary className="cursor-pointer text-xs font-semibold text-[var(--color-text-muted)] hover:text-foreground">
                        Photo layout (optional)
                      </summary>
                      <div className="mt-3 grid gap-3 sm:grid-cols-2">
                        <Field label="Position">
                          <input
                            value={speaker.photoPosition || ""}
                            onChange={(e) =>
                              updateSpeaker(i, "photoPosition", e.target.value)
                            }
                            className="field"
                            placeholder="e.g. center top"
                          />
                        </Field>
                        <Field label="Padding bottom">
                          <input
                            value={speaker.photoPaddingBottom || ""}
                            onChange={(e) =>
                              updateSpeaker(
                                i,
                                "photoPaddingBottom",
                                e.target.value,
                              )
                            }
                            className="field"
                          />
                        </Field>
                      </div>
                    </details>
                  </PersonCard>
                ))}
              </PeopleTab>
            ) : null}

            {tab === "hosts" ? (
              <PeopleTab
                emptyLabel="No hosts yet"
                addLabel="Add host"
                onAdd={addHost}
                count={form.hosts?.length || 0}
              >
                {(form.hosts || []).map((host, i) => (
                  <PersonCard
                    key={i}
                    title={host.name?.trim() || `Host ${i + 1}`}
                    onRemove={() => removeHost(i)}
                  >
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Field label="Name">
                        <input
                          value={host.name}
                          onChange={(e) =>
                            updateHost(i, "name", e.target.value)
                          }
                          className="field"
                          placeholder="Host full name"
                        />
                      </Field>
                      <Field label="Role">
                        <input
                          value={host.role || ""}
                          onChange={(e) =>
                            updateHost(i, "role", e.target.value)
                          }
                          className="field"
                          placeholder="Job title or role"
                        />
                      </Field>
                      <Field label="Startup">
                        <input
                          value={host.startup || ""}
                          onChange={(e) =>
                            updateHost(i, "startup", e.target.value)
                          }
                          className="field"
                          placeholder="Startup or company name"
                        />
                      </Field>
                      <Field label="LinkedIn">
                        <input
                          value={host.linkedin || ""}
                          onChange={(e) =>
                            updateHost(i, "linkedin", e.target.value)
                          }
                          className="field"
                          placeholder="LinkedIn profile URL"
                        />
                      </Field>
                      <Field label="Photo" className="sm:col-span-2">
                        <input
                          value={host.photo || ""}
                          onChange={(e) =>
                            updateHost(i, "photo", e.target.value)
                          }
                          className="field"
                          placeholder="Photo URL or image file name"
                        />
                      </Field>
                    </div>
                  </PersonCard>
                ))}
              </PeopleTab>
            ) : null}

            {tab === "guest" ? (
              <div className="space-y-4">
                <p className="text-sm text-[var(--color-text-secondary)]">
                  Optional guest founder spotlight for this meetup.
                </p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Name">
                    <input
                      value={form.guestFounder?.name || ""}
                      onChange={(e) =>
                        updateField("guestFounder", {
                          ...form.guestFounder,
                          name: e.target.value,
                        })
                      }
                      className="field"
                      placeholder="Guest founder name"
                    />
                  </Field>
                  <Field label="Photo">
                    <input
                      value={form.guestFounder?.photo || ""}
                      onChange={(e) =>
                        updateField("guestFounder", {
                          ...form.guestFounder,
                          photo: e.target.value,
                        })
                      }
                      className="field"
                      placeholder="Photo URL or image file name"
                    />
                  </Field>
                  <Field label="Bio" className="sm:col-span-2">
                    <textarea
                      value={form.guestFounder?.bio || ""}
                      onChange={(e) =>
                        updateField("guestFounder", {
                          ...form.guestFounder,
                          bio: e.target.value,
                        })
                      }
                      rows={3}
                      className="field"
                      placeholder="Short bio for the guest founder"
                    />
                  </Field>
                </div>
              </div>
            ) : null}
          </div>

          {(localError || error) ? (
            <p className="shrink-0 border-t border-red-100 bg-red-50 px-5 py-2.5 text-sm text-red-700">
              {localError || error}
            </p>
          ) : null}

          <footer className="flex shrink-0 items-center justify-between gap-3 border-t border-[var(--color-border)] px-5 py-4">
            <p className="hidden text-xs text-[var(--color-text-muted)] sm:block">
              {tabLabel(tab)} · save anytime
            </p>
            <div className="ml-auto flex gap-2">
              <button type="button" className="btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button
                type="submit"
                className="btn-primary disabled:opacity-60"
                disabled={saving}
              >
                {saving ? "Saving…" : editing ? "Save changes" : "Create event"}
              </button>
            </div>
          </footer>
        </form>
      </div>

      <style>{`
        .field {
          width: 100%;
          margin-top: 0.4rem;
          border-radius: 0.7rem;
          border: 1px solid var(--color-border);
          padding: 0.6rem 0.8rem;
          font-size: 0.875rem;
          line-height: 1.35;
          background: var(--color-background-alt);
          outline: none;
          transition: border-color 0.15s, background 0.15s;
        }
        .field:hover {
          border-color: color-mix(in srgb, var(--color-border) 60%, var(--brand-primary));
        }
        .field:focus {
          border-color: var(--brand-accent);
          background: white;
        }
        textarea.field {
          resize: vertical;
          min-height: 4.5rem;
        }
      `}</style>
    </div>
  );
}

type EditorTab =
  | "details"
  | "venue"
  | "payment"
  | "speakers"
  | "hosts"
  | "guest";

function tabLabel(tab: EditorTab) {
  switch (tab) {
    case "details":
      return "Event details";
    case "venue":
      return "Venue & maps";
    case "payment":
      return "Payment methods";
    case "speakers":
      return "Speakers";
    case "hosts":
      return "Hosts";
    case "guest":
      return "Guest founder";
  }
}

function PeopleTab({
  emptyLabel,
  addLabel,
  onAdd,
  count,
  children,
}: {
  emptyLabel: string;
  addLabel: string;
  onAdd: () => void;
  count: number;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-[var(--color-text-secondary)]">
          {count === 0 ? emptyLabel : `${count} added`}
        </p>
        <button
          type="button"
          onClick={onAdd}
          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-[var(--brand-accent)] hover:bg-[var(--brand-accent-soft)]"
        >
          <Plus className="size-3.5" strokeWidth={2.25} />
          {addLabel}
        </button>
      </div>
      {count === 0 ? (
        <button
          type="button"
          onClick={onAdd}
          className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-background-alt)] px-4 py-10 text-sm text-[var(--color-text-muted)] transition-colors hover:border-[var(--brand-accent)] hover:text-foreground"
        >
          <Plus className="size-5 opacity-50" />
          {addLabel}
        </button>
      ) : (
        <div className="space-y-3">{children}</div>
      )}
    </div>
  );
}

function PersonCard({
  title,
  onRemove,
  children,
}: {
  title: string;
  onRemove: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-[var(--color-border)] bg-white p-4 shadow-[0_1px_2px_rgba(59,35,24,0.04)]">
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="truncate text-sm font-semibold text-foreground">{title}</p>
        <button
          type="button"
          onClick={onRemove}
          className="rounded-lg p-1.5 text-[var(--color-text-muted)] hover:bg-red-50 hover:text-red-600"
          aria-label="Remove"
        >
          <Trash2 className="size-4" />
        </button>
      </div>
      {children}
    </div>
  );
}

function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="text-[11px] font-semibold tracking-wide text-[var(--color-text-muted)]">
        {label}
      </span>
      {children}
    </label>
  );
}
