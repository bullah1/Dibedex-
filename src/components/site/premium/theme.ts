// Premium (Apple-inspired) product page tokens.
export const INK = "#1D1D1F";
export const SUBTLE = "#6E6E73";
export const HAIRLINE = "#E8E8ED";
export const SURFACE = "#FFFFFF";
export const CANVAS = "#FAFAFC";
export const ACCENT = "#0B6B4F"; // healthcare emerald
export const ACCENT_SOFT = "#EAF4F0";

export const SANS =
  "'Inter','Hind Siliguri','Noto Sans Bengali',system-ui,sans-serif";

// Jamun (black plum) — taken from the berries on the Dibedex box.
// Used for highlights, ratings and badges; green stays for actions.
export const JAMUN = "#4A2C6D";
export const JAMUN_SOFT = "#F4F0F9";

export const toBn = (n: number | string) =>
  String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[+d]);
