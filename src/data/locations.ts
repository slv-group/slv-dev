import type { Project } from "@/data/projects";

/**
 * Location landing pages (/locations/$slug) — one page per area SLV builds in,
 * targeting searches like "apartments in Vijayawada" or "villa plots in Gannavaram".
 */
export interface LocationPage {
  slug: string;
  name: string;
  /** <title> — keep under ~65 characters */
  title: string;
  /** meta description — keep under ~160 characters */
  description: string;
  h1: string;
  intro: string[];
  /** Lower-case words matched against a project's location + city */
  match: string[];
  /** Words that exclude a project even if `match` hits */
  exclude?: string[];
  faqs: { q: string; a: string }[];
  /** "location" pages are areas; "collection" pages are property types (villas, plots…) */
  kind?: "location" | "collection";
  /** Short link text used in the footer and "explore" lists */
  linkLabel?: string;
  /** Extra filter applied after the location match (e.g. only villas) */
  filter?: (p: Project) => boolean;
}

export const LOCATION_PAGES: LocationPage[] = [
  {
    slug: "vijayawada",
    name: "Vijayawada",
    title: "Apartments, Villas & Plots in Vijayawada | SLV Group",
    description:
      "Explore SLV Group's apartments, villas, plotted layouts and commercial spaces in Vijayawada — Gunadala, Bhavanipuram, Ramavarappadu, Nidamanuru and more.",
    h1: "Apartments, Villas & Plots in Vijayawada",
    intro: [
      "Vijayawada is where SLV Group is headquartered and where most of our communities stand — from premium 3 & 4 BHK apartments in Gunadala and Bhavanipuram to villa communities and plotted layouts in Ramavarappadu and Nidamanuru.",
      "Every project below lists its configuration, size range and approval details. Visit a project page for floor plans, amenities and the brochure, or book a site visit with our team.",
    ],
    match: [
      "vijayawada",
      "gunadala",
      "bhavanipuram",
      "ramavarappadu",
      "nidamanuru",
      "guntupalli",
      "kesarapalli",
    ],
    faqs: [
      {
        q: "Which areas of Vijayawada does SLV Group build in?",
        a: "SLV Group has projects in Gunadala, Bhavanipuram, Ramavarappadu, Nidamanuru, Guntupalli and Kesarapalli, along with the Gannavaram corridor near the airport.",
      },
      {
        q: "What types of properties does SLV Group offer in Vijayawada?",
        a: "Apartments (2, 3 and 4 BHK), duplex and triplex villas, villa plots and commercial spaces.",
      },
      {
        q: "How do I visit an SLV project in Vijayawada?",
        a: "Book a site visit online or call +91 98595 95939. Our office is at SLV Tummala Complex, Gunadala, Inner Ring Road, Vijayawada.",
      },
    ],
  },
  {
    slug: "amaravati",
    name: "Amaravati",
    title: "Apartments in Amaravati & Mangalagiri | SLV Group",
    description:
      "SLV Group homes in the Amaravati capital region, including SLV Amaravati Pride in Mangalagiri — 2 & 3 BHK apartments close to the capital city.",
    h1: "Homes in the Amaravati Capital Region",
    intro: [
      "The Amaravati capital region, including Mangalagiri, connects Vijayawada and Guntur and is home to SLV Amaravati Pride.",
      "Browse SLV Group's projects in the region below, with configurations, sizes and approval details on each project page.",
    ],
    match: ["amaravati", "mangalagiri"],
    faqs: [
      {
        q: "Does SLV Group have projects in Amaravati?",
        a: "Yes. SLV Amaravati Pride in Mangalagiri, in the Amaravati capital region, offers 2 & 3 BHK apartments.",
      },
      {
        q: "Are the SLV Amaravati Grand projects in Amaravati?",
        a: "SLV Amaravati Grand I, II and III are in Gunadala, Vijayawada. They are listed on the Vijayawada page.",
      },
    ],
  },
  {
    slug: "gannavaram",
    name: "Gannavaram",
    title: "Plots & Villas near Gannavaram Airport | SLV Group",
    description:
      "SLV Group open plots, villa plots and homes in Gannavaram, Purushothapatnam and Kesarapalli, near Vijayawada International Airport. Book a free site visit.",
    h1: "Villa Plots & Apartments in Gannavaram",
    intro: [
      "Gannavaram sits on the national highway near Vijayawada International Airport. SLV Group's layouts and apartments here include SLV Green Horizon, SLV Green Horizon-2, SLV Anjani Heights and the Laila communities in Kesarapalli.",
      "See each project's plot or flat sizes, status and approvals below.",
    ],
    match: ["gannavaram", "kesarapalli", "vedurupavuluru", "purushothapatnam"],
    faqs: [
      {
        q: "What does SLV Group offer in Gannavaram?",
        a: "Villa plots in SLV Green Horizon and SLV Green Horizon-2, and apartments at SLV Anjani Heights and the Laila communities in Kesarapalli.",
      },
    ],
  },
  {
    slug: "bhimavaram",
    name: "Bhimavaram",
    title: "Apartments & Commercial Projects in Bhimavaram | SLV Group",
    description:
      "SLV Group's completed apartment and commercial projects in Bhimavaram, West Godavari — SLV Tower, Gokul Towers, SSBG Enclave, STR Arcade and more.",
    h1: "SLV Group Projects in Bhimavaram",
    intro: [
      "SLV Group has delivered a series of apartment communities and commercial complexes in Bhimavaram, West Godavari. All of them are completed and handed over.",
      "Open any project for its configuration, size range and photos.",
    ],
    match: ["bhimavaram"],
    faqs: [
      {
        q: "Which SLV Group projects are in Bhimavaram?",
        a: "SLV Tower, SLV Gokul Towers, SLV SSBG Enclave, SLV STR Arcade, SLV Syam Enclave, SLV Syam Complex, SLV Rayalam and other completed projects.",
      },
    ],
  },
];

/** Property-type landing pages, served at /locations/<slug> alongside the area pages. */
const VIJAYAWADA_REGION = [
  "vijayawada",
  "gunadala",
  "bhavanipuram",
  "ramavarappadu",
  "nidamanuru",
  "guntupalli",
  "kesarapalli",
  "gannavaram",
  "vedurupavuluru",
  "purushothapatnam",
];

export const COLLECTION_PAGES: LocationPage[] = [
  {
    slug: "villas-in-vijayawada",
    kind: "collection",
    name: "Villas in Vijayawada",
    linkLabel: "Villas in Vijayawada",
    title: "Luxury Duplex & Triplex Villas in Vijayawada | SLV Group",
    description:
      "Luxury duplex and triplex villas for sale in gated communities in Vijayawada: SLV Green Grandeur, Nidamanuru and SLV Green Meadows, Ramavarappadu.",
    h1: "Villas in Vijayawada",
    intro: [
      "SLV Group builds independent villa communities on the eastern side of Vijayawada. SLV Green Grandeur in Nidamanuru offers triplex (G+2) villas, and SLV Green Meadows in Ramavarappadu offers duplex villas, both close to the Inner Ring Road and the national highway.",
      "Each project page lists villa sizes, floor plans, amenities and approval details. Our team can arrange a site visit on a day that suits you.",
    ],
    match: VIJAYAWADA_REGION,
    filter: (p) => p.category === "Villa" || (p.category !== "Plots" && /villa/i.test(p.bedrooms)),
    faqs: [
      {
        q: "Which villa projects does SLV Group have in Vijayawada?",
        a: "SLV Green Grandeur (triplex G+2 villas, Nidamanuru) and SLV Green Meadows (duplex villas, Ramavarappadu) are ongoing. SLV Laila Green Meadows in Kesarapalli is completed and handed over.",
      },
      {
        q: "What villa sizes are available?",
        a: "SLV Green Grandeur villas range from about 5,400 to 5,860 sq ft, and SLV Green Meadows villas from about 3,433 sq ft. Exact sizes and floor plans are on each project page.",
      },
      {
        q: "What is the price of an SLV villa in Vijayawada?",
        a: "Prices are shared on request because they depend on the villa type and facing. Call +91 98595 95939 or book a site visit for the current price list.",
      },
    ],
  },
  {
    slug: "plots-in-vijayawada",
    kind: "collection",
    name: "Plots in Vijayawada",
    linkLabel: "Plots in Vijayawada",
    title: "Open Plots & Villa Plots in Vijayawada, Gannavaram | SLV",
    description:
      "Approved open plots and villa plots for sale in Vijayawada and Gannavaram: SLV CBN Nagar, SLV Green Lands and SLV Green Horizon. Book a free site visit.",
    h1: "Villa Plots in Vijayawada & Gannavaram",
    intro: [
      "SLV Group's plotted layouts are spread across Ramavarappadu, Guntupalli and the Gannavaram corridor near Vijayawada International Airport. They suit buyers who want to build their own home or hold land in a growing part of the city.",
      "Open any layout below for plot sizes, the layout plan and approval details, or book a site visit to walk the plots with our team.",
    ],
    match: VIJAYAWADA_REGION,
    filter: (p) => p.category === "Plots",
    faqs: [
      {
        q: "Where are SLV Group's plots in Vijayawada?",
        a: "SLV CBN Nagar in Ramavarappadu, SLV Green Lands in Guntupalli, SLV Green Horizon in Purushothapatnam (Gannavaram) and SLV Green Horizon-2 in Vedurupavuluru (Gannavaram) are open for sale. SLV GSR Layout in Ramavarappadu is completed.",
      },
      {
        q: "Are the plots approved?",
        a: "Each layout's approval details are listed on its project page. Our team can also share the approval documents during your site visit.",
      },
      {
        q: "How do I book a plot?",
        a: "Book a free site visit online or call +91 98595 95939. Our office is at SLV Tummala Complex, Gunadala, Vijayawada.",
      },
    ],
  },
  {
    slug: "luxury-apartments-in-vijayawada",
    kind: "collection",
    name: "Luxury Apartments in Vijayawada",
    linkLabel: "3 & 4 BHK Apartments",
    title: "3 & 4 BHK Flats in Gated Communities, Vijayawada | SLV",
    description:
      "Spacious 3 & 4 BHK flats in gated communities in Vijayawada: SLV Amaravathi Grand III, Gunadala and SLV Elite Spaces, Bhavanipuram. Book a site visit.",
    h1: "3 & 4 BHK Luxury Apartments in Vijayawada",
    intro: [
      "For families who want more space, SLV Group builds large-format 3 and 4 BHK apartments in established parts of Vijayawada. The SLV Amaravati Grand series is in Gunadala on the Inner Ring Road, and SLV Elite Spaces is in Bhavanipuram.",
      "See configurations, flat sizes, floor plans and RERA details on each project page.",
    ],
    match: VIJAYAWADA_REGION,
    filter: (p) => p.category === "Apartment" && /4\s*BHK/i.test(p.bedrooms),
    faqs: [
      {
        q: "Which SLV projects have 4 BHK apartments in Vijayawada?",
        a: "SLV Amaravati Grand-3 (Gunadala) and SLV Elite Spaces (Bhavanipuram) are ongoing with 3 & 4 BHK homes. SLV Amaravati Grand-2 in Gunadala is completed.",
      },
      {
        q: "What flat sizes are available?",
        a: "SLV Amaravati Grand-3 offers about 2,325 to 3,250 sq ft, and SLV Elite Spaces about 2,450 to 3,960 sq ft. See each project page for floor plans.",
      },
      {
        q: "Are these projects RERA registered?",
        a: "Yes, ongoing projects are registered with AP RERA. The registration number is shown on each project page, for example P06170014272 for SLV Amaravati Grand-3.",
      },
    ],
  },
  {
    slug: "commercial-spaces-in-vijayawada",
    kind: "collection",
    name: "Commercial Spaces in Vijayawada",
    linkLabel: "Commercial Spaces",
    title: "Commercial Spaces & Offices in Vijayawada | SLV Group",
    description:
      "Commercial and office spaces in Vijayawada by SLV Group: SLV Prime in Nidamanuru, SLV Tummala Complex in Gunadala and SLV PNB Commercial in Ramavarappadu.",
    h1: "Commercial Spaces in Vijayawada",
    intro: [
      "Alongside homes, SLV Group develops commercial buildings for offices, showrooms and retail in Vijayawada. SLV Prime in Nidamanuru and SLV Tummala Complex in Gunadala are ongoing.",
      "Open a project for its built-up area and location details, or contact our team about availability.",
    ],
    match: VIJAYAWADA_REGION,
    filter: (p) => p.category === "Commercial",
    faqs: [
      {
        q: "Which commercial projects does SLV Group have in Vijayawada?",
        a: "SLV Prime (Nidamanuru) and SLV Tummala Complex (Gunadala) are ongoing. SLV PNB Commercial 1 & 2 in Ramavarappadu is completed.",
      },
      {
        q: "How do I enquire about commercial space?",
        a: "Call +91 98595 95939 or use the contact form, and our team will share availability and details.",
      },
    ],
  },
];

/** Every page served by /locations/<slug>: areas first, then property types. */
export const ALL_LANDING_PAGES: LocationPage[] = [...LOCATION_PAGES, ...COLLECTION_PAGES];

export function getLocationPage(slug: string): LocationPage | undefined {
  return ALL_LANDING_PAGES.find((l) => l.slug === slug);
}

export function projectsForLocation(page: LocationPage, projects: Project[]): Project[] {
  return projects.filter((p) => {
    const hay = `${p.location} ${p.city}`.toLowerCase();
    if (page.exclude?.some((w) => hay.includes(w))) return false;
    if (page.filter && !page.filter(p)) return false;
    return page.match.some((w) => hay.includes(w));
  });
}
