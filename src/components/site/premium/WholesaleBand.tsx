import { ArrowRight, Phone } from "lucide-react";
import { track } from "@/lib/analytics";
import { Reveal } from "./Reveal";
import { ACCENT, SANS } from "./theme";

const FACTS = ["ন্যূনতম পরিমাণ নেই", "সারা বাংলাদেশে সরবরাহ", "Index Laboratories Ltd. প্রস্তুতকৃত"];

/**
 * Wholesale call-out for pharmacies / dealers. The only dark band in the
 * middle of the page, placed after reviews so it never competes with the
 * retail order flow at the top.
 */
export function WholesaleBand({ callNumber }: { callNumber: string }) {
  return (
    <section
      id="wholesale"
      aria-labelledby="wholesale-title"
      style={{ backgroundColor: ACCENT, fontFamily: SANS }}
      className="text-white"
    >
      <Reveal>
        <div className="mx-auto max-w-5xl px-5 py-10 md:flex md:items-center md:justify-between md:gap-10 md:py-12">
          <div className="min-w-0">
            <p className="text-[13px] font-medium text-white/75">ফার্মেসি, ডিলার বা প্রতিষ্ঠান?</p>
            <h2
              id="wholesale-title"
              className="mt-2 text-[24px] font-semibold leading-tight tracking-[-0.02em] md:text-[32px]"
            >
              Dibedex পাইকারি দামে নিন
            </h2>
            <ul className="mt-4 flex flex-col gap-2 text-[14px] text-white/90 sm:flex-row sm:flex-wrap sm:gap-0">
              {FACTS.map((f, i) => (
                <li
                  key={f}
                  className={`sm:px-3 ${i === 0 ? "sm:pl-0" : "sm:border-l sm:border-white/25"}`}
                >
                  {f}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 flex shrink-0 flex-col items-stretch gap-2.5 md:mt-0 md:items-end">
            <a
              href="/wholesale"
              onClick={() => track("cta_click", { type: "wholesale", location: "home_band" })}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-white px-6 text-[16px] font-semibold transition-transform active:scale-[0.985] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              style={{ color: ACCENT }}
            >
              পাইকারি দাম জানুন
              <ArrowRight className="h-[18px] w-[18px]" strokeWidth={2.2} />
            </a>
            <a
              href={`tel:${callNumber}`}
              data-analytics-cta="call"
              data-analytics-location="home_wholesale"
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 text-[14px] text-white/85 underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
            >
              <Phone className="h-4 w-4" /> অথবা কল: {callNumber}
            </a>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
