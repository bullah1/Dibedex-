import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState, type FormEvent } from "react";
import { Toaster, toast } from "sonner";
import { Building2, CheckCircle2, Loader2, MessageCircle, Phone, Store, Truck } from "lucide-react";
import { LegalPage } from "@/components/site/LegalPage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { submitWholesaleInquiry } from "@/lib/api/wholesale.functions";
import { buildWhatsAppLink } from "@/lib/site";
import { track, getAttribution } from "@/lib/analytics";
import { DIBEDEX_IMG_ABS } from "@/lib/dibedex-image";

const URL = "https://dibedex.com/wholesale";
const PHONE = "01306383938";
const WA = buildWhatsAppLink("8801306383938", "আমি Dibedex পাইকারি নিতে চাই। দাম জানাবেন।");
const TITLE = "Dibedex 500 পাইকারি (Wholesale) — ফার্মেসি ও ডিলারদের জন্য | Dibedex";
const DESC =
  "Dibedex 500 mg ক্যাপসুল পাইকারি দামে নিন — ফার্মেসি, ডিলার ও প্রতিষ্ঠানের জন্য। পরিমাণ জানান, আমরা দাম জানিয়ে দেব। প্রস্তুতকারক Index Laboratories Ltd.। সারা বাংলাদেশে সরবরাহ।";

const FAQS = [
  {
    q: "Dibedex পাইকারি দাম কত?",
    a: "পাইকারি দাম পরিমাণ ও এলাকার উপর নির্ভর করে। ফর্মে কত পিস লাগবে লিখুন বা কল করুন — আমরা দাম জানিয়ে দেব।",
  },
  {
    q: "সর্বনিম্ন কত পিস নিতে হবে?",
    a: "কোনো নির্দিষ্ট ন্যূনতম পরিমাণ নেই। আপনার প্রয়োজনীয় পরিমাণ জানালে সেই অনুযায়ী দাম দেওয়া হবে।",
  },
  {
    q: "কারা পাইকারি নিতে পারবেন?",
    a: "ফার্মেসি, ঔষধের দোকান, ডিলার, ডিস্ট্রিবিউটর, হাসপাতাল ও প্রতিষ্ঠান — যেকোনো ব্যবসায়ী।",
  },
  {
    q: "কীভাবে যোগাযোগ করব?",
    a: `নিচের ফর্ম পূরণ করুন, অথবা সরাসরি কল বা WhatsApp করুন: ${PHONE}।`,
  },
];

export const Route = createFileRoute("/wholesale")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      {
        name: "keywords",
        content:
          "Dibedex wholesale, Dibedex পাইকারি, Dibedex পাইকারি দাম, Dibedex 500 wholesale price, Dibedex distributor, Dibedex dealer, Index Laboratories distributor, আয়ুর্বেদিক ঔষধ পাইকারি",
      },
      { name: "robots", content: "index, follow" },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { property: "og:url", content: URL },
      { property: "og:image", content: DIBEDEX_IMG_ABS },
      { property: "og:locale", content: "bn_BD" },
      { property: "og:site_name", content: "Dibedex" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESC },
      { name: "twitter:image", content: DIBEDEX_IMG_ABS },
    ],
    links: [{ rel: "canonical", href: URL }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQS.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: "https://dibedex.com" },
            { "@type": "ListItem", position: 2, name: "পাইকারি", item: URL },
          ],
        }),
      },
    ],
  }),
  component: WholesalePage,
});

function WholesalePage() {
  return (
    <LegalPage
      title="Dibedex পাইকারি — ফার্মেসি ও ডিলারদের জন্য"
      intro="Dibedex 500 mg ক্যাপসুল পাইকারি দামে নিন। কত পিস লাগবে জানান — আমরা দাম জানিয়ে দেব।"
    >
      <div className="not-prose mt-6 grid gap-3 sm:grid-cols-3">
        <Feature icon={Store} title="ফার্মেসি ও দোকান" desc="খুচরা বিক্রির জন্য নিয়মিত সরবরাহ" />
        <Feature icon={Building2} title="ডিলার ও প্রতিষ্ঠান" desc="ডিস্ট্রিবিউটর, হাসপাতাল, কর্পোরেট" />
        <Feature icon={Truck} title="সারা বাংলাদেশে" desc="কুরিয়ারে আপনার ঠিকানায়" />
      </div>

      <h2>পাইকারি জিজ্ঞাসা ফর্ম</h2>
      <p>নিচের তথ্য দিন — আমরা কল করে দাম ও ডেলিভারির বিস্তারিত জানাব। কোনো ন্যূনতম পরিমাণ নেই।</p>
      <WholesaleForm />

      <h2>সরাসরি যোগাযোগ</h2>
      <div className="not-prose mt-3 flex flex-wrap gap-2.5">
        <Button asChild size="lg" variant="outline">
          <a href={`tel:${PHONE}`} data-analytics-cta="call" data-analytics-location="wholesale">
            <Phone className="mr-2 h-5 w-5" /> কল করুন: {PHONE}
          </a>
        </Button>
        <Button asChild size="lg" className="bg-[#25D366] text-white hover:bg-[#1ebe5d]">
          <a
            href={WA}
            target="_blank"
            rel="noreferrer"
            data-analytics-cta="whatsapp"
            data-analytics-location="wholesale"
          >
            <MessageCircle className="mr-2 h-5 w-5" /> WhatsApp
          </a>
        </Button>
      </div>

      <h2>প্রোডাক্ট তথ্য</h2>
      <ul>
        <li>প্রোডাক্ট: Dibedex 500 mg ক্যাপসুল (Syzygium Jambolanum / জামুন বীজ)</li>
        <li>প্রস্তুতকারক: Index Laboratories Ltd.</li>
        <li>প্যাক: ৩০ ক্যাপসুল ও ৬০ ক্যাপসুল</li>
        <li>
          খুচরা দাম ও বিস্তারিত: <Link to="/">Dibedex 500 mg</Link>
        </li>
      </ul>

      <h2>সাধারণ জিজ্ঞাসা</h2>
      {FAQS.map((f) => (
        <div key={f.q}>
          <h3>{f.q}</h3>
          <p>{f.a}</p>
        </div>
      ))}
      <Toaster position="top-center" richColors />
    </LegalPage>
  );
}

function WholesaleForm() {
  const submit = useServerFn(submitWholesaleInquiry);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  // "/wholesale?product=<name>" (from the B2B badge on a product page) pre-fills the note.
  const [noteDefault, setNoteDefault] = useState("");
  useEffect(() => {
    try {
      const product = new URLSearchParams(window.location.search).get("product");
      if (product) setNoteDefault(`প্রোডাক্ট: ${product.slice(0, 120)}\n`);
    } catch {
      /* ignore */
    }
  }, []);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const qty = Number(String(f.get("quantity") ?? "").replace(/[^\d]/g, ""));
    if (!qty || qty < 1) {
      toast.error("পরিমাণ (কত পিস) লিখুন");
      return;
    }
    const a = getAttribution();
    setBusy(true);
    try {
      await submit({
        data: {
          business_name: String(f.get("business_name") ?? ""),
          contact_name: String(f.get("contact_name") ?? ""),
          phone: String(f.get("phone") ?? ""),
          location: String(f.get("location") ?? ""),
          quantity: qty,
          note: String(f.get("note") ?? "") || undefined,
          source: a ? `${a.source} / ${a.medium}`.slice(0, 120) : undefined,
          website: String(f.get("website") ?? "") || undefined,
        },
      });
      track("wholesale_submit", { quantity: qty });
      setDone(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      if (msg.includes("RATE_LIMITED")) toast.error("একটু পরে আবার চেষ্টা করুন, অথবা কল করুন।");
      else if (/phone|regex|01/i.test(msg)) toast.error("সঠিক মোবাইল নম্বর দিন (01XXXXXXXXX)");
      else toast.error("তথ্যগুলো ঠিকমতো পূরণ করুন, অথবা সরাসরি কল করুন।");
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <div className="not-prose mt-4 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
        <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
        <div>
          <div className="font-semibold text-foreground">ধন্যবাদ! আপনার জিজ্ঞাসা পেয়েছি।</div>
          <p className="mt-1 text-sm text-muted-foreground">
            আমরা শীঘ্রই কল করে দাম জানাব। জরুরি হলে কল করুন: {PHONE}
          </p>
        </div>
      </div>
    );
  }

  return (
    <form
      id="quote-form"
      onSubmit={onSubmit}
      className="not-prose mt-4 grid gap-4 rounded-2xl border bg-card p-5 sm:grid-cols-2"
    >
      <Field label="ফার্মেসি / প্রতিষ্ঠানের নাম" name="business_name" placeholder="যেমন: মা ফার্মেসি" />
      <Field label="আপনার নাম" name="contact_name" placeholder="যোগাযোগকারীর নাম" />
      <Field
        label="মোবাইল নম্বর"
        name="phone"
        placeholder="01XXXXXXXXX"
        type="tel"
        inputMode="tel"
      />
      <Field label="জেলা / ঠিকানা" name="location" placeholder="যেমন: মিরপুর ১০, ঢাকা" />
      <Field label="পরিমাণ (কত পিস)" name="quantity" placeholder="যেমন: 50" inputMode="numeric" />
      <div className="sm:col-span-2">
        <Label htmlFor="note">নোট (ঐচ্ছিক)</Label>
        <Textarea
          key={noteDefault}
          defaultValue={noteDefault}
          id="note"
          name="note"
          rows={3}
          maxLength={1000}
          placeholder="কোন প্যাক, কবে লাগবে ইত্যাদি"
          className="mt-1.5"
        />
      </div>
      {/* Honeypot */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />
      <div className="sm:col-span-2">
        <Button type="submit" size="lg" className="btn-cta w-full sm:w-auto" disabled={busy}>
          {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          দাম জানতে চাই
        </Button>
      </div>
    </form>
  );
}

function Field({
  label,
  name,
  placeholder,
  type = "text",
  inputMode,
}: {
  label: string;
  name: string;
  placeholder: string;
  type?: string;
  inputMode?: "tel" | "numeric" | "text";
}) {
  return (
    <div>
      <Label htmlFor={name}>{label}</Label>
      <Input
        id={name}
        name={name}
        type={type}
        inputMode={inputMode}
        placeholder={placeholder}
        required
        maxLength={300}
        className="mt-1.5"
      />
    </div>
  );
}

function Feature({ icon: Icon, title, desc }: { icon: typeof Store; title: string; desc: string }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-border bg-card p-4">
      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-mint text-primary-deep">
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <div className="text-sm font-semibold text-foreground">{title}</div>
        <div className="text-xs text-muted-foreground">{desc}</div>
      </div>
    </div>
  );
}
