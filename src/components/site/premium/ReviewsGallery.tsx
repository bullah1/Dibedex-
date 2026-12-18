import { Star } from "lucide-react";
import type { Testimonial } from "@/lib/site";
import { Reveal } from "./Reveal";
import { INK, SANS, SUBTLE, JAMUN, JAMUN_SOFT } from "./theme";

function Stars() {
  return (
    <span className="flex gap-0.5" style={{ color: JAMUN }} aria-label="৫ তারা">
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
    <section id="reviews" className="scroll-mt-20 bg-white" style={{ fontFamily: SANS, color: INK }}>
      <div className="mx-auto max-w-5xl px-5 py-10 md:py-16">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="text-[24px] font-semibold leading-tight tracking-[-0.02em] md:text-[32px]">
              গ্রাহকদের মতামত
            </h2>
          </div>
        </Reveal>

        {/* Text reviews */}
        <div className="-mx-5 mt-6 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:mt-8 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3">
          {list.map((t, i) => (
            <Reveal key={t.id} delay={i * 50} className="w-[78%] shrink-0 snap-start sm:w-auto">
              <figure className="flex h-full flex-col rounded-3xl p-5 md:p-6" style={{ backgroundColor: JAMUN_SOFT }}>
                <Stars />
                <blockquote className="mt-3 flex-1 text-[14.5px] leading-relaxed">“{t.text}”</blockquote>
                <figcaption className="mt-4 flex items-center gap-2.5">
                  <span
                    className="grid h-9 w-9 place-items-center rounded-full text-[14px] font-semibold text-white"
                    style={{ backgroundColor: JAMUN }}
                    aria-hidden
                  >
                    {t.name.slice(0, 1)}
                  </span>
                  <span className="leading-tight">
                    <span className="block text-[13.5px] font-semibold">{t.name}</span>
                    {t.location && (
                      <span className="block text-[12px]" style={{ color: SUBTLE }}>
                        {t.location}
                      </span>
                    )}
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
