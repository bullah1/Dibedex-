import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import {
  Loader2,
  MessageCircle,
  Check,
  Minus,
  Plus,
  ShieldCheck,
  Phone as PhoneIcon,
  Banknote,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { placeOrder } from "@/lib/api/order.functions";
import { quote } from "@/lib/catalog";
import { clearCart, setExtraQty, setIncludeDibedex, useCart } from "@/lib/cart";
import { buildWhatsAppLink, type SiteSettings } from "@/lib/site";
import {
  PACKAGES,
  DEFAULT_PACKAGE_ID,
  getPackage,
  selectPackage,
  useSelectedPackage,
  type PackageId,
} from "@/lib/packages";
import { track } from "@/lib/analytics";
import { DIBEDEX_IMG } from "@/lib/dibedex-image";
import { useExperiment } from "@/lib/ab";

// A/B test: half of visitors also see "just leave your number, we'll call you".
const CALLBACK_EXPERIMENT = { key: "callback_v1", variants: ["control", "callback"] as const };
import { setCheckoutSubmitting } from "@/lib/checkout-state";

const SANS_PREMIUM = "'Inter','Hind Siliguri','Noto Sans Bengali',system-ui,sans-serif";

const schema = z.object({
  full_name: z.string().trim().min(2, "নাম লিখুন").max(100),
  phone: z
    .string()
    .trim()
    .min(6, "সঠিক মোবাইল নম্বর দিন")
    .max(20, "নম্বরটি দীর্ঘ হয়ে গেছে")
    .transform((v) => v.replace(/[\s\-().]/g, ""))
    .refine(
      (v) => /^(?:\+?880|0)1[3-9][0-9]{8}$/.test(v),
      "সঠিক মোবাইল নম্বর দিন — ০১৩ থেকে ০১৯ দিয়ে শুরু, ১১ ডিজিট",
    ),
  address: z.string().trim().min(5, "সম্পূর্ণ ঠিকানা লিখুন").max(500),
  package_id: z.enum(["p30", "p60", "p90"]),
  quantity: z.number().int().min(1).max(20),
  payment_method: z.literal("cod"),
  order_note: z.string().max(500).optional(),
});

type FormValues = z.infer<typeof schema>;

const SAVED_KEY = "dibedex:customer";
type SavedCustomer = { full_name?: string; phone?: string; address?: string };

function loadSavedCustomer(): SavedCustomer | null {
  try {
    const raw = localStorage.getItem(SAVED_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as SavedCustomer;
    return v && typeof v === "object" ? v : null;
  } catch {
    return null;
  }
}

function saveCustomer(v: SavedCustomer) {
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify(v));
  } catch {
    /* storage unavailable — ignore */
  }
}

export function CheckoutSection({
  settings,
  embedded = false,
}: {
  settings: SiteSettings;
  embedded?: boolean;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const honeypotRef = useRef<HTMLInputElement | null>(null);
  const [showNote, setShowNote] = useState(false);
  const [orderSummary, setOrderSummary] = useState<{
    lines: { key: string; name: string; detail: string; qty: number; total: number }[];
    mrp: number;
    price: number;
    savings: number;
    delivery: number;
    total: number;
  } | null>(null);
  const cart = useCart();

  const { pkg: globalPkg } = useSelectedPackage();
  const cbVariant = useExperiment(CALLBACK_EXPERIMENT);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setFocus,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: {
      quantity: 1,
      payment_method: "cod",
      package_id: DEFAULT_PACKAGE_ID,
    },
  });

  // Pre-fill name/phone/address the customer used last time on this device.
  useEffect(() => {
    const saved = loadSavedCustomer();
    if (!saved) return;
    if (saved.full_name) setValue("full_name", saved.full_name);
    if (saved.phone) setValue("phone", saved.phone);
    if (saved.address) setValue("address", saved.address);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const qty = watch("quantity") || 1;
  const packageId = (watch("package_id") || DEFAULT_PACKAGE_ID) as PackageId;

  const selectedPackage = useMemo(() => getPackage(packageId), [packageId]);

  const beganRef = useRef(false);
  const viewedRef = useRef(false);
  const sectionRef = useRef<HTMLElement | null>(null);

  // Fire view_checkout once when the checkout section enters the viewport.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || viewedRef.current) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting && !viewedRef.current) {
            viewedRef.current = true;
            track("view_checkout", {
              package_id: packageId,
              package_name: selectedPackage.name,
              unit_price: selectedPackage.price,
            });
            io.disconnect();
          }
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const markBegan = () => {
    if (beganRef.current) return;
    beganRef.current = true;
    track("begin_checkout", {
      package_id: packageId,
      package_name: selectedPackage.name,
      quantity: qty,
      unit_price: selectedPackage.price,
      currency: "BDT",
    });
  };

  useEffect(() => {
    if (globalPkg.id !== packageId) {
      setValue("package_id", globalPkg.id, { shouldValidate: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [globalPkg.id]);

  const handlePackageClick = (id: PackageId) => {
    setValue("package_id", id, { shouldValidate: true });
    selectPackage(id);
  };

  const setQty = (n: number) => {
    const clamped = Math.max(1, Math.min(20, n));
    const prev = qty;
    setValue("quantity", clamped, { shouldValidate: true });
    if (clamped !== prev) {
      track("change_quantity", {
        package_id: packageId,
        quantity: clamped,
        previous: prev,
        direction: clamped > prev ? "increase" : "decrease",
      });
    }
  };

  const unitPrice = selectedPackage.price;
  const includeDibedex = cart.includeDibedex || cart.extras.length === 0;
  const q = quote(
    includeDibedex ? { package_id: packageId, quantity: qty } : null,
    cart.extras,
    settings.delivery_charge,
  );
  const subtotal = q.subtotal;
  const mrpTotal = q.mrpTotal;
  const savings = q.savings;
  const total = q.total;
  const orderLabel = q.lines.map((l) => `${l.name} (${l.detail}) ×${l.qty}`).join(", ");

  // Abandoned checkout capture: save lead once a valid phone is typed.
  const wName = watch("full_name");
  const wPhone = watch("phone");
  const wAddress = watch("address");
  const doneRef = useRef(false);
  useEffect(() => {
    const digits = (wPhone || "").replace(/\D/g, "");
    if (doneRef.current || digits.length < 11) return;
    const t = setTimeout(() => {
      sendAbandoned({
        full_name: wName || null,
        phone: wPhone,
        address: wAddress || null,
        package_name: orderLabel.slice(0, 300),
        quantity: q.units || 1,
        total_amount: total,
      });
    }, 1500);
    return () => clearTimeout(t);
  }, [wName, wPhone, wAddress, orderLabel, q.units, total]);

  const onSubmit = async (values: FormValues) => {
    if (submitting) return;
    setSubmitting(true);
    setCheckoutSubmitting(true);
    const submitStart = Date.now();
    track("checkout_submit", {
      package_id: values.package_id,
      package_name: selectedPackage.name,
      quantity: values.quantity,
      unit_price: unitPrice,
      subtotal,
      delivery: settings.delivery_charge,
      total,
      payment_method: values.payment_method,
      currency: "BDT",
      experiment: CALLBACK_EXPERIMENT.key,
      variant: cbVariant,
    });
    try {
      await placeOrder({
        data: {
          full_name: values.full_name,
          phone: values.phone,
          address: values.address,
          order_note: values.order_note || undefined,
          dibedex: includeDibedex
            ? { package_id: values.package_id, quantity: values.quantity }
            : null,
          items: cart.extras.map((e) => ({ slug: e.slug, qty: e.qty })),
          website: honeypotRef.current?.value || undefined,
        },
      });
      doneRef.current = true;
      saveCustomer({ full_name: values.full_name, phone: values.phone, address: values.address });
      sendAbandoned({
        full_name: values.full_name,
        phone: values.phone,
        address: values.address,
        package_name: orderLabel.slice(0, 300),
        quantity: q.units || 1,
        total_amount: total,
        converted: true,
      });

      // Order created in DB with status="pending" — awaiting admin confirmation.
      track("order_pending", {
        package_id: packageId,
        package_name: selectedPackage.name,
        quantity: values.quantity,
        unit_price: unitPrice,
        subtotal,
        delivery: settings.delivery_charge,
        savings,
        total,
        currency: "BDT",
        payment_method: values.payment_method,
        latency_ms: Date.now() - submitStart,
      });

      // Standard e-commerce purchase event (COD intake).
      track("purchase", {
        package_id: packageId,
        package_name: selectedPackage.name,
        quantity: values.quantity,
        unit_price: unitPrice,
        subtotal,
        delivery: settings.delivery_charge,
        savings,
        total,
        currency: "BDT",
        payment_method: values.payment_method,
      });

      toast.success("অর্ডারটি গ্রহণ করা হয়েছে! আমরা শীঘ্রই কনফার্ম করব।");
      setOrderSummary({
        lines: q.lines.map((l) => ({
          key: l.key,
          name: l.name,
          detail: l.detail,
          qty: l.qty,
          total: l.total,
        })),
        mrp: mrpTotal,
        price: subtotal,
        savings,
        delivery: settings.delivery_charge,
        total,
      });
      setDone(true);
      reset({ quantity: 1, payment_method: "cod", package_id: DEFAULT_PACKAGE_ID });
      clearCart();
    } catch (err) {
      console.error(err);
      track("checkout_error", {
        package_id: packageId,
        message: err instanceof Error ? err.message : String(err),
        latency_ms: Date.now() - submitStart,
      });
      const msg = err instanceof Error ? err.message : "";
      toast.error(
        msg.includes("RATE_LIMITED")
          ? "এই নম্বর থেকে অল্প সময়ে অনেক অর্ডার এসেছে। কিছুক্ষণ পর চেষ্টা করুন বা আমাদের কল করুন।"
          : /phone|regex|invalid/i.test(msg)
            ? "মোবাইল নম্বরটি সঠিক নয়। ০১৩–০১৯ দিয়ে শুরু ১১ ডিজিটের নম্বর দিন।"
            : `অর্ডার পাঠানো যায়নি। আবার চেষ্টা করুন, অথবা কল করুন ${settings.call_number}`,
      );
    } finally {
      setSubmitting(false);
      setCheckoutSubmitting(false);
    }
  };

  const onInvalid = (errs: Record<string, { message?: string } | undefined>) => {
    const fields = Object.keys(errs);
    track("checkout_validation_error", {
      fields,
      package_id: packageId,
    });

    // Make the failure visible: toast + scroll the first bad field into view
    // (the mobile sticky bar covers inline errors at the bottom of the form).
    const order = ["full_name", "phone", "address"] as const;
    const first =
      order.find((f) => fields.includes(f)) ?? (fields[0] as keyof FormValues | undefined);
    const message = (first && errs[first as string]?.message) || "অনুগ্রহ করে তথ্যগুলো পূরণ করুন";
    toast.error(message, { description: "নাম, মোবাইল নম্বর ও ঠিকানা দিতে হবে।" });

    if (first) {
      const el = document.querySelector<HTMLElement>(`[name="${first}"]`);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        window.setTimeout(() => {
          try {
            setFocus(first as keyof FormValues);
          } catch {
            el.focus?.();
          }
        }, 350);
      }
    }
  };

  if (done && orderSummary) {
    return (
      <section className="px-5 pb-8 pt-8" style={{ fontFamily: SANS_PREMIUM, color: INK }}>
        <div className="mx-auto max-w-md text-center">
          <div
            className="mx-auto grid h-14 w-14 place-items-center rounded-full text-white"
            style={{ backgroundColor: ACCENT }}
          >
            <Check className="h-7 w-7" strokeWidth={3} />
          </div>
          <h2 className="mt-4 text-[22px] font-semibold tracking-[-0.01em]">
            ধন্যবাদ! অর্ডার পেয়েছি
          </h2>
          <p className="mt-1.5 text-[14.5px] leading-relaxed" style={{ color: SUBTLE }}>
            আমাদের প্রতিনিধি শীঘ্রই কল করে অর্ডারটি নিশ্চিত করবেন। পণ্য হাতে পেয়ে টাকা দেবেন।
          </p>
        </div>

        <Group title="আপনার অর্ডার" className="mx-auto mt-6 max-w-md">
          {orderSummary.lines.map((l) => (
            <ReceiptRow
              key={l.key}
              label={`${l.name} · ${bnNum(l.detail)} × ${bn(l.qty)}`}
              value={taka(l.total)}
            />
          ))}
          {orderSummary.savings > 0 && (
            <ReceiptRow label="ছাড়" value={`−${taka(orderSummary.savings)}`} accent />
          )}
          <ReceiptRow label="ডেলিভারি চার্জ" value={taka(orderSummary.delivery)} />
          <div
            className="flex items-baseline justify-between px-4 py-3.5"
            style={{ borderTop: `1px solid ${HAIRLINE}` }}
          >
            <span className="text-[15px] font-semibold">মোট (ক্যাশ অন ডেলিভারি)</span>
            <span className="text-[20px] font-semibold tabular-nums">
              {takaWord(orderSummary.total)}
            </span>
          </div>
        </Group>

        <Group title="এরপর কী হবে" className="mx-auto mt-5 max-w-md">
          {[
            "আমরা কল করে নাম, ঠিকানা ও প্যাকেজ নিশ্চিত করব",
            "ঢাকায় ২৪–৪৮ ঘণ্টায়, অন্যান্য জেলায় সাধারণত ৩–৫ দিনে ডেলিভারি",
            "প্যাকেট দেখে, হাতে পেয়ে টাকা দেবেন",
          ].map((t, i) => (
            <div
              key={t}
              className="flex items-start gap-3 px-4 py-3 text-[14.5px]"
              style={i ? { borderTop: `1px solid ${HAIRLINE}` } : undefined}
            >
              <span
                className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full text-[11px] font-semibold"
                style={{ backgroundColor: ACCENT_SOFT, color: ACCENT }}
              >
                {bn(i + 1)}
              </span>
              {t}
            </div>
          ))}
        </Group>

        <div className="mx-auto mt-6 grid max-w-md grid-cols-2 gap-2.5">
          <a
            href={`tel:${settings.call_number}`}
            className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-white text-[15px] font-semibold"
            style={{ border: `1px solid ${HAIRLINE}`, color: INK }}
          >
            <PhoneIcon className="h-4 w-4" style={{ color: ACCENT }} /> কল করুন
          </a>
          <a
            href={buildWhatsAppLink(settings.whatsapp_number, "আমি মাত্র অর্ডার করেছি, কনফার্ম করুন।")}
            target="_blank"
            rel="noreferrer"
            className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-white text-[15px] font-semibold"
            style={{ border: `1px solid ${HAIRLINE}`, color: INK }}
          >
            <MessageCircle className="h-4 w-4" style={{ color: "#25D366" }} /> WhatsApp
          </a>
        </div>
        <button
          type="button"
          onClick={() => setDone(false)}
          className="mx-auto mt-4 block text-[14px] font-medium underline-offset-2 hover:underline"
          style={{ color: ACCENT }}
        >
          আরেকটি অর্ডার করুন
        </button>
      </section>
    );
  }

  const activePkg = includeDibedex ? selectedPackage : null;

  return (
    <section ref={sectionRef} style={{ fontFamily: SANS_PREMIUM, color: INK }}>
      <form
        id="checkout-form"
        onSubmit={handleSubmit(onSubmit, onInvalid)}
        onFocus={markBegan}
        noValidate
        className="px-4 pt-4 sm:px-6"
      >
        {/* 1 — What you're buying */}
        <Group title="আপনার অর্ডার">
          {activePkg ? (
            <>
              <div className="flex items-center gap-3.5 px-4 py-3.5">
                <img
                  src={activePkg.image ?? DIBEDEX_IMG}
                  alt=""
                  width={56}
                  height={56}
                  className="h-14 w-14 shrink-0 rounded-xl object-contain p-1"
                  style={{ backgroundColor: "#F5F5F7" }}
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[15.5px] font-semibold leading-tight">Dibedex 500 mg</p>
                  <p className="mt-0.5 text-[13.5px]" style={{ color: SUBTLE }}>
                    {bn(activePkg.capsules)} ক্যাপসুল
                    {activePkg.contents ? ` · ${bnNum(activePkg.short ?? "")}` : ""}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[16px] font-semibold tabular-nums">
                    {taka(activePkg.price * qty)}
                  </p>
                  <p
                    className="text-[12.5px] line-through tabular-nums"
                    style={{ color: "#A1A1A6" }}
                  >
                    {taka(activePkg.mrp * qty)}
                  </p>
                </div>
              </div>

              {/* Package — segmented control */}
              <div className="px-4 pb-3.5" role="radiogroup" aria-label="প্যাকেজ">
                <div
                  className="grid grid-cols-3 gap-1 rounded-2xl p-1"
                  style={{ backgroundColor: "#F2F2F5" }}
                >
                  {PACKAGES.map((p) => {
                    const on = p.id === packageId;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        onClick={() => handlePackageClick(p.id)}
                        className="relative flex min-h-[54px] flex-col items-center justify-center rounded-xl px-1 transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1"
                        style={{
                          backgroundColor: on ? "#fff" : "transparent",
                          boxShadow: on
                            ? "0 1px 3px rgba(0,0,0,.08), 0 1px 1px rgba(0,0,0,.04)"
                            : "none",
                          outlineColor: ACCENT,
                        }}
                      >
                        <span
                          className="text-[13px] font-medium"
                          style={{ color: on ? INK : SUBTLE }}
                        >
                          {bn(p.capsules)} ক্যাপসুল
                        </span>
                        <span
                          className="text-[15px] font-semibold tabular-nums"
                          style={{ color: on ? ACCENT : INK }}
                        >
                          {taka(p.price)}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {selectedPackage.tag && (
                  <p className="mt-2 text-center text-[12.5px]" style={{ color: ACCENT }}>
                    {selectedPackage.tag} · {bn(selectedPackage.mrp - selectedPackage.price)} টাকা
                    ছাড়
                  </p>
                )}
              </div>

              <div
                className="flex items-center justify-between px-4 py-2.5"
                style={{ borderTop: `1px solid ${HAIRLINE}` }}
              >
                <span className="text-[14.5px]">পরিমাণ</span>
                <Stepper value={qty} onChange={setQty} max={20} label="প্যাকেজ" />
              </div>
              {cart.extras.length > 0 && (
                <button
                  type="button"
                  onClick={() => setIncludeDibedex(false)}
                  className="w-full px-4 pb-3 text-left text-[12.5px] font-medium hover:underline"
                  style={{ color: SUBTLE }}
                >
                  Dibedex বাদ দিয়ে শুধু অন্য প্রোডাক্ট নিন
                </button>
              )}
            </>
          ) : (
            <div className="flex items-center justify-between gap-3 px-4 py-3.5">
              <div className="min-w-0">
                <p className="text-[15px] font-semibold">Dibedex 500 mg</p>
                <p className="text-[13px]" style={{ color: SUBTLE }}>
                  এই অর্ডারে যোগ করা নেই
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIncludeDibedex(true)}
                className="h-10 shrink-0 rounded-full px-4 text-[14px] font-semibold text-white"
                style={{ backgroundColor: ACCENT }}
              >
                যোগ করুন
              </button>
            </div>
          )}

          {q.lines
            .filter((l) => !l.key.startsWith("dibedex-"))
            .map((l) => (
              <div
                key={l.key}
                className="flex items-center gap-3 px-4 py-3"
                style={{ borderTop: `1px solid ${HAIRLINE}` }}
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14.5px] font-semibold">{l.name}</p>
                  <p className="truncate text-[12.5px]" style={{ color: SUBTLE }}>
                    {bnNum(l.detail)} · {taka(l.unit)}
                  </p>
                </div>
                <Stepper
                  value={l.qty}
                  onChange={(n) => setExtraQty(l.key, n)}
                  max={20}
                  min={0}
                  label={l.name}
                />
              </div>
            ))}
        </Group>

        {/* 2 — Where to deliver */}
        <Group title="ডেলিভারির তথ্য" className="mt-5">
          <div className="space-y-4 px-4 py-4">
            <Field id="co-name" label="আপনার নাম" error={errors.full_name?.message}>
              <input
                id="co-name"
                placeholder="যেমন: মোঃ রহিম"
                autoComplete="name"
                aria-invalid={!!errors.full_name}
                className={inputCls(!!errors.full_name)}
                {...register("full_name")}
              />
            </Field>
            <Field id="co-phone" label="মোবাইল নম্বর" error={errors.phone?.message}>
              <input
                id="co-phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                maxLength={14}
                placeholder="01XXXXXXXXX"
                aria-invalid={!!errors.phone}
                className={`${inputCls(!!errors.phone)} tabular-nums tracking-wide`}
                {...register("phone", {
                  onChange: (e) => {
                    e.target.value = e.target.value.replace(/[^\d+]/g, "");
                  },
                })}
              />
            </Field>
            <Field id="co-address" label="পূর্ণ ঠিকানা" error={errors.address?.message}>
              <textarea
                id="co-address"
                rows={2}
                autoComplete="street-address"
                placeholder="বাসা/রোড, এলাকা, থানা, জেলা"
                aria-invalid={!!errors.address}
                className={`${inputCls(!!errors.address)} min-h-[76px] resize-none py-3 leading-snug`}
                {...register("address")}
              />
            </Field>

            {/* Honeypot: hidden from people, bots fill it */}
            <input
              ref={honeypotRef}
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="absolute -left-[9999px] h-0 w-0 opacity-0"
            />

            {!showNote ? (
              <button
                type="button"
                onClick={() => setShowNote(true)}
                className="text-[13.5px] font-medium hover:underline"
                style={{ color: ACCENT }}
              >
                + নোট যোগ করুন (ঐচ্ছিক)
              </button>
            ) : (
              <Field id="co-note" label="নোট (ঐচ্ছিক)">
                <textarea
                  id="co-note"
                  rows={2}
                  placeholder="ডেলিভারির সময় বা বিশেষ নির্দেশনা"
                  className={`${inputCls(false)} min-h-[64px] resize-none py-3`}
                  {...register("order_note")}
                />
              </Field>
            )}
          </div>
        </Group>

        {/* 3 — What you'll pay */}
        <Group title="মোট খরচ" className="mt-5">
          {savings > 0 && <ReceiptRow label="মূল দাম" value={taka(mrpTotal)} />}
          {savings > 0 && <ReceiptRow label="ছাড়" value={`−${taka(savings)}`} accent />}
          <ReceiptRow label="ডেলিভারি চার্জ" value={taka(settings.delivery_charge)} />
          <div
            className="flex items-baseline justify-between px-4 py-3.5"
            style={{ borderTop: `1px solid ${HAIRLINE}` }}
          >
            <span className="text-[15.5px] font-semibold">মোট</span>
            <span className="text-[22px] font-semibold tabular-nums tracking-[-0.01em]">
              {takaWord(total)}
            </span>
          </div>
          <div
            className="flex items-center gap-2.5 px-4 py-3 text-[13.5px]"
            style={{
              borderTop: `1px solid ${HAIRLINE}`,
              backgroundColor: ACCENT_SOFT,
              color: ACCENT,
            }}
          >
            <Banknote className="h-[18px] w-[18px] shrink-0" strokeWidth={2} />
            <span>
              <b className="font-semibold">ক্যাশ অন ডেলিভারি</b> — পণ্য হাতে পেয়ে টাকা দেবেন
            </span>
          </div>
        </Group>

        {/* Prefer to talk? */}
        <div className="mt-4 space-y-3 pb-4">
          <p
            className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[13.5px]"
            style={{ color: SUBTLE }}
          >
            <span>ফোনে অর্ডার করতে চান?</span>
            <a
              href={`tel:${settings.call_number}`}
              className="inline-flex min-h-[32px] items-center gap-1 font-semibold tabular-nums"
              style={{ color: ACCENT }}
            >
              <PhoneIcon className="h-3.5 w-3.5" /> {settings.call_number}
            </a>
            <a
              href={buildWhatsAppLink(settings.whatsapp_number, "আমি Dibedex অর্ডার করতে চাই।")}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[32px] items-center gap-1 font-semibold"
              style={{ color: ACCENT }}
            >
              <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
            </a>
          </p>
          {cbVariant === "callback" && (
            <CallbackOffer packageName={orderLabel} total={total} quantity={q.units || 1} />
          )}
        </div>

        {/* Confirm — always visible at the bottom of the popup */}
        <div
          className="sticky bottom-0 z-10 -mx-4 px-4 pb-[max(env(safe-area-inset-bottom),0.875rem)] pt-3 sm:-mx-6 sm:px-6"
          style={{
            background: "linear-gradient(to top, #F5F5F7 78%, rgba(245,245,247,0))",
          }}
        >
          <button
            type="submit"
            disabled={submitting}
            className="flex h-[56px] w-full items-center justify-center gap-2 rounded-2xl text-[16.5px] font-semibold text-white transition-transform active:scale-[0.99] disabled:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{
              backgroundColor: ACCENT,
              boxShadow: "0 10px 24px rgba(11,107,79,.25)",
              outlineColor: ACCENT,
            }}
          >
            {submitting ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" /> অর্ডার পাঠানো হচ্ছে…
              </>
            ) : (
              <>
                অর্ডার কনফার্ম করুন
                <span className="opacity-60">·</span>
                <span className="tabular-nums">{taka(total)}</span>
              </>
            )}
          </button>
          <p
            className="mt-2 flex items-center justify-center gap-1.5 text-[12.5px]"
            style={{ color: SUBTLE }}
          >
            <ShieldCheck className="h-3.5 w-3.5" style={{ color: ACCENT }} />
            অর্ডারের পর আমরা কল করে নিশ্চিত করব
          </p>
        </div>
      </form>
    </section>
  );
}

/* ---------- small presentational pieces ---------- */

const INK = "#1D1D1F";
const SUBTLE = "#6E6E73";
const HAIRLINE = "#E8E8ED";
const ACCENT = "#0B6B4F";
const ACCENT_SOFT = "#EAF4F0";

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
/** 430 -> "৪৩০" */
function bn(n: number | string): string {
  return String(n).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}
/** Converts only the digits inside a label: "30 Capsules" -> "৩০ Capsules" */
function bnNum(s: string): string {
  return bn(s);
}
/** ৳ with English digits and thousands separator: 1030 -> "৳1,030" (easier to read at a glance) */
function taka(n: number): string {
  return "৳" + Math.round(n).toLocaleString("en-US");
}
/** Final total in words: 1030 -> "1,030 টাকা" */
function takaWord(n: number): string {
  return Math.round(n).toLocaleString("en-US") + " টাকা";
}

function inputCls(invalid: boolean) {
  return [
    "block w-full rounded-xl bg-white px-3.5 text-[16.5px] outline-none transition-shadow",
    "h-[52px] placeholder:text-[#A1A1A6]",
    "focus:shadow-[0_0_0_3px_rgba(11,107,79,.18)]",
    invalid ? "border-[1.5px] border-rose-500" : "border border-[#D2D2D7] focus:border-[#0B6B4F]",
  ].join(" ");
}

function Group({
  title,
  className = "",
  children,
}: {
  title: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <h3 className="mb-2 px-1 text-[13px] font-semibold" style={{ color: SUBTLE }}>
        {title}
      </h3>
      <div
        className="overflow-hidden rounded-2xl bg-white"
        style={{ border: `1px solid ${HAIRLINE}` }}
      >
        {children}
      </div>
    </div>
  );
}

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[13.5px] font-medium" style={{ color: INK }}>
        {label}
      </label>
      {children}
      {error && (
        <p role="alert" className="mt-1.5 text-[13px] text-rose-600">
          {error}
        </p>
      )}
    </div>
  );
}

function ReceiptRow({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-t border-[#E8E8ED] px-4 py-2.5 text-[14.5px] first:border-t-0 first:pt-3.5">
      <span style={{ color: SUBTLE }}>{label}</span>
      <span className="font-medium tabular-nums" style={{ color: accent ? ACCENT : INK }}>
        {value}
      </span>
    </div>
  );
}

function Stepper({
  value,
  onChange,
  max,
  min = 1,
  label,
}: {
  value: number;
  onChange: (n: number) => void;
  max: number;
  min?: number;
  label: string;
}) {
  const btn =
    "grid h-11 w-11 place-items-center rounded-full transition disabled:opacity-30 focus-visible:outline focus-visible:outline-2";
  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        aria-label={`${label} কমান`}
        className={btn}
        style={{ color: INK, outlineColor: ACCENT }}
      >
        <Minus className="h-4 w-4" />
      </button>
      <span
        className="min-w-[2rem] text-center text-[16px] font-semibold tabular-nums"
        aria-live="polite"
      >
        {bn(value)}
      </span>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label={`${label} বাড়ান`}
        className={btn}
        style={{ color: INK, outlineColor: ACCENT }}
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}

function sendAbandoned(data: Record<string, unknown>, sidSuffix = "") {
  try {
    let sid = sessionStorage.getItem("dibedex:sid");
    if (!sid) {
      sid = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
      sessionStorage.setItem("dibedex:sid", sid);
    }
    sid = (sid + sidSuffix).slice(0, 64);
    const w = window.innerWidth;
    fetch("/api/public/abandoned", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        ...data,
        session_id: sid,
        device: w < 640 ? "mobile" : w < 1024 ? "tablet" : "desktop",
      }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    /* ignore */
  }
}

/** "Don't want to type? Leave your number, we'll call you." (A/B variant) */
function CallbackOffer({
  packageName,
  total,
  quantity,
}: {
  packageName: string;
  total: number;
  quantity: number;
}) {
  const [phone, setPhone] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = () => {
    const clean = phone.replace(/[\s\-().]/g, "").replace(/^\+?88/, "");
    if (!/^01[3-9]\d{8}$/.test(clean)) {
      setError("সঠিক মোবাইল নম্বর দিন (01XXXXXXXXX)");
      return;
    }
    setError(null);
    sendAbandoned(
      {
        phone: clean,
        package_name: packageName.slice(0, 300),
        quantity,
        total_amount: total,
        callback: true,
      },
      "-cb",
    );
    track("callback_request", { experiment: CALLBACK_EXPERIMENT.key, variant: "callback" });
    setSent(true);
  };

  if (sent) {
    return (
      <div
        className="rounded-xl p-3 text-sm"
        style={{ backgroundColor: "#ECF8F1", color: "#0B6B4F" }}
      >
        ধন্যবাদ! আমাদের প্রতিনিধি শীঘ্রই <b>{phone}</b> নম্বরে কল করে অর্ডার নেবেন।
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-dashed p-3" style={{ borderColor: "#C9E7D6" }}>
      <p className="text-[13px] font-semibold" style={{ color: "#1D1D1F" }}>
        টাইপ করতে চান না? শুধু মোবাইল নম্বর দিন — আমরা কল করে অর্ডার নেব।
      </p>
      <div className="mt-2 flex gap-2">
        <Input
          type="tel"
          inputMode="tel"
          placeholder="01XXXXXXXXX"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="h-10"
          maxLength={20}
        />
        <Button
          type="button"
          onClick={submit}
          variant="outline"
          className="h-10 shrink-0"
          style={{ borderColor: "#0B6B4F", color: "#0B6B4F" }}
        >
          আমাকে কল দিন
        </Button>
      </div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
