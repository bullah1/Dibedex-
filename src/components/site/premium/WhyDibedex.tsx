import { BadgeCheck, Leaf, ShieldCheck, Truck } from "lucide-react";
import { Reveal } from "./Reveal";
import { ACCENT, HAIRLINE, INK, JAMUN, JAMUN_SOFT, SANS, SUBTLE } from "./theme";

/** How to take it — the question buyers ask first, as three short steps. */
const steps = [
  { n: "১", title: "দিনে ২ বার", note: "প্রাপ্তবয়স্কদের, ১টি করে ক্যাপসুল" },
  { n: "২", title: "খাবারের ৩০ মিনিট আগে", note: "পানি দিয়ে সেবন করুন" },
  { n: "৩", title: "নিয়মিত সেবন", note: "ডাক্তারের রুটিনের পাশাপাশি" },
];

const reasons = [
  { icon: Leaf, title: "জামুন বীজের নির্যাস", note: "প্রাকৃতিক আয়ুর্বেদিক উপাদান" },
  { icon: Truck, title: "ক্যাশ অন ডেলিভারি", note: "পণ্য হাতে পেয়ে টাকা দিন" },
  { icon: BadgeCheck, title: "১০০% অরিজিনাল", note: "সরাসরি প্রস্তুতকারক থেকে" },
  { icon: ShieldCheck, title: "ISO সার্টিফায়েড", note: "Index Laboratories Ltd." },
];

/** Printed like the information panel on a medicine box. */
const label = [
  { k: "ব্র্যান্ড", v: "Dibedex 500 mg" },
  { k: "মূল উপাদান", v: "জামুন বীজ (Syzygium Jambolanum) ৫০০ mg" },
  { k: "ধরন", v: "আয়ুর্বেদিক ক্যাপসুল" },
  { k: "প্যাক সাইজ", v: "৩০ / ৬০ / ৯০ ক্যাপসুল" },
  { k: "প্রস্তুতকারক", v: "Index Laboratories Ltd. · ISO সার্টিফায়েড" },
];

export function WhyDibedex() {
  return (
    <section
      id="benefits"
      className="scroll-mt-20"
      style={{ fontFamily: SANS, color: INK, backgroundColor: "#FAFAFC", borderTop: `1px solid ${HAIRLINE}` }}
    >
      <div className="mx-auto max-w-5xl px-5 py-10 md:py-16">
        {/* How to take */}
        <Reveal>
          <h2 className="text-[24px] font-semibold leading-tight tracking-[-0.02em] md:text-[32px]">
            কীভাবে খাবেন
          </h2>
        </Reveal>
        <ol className="mt-5 grid gap-3 md:mt-7 md:grid-cols-3 md:gap-4">
          {steps.map((s) => (
            <li key={s.n} className="flex items-center gap-3.5 rounded-2xl bg-white p-4 md:p-5" style={{ border: `1px solid ${HAIRLINE}` }}>
              <span
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-[17px] font-semibold"
                style={{ backgroundColor: JAMUN_SOFT, color: JAMUN }}
                aria-hidden
              >
                {s.n}
              </span>
              <span>
                <span className="block text-[15px] font-semibold leading-snug">{s.title}</span>
                <span className="block text-[13px]" style={{ color: SUBTLE }}>
                  {s.note}
                </span>
              </span>
            </li>
          ))}
        </ol>
        <p className="mt-2.5 text-[12.5px]" style={{ color: SUBTLE }}>
          প্যাকেটের লেবেল ও চিকিৎসকের পরামর্শ অনুযায়ী সেবন করুন। চলমান ওষুধ বন্ধ করবেন না।
        </p>

        {/* Why + label, side by side on desktop */}
        <div className="mt-10 grid gap-8 md:mt-14 md:grid-cols-[1fr_1.1fr] md:gap-12">
          <div>
            <h2 className="text-[22px] font-semibold leading-tight tracking-[-0.02em] md:text-[28px]">কেন Dibedex</h2>
            <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-5">
              {reasons.map((it) => (
                <li key={it.title} className="flex items-start gap-2.5">
                  <it.icon className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={2} style={{ color: ACCENT }} />
                  <span className="min-w-0">
                    <span className="block text-[14px] font-semibold leading-snug">{it.title}</span>
                    <span className="mt-0.5 block text-[12.5px] leading-snug" style={{ color: SUBTLE }}>
                      {it.note}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div id="details" className="scroll-mt-24">
            <div className="overflow-hidden rounded-2xl bg-white" style={{ border: `1.5px solid ${INK}` }}>
              <div className="flex items-baseline justify-between gap-3 px-4 py-3 text-white" style={{ backgroundColor: JAMUN }}>
                <h3 className="text-[15px] font-semibold">প্রোডাক্টের তথ্য</h3>
                <span className="text-[11.5px] text-white/80">Ayurvedic Medicine</span>
              </div>
              <dl>
                {label.map((r, i) => (
                  <div
                    key={r.k}
                    className="grid grid-cols-[6.5rem_1fr] gap-3 px-4 py-2.5 text-[13.5px] md:grid-cols-[8rem_1fr]"
                    style={i ? { borderTop: `1px dashed ${HAIRLINE}` } : undefined}
                  >
                    <dt style={{ color: SUBTLE }}>{r.k}</dt>
                    <dd className="font-medium">{r.v}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <p className="mt-2.5 text-[13px]" style={{ color: SUBTLE }}>
              সতর্কতা ও সংরক্ষণ —{" "}
              <a href="#faq" className="font-medium underline underline-offset-2" style={{ color: ACCENT }}>
                প্রশ্নোত্তরে দেখুন
              </a>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
