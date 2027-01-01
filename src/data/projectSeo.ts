/**
 * Hand-written search titles, descriptions and alternate names for the projects
 * SLV Group is actively selling. These win over the auto-generated ones in
 * routes/projects.$slug.tsx. Keyed by the public (canonical) slug.
 *
 * Keep titles ≤ 60 characters and descriptions ≤ 160 so Google shows them in full.
 * Alternate names are the spellings buyers actually type into Google (from Search Console).
 */
export interface ProjectSeo {
  title: string;
  description: string;
  /** Other names for the same project; used in structured data and shown as "Also known as". */
  alternateNames?: string[];
  /** A similarly named project people may have meant (avoids mix-ups in search). */
  seeAlso?: { slug: string; label: string };
}

export const PROJECT_SEO: Record<string, ProjectSeo> = {
  "slv-amaravati-grand-3": {
    title: "SLV Amaravathi Grand III (Grand 3) | 3 & 4 BHK, Gunadala",
    description:
      "SLV Amaravathi Grand III (Grand 3), Gunadala, Vijayawada: 3 & 4 BHK flats, 2,325–3,250 sq ft, near Gunadala Centre. AP RERA P06170014272. Book a visit.",
    alternateNames: [
      "SLV Amaravathi Grand III",
      "SLV Amaravathi Grand 3",
      "SLV Amaravati Grand III",
      "SLV Grand 3 Vijayawada",
    ],
  },
  "slv-amaravati-pride": {
    title: "SLV Amaravati Pride | 2 & 3 BHK Apartments, Mangalagiri",
    description:
      "SLV Amaravati Pride, Mangalagiri: 2 & 3 BHK gated apartments, 1,180–1,860 sq ft, at the gateway to Amaravati. See photos, floor plans and amenities.",
  },
  "slv-amaravati-grand-1": {
    title: "SLV Amaravathi Grand I | Completed 2 & 3 BHK, Vijayawada",
    description:
      "SLV Amaravathi Grand I: a completed SLV community of 2 & 3 BHK flats, 1,240–2,050 sq ft, in Vijayawada. For the ongoing project, see SLV Amaravathi Grand III.",
  },
  "slv-amaravati-grand-2": {
    title: "SLV Amaravathi Grand II | Completed 3 & 4 BHK, Gunadala",
    description:
      "SLV Amaravathi Grand II: a completed SLV community of 3 & 4 BHK flats, 2,032–3,320 sq ft, in Gunadala, Vijayawada. For the ongoing project, see Grand III.",
  },
  "slv-green-grandeur": {
    title: "SLV Green Grandeur | Triplex Villas, Nidamanuru, Vijayawada",
    description:
      "SLV Green Grandeur: 44 luxury triplex (G+2) villas of 5,400–5,860 sq ft at Nidamanuru, near NH-16, Vijayawada. Pool, spa & gym. AP RERA registered. Visit today.",
    alternateNames: ["Green Grandeur Vijayawada", "SLV Green Grandeur Villas"],
  },
  "slv-green-meadows": {
    title: "SLV Green Meadows | Gated Villas, Ramavarappadu, Vijayawada",
    description:
      "SLV Green Meadows, Ramavarappadu, Vijayawada: gated duplex villas near NH-16 with clubhouse & pool. See photos, floor plans and villa price on request.",
    alternateNames: ["SLV Green Meadows Villas", "SLV Meadows Vijayawada"],
    seeAlso: { slug: "slv-laila-green-meadows", label: "SLV Laila Green Meadows (Kesarapalli)" },
  },
  "slv-laila-green-meadows": {
    title: "SLV Laila Green Meadows | Completed Homes in Kesarapalli",
    description:
      "SLV Laila Green Meadows: photos and details of 182 completed homes in Kesarapalli, Vijayawada, near the airport. Not SLV Green Meadows (Ramavarappadu).",
    seeAlso: { slug: "slv-green-meadows", label: "SLV Green Meadows villas (Ramavarappadu)" },
  },
  "slv-cbn-nagar": {
    title: "SLV CBN Nagar | Villa Plots in Ramavarappadu, Vijayawada",
    description:
      "SLV CBN Nagar: 169 approved villa plots in a gated layout at Ramavarappadu, Vijayawada. 40 ft BT roads, 100% vastu, near NH-16. Book a free site visit.",
    alternateNames: ["SLV CBN Nagar Plots"],
  },
  "slv-green-lands": {
    title: "SLV Green Lands | Vastu Plots in Guntupalli, Vijayawada",
    description:
      "SLV Green Lands: 100% vastu plots in Guntupalli, Vijayawada, near NH-65 and Rayanapadu station. 40 ft BT roads and full infrastructure. Book a site visit.",
    alternateNames: ["SLV Green Lands Guntupalli"],
  },
  "slv-green-horizon": {
    title: "SLV Green Horizon (Aerocity-1) | Villa Plots, Gannavaram",
    description:
      "SLV Green Horizon (Aerocity-1): villa plots at Purushothapatnam, Gannavaram, about 5 km from Gannavaram Airport. Clubhouse with pool. Book a free site visit.",
    alternateNames: ["SLV Aerocity-1", "SLV Aerocity 1 Gannavaram"],
  },
  "slv-green-horizon-2": {
    title: "SLV Green Horizon-2 (Aerocity-2) | Plots in Gannavaram",
    description:
      "SLV Green Horizon-2 (Aerocity-2): villa plots at Vedurupavuluru, Gannavaram, 4 km from Gannavaram Airport. Wide roads, clear titles. Book a site visit.",
    alternateNames: ["SLV Aerocity-2", "SLV Aerocity 2 Gannavaram"],
  },
};

export function getProjectSeo(slug: string | undefined): ProjectSeo | undefined {
  return slug ? PROJECT_SEO[slug] : undefined;
}
