import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { ProductCard } from "@/components/site/ProductCard";
import { ACCENT, HAIRLINE, INK, SANS, SUBTLE } from "@/components/site/premium/theme";
import { FEATURED, MANUFACTURER_BN, PRODUCTS } from "@/lib/catalog";

/** Home page strip shown after the FAQ — keeps the Dibedex content above it untouched. */
export function MoreProducts() {
  return (
    <section
      id="more-products"
      className="scroll-mt-20"
      style={{
        fontFamily: SANS,
        color: INK,
        backgroundColor: "#FAFAFC",
        borderTop: `1px solid ${HAIRLINE}`,
      }}
    >
      <div className="mx-auto max-w-5xl px-5 py-10 md:py-16">
        <h2 className="text-[24px] font-semibold leading-tight tracking-[-0.02em] md:text-[32px]">
          আরও আয়ুর্বেদিক প্রোডাক্ট
        </h2>
        <p className="mt-1.5 max-w-xl text-[13.5px] leading-relaxed" style={{ color: SUBTLE }}>
          {MANUFACTURER_BN}-এর তৈরি। Dibedex-এর সাথে এক পার্সেলে, ক্যাশ অন ডেলিভারিতে।
        </p>

        <ul className="-mx-5 mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:mx-0 md:mt-7 md:grid md:grid-cols-4 md:overflow-visible md:px-0 md:pb-0 [&>li]:w-[46%] [&>li]:shrink-0 [&>li]:snap-start md:[&>li]:w-auto">
          {FEATURED.slice(0, 4).map((item) => (
            <ProductCard key={item.slug} item={item} />
          ))}
        </ul>

        <div className="mt-6 flex justify-center">
          <Link
            to="/products"
            className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold transition-transform active:scale-[0.98]"
            style={{ border: `1px solid ${HAIRLINE}`, color: INK }}
          >
            সব {PRODUCTS.length}টি প্রোডাক্ট দেখুন
            <ArrowRight className="h-4 w-4" style={{ color: ACCENT }} />
          </Link>
        </div>
      </div>
    </section>
  );
}
