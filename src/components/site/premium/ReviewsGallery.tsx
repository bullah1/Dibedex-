import { Star } from "lucide-react";
import type { Testimonial } from "@/lib/site";
import { Reveal } from "./Reveal";
import { HAIRLINE, INK, SANS, SUBTLE, ACCENT, ACCENT_SOFT } from "./theme";

function Stars() {
  return (
    <span className="flex" style={{ color: "#F5A524" }}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className="h-[13px] w-[13px] fill-current" strokeWidth={0} />
      ))}
    </span>
  );
}

export function ReviewsGallery({ testimonials }: { testimonials: Testimonial[] }) {
  // Only real reviews added from the admin panel are shown.
  const list = testimonials.slice(0, 6);
  if (list.length === 0) return null;

  return (
    <section id="reviews" className="bg-white" style={{ fontFamily: SANS, color: INK }}>
      <div className="mx-auto max-w-5xl px-5 py-12 md:py-20">
        <Reveal>
          <p
            className="text-[11px] font-semibold uppercase tracking-[0.18em]"
            style={{ color: ACCENT }}
          >
            Customer reviews
          </p>
          <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
            <h2 className="text-[26px] font-semibold leading-tight tracking-[-0.02em] md:text-[36px]">
              গ্রাহকদের মতামত
            </h2>
          </div>
        </Reveal>

        {/* Text reviews */}
        <div className="-mx-5 mt-6 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:mt-8 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3">
          {list.map((t, i) => (
            <Reveal key={t.id} delay={i * 50} className="w-[78%] shrink-0 snap-start sm:w-auto">
              <div className="h-full rounded-3xl p-5" style={{ border: `1px solid ${HAIRLINE}` }}>
                <Stars />
                <p className="mt-2.5 text-[14px] leading-relaxed">{t.text}</p>
                <div className="mt-4 flex items-center gap-2.5">
                  <span
                    className="grid h-8 w-8 place-items-center rounded-full text-[13px] font-semibold"
                    style={{ backgroundColor: ACCENT_SOFT, color: ACCENT }}
                  >
                    {t.name.slice(0, 1)}
                  </span>
                  <span className="text-[13px]" style={{ color: SUBTLE }}>
                    {t.name}
                    {t.location ? ` · ${t.location}` : ""}
                  </span>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
