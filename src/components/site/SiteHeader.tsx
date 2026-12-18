import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useSelectedPackage } from "@/lib/packages";
import { cartCount, useCart } from "@/lib/cart";
import { track } from "@/lib/analytics";
import { openCheckout } from "@/lib/checkout-modal";

const INK = "#1D1D1F";
const HAIRLINE = "#E8E8ED";
const ACCENT = "#0B6B4F";
const SUBTLE = "#6E6E73";
const SANS = "'Inter','Hind Siliguri','Noto Sans Bengali',system-ui,sans-serif";

const links = [
  { href: "/#benefits", label: "উপকারিতা" },
  { href: "/#details", label: "ডিটেইলস" },
  { href: "/#reviews", label: "রিভিউ" },
  { href: "/#faq", label: "FAQ" },
  { href: "/products", label: "আরও প্রোডাক্ট" },
  { href: "/wholesale", label: "পাইকারি" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pkg } = useSelectedPackage();
  const cart = useCart();
  const count = cartCount(cart);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
    {/* B2B strip — sits above the sticky header and scrolls away */}
    <a
      href="/wholesale#quote-form"
      onClick={() => track("cta_click", { type: "wholesale", location: "b2b_topbar" })}
      className="block w-full px-4 py-2 text-center text-[12px] font-medium leading-snug text-white md:text-[13px]"
      style={{ backgroundColor: ACCENT, fontFamily: SANS }}
    >
      <span className="mr-1.5 rounded-full bg-white/20 px-2 py-[1px] text-[10.5px] font-bold tracking-wide">B2B Sales</span>
      ফার্মেসি ও ডিস্ট্রিবিউটরদের জন্য পাইকারি দাম —{" "}
      <span className="font-semibold underline underline-offset-2">ফর্ম পূরণ করুন →</span>
    </a>
    <header
      className="sticky top-0 z-50 w-full backdrop-blur-xl transition-all duration-300"
      style={{
        fontFamily: SANS,
        backgroundColor: "rgba(255,255,255,0.82)",
        borderBottom: `1px solid ${scrolled ? HAIRLINE : "transparent"}`,
      }}
    >
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-3">
        <Link to="/" className="flex items-center gap-2" style={{ color: INK }} aria-label="Dibedex — হোম">
          <span
            aria-hidden
            className="grid h-8 w-8 place-items-center rounded-full text-[15px] font-bold text-white"
            style={{ backgroundColor: ACCENT, fontFamily: "'Lora',Georgia,serif" }}
          >
            D
          </span>
          <span className="text-[17px] font-semibold tracking-[-0.02em]">
            Dibedex <span className="text-[13px] font-medium" style={{ color: SUBTLE }}>500 mg</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-[13.5px] font-medium transition-opacity hover:opacity-60"
              style={{ color: INK }}
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {count > 0 && (
            <button
              type="button"
              onClick={() => openCheckout()}
              aria-label={`কার্ট — ${count}টি প্রোডাক্ট`}
              className="relative grid h-9 w-9 place-items-center rounded-full"
              style={{ border: `1px solid ${HAIRLINE}`, color: INK }}
            >
              <ShoppingBag className="h-[17px] w-[17px]" />
              <span
                className="absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full px-1 text-[10px] font-bold text-white"
                style={{ backgroundColor: ACCENT }}
              >
                {count}
              </span>
            </button>
          )}
          <a
            href="/#order"
            className="flex h-9 items-center rounded-full px-4 text-[13.5px] font-semibold text-white transition-transform active:scale-95"
            style={{ backgroundColor: ACCENT }}
          >
            অর্ডার · ৳{pkg.price}
          </a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="grid h-9 w-9 place-items-center rounded-full md:hidden"
            style={{ border: `1px solid ${HAIRLINE}`, color: INK }}
            aria-label="Toggle menu"
          >
            {open ? <X className="h-4.5 w-4.5" /> : <Menu className="h-[18px] w-[18px]" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden" style={{ backgroundColor: "#fff", borderTop: `1px solid ${HAIRLINE}` }}>
          <nav className="mx-auto flex max-w-5xl flex-col px-5 py-1">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="py-3.5 text-[15px] font-medium"
                style={{ color: INK, borderBottom: `1px solid ${HAIRLINE}` }}
              >
                {l.label}
              </a>
            ))}
          </nav>
        </div>
      )}
    </header>
    </>
  );
}
