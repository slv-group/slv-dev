/**
 * SLV Group blog — area guides and home-buying guides.
 *
 * Posts with `draft: true` appear only on preview/local builds (see __SHOW_BLOG_DRAFTS__
 * in vite.config.ts) so they can be reviewed before going live. To publish a post, set
 * `draft: false` and update `updated`. The sitemap script reads `slug`, `updated` and
 * `draft` from this file, so keep those three fields in that order inside each post.
 */

export interface BlogSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
}

export interface BlogPost {
  slug: string;
  title: string;
  /** Meta description, under ~160 characters */
  description: string;
  /** Short intro shown on the blog index */
  excerpt: string;
  published: string; // YYYY-MM-DD
  updated: string; // YYYY-MM-DD
  draft: boolean;
  readMinutes: number;
  /** Share image under /public */
  image: string;
  sections: BlogSection[];
  /** Internal links shown at the end of the post */
  related: { label: string; to: string }[];
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "check-rera-registration-andhra-pradesh",
    title: "How to Check a Project's RERA Registration in Andhra Pradesh",
    description:
      "A step-by-step guide to checking an apartment or plot project on the AP RERA website before you buy, and what to look for in the record.",
    excerpt:
      "Before you pay a booking amount, check the project on the AP RERA portal. Here is how to do it in a few minutes, and what the record tells you.",
    published: "2026-12-14",
    updated: "2026-12-14",
    draft: false,
    readMinutes: 4,
    image: "/og/blog.jpg",
    sections: [
      {
        heading: "Why RERA registration matters",
        paragraphs: [
          "The Real Estate (Regulation and Development) Act, 2016 requires most new residential projects to be registered with the state's real estate authority before they are advertised or sold. In Andhra Pradesh that authority is the Andhra Pradesh Real Estate Regulatory Authority (AP RERA).",
          "A registration number means the project's details — the promoter, the approved plan and the promised completion date — are on public record. It gives you something official to check against brochures and sales conversations.",
        ],
      },
      {
        heading: "How to check a project on the AP RERA website",
        bullets: [
          "Open the official AP RERA portal at rera.ap.gov.in.",
          "Go to the Registered section and choose Projects.",
          "Search by the project name, the promoter (builder) name or the registration number printed on the brochure.",
          "Open the project record and compare it with what you have been told.",
        ],
      },
      {
        heading: "What to look for in the record",
        bullets: [
          "The registration number matches the one on the brochure, website and agreement.",
          "The promoter name matches the company you are paying.",
          "The project address and the number of units or plots match what you were shown.",
          "The proposed completion date, so you know the timeline the builder committed to.",
          "Quarterly progress updates, which promoters are required to file on the portal.",
        ],
      },
      {
        heading: "SLV Group's RERA-registered projects",
        paragraphs: [
          "Every SLV project page shows its AP RERA registration or layout approval number under the project name. For example, SLV Amaravati Grand-3 in Gunadala is registered as P06170014272, SLV Elite Spaces as P06170017145, SLV Green Grandeur as P06160176462 and SLV PNB Elite as P06160146647. You can look up any of these on the AP RERA portal yourself.",
          "Completed projects that were delivered before RERA came into force may not have a RERA number; for those, ask for the building and layout approvals instead.",
        ],
      },
      {
        heading: "Still have questions?",
        paragraphs: [
          "Call SLV Group on +91 98595 95939 or book a site visit, and our team will walk you through the approvals for any project.",
        ],
      },
    ],
    related: [
      { label: "SLV Amaravati Grand-3", to: "/projects/slv-amaravati-grand-3" },
      { label: "Home buyer's guide", to: "/buyers-guide" },
      { label: "All SLV projects", to: "/projects" },
    ],
  },
  {
    slug: "gunadala-vijayawada-area-guide",
    title: "Living in Gunadala, Vijayawada: An Area Guide for Home Buyers",
    description:
      "What it's like to live in Gunadala, Vijayawada: landmarks, connectivity, schools and the SLV Group apartments in the neighbourhood.",
    excerpt:
      "Gunadala is one of Vijayawada's best-known residential neighbourhoods. Here's a quick guide to the area and the SLV homes you'll find there.",
    published: "2026-12-14",
    updated: "2026-12-14",
    draft: false,
    readMinutes: 4,
    image: "/og/loc-vijayawada.jpg",
    sections: [
      {
        heading: "Where Gunadala is",
        paragraphs: [
          "Gunadala is a residential neighbourhood in the east of Vijayawada. It is linked to the rest of the city by Eluru Road and the Inner Ring Road, and it has its own railway station.",
          "SLV Group's head office is here too — at SLV Tummala Complex, opposite SLV PNB Commercial, on the Inner Ring Road in Gunadala.",
        ],
      },
      {
        heading: "What Gunadala is known for",
        paragraphs: [
          "The neighbourhood is best known for the Gunadala Matha Shrine (St Mary's Church), set on a hillock and visited by lakhs of pilgrims during the annual Mary Matha festival in February.",
          "Gunadala also has a long tradition of schools and educational institutions, which makes it popular with families.",
        ],
      },
      {
        heading: "Why families choose Gunadala",
        bullets: [
          "An established neighbourhood with shops, schools and services already in place.",
          "Road links to the city centre through Eluru Road and the Inner Ring Road.",
          "Its own railway station, Gunadala.",
          "A mix of independent houses and newer apartment communities.",
        ],
      },
      {
        heading: "SLV Group homes in Gunadala",
        paragraphs: [
          "SLV Group has built several apartment communities in Gunadala under the Amaravati Grand name — they are in Vijayawada, not in Amaravati city:",
        ],
        bullets: [
          "SLV Amaravati Grand-1 — a completed 2 & 3 BHK apartment community.",
          "SLV Amaravati Grand II — a completed community of 3 & 4 BHK apartments.",
          "SLV Amaravati Grand-3 — 3 & 4 BHK apartments, AP RERA P06170014272.",
        ],
      },
      {
        heading: "Visit Gunadala with us",
        paragraphs: [
          "The best way to judge a neighbourhood is to walk it. Book a free site visit and our team will show you the SLV communities in Gunadala and around Vijayawada.",
        ],
      },
    ],
    related: [
      { label: "Homes in Vijayawada", to: "/locations/vijayawada" },
      { label: "SLV Amaravati Grand-3", to: "/projects/slv-amaravati-grand-3" },
      { label: "Book a site visit", to: "/site-visit" },
    ],
  },
  {
    slug: "nri-guide-buying-home-vijayawada-amaravati",
    title: "NRI Guide: Buying a Home in Vijayawada or Amaravati",
    description:
      "Can NRIs buy property in Andhra Pradesh? Rules, payments, home loans, power of attorney and the steps to buy a home in Vijayawada or Amaravati from abroad.",
    excerpt:
      "Buying a home back home from abroad is easier than many NRIs expect. Here are the rules and a simple step-by-step plan.",
    published: "2026-12-14",
    updated: "2026-12-14",
    draft: false,
    readMinutes: 5,
    image: "/og/nri-corner.jpg",
    sections: [
      {
        heading: "Can NRIs buy property in India?",
        paragraphs: [
          "Yes. Under the Foreign Exchange Management Act (FEMA), Non-Resident Indians (NRIs) and Persons of Indian Origin (PIOs) can buy residential and commercial property in India without special permission from the Reserve Bank of India, and there is no limit on how many such properties they can own.",
          "The main exception is agricultural land, plantation property and farmhouses, which NRIs cannot buy. Apartments, villas and residential plots in an approved layout are fine.",
        ],
      },
      {
        heading: "How payments work",
        bullets: [
          "Pay through normal banking channels — an inward remittance from abroad, or from your NRE, NRO or FCNR account in India.",
          "Keep every payment receipt and bank advice; you will need them when you sell or repatriate the money.",
          "Home loans for NRIs are offered by most leading Indian banks and housing finance companies.",
        ],
      },
      {
        heading: "Do you need to be in India to buy?",
        paragraphs: [
          "No. You can give a Power of Attorney (PoA) to a trusted family member or friend in India, who can sign documents and complete the registration on your behalf. Have the PoA drafted carefully and attested as required in the country where you sign it.",
        ],
      },
      {
        heading: "A simple plan to buy from abroad",
        bullets: [
          "Shortlist projects online — every SLV project page has photos, floor plans, amenities and approval numbers.",
          "Check the project's registration on the AP RERA portal (rera.ap.gov.in).",
          "Ask for a video walkthrough, or have a family member visit the site for you.",
          "Agree the unit, price and payment plan, and arrange your home loan if needed.",
          "Sign the agreement yourself or through your PoA holder, and complete the registration.",
          "Speak to a chartered accountant about tax on rental income or a future sale.",
        ],
      },
      {
        heading: "Talk to SLV Group's NRI desk",
        paragraphs: [
          "SLV Group has been building in Vijayawada and the Amaravati region since 2007. Use the NRI Corner form or call +91 98595 95939 and we'll arrange a video call at a time that suits your time zone.",
        ],
      },
    ],
    related: [
      { label: "NRI Corner", to: "/nri-corner" },
      { label: "Homes in the Amaravati region", to: "/locations/amaravati" },
      { label: "EMI calculator", to: "/emi-calculator" },
    ],
  },
];

/** Posts visible on this build: published posts, plus drafts on preview/local builds. */
export function visiblePosts(): BlogPost[] {
  const showDrafts = typeof __SHOW_BLOG_DRAFTS__ !== "undefined" && __SHOW_BLOG_DRAFTS__;
  return BLOG_POSTS.filter((p) => showDrafts || !p.draft).sort((a, b) =>
    b.published.localeCompare(a.published),
  );
}

export function getPost(slug: string): BlogPost | undefined {
  return visiblePosts().find((p) => p.slug === slug);
}
