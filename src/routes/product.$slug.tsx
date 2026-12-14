import { useEffect, useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowRight, Check, MessageCircle, Minus, Phone, Plus, ShoppingBag } from "lucide-react";

import { ProductCard, ProductThumb } from "@/components/site/ProductCard";
import { ShopLayout } from "@/components/site/ShopLayout";
import { ACCENT, ACCENT_SOFT, HAIRLINE, INK, SUBTLE } from "@/components/site/premium/theme";
import { setExtraQty, useCart } from "@/lib/cart";
import {
  FORM_LABEL,
  MANUFACTURER,
  MANUFACTURER_BN,
  PRODUCTS,
  discountPct,
  getProduct,
  productTitle,
} from "@/lib/catalog";
import { openCheckout } from "@/lib/checkout-modal";
import { track } from "@/lib/analytics";
import { buildWhatsAppLink } from "@/lib/site";

export const Route = createFileRoute("/product/$slug")({
  loader: ({ params }) => {
    const product = getProduct(params.slug);
    if (!product) throw notFound();
    return { product };
  },
  head: ({ loaderData }) => {
    if (!loaderData)
      return { meta: [{ title: "Product not found" }, { name: "robots", content: "noindex" }] };
    const p = loaderData.product;
    const url = `https://dibedex.com/product/${p.slug}`;
    const img = p.image?.startsWith("/")
      ? `https://dibedex.com${p.image}`
      : p.image?.startsWith("https://")
        ? p.image
        : undefined;
    const title = `${productTitle(p)} ${p.pack} — Price in Bangladesh | ${p.name} দাম ও অর্ডার`;
    const desc = `${p.name}${p.generic ? ` (${p.generic})` : ""} — ${MANUFACTURER_BN}-এর আয়ুর্বেদিক ${FORM_LABEL[p.form]}, ${p.pack}। দাম ৳${p.price}${p.mrp && p.mrp > p.price ? ` (MRP ৳${p.mrp})` : ""}। সারা বাংলাদেশে ক্যাশ অন ডেলিভারি।`;
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { name: "robots", content: "index, follow, max-image-preview:large" },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:url", content: url },
        { property: "og:type", content: "product" },
        ...(img ? [{ property: "og:image", content: img }] : []),
        { property: "product:price:amount", content: String(p.price) },
        { property: "product:price:currency", content: "BDT" },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Product",
            "@id": `${url}#product`,
            name: `${p.name} ${p.pack}`,
            ...(img ? { image: [img] } : {}),
            description: desc,
            sku: p.slug,
            brand: { "@type": "Brand", name: p.name },
            manufacturer: { "@type": "Organization", name: MANUFACTURER },
            category: "Health & Beauty > Health Care > Ayurvedic Medicine",
            offers: {
              "@type": "Offer",
              url,
              price: String(p.price),
              priceCurrency: "BDT",
              availability: "https://schema.org/InStock",
              itemCondition: "https://schema.org/NewCondition",
              seller: { "@type": "Organization", name: "Dibedex" },
            },
          }),
        },
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: "https://dibedex.com/" },
              {
                "@type": "ListItem",
                position: 2,
                name: "Products",
                item: "https://dibedex.com/products",
              },
              { "@type": "ListItem", position: 3, name: p.name, item: url },
            ],
          }),
        },
      ],
    };
  },
  component: ProductPage,
});


const toBn = (n: number | string) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[+d]);

type TabId = "about" | "facts" | "use";
const TABS: { id: TabId; label: string }[] = [
  { id: "about", label: "বিবরণ" },
  { id: "facts", label: "প্রোডাক্টের তথ্য" },
  { id: "use", label: "সেবনবিধি ও সতর্কতা" },
];

function ProductPage() {
  const { product: p } = Route.useLoaderData();
  const pct = discountPct(p);
  const related = PRODUCTS.filter((x) => x.slug !== p.slug && x.form === p.form).slice(0, 4);
  const cart = useCart();
  const inCart = cart.extras.find((e) => e.slug === p.slug)?.qty ?? 0;
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState<TabId>("about");
  const [showBar, setShowBar] = useState(false);

  useEffect(() => {
    setQty(1);
    setTab("about");
  }, [p.slug]);

  useEffect(() => {
    const onScroll = () => setShowBar(window.scrollY > 560);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const buyNow = (location: string) => {
    track("cta_click", { location, product: p.slug, qty });
    if (inCart < qty) setExtraQty(p.slug, qty);
    openCheckout();
  };

  const addToCart = () => {
    track("cta_click", { location: "product_add_cart", product: p.slug, qty });
    setExtraQty(p.slug, inCart + qty);
  };

  const facts: [string, string | undefined][] = [
    ["ব্র্যান্ড", p.name],
    ["জেনেরিক / উপাদান", p.generic],
    ["ধরন", FORM_LABEL[p.form]],
    ["শক্তিমাত্রা", p.strength],
    ["প্যাক সাইজ", p.pack],
    ["প্রস্তুতকারক", `${MANUFACTURER_BN} (${MANUFACTURER})`],
  ];

  return (
    <ShopLayout>
      {(settings) => (
        <div className="mx-auto max-w-5xl px-5 pb-10 pt-4 md:pb-16 md:pt-8" style={{ color: INK }}>
          <nav className="text-[12px]" style={{ color: SUBTLE }} aria-label="Breadcrumb">
            <Link to="/" className="hover:underline">
              হোম
            </Link>{" "}
            /{" "}
            <Link to="/products" className="hover:underline">
              প্রোডাক্ট
            </Link>{" "}
            / {p.name}
          </nav>

          {/* ── Top: image + buy box ─────────────────────────────── */}
          <div className="mt-4 grid gap-6 md:mt-6 md:grid-cols-[340px_1fr] md:gap-12">
            <div
              className="mx-auto w-full max-w-[260px] overflow-hidden rounded-[24px] bg-white p-2 md:sticky md:top-24 md:max-w-[340px] md:self-start md:p-4"
              style={{ border: `1px solid ${HAIRLINE}` }}
            >
              <ProductThumb item={p} />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                <p className="text-[12.5px] font-semibold" style={{ color: ACCENT }}>
                  {MANUFACTURER_BN}
                </p>
                <a
                  href={`/wholesale?product=${encodeURIComponent(`${p.name} ${p.pack}`)}#quote-form`}
                  onClick={() =>
                    track("cta_click", { type: "wholesale", location: "product_b2b_badge", product: p.slug })
                  }
                  className="rounded-full px-2.5 py-[3px] text-[11px] font-semibold"
                  style={{ backgroundColor: ACCENT_SOFT, color: ACCENT }}
                >
                  B2B Sales · পাইকারি দাম →
                </a>
              </div>

              <h1 className="mt-2 text-[24px] font-semibold leading-tight tracking-[-0.02em] md:text-[34px]">
                {productTitle(p)}
              </h1>
              <p className="mt-1 text-[13.5px]" style={{ color: SUBTLE }}>
                {p.generic ? `${p.generic} · ` : ""}
                {p.pack}
              </p>

              {/* Price */}
              <div className="mt-4 flex flex-wrap items-end gap-x-3 gap-y-1 md:mt-5">
                <span className="text-[32px] font-semibold leading-none tracking-[-0.02em] tabular-nums md:text-[36px]">
                  ৳{p.price}
                </span>
                {p.mrp && p.mrp > p.price && (
                  <span className="pb-0.5 text-[15px] line-through tabular-nums" style={{ color: "#A1A1A6" }}>
                    ৳{p.mrp}
                  </span>
                )}
                {pct > 0 && (
                  <span
                    className="mb-0.5 rounded-full px-2.5 py-1 text-[12px] font-semibold"
                    style={{ backgroundColor: ACCENT_SOFT, color: ACCENT }}
                  >
                    {toBn(pct)}% ছাড়
                  </span>
                )}
              </div>
              <p className="mt-2 text-[12.5px]" style={{ color: SUBTLE }}>
                ডেলিভারি চার্জ ৳{settings.delivery_charge} · একাধিক প্রোডাক্ট এক পার্সেলে
              </p>

              {/* Quantity + order */}
              <div className="mt-5 flex gap-2.5">
                <div
                  className="flex h-[52px] shrink-0 items-center rounded-full px-1"
                  style={{ border: `1.5px solid ${HAIRLINE}` }}
                >
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    disabled={qty <= 1}
                    aria-label="পরিমাণ কমান"
                    className="grid h-10 w-10 place-items-center rounded-full disabled:opacity-30"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-7 text-center text-[16px] font-semibold tabular-nums" aria-live="polite">
                    {toBn(qty)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(20, q + 1))}
                    aria-label="পরিমাণ বাড়ান"
                    className="grid h-10 w-10 place-items-center rounded-full"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => buyNow("product_buy_now")}
                  className="flex h-[52px] min-w-0 flex-1 items-center justify-center gap-2 rounded-full text-[15.5px] font-semibold text-white transition-transform active:scale-[0.985]"
                  style={{ backgroundColor: ACCENT, boxShadow: "0 10px 24px rgba(11,107,79,.22)" }}
                >
                  <ShoppingBag className="h-[18px] w-[18px] shrink-0" strokeWidth={2.2} />
                  <span className="truncate">অর্ডার করুন · ৳{p.price * qty}</span>
                </button>
              </div>

              {inCart > 0 ? (
                <button
                  type="button"
                  onClick={() => openCheckout()}
                  className="mt-2.5 flex h-11 w-full items-center justify-center gap-1.5 rounded-full text-[14px] font-semibold"
                  style={{ backgroundColor: ACCENT_SOFT, color: ACCENT }}
                >
                  <Check className="h-4 w-4" strokeWidth={2.6} /> কার্টে আছে {toBn(inCart)}টি — চেকআউট করুন
                </button>
              ) : (
                <button
                  type="button"
                  onClick={addToCart}
                  className="mt-2.5 flex h-11 w-full items-center justify-center gap-1.5 rounded-full text-[14px] font-semibold transition-colors"
                  style={{ border: `1.5px solid ${HAIRLINE}`, color: INK }}
                >
                  <Plus className="h-4 w-4" style={{ color: ACCENT }} /> কার্টে যোগ করুন
                </button>
              )}

              {/* Help + trust — quiet lines, not more buttons */}
              <p className="mt-3.5 text-center text-[13px]" style={{ color: SUBTLE }}>
                প্রশ্ন আছে?{" "}
                <a
                  href={buildWhatsAppLink(settings.whatsapp_number, `আমি ${p.name} (${p.pack}) সম্পর্কে জানতে চাই।`)}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => track("cta_click", { location: "product_whatsapp", product: p.slug })}
                  className="inline-flex items-center gap-1 font-semibold"
                  style={{ color: INK }}
                >
                  <MessageCircle className="h-3.5 w-3.5" style={{ color: "#25D366" }} /> WhatsApp
                </a>
                <span className="mx-2" aria-hidden>
                  ·
                </span>
                <a
                  href={`tel:${settings.call_number}`}
                  onClick={() => track("cta_click", { location: "product_call", product: p.slug })}
                  className="inline-flex items-center gap-1 font-semibold"
                  style={{ color: INK }}
                >
                  <Phone className="h-3.5 w-3.5" style={{ color: ACCENT }} /> কল করুন
                </a>
              </p>

              <ul
                className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-1.5 border-t pt-4 text-[12.5px] md:justify-start"
                style={{ borderColor: HAIRLINE, color: SUBTLE }}
              >
                {["ক্যাশ অন ডেলিভারি", "সারা দেশে ডেলিভারি", "সিল করা অরিজিনাল প্যাক"].map((t) => (
                  <li key={t} className="flex items-center gap-1.5">
                    <Check className="h-3.5 w-3.5" strokeWidth={2.6} style={{ color: ACCENT }} />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* ── Info tabs (all panels stay in the HTML for search engines) ── */}
          <section className="mt-10 md:mt-14">
            <div
              role="tablist"
              aria-label="প্রোডাক্টের বিস্তারিত"
              className="-mx-5 flex gap-1 overflow-x-auto border-b px-5 [scrollbar-width:none] md:mx-0 md:px-0"
              style={{ borderColor: HAIRLINE }}
            >
              {TABS.map((t) => {
                const active = tab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    id={`tab-${t.id}`}
                    aria-selected={active}
                    aria-controls={`panel-${t.id}`}
                    onClick={() => setTab(t.id)}
                    className="-mb-px shrink-0 whitespace-nowrap border-b-2 px-3 py-3 text-[14px] font-semibold transition-colors md:px-4 md:text-[15px]"
                    style={{
                      borderColor: active ? ACCENT : "transparent",
                      color: active ? INK : SUBTLE,
                    }}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            <div className="max-w-3xl pt-5 text-[14.5px] leading-relaxed md:pt-6 md:text-[15px]">
              <div role="tabpanel" id="panel-about" aria-labelledby="tab-about" hidden={tab !== "about"}>
                <h2 className="sr-only">{p.name} সম্পর্কে</h2>
                <div className="space-y-3" style={{ color: "#3A3A3C" }}>
                  {p.description ? (
                    <p>{p.description}</p>
                  ) : (
                    <p>
                      {p.name} {MANUFACTURER_BN}-এর তৈরি একটি আয়ুর্বেদিক {FORM_LABEL[p.form]}
                      {p.generic ? `, যার জেনেরিক নাম ${p.generic}` : ""}। প্রতিটি প্যাকে {p.pack}।
                    </p>
                  )}
                  <p>
                    অর্ডার করলে আমাদের প্রতিনিধি ফোনে কনফার্ম করবেন, তারপর কুরিয়ারে পাঠানো হবে। পার্সেল
                    হাতে পেয়ে টাকা দেবেন।
                  </p>
                </div>
              </div>

              <div role="tabpanel" id="panel-facts" aria-labelledby="tab-facts" hidden={tab !== "facts"}>
                <h2 className="sr-only">প্রোডাক্টের তথ্য</h2>
                <dl className="rounded-2xl px-4" style={{ border: `1px solid ${HAIRLINE}` }}>
                  {facts
                    .filter(([, v]) => v)
                    .map(([k, v], i) => (
                      <div
                        key={k}
                        className="grid grid-cols-[7.5rem_1fr] gap-3 py-3 text-[14px] md:grid-cols-[10rem_1fr]"
                        style={i ? { borderTop: `1px solid ${HAIRLINE}` } : undefined}
                      >
                        <dt style={{ color: SUBTLE }}>{k}</dt>
                        <dd className="font-medium">{v}</dd>
                      </div>
                    ))}
                </dl>
              </div>

              <div role="tabpanel" id="panel-use" aria-labelledby="tab-use" hidden={tab !== "use"}>
                <h2 className="sr-only">সেবনবিধি ও সতর্কতা</h2>
                <ul className="space-y-2.5" style={{ color: "#3A3A3C" }}>
                  <li>• সেবনবিধি ও মাত্রা প্যাকেটের লেবেলে দেওয়া থাকে — সেভাবেই সেবন করুন।</li>
                  <li>
                    • গর্ভবতী বা স্তন্যদানকারী হলে, অথবা অন্য কোনো ওষুধ চললে সেবনের আগে চিকিৎসকের পরামর্শ
                    নিন।
                  </li>
                  <li>• শিশুদের নাগালের বাইরে, ঠান্ডা ও শুকনো জায়গায় রাখুন।</li>
                  <li>• এটি কোনো রোগ নিরাময়ের গ্যারান্টি দেয় না।</li>
                </ul>
              </div>
            </div>
          </section>

          {/* ── Dibedex: one slim line instead of a big banner ── */}
          <Link
            to="/"
            onClick={() => track("cta_click", { location: "product_dibedex_link", product: p.slug })}
            className="mt-10 flex items-center justify-between gap-3 rounded-2xl px-4 py-3.5 transition-colors hover:bg-[#F5F5F7]"
            style={{ border: `1px solid ${HAIRLINE}` }}
          >
            <span className="min-w-0 text-[14px]">
              <span className="font-semibold">Dibedex 500 mg</span>
              <span style={{ color: SUBTLE }}> — জামুন বীজের ক্যাপসুল · ৳৩৫০ থেকে</span>
            </span>
            <ArrowRight className="h-4 w-4 shrink-0" style={{ color: ACCENT }} />
          </Link>

          {related.length > 0 && (
            <section className="mt-10 md:mt-14">
              <div className="flex items-end justify-between gap-3">
                <h2 className="text-[20px] font-semibold tracking-[-0.01em] md:text-[24px]">
                  আরও {FORM_LABEL[p.form]}
                </h2>
                <Link to="/products" className="shrink-0 text-[13.5px] font-semibold" style={{ color: ACCENT }}>
                  সব দেখুন →
                </Link>
              </div>
              <ul className="-mx-5 mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-4 md:overflow-visible md:px-0 md:pb-0 [&>li]:w-[46%] [&>li]:shrink-0 [&>li]:snap-start md:[&>li]:w-auto">
                {related.map((item) => (
                  <ProductCard key={item.slug} item={item} />
                ))}
              </ul>
            </section>
          )}

          {/* Mobile: order bar once the buy box has scrolled away (the cart bar takes over when the cart has items) */}
          {inCart === 0 && (
            <div
              className={`fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(env(safe-area-inset-bottom),0.5rem)] pt-2 transition-all duration-300 md:hidden ${
                showBar ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-full opacity-0"
              }`}
              aria-hidden={!showBar}
            >
              <div
                className="mx-auto flex max-w-md items-center gap-3 rounded-[22px] border p-2 pl-4 shadow-[0_8px_30px_rgba(6,78,59,0.18)] backdrop-blur-xl"
                style={{ backgroundColor: "rgba(255,255,255,0.94)", borderColor: HAIRLINE }}
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11.5px]" style={{ color: SUBTLE }}>
                    {p.name}
                  </p>
                  <p className="text-[16px] font-semibold tabular-nums" style={{ color: INK }}>
                    ৳{p.price * qty}
                  </p>
                </div>
                <button
                  type="button"
                  tabIndex={showBar ? 0 : -1}
                  onClick={() => buyNow("product_sticky_bar")}
                  className="flex h-12 shrink-0 items-center gap-2 rounded-2xl px-5 text-[15px] font-semibold text-white active:scale-[0.98]"
                  style={{ backgroundColor: ACCENT }}
                >
                  <ShoppingBag className="h-[18px] w-[18px]" /> অর্ডার করুন
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </ShopLayout>
  );
}
