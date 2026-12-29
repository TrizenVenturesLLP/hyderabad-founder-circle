import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import {
  createAdminCoupon,
  deleteAdminCoupon,
  fetchAdminCoupons,
  fetchCouponRedemptions,
  type CouponRedemption,
  fetchAdminEvents,
  updateAdminCoupon,
  type AdminCoupon,
} from "@/lib/admin-api";
import { toast } from "sonner";
import "./-coupon-editor.css";

export const Route = createFileRoute("/admin/coupons")({ component: CouponsPage });
const empty: AdminCoupon = {
  code: "",
  discountType: "percentage",
  discountValue: 15,
  eventSlugs: [],
  usageLimit: 15,
  usageCount: 0,
  expiresAt: "",
  active: true,
};

function CouponsPage() {
  const [coupons, setCoupons] = useState<AdminCoupon[]>([]);
  const [events, setEvents] = useState<Array<{ slug: string; title: string }>>([]);
  const [form, setForm] = useState<AdminCoupon>(empty);
  const [editing, setEditing] = useState<string | null>(null);
  const [specific, setSpecific] = useState(false);
  const [history, setHistory] = useState<{ code: string; rows: CouponRedemption[] } | null>(null);
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  async function showUsage(c: AdminCoupon) {
    if (!c._id) return;
    try {
      setHistory({ code: c.code, rows: await fetchCouponRedemptions(c._id) });
    } catch {
      toast.error("Could not load coupon redemptions.");
    }
  }
  const load = () =>
    void Promise.all([fetchAdminCoupons(), fetchAdminEvents()])
      .then(([c, e]) => {
        setCoupons(c);
        setEvents(e.items.map((item) => ({ slug: item.slug, title: item.title })));
      })
      .catch((e) => toast.error(e.message));
  useEffect(load, []);
  const update = (patch: Partial<AdminCoupon>) => setForm((current) => ({ ...current, ...patch }));
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (specific && !form.eventSlugs.length) return toast.error("Choose at least one event.");
    try {
      if (editing) await updateAdminCoupon(editing, form);
      else await createAdminCoupon(form);
      toast.success(editing ? "Coupon updated" : "Coupon created");
      setForm(empty);
      setSpecific(false);
      setEditing(null);
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save coupon");
    }
  }
  function edit(c: AdminCoupon) {
    setSpecific(Boolean(c.eventSlugs.length));
    setEditing(c._id || null);
    setForm({ ...c, expiresAt: c.expiresAt ? c.expiresAt.slice(0, 10) : "" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  async function remove(id?: string) {
    if (!id || !window.confirm("Delete this coupon?")) return;
    try {
      await deleteAdminCoupon(id);
      toast.success("Coupon deleted");
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete coupon");
    }
  }
  return (
    <main className="coupon-admin page-container py-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-7">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-(--brand-accent)">
            Commerce
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold">Coupons</h1>
          <p className="mt-2 text-sm text-(--color-text-secondary)">
            Create discounts and control exactly where and how often they can be used.
          </p>
        </div>
        <form
          onSubmit={submit}
          className="rounded-2xl border border-(--color-border) bg-white p-6 shadow-[var(--shadow-small)]"
        >
          <div className="grid gap-5 lg:grid-cols-3">
            <section className="space-y-4 lg:col-span-2">
              <div>
                <h2 className="font-display text-lg font-semibold">Discount details</h2>
                <p className="mt-1 text-xs text-(--color-text-muted)">
                  Choose the offer customers will receive.
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium">
                  Coupon code
                  <input
                    className="field mt-1.5"
                    value={form.code}
                    onChange={(e) => update({ code: e.target.value.toUpperCase() })}
                    placeholder="EARLYBIRD15"
                    required
                  />
                </label>
                <label className="text-sm font-medium">
                  Discount type
                  <select
                    className="field mt-1.5"
                    value={form.discountType}
                    onChange={(e) =>
                      update({ discountType: e.target.value as AdminCoupon["discountType"] })
                    }
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed amount (INR)</option>
                  </select>
                </label>
                <label className="text-sm font-medium">
                  Discount value
                  <div className="relative mt-1.5">
                    <input
                      className="field pr-12"
                      type="number"
                      min="1"
                      max={form.discountType === "percentage" ? 100 : undefined}
                      value={form.discountValue}
                      onChange={(e) => update({ discountValue: Number(e.target.value) })}
                    />
                    <span className="absolute inset-y-0 right-3 flex items-center text-xs text-(--color-text-muted)">
                      {form.discountType === "percentage" ? "%" : "INR"}
                    </span>
                  </div>
                </label>
              </div>
            </section>
            <section className="space-y-4 border-t border-(--color-border) pt-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
              <div>
                <h2 className="font-display text-lg font-semibold">Usage rules</h2>
                <p className="mt-1 text-xs text-(--color-text-muted)">
                  Limit redemptions and set an expiry.
                </p>
              </div>
              <label className="text-sm font-medium">
                Redemption limit
                <select
                  className="field"
                  value={form.usageLimit ? "limited" : "unlimited"}
                  onChange={(e) => update({ usageLimit: e.target.value === "limited" ? 15 : 0 })}
                >
                  <option value="limited">First N redemptions</option>
                  <option value="unlimited">Unlimited</option>
                </select>
              </label>
              {form.usageLimit > 0 && (
                <label>
                  Maximum redemptions
                  <input
                    className="field mt-1.5"
                    type="number"
                    min="1"
                    value={form.usageLimit}
                    onChange={(e) => update({ usageLimit: Math.max(1, Number(e.target.value)) })}
                  />
                  <span className="mt-1 block text-xs text-(--color-text-muted)">
                    Total across all eligible events.
                  </span>
                </label>
              )}
              <label className="text-sm font-medium">
                Expiry date
                <input
                  className="field mt-1.5"
                  type="date"
                  value={form.expiresAt || ""}
                  onChange={(e) => update({ expiresAt: e.target.value })}
                />
              </label>
              <label className="flex items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) => update({ active: e.target.checked })}
                />{" "}
                Coupon is active
              </label>
            </section>
          </div>
          <section className="mt-6 border-t border-(--color-border) pt-5">
            <h2 className="font-display text-lg font-semibold">Event scope</h2>
            <select
              aria-label="Event scope"
              className="field"
              value={specific ? "selected" : "all"}
              onChange={(e) => {
                setSpecific(e.target.value === "selected");
                update({ eventSlugs: [] });
              }}
            >
              <option value="all">All events</option>
              <option value="selected">Selected events</option>
            </select>
            {specific && (
              <div className="mt-3 grid max-h-56 gap-2 overflow-auto sm:grid-cols-2">
                {events.map((event) => (
                  <label
                    key={event.slug}
                    className="flex items-center gap-3 rounded-lg border p-3 text-sm"
                  >
                    <input
                      type="checkbox"
                      checked={form.eventSlugs.includes(event.slug)}
                      onChange={(e) =>
                        update({
                          eventSlugs: e.target.checked
                            ? [...form.eventSlugs, event.slug]
                            : form.eventSlugs.filter((slug) => slug !== event.slug),
                        })
                      }
                    />
                    {event.title}
                  </label>
                ))}
              </div>
            )}
          </section>
          <div className="mt-6 flex flex-wrap gap-2 border-t border-(--color-border) pt-5">
            <button className="btn-primary" type="submit">
              {editing ? "Save changes" : "Create coupon"}
            </button>
            {editing ? (
              <button
                className="btn-secondary"
                type="button"
                onClick={() => {
                  setEditing(null);
                  setSpecific(false);
                  setForm(empty);
                }}
              >
                Cancel edit
              </button>
            ) : null}
          </div>
        </form>
        <section className="mt-8">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold">Existing coupons</h2>
            <span className="text-xs text-(--color-text-muted)">{coupons.length} total</span>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-(--color-border) bg-white">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-(--color-background-alt) text-xs uppercase tracking-wide text-(--color-text-muted)">
                <tr>
                  <th className="p-4">Code</th>
                  <th className="p-4">Discount</th>
                  <th className="p-4">Scope</th>
                  <th className="p-4">Usage</th>
                  <th className="p-4">Expiry</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {coupons.map((c) => (
                  <tr key={c._id || c.code} className="border-t border-(--color-border)">
                    <td className="p-4 font-semibold">{c.code}</td>
                    <td className="p-4">
                      {c.discountType === "percentage"
                        ? `${c.discountValue}%`
                        : `₹${c.discountValue}`}
                    </td>
                    <td className="p-4">
                      {c.eventSlugs?.length
                        ? c.eventSlugs
                            .map(
                              (slug) => events.find((event) => event.slug === slug)?.title || slug,
                            )
                            .join(", ")
                        : "All events"}
                    </td>
                    <td className="p-4">
                      <button
                        className="text-(--brand-accent) underline"
                        onClick={() => showUsage(c)}
                        aria-label={`View redemptions for ${c.code}`}
                      >
                        {c.usageCount} / {c.usageLimit || "Unlimited"} · View
                      </button>
                    </td>
                    <td className="p-4">
                      {c.expiresAt
                        ? new Date(c.expiresAt).toLocaleDateString("en-IN")
                        : "No expiry"}
                    </td>
                    <td className="p-4">
                      <span
                        className={
                          c.expiresAt && Date.parse(c.expiresAt) <= now
                            ? "text-red-700"
                            : c.active
                              ? "text-emerald-700"
                              : "text-(--color-text-muted)"
                        }
                      >
                        {c.expiresAt && Date.parse(c.expiresAt) <= now
                          ? "Expired"
                          : c.active
                            ? "Active"
                            : "Inactive"}
                      </span>
                    </td>
                    <td className="flex gap-3 p-4">
                      <button className="font-medium text-(--brand-accent)" onClick={() => edit(c)}>
                        Edit
                      </button>
                      <button className="font-medium text-red-600" onClick={() => remove(c._id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {history && (
            <section aria-live="polite" className="mt-4 rounded-xl border bg-white p-5">
              <div className="flex justify-between gap-3">
                <h3>
                  {history.code} · {history.rows.length} paid redemptions
                </h3>
                <button onClick={() => setHistory(null)}>Close</button>
              </div>
              {history.rows.length === 0 && (
                <p className="mt-3">No paid registrations using this coupon.</p>
              )}
              {history.rows.map((row) => (
                <p key={row._id} className="mt-3 border-t pt-2">
                  <strong>{row.name}</strong> · {row.event.title}
                  {row.payment.paidAt &&
                    ` · ${new Date(row.payment.paidAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST`}
                </p>
              ))}
            </section>
          )}
        </section>
      </div>
    </main>
  );
}
