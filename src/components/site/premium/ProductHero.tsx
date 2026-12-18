import { useEffect, useState } from "react";
import { ShoppingBag, MessageCircle, Check, Phone, Truck, Wallet } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { DIBEDEX_IMG, DIBEDEX_30_IMG } from "@/lib/dibedex-image";
import { PACKAGES, selectPackage, useSelectedPackage } from "@/lib/packages";
import { buildWhatsAppLink } from "@/lib/site";
import { track } from "@/lib/analytics";
import { ACCENT, ACCENT_SOFT, HAIRLINE, INK, JAMUN, JAMUN_SOFT, SANS, SUBTLE, toBn } from "./theme";

/** Photos the visitor can flip through under the main image. */
const GALLERY = [
  { src: DIBEDEX_30_IMG, alt: "Dibedex 500 mg — ৩০ ক্যাপসুলের বক্স ও স্ট্রিপ", label: "বক্স ও স্ট্রিপ" },
  { src: DIBEDEX_IMG, alt: "Dibedex 500 mg — বোতল ও বক্স", label: "বোতল ও বক্স" },
];

/** "৳১১.৭" — price per capsule, one decimal, Bangla digits. */
const perCapsule = (price: number, capsules: number) => `৳${toBn((price / capsules).toFixed(1))}`;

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

  // The main photo follows the chosen package until the visitor taps a thumbnail.
  const [view, setView] = useState<string | null>(null);
  useEffect(() => setView(null), [id]);
  const mainSrc = view ?? pkg.image ?? DIBEDEX_IMG;
  const mainAlt =
    GALLERY.find((g) => g.src === mainSrc)?.alt ?? `Dibedex 500 mg — ${pkg.contents ?? pkg.name}`;

  const waLink = buildWhatsAppLink(
    whatsappNumber,
    `আমি Dibedex 500 mg (${pkg.name}) সম্পর্কে জানতে চাই।`,
  );

  return (
    <section id="home" className="bg-white" style={{ fontFamily: SANS, color: INK }}>
      <div className="mx-auto max-w-5xl px-5 pb-10 pt-5 md:grid md:grid-cols-[1fr_1fr] md:items-start md:gap-14 md:pb-16 md:pt-12">
        {/* ── Photo + thumbnails ── */}
        <div className="md:sticky md:top-24">
          <div
            className="relative mx-auto aspect-square w-full max-w-[300px] overflow-hidden rounded-[28px] md:max-w-[460px]"
            style={{ backgroundColor: JAMUN_SOFT }}
          >
            <img
              key={mainSrc}
              src={mainSrc}
              alt={mainAlt}
              width={512}
              height={512}
              fetchPriority="high"
              decoding="async"
              loading="eager"
              className="h-full w-full animate-in fade-in object-contain p-3 mix-blend-multiply duration-300 md:p-6"
            />
            <span
              className="absolute left-3.5 top-3.5 rounded-full px-3 py-1 text-[12px] font-semibold text-white"
              style={{ backgroundColor: JAMUN }}
            >
              {toBn(off)}% ছাড়
            </span>
          </div>

          <div className="mt-3 flex justify-center gap-2.5" role="group" aria-label="ছবি বদলান">
            {GALLERY.map((g) => {
              const active = mainSrc === g.src;
              return (
                <button
                  key={g.src}
                  type="button"
                  onClick={() => setView(g.src)}
                  aria-pressed={active}
                  aria-label={g.label}
                  className="h-14 w-14 overflow-hidden rounded-xl p-1 transition-all md:h-16 md:w-16"
                  style={{
                    backgroundColor: JAMUN_SOFT,
                    outline: `2px solid ${active ? JAMUN : "transparent"}`,
                    outlineOffset: 2,
                  }}
                >
                  <img
                    src={g.src}
                    alt=""
                    width={64}
                    height={64}
                    loading="lazy"
                    className="h-full w-full object-contain mix-blend-multiply"
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Details + buy box ── */}
        <div className="mt-6 md:mt-0">
          <p className="text-[13px] font-semibold" style={{ color: JAMUN }}>
            আয়ুর্বেদিক ডায়াবেটিস সাপোর্ট
          </p>
          <h1 className="mt-1 text-[28px] font-semibold leading-[1.1] tracking-[-0.025em] md:text-[44px]">
            Dibedex 500 mg
          </h1>
          <p className="mt-2 text-[15px] leading-relaxed md:mt-3 md:text-[17px]">
            জামুন বীজের আয়ুর্বেদিক ক্যাপসুল — ব্লাড সুগার ম্যানেজমেন্টে সহায়ক।
          </p>
          <p className="mt-1 text-[12.5px]" style={{ color: SUBTLE }}>
            প্রস্তুতকারক: Index Laboratories Ltd. · ISO সার্টিফায়েড
          </p>

          {/* Price */}
          <div className="mt-5 flex flex-wrap items-end gap-x-3 gap-y-1">
            <span className="text-[34px] font-semibold leading-none tracking-[-0.02em] tabular-nums md:text-[38px]">
              ৳{pkg.price}
            </span>
            <span className="pb-1 text-[15px] line-through tabular-nums" style={{ color: "#9A9AA0" }}>
              ৳{pkg.mrp}
            </span>
            <span className="pb-1 text-[13px] font-semibold" style={{ color: JAMUN }}>
              ৳{save} সাশ্রয়
            </span>
          </div>

          {/* Packages — one row of three on every screen, with price per capsule */}
          <fieldset className="mt-5">
            <legend className="text-[13px] font-semibold">প্যাকেজ নির্বাচন করুন</legend>
            <div className="mt-3 grid grid-cols-3 gap-2 md:gap-3">
              {PACKAGES.map((p) => {
                const active = p.id === id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => selectPackage(p.id)}
                    aria-pressed={active}
                    className="relative flex flex-col items-center rounded-2xl px-1 pb-3 pt-4 text-center transition-all active:scale-[0.98] md:pb-3.5 md:pt-5"
                    style={{
                      border: `1.5px solid ${active ? ACCENT : HAIRLINE}`,
                      backgroundColor: active ? ACCENT_SOFT : "#fff",
                      boxShadow: active ? "0 6px 18px rgba(11,107,79,.10)" : "none",
                    }}
                  >
                    {p.badge && (
                      <span
                        className="absolute -top-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-2 py-[2px] text-[10.5px] font-semibold text-white"
                        style={{ backgroundColor: JAMUN }}
                      >
                        {p.badge}
                      </span>
                    )}
                    <span className="text-[13px] font-semibold md:text-[14px]">
                      {toBn(p.capsules)} ক্যাপসুল
                    </span>
                    <span
                      className="mt-1 text-[18px] font-bold leading-none tabular-nums md:text-[20px]"
                      style={{ color: active ? ACCENT : INK }}
                    >
                      ৳{p.price}
                    </span>
                    <span className="mt-1.5 text-[11px] tabular-nums md:text-[12px]" style={{ color: SUBTLE }}>
                      {perCapsule(p.price, p.capsules)}/ক্যাপসুল
                    </span>
                    {active && (
                      <span
                        className="absolute right-1.5 top-1.5 grid h-4 w-4 place-items-center rounded-full"
                        style={{ backgroundColor: ACCENT }}
                        aria-hidden
                      >
                        <Check className="h-2.5 w-2.5 text-white" strokeWidth={3.5} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            {pkg.contents && (
              <p className="mt-2 text-[12.5px]" style={{ color: SUBTLE }}>
                পার্সেলে থাকবে: {pkg.contents}
              </p>
            )}
          </fieldset>

          {/* Order */}
          <a
            href="#order"
            onClick={() => track("cta_click", { location: "hero", package_id: pkg.id })}
            className="mt-5 flex h-[56px] w-full items-center justify-center gap-2 rounded-full text-[16.5px] font-semibold text-white transition-transform focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[0.985]"
            style={{ backgroundColor: ACCENT, boxShadow: "0 10px 24px rgba(11,107,79,.22)", outlineColor: ACCENT }}
          >
            <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={2.2} />
            অর্ডার করুন — ৳{pkg.price}
          </a>

          <ul className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[12.5px]" style={{ color: SUBTLE }}>
            <li className="flex items-center gap-1.5">
              <Wallet className="h-3.5 w-3.5" style={{ color: ACCENT }} /> ক্যাশ অন ডেলিভারি
            </li>
            <li className="flex items-center gap-1.5">
              <Truck className="h-3.5 w-3.5" style={{ color: ACCENT }} />
              <Link to="/dhaka" className="underline-offset-2 hover:underline">
                ঢাকায় ২৪–৪৮ ঘণ্টা
              </Link>
            </li>
            {typeof deliveryCharge === "number" && (
              <li>
                ডেলিভারি ৳{deliveryCharge} ·{" "}
                <span className="font-semibold" style={{ color: INK }}>
                  মোট ৳{pkg.price + deliveryCharge}
                </span>
              </li>
            )}
          </ul>

          {/* Help — a quiet line, not two more big buttons */}
          <p className="mt-4 border-t pt-4 text-center text-[13.5px]" style={{ borderColor: HAIRLINE, color: SUBTLE }}>
            অর্ডারের আগে প্রশ্ন আছে?{" "}
            <a
              href={waLink}
              target="_blank"
              rel="noreferrer"
              onClick={() => track("cta_click", { location: "hero_whatsapp" })}
              className="inline-flex min-h-[32px] items-center gap-1 font-semibold"
              style={{ color: INK }}
            >
              <MessageCircle className="h-4 w-4" style={{ color: "#25D366" }} /> WhatsApp
            </a>
            {callNumber && (
              <>
                <span className="mx-2" aria-hidden>
                  ·
                </span>
                <a
                  href={`tel:${callNumber}`}
                  onClick={() => track("cta_click", { location: "hero_call" })}
                  className="inline-flex min-h-[32px] items-center gap-1 font-semibold"
                  style={{ color: INK }}
                >
                  <Phone className="h-4 w-4" style={{ color: ACCENT }} /> কল করুন
                </a>
              </>
            )}
          </p>
        </div>
      </div>
    </section>
  );
}
