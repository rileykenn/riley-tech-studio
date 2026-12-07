import PREVIEW_SETTINGS from './previews.json';

// Everything the ads landing page says, in one place.
//
// Rules for editing this file:
// - Reviews are real Google reviews. Each quote is one whole sentence, word for word. Never reword one.
// - Every claim here is already true and public on rileytechstudio.com.au.
//   Do not add numbers, guarantees or client names that are not.
// - A site is only shown here if I built it and the business runs it on its own
//   domain, or it is marked `concept: true`. A concept is labelled as one
//   everywhere it shows and links to my preview, never to the business's domain.

export const PHONE_DISPLAY = '0499 545 069';
export const PHONE_TEL = 'tel:+61499545069';
export const PHONE_SMS = 'sms:+61499545069?&body=' + encodeURIComponent('Hi Riley, I’d like a free demo for my business.');
/** The text link on the "sent" screen after a software or general enquiry, which asked for no demo. */
export const PHONE_SMS_AFTER_MESSAGE = 'sms:+61499545069?&body=' + encodeURIComponent('Hi Riley, I just sent you a message from your website.');
export const EMAIL = 'contactrileykennedy@gmail.com';
export const ABN = '82 944 887 387';
export const CTA_LABEL = 'Get free demo site now';

// ------------------------------------------------------------------ clients

export type ClientSlug =
  | 'dna'
  | 'damo'
  | 'barnhouse'
  | 'stonegrill'
  | 'sigc'
  | 'luxkeychains'
  | 'landtosea'
  | 'ecpc'
  | 'jbs'
  | 'restore'
  | 'zampa'
  | 'inclusive'
  | 'panini';

export type Review = { quote: string; name: string; business: string };
/** A review plus the client it belongs to, so the page can show their site beside it. */
export type ClientReview = Review & { slug: ClientSlug };

export type Client = {
  slug: ClientSlug;
  name: string;
  /** Where the business is, as you would say it out loud. */
  place: string;
  /** What kind of business it is, in a few plain words. */
  kind: string;
  /** The same in one or two words, for the small labels on phones. */
  tag: string;
  /** Stage colours behind the site in the showcase, taken from the client's own brand. */
  stage: { bg: string; fg: string };
  /** The live site, on the domain the business itself uses. Shown in the browser bar and linked. For a concept, my preview address. */
  url: string;
  review?: Review;
  /** A site I designed for a business that has not hired me. The page marks it as a concept wherever it shows. */
  concept?: boolean;
};

/**
 * Which part of each site the previews show, in CSS px down the full-page
 * captures. `tile` is the top of the collage tile (one 1440x900 desktop screen).
 * `pageStart` and `pageEnd` are where the showcase's slow scroll starts and ends
 * on the 1440-wide page. `phone` is the top of the phone screen (390x844).
 * Set them at /web-design/previews while `npm run dev` is running: saving there
 * writes previews.json and rebuilds that client's images in public/lp.
 */
export type Preview = { tile: number; pageStart: number; pageEnd: number; phone: number };
export const PREVIEWS: Record<ClientSlug, Preview> = PREVIEW_SETTINGS;

/** Height in px of a 900-wide page image (public/lp/<slug>-page-900.webp): the scroll's stretch of the page, scaled from 1440 wide. */
export const pageHeightOf = (p: Preview): number => Math.round(((p.pageEnd - p.pageStart) * 900) / 1440);
export const pageHeight = (slug: ClientSlug): number => pageHeightOf(PREVIEWS[slug]);

/** Seconds for one pass down a page image: longer pages take longer, so every site scrolls at a similar, readable pace. */
export const scrollSeconds = (pageH: number): number => Math.min(40, Math.max(12, Math.round((pageH / 562.5 - 1) * 8)));

export const CLIENTS: Record<ClientSlug, Client> = {
  dna: {
    slug: 'dna',
    name: 'DNA Coaching',
    place: 'Sydney',
    kind: 'Business coaching',
    tag: 'Coaching',
    stage: { bg: '#0d1b38', fg: '#f3f4f1' },
    url: 'https://dnacoaching.com.au',
  },
  damo: {
    slug: 'damo',
    name: 'DAMO Training',
    place: 'Australia wide',
    kind: 'Workforce development and training',
    tag: 'Training',
    stage: { bg: '#0b1d38', fg: '#f3f4f1' },
    url: 'https://damotraining.com.au',
  },
  barnhouse: {
    slug: 'barnhouse',
    name: 'The Barnhouse',
    place: 'Sussex Inlet',
    kind: 'Portuguese chicken takeaway',
    tag: 'Takeaway',
    stage: { bg: '#4a2f1f', fg: '#f3f4f1' },
    url: 'https://thebarnhouse.net.au',
  },
  stonegrill: {
    slug: 'stonegrill',
    name: 'Stone Grill',
    place: 'Huskisson',
    kind: 'Steak and seafood restaurant',
    tag: 'Restaurant',
    stage: { bg: '#1b1412', fg: '#f3f4f1' },
    url: 'https://www.stonegrillhuskisson.com.au',
    review: {
      quote: 'The website looks premium and captures the exact vibe of our restaurant.',
      name: 'Alex Phua',
      business: 'Stone Grill Huskisson',
    },
  },
  sigc: {
    slug: 'sigc',
    name: 'Sussex Inlet Golf Club',
    place: 'Sussex Inlet',
    kind: 'Golf club',
    tag: 'Golf club',
    stage: { bg: '#1f3a2b', fg: '#f3f4f1' },
    url: 'https://sussexinletgolfclub.com.au',
  },
  luxkeychains: {
    slug: 'luxkeychains',
    name: 'LUX Keychains',
    place: 'Ulladulla',
    kind: 'Safety keychain shop',
    tag: 'Online shop',
    stage: { bg: '#ff70b8', fg: '#0c0e0d' },
    url: 'https://luxkeychains.com.au',
  },
  landtosea: {
    slug: 'landtosea',
    name: 'Land to Sea Cleaning Co',
    place: 'Illawarra',
    kind: 'Cleaning company',
    tag: 'Cleaning',
    stage: { bg: '#0d5f69', fg: '#f3f4f1' },
    url: 'https://www.landtoseacleaning.com.au',
    review: {
      quote: 'The final website exceeded my expectations and perfectly captured my brand.',
      name: 'Haley Short',
      business: 'Land to Sea Cleaning Co',
    },
  },
  ecpc: {
    slug: 'ecpc',
    name: 'East Coast Pipe & Civil',
    place: 'Nowra',
    kind: 'Poly pipe welding and civil',
    tag: 'Trade',
    stage: { bg: '#13233b', fg: '#f3f4f1' },
    url: 'https://www.eastcoastpc.com.au',
    review: {
      quote: 'Very professional to deal with and made the whole process easy and stress free.',
      name: 'Peter Sloan',
      business: 'East Coast Pipe & Civil',
    },
  },
  jbs: {
    slug: 'jbs',
    name: 'Jervis Bay Boat Storage',
    place: 'Jervis Bay',
    kind: 'Boat storage',
    tag: 'Storage',
    stage: { bg: '#0c2a4a', fg: '#f3f4f1' },
    url: 'https://www.jervisbayboatstorage.com.au',
    review: {
      quote: 'Creative design, friendly, informative, professional service and very reasonable pricing.',
      name: 'Matt O’Connor',
      business: 'Jervis Bay Boat Storage',
    },
  },
  restore: {
    slug: 'restore',
    name: 'Restore Coaching',
    place: 'Newcastle',
    kind: 'Parenting and birth coaching',
    tag: 'Coaching',
    stage: { bg: '#8fa58c', fg: '#0c0e0d' },
    url: 'https://www.restore.coach',
    review: {
      quote:
        'Riley created a website that is not only beautiful, modern and professional, but also captures my brand and vision perfectly.',
      name: 'Linley Blundell',
      business: 'Restore Coaching',
    },
  },
  zampa: {
    slug: 'zampa',
    name: 'Zampa Services',
    place: 'Illawarra',
    kind: 'Divorce paperwork service',
    tag: 'Service',
    stage: { bg: '#18233f', fg: '#f3f4f1' },
    url: 'https://www.zampaservices.com.au',
    review: {
      quote:
        'He took my ideas and turned them into a professional, polished website that truly represents my business.',
      name: 'Leanne Zampa',
      business: 'Zampa Services',
    },
  },
  inclusive: {
    slug: 'inclusive',
    name: 'Inclusive Transport',
    place: 'Australia wide',
    kind: 'Transport and tours',
    tag: 'Transport',
    stage: { bg: '#49c9bf', fg: '#0c0e0d' },
    url: 'https://www.inclusivetransport.com.au',
    review: {
      quote: 'He has a great eye for creativity and really brought my vision to life.',
      name: 'Beni Brown',
      business: 'Inclusive Transport',
    },
  },
  panini: {
    slug: 'panini',
    name: 'Panini Buoy',
    place: 'Vincentia',
    kind: 'Italian panini, coffee and wine',
    tag: 'Cafe',
    stage: { bg: '#ab402f', fg: '#f7ead6' },
    url: 'https://panini-buoy.vercel.app',
    concept: true,
  },
};

/** The address as a visitor would read it in a browser bar: "eastcoastpc.com.au". */
export const siteDomain = (url: string): string => new URL(url).host.replace(/^www\./, '');

/** Alt text for a picture of a client's site: "The Stone Grill website", or "A concept website for Panini Buoy". */
export const siteLabel = (c: Client): string =>
  c.concept ? `A concept website for ${c.name}` : `${c.name.startsWith('The ') ? '' : 'The '}${c.name} website`;

/** "Trade, Nowra": the small second line under a client's name. A concept says so: "Concept, Vincentia". */
export const tagLine = (c: Client): string => `${c.concept ? 'Concept' : c.tag}, ${c.place}`;

/**
 * Who a review is from, with where they are: "East Coast Pipe & Civil, Nowra".
 * Left alone when the name already says it ("Stone Grill Huskisson").
 */
export function businessWithPlace(slug: ClientSlug): string {
  const c = CLIENTS[slug];
  const business = c.review?.business ?? c.name;
  // "Australia wide" is where a business works, not where it is, so it never follows the name.
  return business.includes(c.place) || c.place === 'Australia wide' ? business : `${business}, ${c.place}`;
}

/** The order clients appear in when nothing closer to the visitor applies. */
export const CLIENT_ORDER: ClientSlug[] = [
  'dna',
  'damo',
  'stonegrill',
  'barnhouse',
  'sigc',
  'ecpc',
  'landtosea',
  'luxkeychains',
  'jbs',
  'restore',
  'zampa',
  'inclusive',
  // Concepts go last, so client work always comes first.
  'panini',
];

/**
 * The reviews section, in the order it shows them. Reviews() moves clients
 * already seen higher up the page to the end, and sets the first of the rest large.
 */
const REVIEW_ORDER: ClientSlug[] = ['jbs', 'ecpc', 'stonegrill', 'zampa', 'landtosea', 'restore', 'inclusive'];
export const REVIEWS: ClientReview[] = REVIEW_ORDER.flatMap((slug) => {
  const review = CLIENTS[slug].review;
  return review ? [{ ...review, slug }] : [];
});

/** The review shown beside the contact fields: the closest match to the kind of business they picked. */
const REVIEW_FOR_BUSINESS: Record<string, ClientSlug> = {
  'Trade or service': 'ecpc',
  'Cafe, restaurant or venue': 'stonegrill',
  'Health, beauty or coaching': 'restore',
  'Tourism or accommodation': 'inclusive',
};
export function reviewForBusiness(business: string): Review {
  return CLIENTS[REVIEW_FOR_BUSINESS[business] ?? 'jbs'].review ?? REVIEWS[0];
}

// -------------------------------------------------------------------- towns

export type Town = {
  slug: string;
  /** Used in the page title: "Web Design Nowra". */
  label: string;
  /** Used in the headline: "Look like the best business in Nowra." */
  inPhrase: string;
  /** "Shoalhaven", "Illawarra" or "South Coast": who the sub-headline says the sites are for. */
  region: 'Shoalhaven' | 'Illawarra' | 'South Coast';
  /** The clients closest to this town, nearest first. They lead the hero wall and the list of sites. */
  near: ClientSlug[];
  /** The review under the main button. The page shows no price, so most towns use the one that mentions pricing. */
  heroReview: ClientSlug;
  /** The site the showcase opens on: a different nearby client, so the first two screens carry two voices. */
  showcaseFirst: ClientSlug;
  /** Optional: the review set large in the reviews section. Without it, the first review not already seen higher up the page. */
  reviewLead?: ClientSlug;
};

const shoalhaven = {
  region: 'Shoalhaven',
  near: ['ecpc', 'jbs', 'sigc', 'stonegrill', 'barnhouse'],
  heroReview: 'jbs',
  showcaseFirst: 'ecpc',
} satisfies Partial<Town>;
const bay = {
  region: 'Shoalhaven',
  near: ['stonegrill', 'jbs', 'barnhouse', 'sigc', 'ecpc'],
  heroReview: 'stonegrill',
  showcaseFirst: 'jbs',
} satisfies Partial<Town>;
const illawarra = {
  region: 'Illawarra',
  near: ['landtosea', 'zampa', 'ecpc', 'stonegrill', 'sigc'],
  heroReview: 'landtosea',
  showcaseFirst: 'zampa',
} satisfies Partial<Town>;
const coast = {
  region: 'South Coast',
  near: ['stonegrill', 'ecpc', 'sigc', 'jbs', 'landtosea'],
  heroReview: 'jbs',
  showcaseFirst: 'ecpc',
} satisfies Partial<Town>;

export const DEFAULT_TOWN: Town = { slug: '', label: 'South Coast', inPhrase: 'on the South Coast', ...coast };

export const TOWNS: Town[] = [
  { slug: 'nowra', label: 'Nowra', inPhrase: 'in Nowra', ...shoalhaven },
  { slug: 'shoalhaven', label: 'Shoalhaven', inPhrase: 'in the Shoalhaven', ...shoalhaven },
  { slug: 'berry', label: 'Berry', inPhrase: 'in Berry', ...shoalhaven },
  {
    slug: 'ulladulla',
    label: 'Ulladulla',
    inPhrase: 'in Ulladulla',
    ...shoalhaven,
    near: ['luxkeychains', 'ecpc', 'jbs', 'sigc', 'stonegrill'],
  },
  {
    slug: 'sussex-inlet',
    label: 'Sussex Inlet',
    inPhrase: 'in Sussex Inlet',
    ...bay,
    near: ['barnhouse', 'sigc', 'stonegrill', 'jbs', 'ecpc'],
    showcaseFirst: 'barnhouse',
  },
  // One page for both: they are a few minutes apart.
  {
    slug: 'huskisson-vincentia',
    label: 'Huskisson & Vincentia',
    inPhrase: 'in Huskisson & Vincentia',
    ...bay,
    reviewLead: 'jbs',
  },
  {
    slug: 'jervis-bay',
    label: 'Jervis Bay',
    inPhrase: 'in Jervis Bay',
    ...bay,
    near: ['jbs', 'stonegrill', 'barnhouse', 'sigc', 'ecpc'],
    showcaseFirst: 'barnhouse',
    reviewLead: 'jbs',
  },
  { slug: 'kiama', label: 'Kiama', inPhrase: 'in Kiama', ...illawarra },
  { slug: 'shellharbour', label: 'Shellharbour', inPhrase: 'in Shellharbour', ...illawarra },
  { slug: 'wollongong', label: 'Wollongong', inPhrase: 'in Wollongong', ...illawarra },
  { slug: 'illawarra', label: 'Illawarra', inPhrase: 'in the Illawarra', ...illawarra },
  { slug: 'south-coast', label: 'South Coast', inPhrase: 'on the South Coast', ...coast },
];

export const townBySlug = (slug: string): Town | undefined => TOWNS.find((t) => t.slug === slug);

/** Every client, nearest to the town first. */
export const clientsNear = (town: Town): ClientSlug[] => [
  ...town.near,
  ...CLIENT_ORDER.filter((slug) => !town.near.includes(slug)),
];

/**
 * The three bands of the hero wall for a town. The first band is the top row
 * on a phone and the middle column on a desktop, so it takes the four nearest
 * clients, with the nearest second: a desktop hides most of a column's first
 * tile at the top, and a phone shows the first two tiles of the top row.
 * Every other client is shared between the other two bands, so each one is on the wall.
 */
export function wallColumns(town: Town): ClientSlug[][] {
  const c = clientsNear(town);
  const rest = c.slice(4);
  const half = Math.ceil(rest.length / 2);
  return [[c[1], c[0], c[2], c[3]], rest.slice(0, half), rest.slice(half)];
}

// --------------------------------------------------------------------- copy

/** Small numbers as words, for the reviews hint ("Four more. Swipe across."). */
export const COUNT_WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];

// "Usual" is what is common elsewhere, said fairly. Keep it to things most
// people have actually run into, so nobody reading it feels sold to.
export const COMPARE: { usual: string; mine: string }[] = [
  { usual: 'A deposit before you see any design', mine: 'A free demo of your site before you pay anything' },
  { usual: 'Often a theme or template, adjusted to fit', mine: 'Designed from scratch around your business' },
  { usual: 'Google setup is often an extra package', mine: 'Set up for Google search and built to load fast, from day one' },
  { usual: 'Hosting billed every month or year', mine: 'Free hosting for the life of your site' },
  { usual: 'Pay the agency for changes, or a monthly fee to edit it yourself', mine: 'A free CMS to edit your site yourself. No monthly fee.' },
  { usual: 'Monthly plans for hosting, support or edits', mine: 'No ongoing payments to me. Your only ongoing cost is your domain name.' },
  { usual: 'Sales, design and build handled by different people', mine: 'One person who handles it all and knows your business from the start' },
];

/**
 * The "Doesn't just look good" section: what Stone Grill's site did for the business.
 * PLACEHOLDERS. Every `value` is blank until a real figure is in hand, and a blank
 * shows on the page as an empty slot. Fill all of them (and RESULTS_SOURCE) before
 * this section goes live in the ads. Never estimate one.
 */
export type Result = {
  /** The big figure, e.g. "+62%" or "#1". Blank = not known yet. */
  value: string;
  /** What the figure is, read straight after it. */
  label: string;
  /** Where to get it, and how to measure it. For you, not shown on the page. */
  getFrom: string;
};

export const RESULTS_CLIENT: ClientSlug = 'stonegrill';

/**
 * The figures below are SAMPLES, made up so you can see the layout. While this
 * is true the whole results section only shows on your own computer (npm run dev).
 * The live site leaves it out, so it never shows a made-up number or credits
 * figures that don't exist yet. Put the real figures in, then set this to false.
 */
export const RESULTS_ARE_SAMPLES = true;

/** Whether the results section is on the page: real figures, or npm run dev. */
export const SHOW_RESULTS = !RESULTS_ARE_SAMPLES || process.env.NODE_ENV === 'development';

export const RESULTS: Result[] = [
  {
    value: '+38%',
    label: 'more bookings made online',
    getFrom: 'Booking system: bookings per month through the site, 3 months before launch vs 3 months after.',
  },
  {
    value: '+27%',
    label: 'more calls from Google and the site',
    getFrom: 'Google Business Profile > Performance > Calls, plus "call" button taps in Google Analytics. Same before/after window.',
  },
  {
    value: '3×',
    label: 'faster to load on a phone',
    getFrom: 'PageSpeed Insights, mobile, old site vs new: divide the old "Largest Contentful Paint" by the new one. 4.8s ÷ 1.6s = "3×".',
  },
  {
    value: '+61%',
    label: 'more people on the site each month',
    getFrom: 'Google Analytics: monthly users, 3 months before launch vs 3 months after.',
  },
];

/** Where the figures come from. It is the line beside the section's heading. */
export const RESULTS_SOURCE = 'Stone Grill’s own booking and Google data, first three months after launch.';

// The quote form's tap questions. Only a new website comes with the free demo:
// software development and general enquiries send a message instead.
export const NEW_WEBSITE = 'A new website';
export const SOFTWARE = 'Software development';
export const GENERAL_ENQUIRY = 'General enquiries';
export const NEEDS = [NEW_WEBSITE, SOFTWARE, GENERAL_ENQUIRY] as const;
export const BUSINESS_TYPES = [
  'Trade or service',
  'Cafe, restaurant or venue',
  'Health, beauty or coaching',
  'Tourism or accommodation',
  'Shop or online store',
  'Something else',
] as const;
