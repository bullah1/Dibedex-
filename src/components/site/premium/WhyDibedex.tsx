import { Activity, BadgeCheck, Clock, Leaf, ShieldCheck, Truck } from "lucide-react";
import { Reveal } from "./Reveal";
import { ACCENT, ACCENT_SOFT, HAIRLINE, INK, SANS, SUBTLE } from "./theme";

/**
 * One calm "why" section — replaces the separate trust strip and benefits
 * grid, which said almost the same things in two rows of cards.
 */
const items = [
  { icon: Leaf, title: "জামুন বীজের নির্যাস", note: "প্রতি ক্যাপসুলে ৫০০ mg Syzygium Jambolanum" },
  { icon: Activity, title: "ব্লাড সুগার ম্যানেজমেন্টে সহায়ক", note: "খাদ্যাভ্যাস ও চিকিৎসার পাশাপাশি" },
  { icon: Clock, title: "সহজ সেবনবিধি", note: "দিনে ২ বার, খাবারের ৩০ মিনিট আগে" },
  { icon: Truck, title: "ক্যাশ অন ডেলিভারি", note: "পণ্য হাতে পেয়ে টাকা দিন" },
  { icon: BadgeCheck, title: "১০০% অরিজিনাল", note: "সরাসরি প্রস্তুতকারক থেকে" },
  { icon: ShieldCheck, title: "ISO সার্টিফায়েড", note: "Index Laboratories Ltd." },
];

const specs = [
  { label: "মূল উপাদান", value: "জামুন বীজ (Syzygium Jambolanum) ৫০০ mg" },
  { label: "প্যাক সাইজ", value: "৩০ / ৬০ / ৯০ ক্যাপসুল" },
  { label: "সার্টিফিকেশন", value: "ISO সার্টিফায়েড" },
];

export function WhyDibedex() {
  return (
    <section
      id="benefits"
      className="scroll-mt-20"
      style={{ fontFamily: SANS, color: INK, backgroundColor: "#FAFAFC", borderTop: `1px solid ${HAIRLINE}` }}
    >
      <div className="mx-auto max-w-5xl px-5 py-10 md:py-16">
        <Reveal>
          <h2 className="text-[24px] font-semibold leading-tight tracking-[-0.02em] md:text-[32px]">
            কেন Dibedex
          </h2>
        </Reveal>

        <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-6 md:mt-8 md:grid-cols-3 md:gap-x-8 md:gap-y-8">
          {items.map((it) => (
            <li key={it.title} className="flex items-start gap-3">
              <span
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full"
                style={{ backgroundColor: ACCENT_SOFT, color: ACCENT }}
              >
                <it.icon className="h-[18px] w-[18px]" strokeWidth={2} />
              </span>
              <span className="min-w-0">
                <span className="block text-[14px] font-semibold leading-snug md:text-[15px]">{it.title}</span>
                <span className="mt-0.5 block text-[12.5px] leading-snug md:text-[13.5px]" style={{ color: SUBTLE }}>
                  {it.note}
                </span>
              </span>
            </li>
          ))}
        </ul>

        <div id="details" className="mt-9 scroll-mt-24 md:mt-12">
          <h3 className="text-[16px] font-semibold md:text-[18px]">প্রোডাক্টের তথ্য</h3>
          <dl className="mt-3 rounded-2xl bg-white px-4" style={{ border: `1px solid ${HAIRLINE}` }}>
            {specs.map((s, i) => (
              <div
                key={s.label}
                className="flex flex-col gap-0.5 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                style={i ? { borderTop: `1px solid ${HAIRLINE}` } : undefined}
              >
                <dt className="text-[13px]" style={{ color: SUBTLE }}>
                  {s.label}
                </dt>
                <dd className="text-[14px] font-medium sm:text-right">{s.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-2.5 text-[13px]" style={{ color: SUBTLE }}>
            সেবনবিধি, সতর্কতা ও সংরক্ষণ —{" "}
            <a href="#faq" className="font-medium underline underline-offset-2" style={{ color: ACCENT }}>
              প্রশ্নোত্তরে দেখুন
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
