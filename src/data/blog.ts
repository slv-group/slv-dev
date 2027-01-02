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
  {
    slug: "check-crda-dtcp-approved-plot-vijayawada",
    title: "How to Check if a Plot is CRDA or DTCP Approved in Vijayawada",
    description:
      "Before you buy an open plot near Vijayawada, check that the layout is approved by APCRDA or DTCP. Here is who approves what, and how to verify it.",
    excerpt:
      "An approved layout protects your money, your loan and your right to build. Here is how to check a plot's approval before you pay anything.",
    published: "2027-01-02",
    updated: "2027-01-02",
    draft: false,
    readMinutes: 5,
    image: "/og/blog.jpg",
    sections: [
      {
        heading: "Why layout approval matters",
        paragraphs: [
          "A plot in an unapproved layout can look exactly like one in an approved layout: the same roads, the same boundary stones, the same brochure. The difference shows up later, when you apply for a home loan, a building permission or a resale.",
          "An approved layout means the planning authority has checked the land use, road widths, open spaces and plot sizes, and has given the layout a permit number. That number is what you verify.",
        ],
      },
      {
        heading: "APCRDA or DTCP: who approves layouts around Vijayawada?",
        paragraphs: [
          "Vijayawada and the surrounding towns and villages, including areas such as Gannavaram, Nidamanuru and Ramavarappadu, fall within the Andhra Pradesh Capital Region Development Authority (APCRDA). Layouts inside the capital region are approved by APCRDA.",
          "Outside the capital region and other development authority areas, layouts are approved through the Directorate of Town and Country Planning (DTCP), Andhra Pradesh. Either way, a genuine approval comes with a Layout Permit (LP) number.",
        ],
      },
      {
        heading: "How to verify a plot's approval",
        bullets: [
          "Ask the seller for the LP number and a copy of the approved layout plan. Check that your plot number appears on that plan.",
          "Match the survey number on your sale documents with the survey numbers covered by the approved layout.",
          "Check the layout on the official APCRDA website (crda.ap.gov.in) for capital-region plots, or the DTCP Andhra Pradesh website (dtcp.ap.gov.in) for others.",
          "APCRDA publishes lists of identified unauthorised layouts for each zone, including the Vijayawada and Gannavaram zones. Make sure the layout is not on those lists.",
          "Check the land ownership records for the survey number on the state's Meebhoomi portal.",
          "For apartments or large plotted projects, also check the project's registration on the AP RERA portal (rera.ap.gov.in).",
        ],
      },
      {
        heading: "What is an in-principle or regularised layout?",
        paragraphs: [
          "Some older, unapproved layouts have been given an in-principle layout pattern approval under the state's regularisation rules. This does not automatically regularise each plot in the layout: the individual plot owner still has to apply for regularisation of that plot separately. If a seller describes a plot as regularised, ask for the plot-level proof, not just the layout-level document.",
        ],
      },
      {
        heading: "Red flags to watch for",
        bullets: [
          "The seller cannot give you an LP number, or gives a number that doesn't match the village or survey number.",
          "The layout plan shows fewer plots, narrower roads or no open space compared to what you see on site.",
          "You are told approval is 'in process' and asked to pay in full now.",
          "Banks decline to give a loan against the plot.",
        ],
      },
      {
        heading: "Approved plots from SLV Group",
        paragraphs: [
          "SLV CBN Nagar in Ramavarappadu shows its layout permit number on its project page, so you can check it yourself. For SLV Green Horizon near Gannavaram Airport and SLV Green Lands in Guntupalli, ask our team for the approval documents and verify them before your site visit.",
        ],
      },
    ],
    related: [
      { label: "SLV Green Horizon — villa plots near Gannavaram", to: "/projects/slv-green-horizon" },
      { label: "Open plots in Vijayawada", to: "/locations/plots-in-vijayawada" },
      { label: "How to check RERA registration", to: "/blog/check-rera-registration-andhra-pradesh" },
    ],
  },
  {
    slug: "gated-community-vijayawada-checklist",
    title: "Buying in a Gated Community in Vijayawada: What to Check",
    description:
      "A practical checklist for choosing a gated community in Vijayawada: approvals, security, amenities, maintenance, water, roads and the builder's record.",
    excerpt:
      "Every brochure says 'gated community'. Here is what to actually check on a site visit before you choose one in Vijayawada.",
    published: "2027-01-02",
    updated: "2027-01-02",
    draft: false,
    readMinutes: 5,
    image: "/og/blog.jpg",
    sections: [
      {
        heading: "What a gated community should give you",
        paragraphs: [
          "A gated community is more than a compound wall and a gate. Done well, it gives you controlled entry, shared amenities that are actually maintained, internal roads and drainage that work, and neighbours who share the cost of keeping it all running.",
          "Whether you are looking at villas, apartments or villa plots, the same questions help you tell a good community from a wall around some buildings.",
        ],
      },
      {
        heading: "1. Approvals and registration",
        bullets: [
          "Ask for the layout or building permit number and the approved plan, and check it on the APCRDA or DTCP website.",
          "For apartments and larger projects, check the AP RERA registration and the promised completion date on rera.ap.gov.in.",
          "Compare the approved plan with the brochure: the clubhouse, open spaces and roads should all be on the plan.",
        ],
      },
      {
        heading: "2. Security and entry",
        bullets: [
          "Is there a single controlled entry with a manned gate, or several open entrances?",
          "Is the compound wall continuous all the way round?",
          "Ask whether CCTV, visitor logs and guards are included in maintenance or charged extra.",
        ],
      },
      {
        heading: "3. Amenities you will really use",
        paragraphs: [
          "A long amenities list looks good, but it is the ones you use every week that matter: a safe play area, a walking track, a clubhouse or hall for functions, and a gym or pool if your family will use them. Ask which amenities are ready now and which are promised for later, and when.",
        ],
      },
      {
        heading: "4. Water, power and drainage",
        bullets: [
          "Where does the water come from, and is there a storage sump and overhead tank for the whole community?",
          "Is there power backup for common areas, lifts and pumps?",
          "Walk the internal roads after rain if you can, or ask residents of the builder's earlier projects how the drainage holds up.",
        ],
      },
      {
        heading: "5. Maintenance and the residents' association",
        bullets: [
          "Ask what the monthly maintenance covers and whether a corpus fund is collected at registration.",
          "Find out when maintenance will be handed over to the residents' association.",
          "Check whether the maintenance charge is per square foot, per unit or per plot.",
        ],
      },
      {
        heading: "6. Location and daily life",
        paragraphs: [
          "Drive the route to your office, your children's school and the nearest hospital at the time you would normally travel. A community a little further out can still be the better choice if the approach road is wide and the commute is predictable.",
        ],
      },
      {
        heading: "7. The builder's track record",
        paragraphs: [
          "The best guide to a new gated community is a finished one by the same builder. Visit a completed project, look at how the common areas have aged, and talk to a few residents. SLV Group has been building in Vijayawada and the Amaravati region since 2007, and we are happy to arrange visits to our completed projects.",
        ],
      },
      {
        heading: "Gated communities by SLV Group",
        paragraphs: [
          "Explore SLV Green Grandeur villas in Nidamanuru, SLV Green Meadows in Ramavarappadu and SLV Amaravati Grand-3 apartments in Gunadala, or book a site visit and see the checklist in person.",
        ],
      },
    ],
    related: [
      { label: "SLV Green Grandeur — villas in Nidamanuru", to: "/projects/slv-green-grandeur" },
      { label: "Luxury villas in Vijayawada", to: "/locations/villas-in-vijayawada" },
      { label: "Book a site visit", to: "/site-visit" },
    ],
  },
  {
    slug: "build-on-plot-vs-buy-ready-villa-vijayawada",
    title: "Build on a Plot or Buy a Ready Villa in Vijayawada?",
    description:
      "Buying a plot and building your own house, or buying a ready villa in a gated community? Costs, time, taxes, loans and effort compared for Vijayawada buyers.",
    excerpt:
      "Both routes end with your own house. Here is how they compare on cost, time, tax, loans and effort, so you can choose the one that suits you.",
    published: "2027-01-02",
    updated: "2027-01-02",
    draft: false,
    readMinutes: 6,
    image: "/og/blog.jpg",
    sections: [
      {
        heading: "Two routes to an independent house",
        paragraphs: [
          "If you want an independent house in or around Vijayawada, you can buy an open plot and build on it yourself, or buy a villa that a builder has designed and built in a gated community. Neither is always cheaper. The right choice depends on your budget, how soon you want to move in, and how much time you can give to a construction project.",
        ],
      },
      {
        heading: "What building your own house really costs",
        paragraphs: [
          "The plot price is only the start. When you build yourself, your total cost includes:",
        ],
        bullets: [
          "The plot price, plus stamp duty, transfer duty and registration fee on the plot.",
          "Building permission fees and architect and structural design fees.",
          "Construction: materials and labour, usually quoted per square foot, which changes with material prices and the finish you choose.",
          "Compound wall, borewell or water connection, sump, power connection and drainage for your plot.",
          "Interiors, fittings and a buffer for price increases during construction.",
        ],
      },
      {
        heading: "What buying a ready villa costs",
        paragraphs: [
          "A villa price usually includes the land, the construction and the shared infrastructure of the community: internal roads, drainage, water, street lights, the compound wall and the amenities. On top of the price you pay stamp duty, transfer duty and registration fee, and usually a corpus fund and maintenance.",
          "GST is a key difference. Under-construction homes bought from a builder attract GST, generally 5% for residential units outside affordable housing. A completed villa sold after its completion or occupancy certificate is outside GST, and the sale of land itself is not charged GST.",
        ],
      },
      {
        heading: "Side by side",
        bullets: [
          "Time: a plot gives you no house until construction is finished; a ready villa can be occupied soon after registration.",
          "Control: building yourself lets you choose every detail; a villa gives you a tested design with some choice of finishes.",
          "Effort: building means managing contractors, approvals and payments for many months; a villa purchase is a single transaction.",
          "Price certainty: construction costs can rise while you build; a villa price is agreed up front.",
          "Amenities and security: an individual plot depends on the neighbourhood; a villa community shares a gate, clubhouse and maintained common areas.",
          "Loans: banks fund villas as a standard home loan; for a plot you usually need a plot loan followed by a construction loan.",
        ],
      },
      {
        heading: "Which is right for you?",
        paragraphs: [
          "A plot suits you if you want a fully custom house, you can supervise construction or have someone trustworthy to do it, and you are not in a hurry to move in. A villa plot inside a gated layout is a middle path: you build your own design but share the community's roads, security and amenities.",
          "A ready or near-ready villa suits you if you want to move in sooner, want a fixed price and want to avoid the stress of managing construction.",
        ],
      },
      {
        heading: "Check the exact numbers for your purchase",
        paragraphs: [
          "Stamp duty and registration charges in Andhra Pradesh are calculated on the market value or the sale price, whichever is higher. Use the calculator on the IGRS AP website for the exact amount, and the SLV EMI calculator to compare the monthly payments for each route.",
        ],
      },
      {
        heading: "Plots and villas from SLV Group",
        paragraphs: [
          "SLV Group offers both routes: villa plots at SLV Green Horizon near Gannavaram Airport and SLV CBN Nagar in Ramavarappadu, and villas at SLV Green Grandeur in Nidamanuru and SLV Green Meadows in Ramavarappadu. Talk to our team and we will help you compare the total cost of each.",
        ],
      },
    ],
    related: [
      { label: "SLV Green Meadows — villas in Ramavarappadu", to: "/projects/slv-green-meadows" },
      { label: "Villa plots at SLV Green Horizon", to: "/projects/slv-green-horizon" },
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
