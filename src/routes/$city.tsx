import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/LegalPage";
import { buildWhatsAppLink } from "@/lib/site";
import { Button } from "@/components/ui/button";
import { MessageCircle, Phone, ShoppingBag, Truck, Clock, MapPin } from "lucide-react";
import { CITIES, getCity, type City } from "@/lib/cities";
import { DIBEDEX_IMG_ABS } from "@/lib/dibedex-image";

const PHONE = "+8801306383938";

function texts(c: City) {
  const url = `https://dibedex.com/${c.slug}`;
  const title = `${c.loc} Dibedex 500 অর্ডার — Cash on Delivery | Dibedex ${c.en}`;
  const desc = `${c.bn} জেলায় Dibedex 500 mg আয়ুর্বেদিক ক্যাপসুল অর্ডার করুন — ক্যাশ অন ডেলিভারি, হোম ডেলিভারি, অরিজিনাল প্রোডাক্ট। দাম ৳৩৫০ থেকে। ${c.gen} সব উপজেলায় ডেলিভারি।`;
  return { url, title, desc };
}

export const Route = createFileRoute("/$city")({
  loader: ({ params }) => {
    const city = getCity(params.city);
    if (!city) throw notFound();
    return { city };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Dibedex" }] };
    const c = loaderData.city;
    const { url, title, desc } = texts(c);
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { name: "robots", content: "index, follow" },
        { name: "geo.region", content: c.iso },
        { name: "geo.placename", content: c.en },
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
            "@type": "LocalBusiness",
            "@id": `${url}#localbusiness`,
            name: `Dibedex — ${c.en}`,
            image: DIBEDEX_IMG_ABS,
            url,
            telephone: PHONE,
            email: "dibedex@gmail.com",
            priceRange: "৳350–৳950",
            address: {
              "@type": "PostalAddress",
              addressLocality: c.en,
              addressRegion: c.division,
              addressCountry: "BD",
            },
            areaServed: { "@type": "AdministrativeArea", name: `${c.en} District` },
            parentOrganization: { "@id": "https://dibedex.com/#organization" },
          }),
        },
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqs(c).map((f) => ({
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
              { "@type": "ListItem", position: 2, name: `${c.bn} ডেলিভারি`, item: url },
            ],
          }),
        },
      ],
    };
  },
  component: CityPage,
});

function faqs(c: City) {
  return [
    {
      q: `${c.loc} কি Dibedex 500 ক্যাশ অন ডেলিভারিতে পাওয়া যায়?`,
      a: `হ্যাঁ। ${c.gen} শহর ও সব উপজেলায় Dibedex 500 mg ক্যাশ অন ডেলিভারিতে পাঠানো হয় — প্রোডাক্ট হাতে পেয়ে টাকা দেবেন।`,
    },
    {
      q: `${c.loc} Dibedex 500 এর দাম কত?`,
      a: "৩০ ক্যাপসুল ৳৩৫০, ৬০ ক্যাপসুল ৳৬৫০ এবং ৯০ ক্যাপসুল ৳৯৫০। সঙ্গে ডেলিভারি চার্জ যোগ হবে, যা অর্ডার ফর্মে দেখানো হয়।",
    },
    {
      q: `${c.loc} ডেলিভারি পেতে কত সময় লাগে?`,
      a: "অর্ডার কনফার্ম হওয়ার পর কুরিয়ারে সাধারণত ২–৩ দিনের মধ্যে ডেলিভারি হয়। দূরের উপজেলায় কিছুটা বেশি সময় লাগতে পারে।",
    },
    {
      q: "কীভাবে অর্ডার করব?",
      a: "ওয়েবসাইটে নাম, মোবাইল নম্বর ও ঠিকানা দিয়ে অর্ডার করুন, অথবা WhatsApp বা ফোনে আমাদের জানান। আমরা কল করে অর্ডার কনফার্ম করব।",
    },
  ];
}

function CityPage() {
  const { city: c } = Route.useLoaderData();
  const wa = buildWhatsAppLink("8801306383938", `আমি ${c.bn} থেকে Dibedex অর্ডার করতে চাই।`);
  const others = CITIES.filter((x) => x.slug !== c.slug);
  return (
    <LegalPage
      title={`${c.loc} Dibedex 500 ডেলিভারি`}
      intro={`${c.gen} যেকোনো ঠিকানায় Dibedex 500 mg আয়ুর্বেদিক ক্যাপসুল — ক্যাশ অন ডেলিভারি, অরিজিনাল প্রোডাক্ট। ${c.note}`}
    >
      <div className="not-prose mt-6 grid gap-3 sm:grid-cols-3">
        <Feature icon={Truck} title="হোম ডেলিভারি" desc={`${c.gen} সব উপজেলায়`} />
        <Feature icon={Clock} title="ক্যাশ অন ডেলিভারি" desc="প্রোডাক্ট হাতে পেয়ে পেমেন্ট" />
        <Feature icon={MapPin} title="অরিজিনাল প্রোডাক্ট" desc="Index Laboratories Ltd. প্রস্তুতকৃত" />
      </div>

      <h2>{c.gen} যেসব এলাকায় ডেলিভারি হয়</h2>
      <p>
        {c.areas.join(", ")} সহ {c.bn} জেলার সব এলাকায় Dibedex 500 ডেলিভারি করা হয়।
      </p>

      <h2>Dibedex 500 mg কী?</h2>
      <p>
        Dibedex 500 mg হলো জামুন (Syzygium Jambolanum) বীজের নির্যাসে তৈরি আয়ুর্বেদিক ক্যাপসুল, যা
        স্বাস্থ্যকর ব্লাড সুগার ম্যানেজমেন্টে সহায়ক হিসেবে ব্যবহৃত হয়। প্রস্তুতকারক Index Laboratories Ltd.। এটি
        ডাক্তারের দেওয়া ওষুধের বিকল্প নয় — চিকিৎসকের পরামর্শ মেনে চলুন।
      </p>

      <h2>দাম ও প্যাকেজ</h2>
      <ul>
        <li>৩০ ক্যাপসুল — ৳৩৫০</li>
        <li>৬০ ক্যাপসুল — ৳৬৫০</li>
        <li>৯০ ক্যাপসুল — ৳৯৫০</li>
        <li>ডেলিভারি চার্জ অর্ডার ফর্মে দেখানো হয় · ক্যাশ অন ডেলিভারি</li>
      </ul>

      <h2>সাধারণ জিজ্ঞাসা</h2>
      {faqs(c).map((f) => (
        <div key={f.q}>
          <h3>{f.q}</h3>
          <p>{f.a}</p>
        </div>
      ))}

      <h2>{c.bn} থেকে অর্ডার করুন</h2>
      <p>নিচের যেকোনো উপায়ে অর্ডার করতে পারেন — মাত্র ২ মিনিটে।</p>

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

      <h2>আরও পড়ুন</h2>
      <ul>
        <li>
          <Link to="/blog/$slug" params={{ slug: "dibedex-500-kivabe-khaben" }}>
            Dibedex 500 কীভাবে খাবেন — সেবনবিধি
          </Link>
        </li>
        <li>
          <Link to="/blog/$slug" params={{ slug: "dibedex-500-side-effects" }}>
            Dibedex 500 side effects (বাংলা)
          </Link>
        </li>
      </ul>

      <h2>অন্যান্য জেলায় ডেলিভারি</h2>
      <p className="not-prose flex flex-wrap gap-2 text-sm">
        <Link to="/dhaka" className="rounded-full border px-3 py-1 hover:bg-muted">
          ঢাকা
        </Link>
        <Link to="/chittagong" className="rounded-full border px-3 py-1 hover:bg-muted">
          চট্টগ্রাম
        </Link>
        {others.map((x) => (
          <Link
            key={x.slug}
            to="/$city"
            params={{ city: x.slug }}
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
