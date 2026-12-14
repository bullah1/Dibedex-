import { Reveal } from "./Reveal";
import { HAIRLINE, INK, SANS, SUBTLE, ACCENT } from "./theme";

const specs = [
  { label: "প্রোডাক্ট", value: "Dibedex 500 mg Capsule" },
  { label: "মূল উপাদান", value: "Syzygium Jambolanum (জামুন বীজ) 500 mg" },
  { label: "ধরন", value: "আয়ুর্বেদিক হারবাল সাপ্লিমেন্ট" },
  { label: "প্যাক সাইজ", value: "৩০ / ৬০ / ৯০ ক্যাপসুল" },
  { label: "সার্টিফিকেশন", value: "ISO সার্টিফায়েড" },
];

export function ProductDetails() {
  return (
    <section id="details" className="bg-white" style={{ fontFamily: SANS, color: INK }}>
      <div className="mx-auto max-w-3xl px-5 py-9 md:py-16">
        <Reveal>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em]" style={{ color: ACCENT }}>
            Product details
          </p>
          <h2 className="mt-2 text-[26px] font-semibold leading-tight tracking-[-0.02em] md:text-[36px]">
            যা জানা দরকার
          </h2>
        </Reveal>

        <Reveal>
          <div className="mt-6 rounded-3xl bg-white px-5 py-2 md:mt-8" style={{ border: `1px solid ${HAIRLINE}` }}>
            <dl className="divide-y" style={{ borderColor: HAIRLINE }}>
              {specs.map((s) => (
                <div key={s.label} className="flex items-start justify-between gap-4 py-3">
                  <dt className="text-[13.5px]" style={{ color: SUBTLE }}>
                    {s.label}
                  </dt>
                  <dd className="text-right text-[14px] font-medium">{s.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <p className="mt-3 text-[13px]" style={{ color: SUBTLE }}>
            সেবনবিধি, সতর্কতা ও সংরক্ষণ —{" "}
            <a href="#faq" className="font-medium underline underline-offset-2" style={{ color: ACCENT }}>
              নিচের প্রশ্নোত্তরে দেখুন
            </a>
          </p>
        </Reveal>
      </div>
    </section>
  );
}
