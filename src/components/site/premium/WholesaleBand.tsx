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
        <div className="mx-auto max-w-5xl px-5 py-7 md:flex md:items-center md:justify-between md:gap-10 md:py-9">
          <div className="min-w-0">
            <h2
              id="wholesale-title"
              className="text-[20px] font-semibold leading-tight tracking-[-0.01em] md:text-[24px]"
            >
              ফার্মেসি বা ডিলার? পাইকারি দামে নিন
            </h2>
            <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[13px] text-white/85 md:text-[14px]">
              {FACTS.map((f, i) => (
                <li
                  key={f}
                  className={i === 0 ? "" : "border-l border-white/25 pl-3"}
                >
                  {f}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-4 flex shrink-0 flex-wrap items-center gap-x-4 gap-y-1 md:mt-0 md:flex-col md:items-end">
            <a
              href="/wholesale"
              onClick={() => track("cta_click", { type: "wholesale", location: "home_band" })}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-white px-5 text-[15px] font-semibold transition-transform active:scale-[0.985] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              style={{ color: ACCENT }}
            >
              পাইকারি দাম জানুন
              <ArrowRight className="h-[18px] w-[18px]" strokeWidth={2.2} />
            </a>
            <a
              href={`tel:${callNumber}`}
              data-analytics-cta="call"
              data-analytics-location="home_wholesale"
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 text-[13.5px] text-white/85 underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
            >
              <Phone className="h-4 w-4" /> কল: {callNumber}
            </a>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
