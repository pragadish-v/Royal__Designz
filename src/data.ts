/**
 * Royal Designz: single source of truth for images, contact details and the film.
 * Swap any URL below and every section updates. Nothing else in the project holds image URLs.
 *
 * Images are Unsplash placeholders. Any host works for normal <img> tags, but images used in the
 * WebGL gallery (SIGNATURE) must be served with CORS headers (Unsplash and most CDNs are).
 */

/* ------------------------------------------------------------------ */
/* Contact and links                                                   */
/* ------------------------------------------------------------------ */

const publicAsset = (path: string) => `${import.meta.env.BASE_URL}${path}`;

export const WHATSAPP_NUMBER = "919342650662";

/**
 * The shop logo (transparent PNG). To change it, replace public/logo.png with a new file
 * of the same name, or point `src` at a different file in the public folder.
 */
export const LOGO = {
  src: publicAsset("logo.png"),
  alt: "Royal Designz logo",
} as const;

/**
 * Use your own photos: drop the files into public/images, then write local("kurta-set.jpg")
 * wherever an image is needed below. Local files also avoid any cross-origin problems.
 */
export const local = (file: string) => publicAsset(`images/${file}`);

export const SITE = {
  name: "Royal Designz",
  timings: "10:30 AM to 9:30 PM",
  phones: [
    { label: "9342650662", tel: "tel:+919342650662" },
    { label: "8248749712", tel: "tel:+918248749712" },
  ],
  instagram: "https://www.instagram.com/__royal_designz_",
  maps: "https://maps.app.goo.gl/UnRwhTFqLWkQNyqp6",
  footerLine: "Bespoke studio. Exclusive custom made. Signature design. Premium quality.",
} as const;

export const TICKER = [
  "Bespoke studio",
  "Exclusive custom made",
  "Signature design",
  "Premium quality",
  "DM for orders",
] as const;

/** Button wording lives here so it stays identical wherever it appears. */
export const CTA = {
  dm: "DM to order",
  book: "Book your design",
  browse: "Browse the collection",
  placeOrder: "Place your order",
  bookThis: "Book this design",
  bookFitting: "Book a fitting",
  visit: "Visit the studio",
  whatsapp: "WhatsApp us",
  instagram: "Instagram",
  directions: "Get directions",
  follow: "Follow on Instagram",
} as const;

export const PRICE_LINE = "Starting from — DM for price";

/** Build a WhatsApp link with a pre-filled message. */
export function waLink(message: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

/** Pre-filled enquiry naming a specific design. */
export function designLink(designName: string) {
  return waLink(`Hello Royal Designz, I'd like to enquire about the ${designName}. Please share the details.`);
}

/** General enquiry with no design named. */
export const generalLink = waLink("Hello Royal Designz, I'd like to place a custom order.");

/* ------------------------------------------------------------------ */
/* Images                                                              */
/* ------------------------------------------------------------------ */

const u = (id: string, w = 1200) => {
  if (id.startsWith("/") || id.startsWith("http")) {
    return id;
  }

  return `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=75`;
};

/** A small pool of men's wear placeholders, reused by role below. */
const P = {
  Hero: "photo-1558769132-cb1aea458c5e",
  suitA: local("suit-01.jpg"),
  suitB: local("suit-02.jpg"),
  suitC: local("suit-03.jpg"),
  suitD: local("suit-04.jpg"),
  suitE: local("suit-05.jpg"),
  suitF: local("suit-06.jpg"),
  suitG: local("suit-07.jpg"),
  suitH: local("suit-08.png"),

  indoA: local("indo-western-01.jpg"),
  indoB: local("indo-western-02.jpg"),
  indoC: local("indo-western-03.jpg"),


  kurtaA: local("kurta 01.jpg"),
  kurtaB: local("kurta 02.jpg"),

  SherwaniA: local("Sherwani-01.jpg"),
  SherwaniB: local("Sherwani-02.jpg"),
  groomA: local("Sherwani-03.jpg"),
  groomB: local("Sherwani-04.jpg"),

} as const;

export const HERO_IMAGE = u(P.Hero, 2200);

/* ------------------------------------------------------------------ */
/* Six styles                                                          */
/* ------------------------------------------------------------------ */

export type StyleItem = { id: string; name: string; image: string };

export const STYLES: StyleItem[] = [
  { id: "sherwani", name: "Sherwani", image: u(P.SherwaniA, 800) },
  { id: "suits", name: "Suits", image: u(P.suitA, 800) },
  { id: "bandhgala", name: "Bandhgala", image: u(P.SherwaniB, 800) },
  { id: "kurta-sets", name: "Kurta sets", image: u(P.kurtaA, 800) },
  { id: "indo-western", name: "Indo-western", image: u(P.indoC, 800) },
  { id: "groom-wear", name: "Groom wear", image: u(P.groomA, 800) },
];


/* ------------------------------------------------------------------ */
/* Signature designs (WebGL gallery: use CORS-friendly hosts only)     */
/* ------------------------------------------------------------------ */

export type SignatureItem = { id: string; name: string; image: string };

export const SIGNATURE: SignatureItem[] = [
  { id: "ivory-draped-indo-western", name: "Ivory draped indo-western set", image: u(P.indoA, 900) },
  { id: "noir-double-breasted", name: "Noir double-breasted suit", image: u(P.suitE, 900) },
  { id: "dove-grey-wide-leg-suit", name: "Dove grey wide-leg suit", image: u(P.suitH, 900) },
  { id: "wine-achkan-dhoti-set", name: "Wine achkan dhoti set", image: u(P.indoB, 900) },
  { id: "ivory-black-asymmetric-set", name: "Ivory & black asymmetric indo-western", image: u(P.indoC, 900) },
  { id: "powder-blue-dhoti-sherwani", name: "Powder blue embroidered dhoti sherwani", image: u(P.SherwaniA, 900) },
];


/* ------------------------------------------------------------------ */
/* Bespoke process                                                     */
/* ------------------------------------------------------------------ */

export const PROCESS = [
  { step: "01", title: "Consult", line: "Tell us the occasion and the look. We take every measurement by hand." },
  { step: "02", title: "Design", line: "Choose fabric, colour and detailing. We sketch it to your taste." },
  { step: "03", title: "Stitch", line: "Our tailors cut and stitch your piece, with fittings along the way." },
  { step: "04", title: "Deliver", line: "Final fit, final press, and it arrives ready to wear." },
] as const;

/* ------------------------------------------------------------------ */
/* The rack                                                            */
/* ------------------------------------------------------------------ */

export type RackCategory = "Suits" | "Indo-western" | "Kurta sets" | "Groom wear" | "Sherwani" | "Bandhgala";

export const RACK_CATEGORIES: RackCategory[] = [
  "Suits",
  "Indo-western",
  "Kurta sets",
  "Groom wear",
  "Sherwani",
  "Bandhgala",
];



export type RackItem = {
  id: string;
  name: string;
  category: RackCategory;
  front: string;

};

export const RACK: RackItem[] = [

    // Suits (8)
  { id: "r1", name: "Midnight jacquard three-piece suit", category: "Suits", front: u(P.suitA, 700) },
  { id: "r2", name: "Sand beige three-piece suit", category: "Suits", front: u(P.suitB, 700) },
  { id: "r3", name: "Burgundy three-piece suit", category: "Suits", front: u(P.suitC, 700) },
  { id: "r4", name: "Classic black peak-lapel suit", category: "Suits", front: u(P.suitD, 700) },
  { id: "r5", name: "Noir double-breasted suit", category: "Suits", front: u(P.suitE, 700) },
  { id: "r6", name: "Charcoal & navy double-breasted suit", category: "Suits", front: u(P.suitF, 700) },
  { id: "r7", name: "Olive relaxed double-breasted suit", category: "Suits", front: u(P.suitG, 700) },
  { id: "r8", name: "Dove grey wide-leg suit", category: "Suits", front: u(P.suitH, 700) },

  // Indo-western (3)
  { id: "r9", name: "Ivory draped indo-western set", category: "Indo-western", front: u(P.indoA, 700) },
  { id: "r10", name: "Wine achkan dhoti set", category: "Indo-western", front: u(P.indoB, 700) },
  { id: "r11", name: "Ivory & black asymmetric indo-western", category: "Indo-western", front: u(P.indoC, 700) },

  // Kurta sets (2)
  { id: "r12", name: "Olive embroidered bandhgala set", category: "Kurta sets", front: u(P.kurtaA, 700) },
  { id: "r13", name: "Ivory flared bandhgala kurta set", category: "Kurta sets", front: u(P.kurtaB, 700) },

  // Groom wear (2)
  { id: "r14", name: "Peach bridal groom sherwani", category: "Groom wear", front: u(P.groomA, 700) },
  { id: "r15", name: "Maroon zari embroidered sherwani", category: "Groom wear", front: u(P.groomB, 700) },

  // Sherwani (1)
  { id: "r16", name: "Powder blue embroidered dhoti sherwani", category: "Sherwani", front: u(P.SherwaniA, 700) },

  // Bandhgala (1)
  { id: "r17", name: "Black floral embroidered bandhgala", category: "Bandhgala", front: u(P.SherwaniB, 700) },



];

export const FABRICS = ["Raw silk", "Velvet", "Jacquard", "Wool blend", "Linen blend"] as const;

export const COLOURS = [
  { name: "Ivory", hex: "#efe6d2" },
  { name: "Champagne", hex: "#d6bf94" },
  { name: "Black", hex: "#16130f" },
  { name: "Navy", hex: "#1d2840" },
  { name: "Bottle green", hex: "#1f3b2d" },
  { name: "Charcoal", hex: "#3d3b38" },
] as const;

export const SIZES = ["S", "M", "L", "XL", "XXL"] as const;

/* ------------------------------------------------------------------ */
/* Studio film                                                         */
/* ------------------------------------------------------------------ */

export const FILM = {
  /** Swap for the real brand film (mp4). Placeholder sample clip for now. */
  url: publicAsset("videos/coat-video.mp4"),
  poster: u(P.suitB, 1600),
};

export const FILM_COLUMNS = {
  left: [P.suitB, P.suitC, P.suitA, P.suitF, P.suitG, P.suitH].map((id) => u(id, 500)),
  right: [P.SherwaniA, P.SherwaniB, P.groomA, P.indoA, P.indoB, P.indoC].map((id) => u(id, 500)),
};

/* ------------------------------------------------------------------ */
/* Reels                                                               */
/* ------------------------------------------------------------------ */

export type ReelItem = {
  id: string;
  number: string;
  duration: string;
  seconds: number;
  type: string;
  title: string;
  tag: string;
  image: string;
};

export const REELS: ReelItem[] = [
  { id: "reel1", number: "Reel 01", duration: "0:18", seconds: 18, type: "Sherwani", title: "The zari fitting", tag: "Fitting day", image: u(P.groomB, 800) },
  { id: "reel2", number: "Reel 02", duration: "0:24", seconds: 24, type: "Suits", title: "Cut to your measure", tag: "Tailoring", image: u(P.suitA, 800) },
  { id: "reel3", number: "Reel 03", duration: "0:15", seconds: 15, type: "Bandhgala", title: "Button by button", tag: "Detail", image: u(P.suitB, 800) },
  { id: "reel4", number: "Reel 04", duration: "0:21", seconds: 21, type: "Kurta sets", title: "Drape and fall", tag: "Fabric", image: u(P.indoB, 800) },
  { id: "reel5", number: "Reel 05", duration: "0:30", seconds: 30, type: "Groom wear", title: "The groom reveal", tag: "Big day", image: u(P.groomA, 800) },
];

/* ------------------------------------------------------------------ */
/* Groom collection                                                    */
/* ------------------------------------------------------------------ */

export type GroomItem = {
  id: string;
  name: string;
  fabric: string;
  work: string;
  tags: string[];
  image: string;
};

export const GROOM: GroomItem[] = [
  { id: "g1", name: "Peach bridal groom sherwani", fabric: "Raw silk", work: "Heavy multi-color embroidery with matching safa and stole", tags: ["Custom fit"], image: u(P.groomA, 900) },
  { id: "g2", name: "Black floral embroidered bandhgala", fabric: "Silk blend", work: "Gold metallic floral thread work, covered buttons", tags: ["Custom fit", "Limited slots"], image: u(P.SherwaniB, 900) },
  { id: "g3", name: "Olive relaxed double-breasted suit", fabric: "Wool blend", work: "Tailored peak lapels, relaxed wide-leg trousers", tags: ["Limited slots"], image: u(P.suitG, 900) },
  { id: "g4", name: "Wine achkan dhoti set", fabric: "Silk blend", work: "High-neck pleated achkan with ivory cowl dhoti", tags: ["Custom fit"], image: u(P.indoB, 900) },
  { id: "g5", name: "Sand beige three-piece suit", fabric: "Worsted wool", work: "Structured notch lapels, matching tailored waistcoat", tags: ["Limited slots", "Custom fit"], image: u(P.suitB, 900) },
];

