import { Truck, BadgeCheck, Timer, ShieldCheck } from "lucide-react";
import { Reveal } from "./Reveal";
import { HAIRLINE, INK, SANS, SUBTLE, ACCENT } from "./theme";

const items = [
  { icon: Truck, title: "ক্যাশ অন ডেলিভারি", note: "পণ্য হাতে পেয়ে পেমেন্ট" },
  { icon: BadgeCheck, title: "১০০% অরিজিনাল", note: "অথেনটিক প্রোডাক্ট গ্যারান্টি" },
  { icon: Timer, title: "ফাস্ট ডেলিভারি", note: "ঢাকায় ১–২ দিন, বাইরে ৩–৫ দিন" },
  { icon: ShieldCheck, title: "ISO সার্টিফায়েড", note: "Index Laboratories Ltd." },
];

export function TrustStrip() {
  return (
    <section className="bg-white" style={{ fontFamily: SANS, color: INK }}>
      <div className="mx-auto max-w-5xl px-5 py-6 md:py-10">
        <Reveal>
          <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4 md:gap-3">
            {items.map((it) => (
              <div
                key={it.title}
                className="flex items-start gap-2.5 rounded-2xl p-3 md:block md:p-4"
                style={{ border: `1px solid ${HAIRLINE}`, backgroundColor: "#fff" }}
              >
                <it.icon className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={1.9} style={{ color: ACCENT }} />
                <div className="min-w-0">
                <p className="text-[13px] font-semibold leading-snug md:mt-3 md:text-[13.5px]">{it.title}</p>
                <p className="mt-0.5 text-[11.5px] leading-snug md:mt-1 md:text-[12px]" style={{ color: SUBTLE }}>
                  {it.note}
                </p>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
