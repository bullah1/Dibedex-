import { Star, ShoppingBag, MessageCircle, Check, Phone } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { DIBEDEX_IMG } from "@/lib/dibedex-image";
import { PACKAGES, selectPackage, useSelectedPackage } from "@/lib/packages";
import { buildWhatsAppLink } from "@/lib/site";
import { track } from "@/lib/analytics";
import { ACCENT, ACCENT_SOFT, HAIRLINE, INK, SANS, SUBTLE } from "./theme";

export function ProductHero({
  whatsappNumber,
  callNumber,
  deliveryCharge,
}: {
  whatsappNumber: string;
  callNumber?: string;
  deliveryCharge?: number;
}) {
  const { pkg, id } = useSelectedPackage();
  const save = pkg.mrp - pkg.price;
  const off = Math.round((save / pkg.mrp) * 100);

  const waLink = buildWhatsAppLink(
    whatsappNumber,
    `আমি Dibedex 500 mg (${pkg.name}) সম্পর্কে জানতে চাই।`,
  );

  return (
    <section id="home" className="bg-white" style={{ fontFamily: SANS, color: INK }}>
      <div className="mx-auto max-w-5xl px-5 pt-6 pb-10 md:grid md:grid-cols-2 md:items-start md:gap-14 md:pt-14 md:pb-16">
        {/* Product image */}
        <div className="md:sticky md:top-24">
          <div
            className="relative mx-auto aspect-square w-full max-w-[250px] overflow-hidden rounded-[24px] md:max-w-[420px] md:rounded-[28px]"
            style={{ backgroundColor: "#F5F5F7" }}
          >
            <img
              key={pkg.id}
              src={pkg.image ?? DIBEDEX_IMG}
              alt={`Dibedex 500 mg — ${pkg.contents ?? pkg.name}`}
              width={512}
              height={512}
              fetchPriority="high"
              decoding="async"
              loading="eager"
              className="h-full w-full object-contain p-4 md:p-5"
            />
            <span
              className="absolute left-4 top-4 rounded-full px-3 py-1 text-[11px] font-semibold tracking-wide"
              style={{ backgroundColor: "rgba(255,255,255,.9)", color: ACCENT }}
            >
              {off}% OFF
            </span>
            {pkg.imageNote && (
              <span
                className="absolute bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[12px] font-semibold text-white shadow-md"
                style={{ backgroundColor: ACCENT }}
              >
                {pkg.imageNote}
              </span>
            )}
          </div>
        </div>

        {/* Details */}
        <div className="mt-5 md:mt-0">
          <p
            className="text-[11px] font-semibold uppercase tracking-[0.18em]"
            style={{ color: SUBTLE }}
          >
            Ayurvedic Diabetes Support
          </p>
          <h1 className="mt-1.5 text-[26px] font-semibold leading-[1.15] tracking-[-0.02em] md:text-[42px]">
            Dibedex 500 mg
          </h1>

          <div className="mt-2.5 flex items-center gap-2">
            <span className="text-[13px] font-medium" style={{ color: SUBTLE }}>
              প্রস্তুতকারক: Index Laboratories Ltd. · আয়ুর্বেদিক ফর্মুলা
            </span>
          </div>

          <p className="mt-4 hidden text-[15px] leading-relaxed md:block" style={{ color: SUBTLE }}>
            প্রাকৃতিক জামুন বীজের নির্যাসে তৈরি আয়ুর্বেদিক ক্যাপসুল — স্বাস্থ্যকর ব্লাড সুগার
            ম্যানেজমেন্ট ও দৈনন্দিন এনার্জির সহায়ক।
          </p>

          {/* Price */}
          <div className="mt-4 flex items-end gap-3 md:mt-6">
            <span className="text-[30px] font-semibold leading-none md:text-[34px] tracking-[-0.02em] tabular-nums">
              ৳{pkg.price}
            </span>
            <span className="pb-1 text-[15px] line-through" style={{ color: "#9A9AA0" }}>
              ৳{pkg.mrp}
            </span>
            <span
              className="mb-1 rounded-full px-2.5 py-1 text-[12px] font-semibold"
              style={{ backgroundColor: ACCENT_SOFT, color: ACCENT }}
            >
              সেভ ৳{save}
            </span>
          </div>

          {/* Package selector */}
          <div className="mt-5 md:mt-6">
            <p className="text-[13px] font-semibold" style={{ color: INK }}>
              প্যাকেজ নির্বাচন করুন
            </p>

            {/* Mobile: three compact tiles in one row */}
            <div className="mt-2.5 grid grid-cols-3 gap-2 md:hidden">
              {PACKAGES.map((p) => {
                const active = p.id === id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => selectPackage(p.id)}
                    aria-pressed={active}
                    className="relative flex flex-col items-center rounded-2xl px-1.5 pb-2.5 pt-3.5 text-center transition-all active:scale-[0.98]"
                    style={{
                      border: `1.5px solid ${active ? ACCENT : HAIRLINE}`,
                      backgroundColor: active ? ACCENT_SOFT : "#fff",
                    }}
                  >
                    {p.badge && (
                      <span
                        className="absolute -top-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-2 py-[1px] text-[9.5px] font-semibold text-white"
                        style={{ backgroundColor: ACCENT }}
                      >
                        {p.badge}
                      </span>
                    )}
                    <span className="text-[12.5px] font-semibold">{p.name}</span>
                    <span className="mt-0.5 text-[17px] font-bold tabular-nums" style={{ color: active ? ACCENT : INK }}>
                      ৳{p.price}
                    </span>
                    <span className="text-[11px] line-through tabular-nums" style={{ color: "#9A9AA0" }}>
                      ৳{p.mrp}
                    </span>
                    {active && (
                      <span
                        className="absolute right-1.5 top-1.5 grid h-4 w-4 place-items-center rounded-full"
                        style={{ backgroundColor: ACCENT }}
                      >
                        <Check className="h-2.5 w-2.5 text-white" strokeWidth={3.5} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            {pkg.contents && (
              <p className="mt-2 text-[12px] md:hidden" style={{ color: SUBTLE }}>
                {pkg.name}: {pkg.contents}
              </p>
            )}

            <div className="mt-3 hidden space-y-2.5 md:block">
              {PACKAGES.map((p) => {
                const active = p.id === id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => selectPackage(p.id)}
                    aria-pressed={active}
                    className="flex w-full items-center gap-3 rounded-2xl px-4 py-3.5 text-left transition-all duration-200 active:scale-[0.995]"
                    style={{
                      border: `1.5px solid ${active ? ACCENT : HAIRLINE}`,
                      backgroundColor: active ? ACCENT_SOFT : "#fff",
                      boxShadow: active ? "0 6px 20px rgba(11,107,79,.10)" : "none",
                    }}
                  >
                    <span
                      className="grid h-5 w-5 shrink-0 place-items-center rounded-full transition-colors"
                      style={{
                        border: `1.5px solid ${active ? ACCENT : "#C7C7CC"}`,
                        backgroundColor: active ? ACCENT : "transparent",
                      }}
                    >
                      {active && <Check className="h-3 w-3 text-white" strokeWidth={3} />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[15px] font-semibold">{p.name}</span>
                      {p.contents && (
                        <span className="block text-[12px]" style={{ color: SUBTLE }}>
                          {p.contents}
                        </span>
                      )}
                      {p.badge && (
                        <span className="text-[12px] font-medium" style={{ color: ACCENT }}>
                          {p.badge}
                        </span>
                      )}
                    </span>
                    <span className="shrink-0 text-right">
                      <span className="block text-[15px] font-semibold tabular-nums">
                        ৳{p.price}
                      </span>
                      <span
                        className="block text-[12px] line-through tabular-nums"
                        style={{ color: "#9A9AA0" }}
                      >
                        ৳{p.mrp}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* CTAs */}
          <div className="mt-4 space-y-2.5 md:mt-5">
            <a
              href="#order"
              onClick={() => track("cta_click", { location: "hero", package_id: pkg.id })}
              className="flex h-[54px] w-full items-center justify-center gap-2 rounded-full text-[16px] font-semibold text-white transition-transform active:scale-[0.985]"
              style={{ backgroundColor: ACCENT, boxShadow: "0 10px 24px rgba(11,107,79,.22)" }}
            >
              <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={2.2} />
              অর্ডার করুন — ৳{pkg.price}
            </a>
            <div className={`grid gap-2.5 ${callNumber ? "grid-cols-2" : "grid-cols-1"}`}>
              <a
                href={waLink}
                target="_blank"
                rel="noreferrer"
                onClick={() => track("cta_click", { location: "hero_whatsapp" })}
                className="flex h-[48px] items-center justify-center gap-1.5 rounded-full text-[14.5px] font-semibold transition-colors"
                style={{ border: `1.5px solid ${HAIRLINE}`, color: INK }}
              >
                <MessageCircle className="h-[17px] w-[17px]" strokeWidth={2.2} style={{ color: "#25D366" }} />
                WhatsApp
              </a>
              {callNumber && (
                <a
                  href={`tel:${callNumber}`}
                  onClick={() => track("cta_click", { location: "hero_call" })}
                  className="flex h-[48px] items-center justify-center gap-1.5 rounded-full text-[14.5px] font-semibold transition-colors"
                  style={{ border: `1.5px solid ${HAIRLINE}`, color: INK }}
                >
                  <Phone className="h-[16px] w-[16px]" strokeWidth={2.2} style={{ color: ACCENT }} />
                  কল করুন
                </a>
              )}
            </div>
          </div>

          {/* One quiet line: what it costs in total and how delivery works */}
          <p className="mt-3 text-center text-[12.5px] leading-relaxed" style={{ color: SUBTLE }}>
            {typeof deliveryCharge === "number" && (
              <>
                ডেলিভারি ৳{deliveryCharge} ·{" "}
                <span className="font-semibold" style={{ color: INK }}>
                  মোট ৳{pkg.price + deliveryCharge}
                </span>{" "}
                ·{" "}
              </>
            )}
            ক্যাশ অন ডেলিভারি ·{" "}
            <Link to="/dhaka" className="font-medium underline underline-offset-2" style={{ color: ACCENT }}>
              ঢাকায় ২৪–৪৮ ঘণ্টা
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
