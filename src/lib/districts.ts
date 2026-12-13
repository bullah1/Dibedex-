/**
 * Bangladesh's 64 districts with English + Bangla spellings.
 * Used to derive the district from a free-text delivery address, so the
 * checkout form stays short (no extra district field) while the admin still
 * gets real "Top Districts" data.
 */

type District = { name: string; aliases: string[] };

export const DISTRICTS: District[] = [
  {
    name: "Dhaka",
    aliases: [
      "dhaka",
      "ঢাকা",
      "mirpur",
      "মিরপুর",
      "uttara",
      "উত্তরা",
      "dhanmondi",
      "ধানমন্ডি",
      "mohammadpur",
      "মোহাম্মদপুর",
      "gulshan",
      "গুলশান",
      "banani",
      "বনানী",
      "badda",
      "বাড্ডা",
      "jatrabari",
      "যাত্রাবাড়ী",
      "savar",
      "সাভার",
      "keraniganj",
      "কেরানীগঞ্জ",
      "dakshinkhan",
      "দক্ষিণখান",
      "motijheel",
      "মতিঝিল",
      "rampura",
      "রামপুরা",
      "tejgaon",
      "তেজগাঁও",
      "khilgaon",
      "খিলগাঁও",
      "demra",
      "ডেমরা",
    ],
  },
  {
    name: "Gazipur",
    aliases: ["gazipur", "গাজীপুর", "tongi", "টঙ্গী", "kaliakair", "কালিয়াকৈর", "sreepur", "শ্রীপুর"],
  },
  {
    name: "Narayanganj",
    aliases: [
      "narayanganj",
      "narayangonj",
      "নারায়ণগঞ্জ",
      "নারায়নগঞ্জ",
      "siddhirganj",
      "সিদ্ধিরগঞ্জ",
      "fatullah",
      "ফতুল্লা",
      "rupganj",
      "রূপগঞ্জ",
    ],
  },
  { name: "Narsingdi", aliases: ["narsingdi", "narshingdi", "নরসিংদী"] },
  { name: "Manikganj", aliases: ["manikganj", "manikgonj", "মানিকগঞ্জ"] },
  { name: "Munshiganj", aliases: ["munshiganj", "munshigonj", "মুন্সীগঞ্জ", "মুন্সিগঞ্জ"] },
  { name: "Tangail", aliases: ["tangail", "টাঙ্গাইল"] },
  { name: "Kishoreganj", aliases: ["kishoreganj", "kishorganj", "kishoregonj", "কিশোরগঞ্জ"] },
  { name: "Faridpur", aliases: ["faridpur", "ফরিদপুর"] },
  { name: "Gopalganj", aliases: ["gopalganj", "gopalgonj", "গোপালগঞ্জ"] },
  { name: "Madaripur", aliases: ["madaripur", "মাদারীপুর"] },
  { name: "Rajbari", aliases: ["rajbari", "রাজবাড়ী", "রাজবাড়ি"] },
  { name: "Shariatpur", aliases: ["shariatpur", "শরীয়তপুর", "শরিয়তপুর"] },
  {
    name: "Chattogram",
    aliases: [
      "chattogram",
      "chittagong",
      "ctg",
      "চট্টগ্রাম",
      "hathazari",
      "হাটহাজারী",
      "patiya",
      "পটিয়া",
    ],
  },
  {
    name: "Cox's Bazar",
    aliases: ["cox's bazar", "coxs bazar", "cox bazar", "coxsbazar", "কক্সবাজার"],
  },
  { name: "Cumilla", aliases: ["cumilla", "comilla", "কুমিল্লা"] },
  { name: "Feni", aliases: ["feni", "ফেনী"] },
  { name: "Noakhali", aliases: ["noakhali", "নোয়াখালী", "নোয়াখালি"] },
  { name: "Lakshmipur", aliases: ["lakshmipur", "laxmipur", "লক্ষ্মীপুর"] },
  { name: "Chandpur", aliases: ["chandpur", "চাঁদপুর"] },
  { name: "Brahmanbaria", aliases: ["brahmanbaria", "b.baria", "ব্রাহ্মণবাড়িয়া"] },
  { name: "Rangamati", aliases: ["rangamati", "রাঙ্গামাটি", "রাঙামাটি"] },
  { name: "Khagrachhari", aliases: ["khagrachhari", "khagrachari", "খাগড়াছড়ি"] },
  { name: "Bandarban", aliases: ["bandarban", "বান্দরবান"] },
  { name: "Rajshahi", aliases: ["rajshahi", "রাজশাহী"] },
  { name: "Natore", aliases: ["natore", "নাটোর"] },
  { name: "Naogaon", aliases: ["naogaon", "নওগাঁ"] },
  {
    name: "Chapainawabganj",
    aliases: ["chapainawabganj", "chapai nawabganj", "chapai", "চাঁপাইনবাবগঞ্জ", "চাঁপাই"],
  },
  { name: "Pabna", aliases: ["pabna", "পাবনা"] },
  { name: "Sirajganj", aliases: ["sirajganj", "sirajgonj", "সিরাজগঞ্জ"] },
  { name: "Bogura", aliases: ["bogura", "bogra", "বগুড়া"] },
  { name: "Joypurhat", aliases: ["joypurhat", "jaipurhat", "জয়পুরহাট"] },
  { name: "Khulna", aliases: ["khulna", "খুলনা"] },
  { name: "Jashore", aliases: ["jashore", "jessore", "যশোর"] },
  { name: "Satkhira", aliases: ["satkhira", "সাতক্ষীরা"] },
  { name: "Bagerhat", aliases: ["bagerhat", "বাগেরহাট"] },
  { name: "Narail", aliases: ["narail", "নড়াইল"] },
  { name: "Magura", aliases: ["magura", "মাগুরা"] },
  { name: "Jhenaidah", aliases: ["jhenaidah", "jhenaidaha", "ঝিনাইদহ"] },
  { name: "Kushtia", aliases: ["kushtia", "কুষ্টিয়া"] },
  { name: "Chuadanga", aliases: ["chuadanga", "চুয়াডাঙ্গা"] },
  { name: "Meherpur", aliases: ["meherpur", "মেহেরপুর"] },
  { name: "Barishal", aliases: ["barishal", "barisal", "বরিশাল"] },
  { name: "Bhola", aliases: ["bhola", "ভোলা"] },
  { name: "Patuakhali", aliases: ["patuakhali", "পটুয়াখালী"] },
  { name: "Pirojpur", aliases: ["pirojpur", "পিরোজপুর"] },
  { name: "Jhalokathi", aliases: ["jhalokathi", "jhalokati", "ঝালকাঠি"] },
  { name: "Barguna", aliases: ["barguna", "বরগুনা"] },
  { name: "Sylhet", aliases: ["sylhet", "সিলেট"] },
  { name: "Moulvibazar", aliases: ["moulvibazar", "maulvibazar", "মৌলভীবাজার"] },
  { name: "Habiganj", aliases: ["habiganj", "hobiganj", "হবিগঞ্জ"] },
  { name: "Sunamganj", aliases: ["sunamganj", "sunamgonj", "সুনামগঞ্জ"] },
  { name: "Rangpur", aliases: ["rangpur", "রংপুর"] },
  { name: "Dinajpur", aliases: ["dinajpur", "দিনাজপুর"] },
  { name: "Thakurgaon", aliases: ["thakurgaon", "ঠাকুরগাঁও"] },
  { name: "Panchagarh", aliases: ["panchagarh", "পঞ্চগড়"] },
  { name: "Nilphamari", aliases: ["nilphamari", "নীলফামারী"] },
  { name: "Lalmonirhat", aliases: ["lalmonirhat", "লালমনিরহাট"] },
  { name: "Kurigram", aliases: ["kurigram", "কুড়িগ্রাম"] },
  { name: "Gaibandha", aliases: ["gaibandha", "গাইবান্ধা"] },
  { name: "Mymensingh", aliases: ["mymensingh", "ময়মনসিংহ"] },
  { name: "Jamalpur", aliases: ["jamalpur", "জামালপুর"] },
  { name: "Sherpur", aliases: ["sherpur", "শেরপুর"] },
  { name: "Netrokona", aliases: ["netrokona", "netrakona", "নেত্রকোনা"] },
];

// Bangla text gets NFC-normalized so composed / decomposed forms match.
function norm(s: string): string {
  return s.normalize("NFC").toLowerCase();
}

// Longer aliases first, so "cox's bazar" wins over shorter partial matches.
const INDEX = DISTRICTS.flatMap((d) =>
  d.aliases.map((a) => ({ alias: norm(a), name: d.name })),
).sort((a, b) => b.alias.length - a.alias.length);

/**
 * Returns the district named in an address, or null. When several match
 * (e.g. "Mirpur, Dhaka" vs a village name), the one mentioned LAST wins,
 * because Bangladeshi addresses usually end with the district.
 */
export function detectDistrict(address: string | null | undefined): string | null {
  if (!address) return null;
  const text = norm(address);
  let best: { name: string; pos: number } | null = null;
  for (const { alias, name } of INDEX) {
    const isLatin = /^[a-z.' ]+$/.test(alias);
    let pos = -1;
    if (isLatin) {
      // Word-boundary match for English names (avoid "feni" inside "fenimore").
      const re = new RegExp(`(^|[^a-z])${alias.replace(/[.']/g, "\\$&")}(?![a-z])`, "g");
      let m: RegExpExecArray | null;
      while ((m = re.exec(text))) pos = m.index;
    } else {
      pos = text.lastIndexOf(alias);
    }
    if (pos >= 0 && (!best || pos > best.pos)) best = { name, pos };
  }
  return best?.name ?? null;
}

/** District to show for an order: stored value, else derived from the address. */
export function orderDistrict(o: { district?: string | null; address?: string | null }): string {
  if (o.district && o.district !== "N/A") return o.district;
  return detectDistrict(o.address) ?? "Unknown";
}
