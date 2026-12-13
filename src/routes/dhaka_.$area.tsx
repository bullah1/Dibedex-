import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/LegalPage";
import { buildWhatsAppLink } from "@/lib/site";
import { Button } from "@/components/ui/button";
import { MessageCircle, Phone, ShoppingBag, Truck, Clock, MapPin } from "lucide-react";
import { DHAKA_AREAS, getDhakaArea, type DhakaArea } from "@/lib/dhaka-areas";
import { DIBEDEX_IMG_ABS } from "@/lib/dibedex-image";

const PHONE = "+8801306383938";

function faqs(a: DhakaArea) {
  return [
    {
      q: `${a.loc} Dibedex 500 কত দিনে পাব?`,
      a: `ঢাকার ভেতরে অর্ডার কনফার্ম হওয়ার পর সাধারণত ২৪–৪৮ ঘণ্টার মধ্যে ${a.gen} ঠিকানায় ডেলিভারি হয়।`,
    },
    {
      q: `${a.loc} কি ক্যাশ অন ডেলিভারি আছে?`,
      a: "হ্যাঁ। প্রোডাক্ট হাতে পেয়ে, প্যাকেট দেখে তারপর টাকা দেবেন। আগে কোনো পেমেন্ট লাগে না।",
    },
    {
      q: "Dibedex 500 এর দাম কত?",
      a: "৩০ ক্যাপসুল ৳৩৫০, ৬০ ক্যাপসুল ৳৬৫০ এবং ৯০ ক্যাপসুল ৳৯৫০। ঢাকায় ডেলিভারি চার্জ ৳৮০।",
    },
    {
      q: "Dibedex tablet আর Dibedex 500 capsule কি একই?",
      a: "হ্যাঁ। অনেকে একে Dibedex tablet বলেন, তবে Dibedex 500 mg আসলে ক্যাপসুল। প্রস্তুতকারক Index Laboratories Ltd.।",
    },
  ];
}

export const Route = createFileRoute("/dhaka_/$area")({
  loader: ({ params }) => {
    const area = getDhakaArea(params.area);
    if (!area) throw notFound();
    return { area };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Dibedex" }] };
    const a = loaderData.area;
    const url = `https://dibedex.com/dhaka/${a.slug}`;
    const title = `${a.loc} Dibedex 500 ডেলিভারি — ২৪–৪৮ ঘণ্টা, Cash on Delivery | Dibedex ${a.en}`;
    const desc = `${a.bn}, ঢাকায় Dibedex 500 mg (Dibedex tablet) হোম ডেলিভারি — ক্যাশ অন ডেলিভারি, ২৪–৪৮ ঘণ্টায়। দাম ৳৩৫০ থেকে। ${a.spots.slice(0, 4).join(", ")} সহ সব এলাকায়।`;
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { name: "robots", content: "index, follow" },
        { name: "geo.region", content: "BD-13" },
        { name: "geo.placename", content: `${a.en}, Dhaka` },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "website" },
        { property: "og:url", content: url },
        { property: "og:image", content: DIBEDEX_IMG_ABS },
        { property: "og:locale", content: "bn_BD" },
        { property: "og:site_name", content: "Dibedex" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: desc },
        { name: "twitter:image", content: DIBEDEX_IMG_ABS },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqs(a).map((f) => ({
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
              {
                "@type": "ListItem",
                position: 2,
                name: "ঢাকা ডেলিভারি",
                item: "https://dibedex.com/dhaka",
              },
              { "@type": "ListItem", position: 3, name: `${a.bn} ডেলিভারি`, item: url },
            ],
          }),
        },
      ],
    };
  },
  component: AreaPage,
});

function AreaPage() {
  const { area: a } = Route.useLoaderData();
  const wa = buildWhatsAppLink("8801306383938", `আমি ${a.bn}, ঢাকা থেকে Dibedex অর্ডার করতে চাই।`);
  return (
    <LegalPage
      title={`${a.loc} Dibedex 500 ডেলিভারি`}
      intro={`ঢাকার ${a.bn} এলাকায় Dibedex 500 mg আয়ুর্বেদিক ক্যাপসুল — ২৪–৪৮ ঘণ্টায় হোম ডেলিভারি, ক্যাশ অন ডেলিভারি। ${a.note}`}
    >
      <div className="not-prose mt-6 grid gap-3 sm:grid-cols-3">
        <Feature icon={Truck} title="২৪–৪৮ ঘণ্টায়" desc="ডেলিভারি চার্জ ৳৮০" />
        <Feature icon={Clock} title="ক্যাশ অন ডেলিভারি" desc="হাতে পেয়ে পেমেন্ট" />
        <Feature icon={MapPin} title="বাসা বা অফিস" desc={`${a.gen} যেকোনো ঠিকানায়`} />
      </div>

      <div className="not-prose mt-6 flex flex-wrap gap-2.5">
        <Button asChild size="lg" className="btn-cta">
          <Link to="/" hash="order">
            <ShoppingBag className="mr-2 h-5 w-5" /> অর্ডার করুন — ৳৩৫০ থেকে
          </Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <a href={`tel:${PHONE}`}>
            <Phone className="mr-2 h-5 w-5" /> কল করুন
          </a>
        </Button>
      </div>

      <h2>{a.gen} যেসব জায়গায় ডেলিভারি হয়</h2>
      <p>
        {a.spots.join(", ")} — {a.thana}র সব এলাকায় Dibedex 500 পৌঁছে দেওয়া হয়। অর্ডারের সময় বাসা/রোড
        নম্বর ও কাছের পরিচিত জায়গার নাম লিখলে ডেলিভারি আরও দ্রুত হয়।
      </p>

      <h2>দাম ও প্যাকেজ</h2>
      <ul>
        <li>৩০ ক্যাপসুল — ৳৩৫০ (দিনে ২টি হিসেবে ১৫ দিন)</li>
        <li>৬০ ক্যাপসুল — ৳৬৫০ (প্রায় ১ মাস)</li>
        <li>৯০ ক্যাপসুল — ৳৯৫০ (প্রায় দেড় মাস)</li>
        <li>ঢাকায় ডেলিভারি চার্জ ৳৮০ · ক্যাশ অন ডেলিভারি</li>
      </ul>

      <h2>Dibedex 500 mg সম্পর্কে</h2>
      <p>
        জামুন (Syzygium Jambolanum) বীজের নির্যাসে তৈরি আয়ুর্বেদিক ক্যাপসুল, প্রস্তুতকারক Index Laboratories
        Ltd.। স্বাস্থ্যকর ব্লাড সুগার ম্যানেজমেন্টে সহায়ক — তবে ডাক্তারের দেওয়া ওষুধের বিকল্প নয়। বিস্তারিত:{" "}
        <Link to="/blog/$slug" params={{ slug: "dibedex-500-kivabe-khaben" }}>
          কীভাবে খাবেন
        </Link>{" "}
        ও{" "}
        <Link to="/blog/$slug" params={{ slug: "dibedex-500-side-effects" }}>
          সতর্কতা
        </Link>
        ।
      </p>

      <h2>সাধারণ জিজ্ঞাসা</h2>
      {faqs(a).map((f) => (
        <div key={f.q}>
          <h3>{f.q}</h3>
          <p>{f.a}</p>
        </div>
      ))}

      <h2>{a.bn} থেকে অর্ডার করুন</h2>
      <div className="not-prose mt-4 flex flex-wrap gap-2.5">
        <Button asChild size="lg" className="btn-cta">
          <Link to="/" hash="order">
            <ShoppingBag className="mr-2 h-5 w-5" /> অর্ডার করুন
          </Link>
        </Button>
        <Button asChild size="lg" className="bg-[#25D366] text-white hover:bg-[#1ebe5d]">
          <a href={wa} target="_blank" rel="noreferrer">
            <MessageCircle className="mr-2 h-5 w-5" /> WhatsApp
          </a>
        </Button>
        <Button asChild size="lg" variant="outline">
          <a href={`tel:${PHONE}`}>
            <Phone className="mr-2 h-5 w-5" /> কল করুন
          </a>
        </Button>
      </div>

      <h2>ঢাকার অন্যান্য এলাকা</h2>
      <p className="not-prose flex flex-wrap gap-2 text-sm">
        <Link to="/dhaka" className="rounded-full border px-3 py-1 hover:bg-muted">
          পুরো ঢাকা
        </Link>
        {DHAKA_AREAS.filter((x) => x.slug !== a.slug).map((x) => (
          <Link
            key={x.slug}
            to="/dhaka/$area"
            params={{ area: x.slug }}
            className="rounded-full border px-3 py-1 hover:bg-muted"
          >
            {x.bn}
          </Link>
        ))}
      </p>
    </LegalPage>
  );
}

function Feature({ icon: Icon, title, desc }: { icon: typeof Truck; title: string; desc: string }) {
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
