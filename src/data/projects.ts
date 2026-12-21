export type ProjectStatus = "Ongoing" | "Completed" | "Upcoming";
export type ProjectCategory = "Villa" | "Apartment" | "Plots" | "Commercial" | "Educational";

export interface ProjectAmenity {
  label: string;
}

export interface Project {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  category: ProjectCategory;
  status: ProjectStatus;
  location: string;
  city: string;
  priceFrom: number; // in INR
  bedrooms: string;
  sqftFrom: number;
  sqftTo: number;
  areaUnit?: string;
  launchDate: string;
  image: string;
  gallery: string[];
  description: string;
  amenities: (string | AmenityItem)[];
  specifications: SpecificationItem[];
  proximity: { label: string; distance: string }[];
  floorPlans: FloorPlan[];
  brochureUrl?: string; // Brochure PDF URL for full-screen view
  imageFit?: "cover" | "contain";
  reraNumber?: string; // AP RERA registration / layout approval number
}

export interface FloorPlan {
  type: string;
  sqft: number | string;
  image: string;
}

export type AmenityItem = { name: string; icon_url?: string };
export type SpecificationItem = { label: string; value: string; icon_url?: string };

/**
 * Format floor plan area display cleanly.
 * Displays explicit range (e.g. "2325 – 3250 sq ft") or single numeric value (e.g. "2,850 sq ft").
 * If area is zero, missing, or unverified, suppresses "0 sq ft" and displays "Area on Request".
 */
export function formatFloorPlanArea(
  sqft: number | string | undefined | null,
  areaUnit: string = "sq ft",
): string {
  if (sqft === undefined || sqft === null || sqft === 0 || sqft === "0" || sqft === "") {
    return "Area on Request";
  }
  const str = String(sqft).trim();
  if (/sq\s*ft|sqft|sq\s*yd/i.test(str)) {
    return str;
  }
  const unit = areaUnit.toLowerCase() === "sqft" ? "sq ft" : areaUnit;
  if (/^[\d,]+\s*[–-]\s*[\d,]+$/.test(str)) {
    return `${str} ${unit}`;
  }
  const num = Number(str.replace(/,/g, ""));
  if (!isNaN(num) && num > 0) {
    return `${num.toLocaleString()} ${unit}`;
  }
  return `${str} ${unit}`;
}

/** Normalize amenities from DB — handles old string[] and new object[] formats */
export function normalizeAmenities(raw: unknown): AmenityItem[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((item) =>
    typeof item === "string"
      ? { name: item }
      : { name: item?.name ?? "", icon_url: item?.icon_url ?? undefined },
  );
}

/** Standardize Amaravathi / Amaravati variants to Amaravati */
export function standardizeAmaravati(str: string): string {
  if (!str) return str;
  return str.replace(/amarav(?:ath?|t)i/gi, (match) => {
    if (match === match.toUpperCase()) return "AMARAVATI";
    if (match[0] === match[0].toUpperCase()) return "Amaravati";
    return "amaravati";
  });
}
export const standardizeAmaravti = standardizeAmaravati;

/**
 * Public URL slug for a project. Database rows may still hold legacy slugs
 * (e.g. "slv-amaravathi-grand-3", "slv-greenhorizon-2"); every link, canonical
 * tag and sitemap entry uses the standardized form. Old URLs 301-redirect here.
 */
export function canonicalProjectSlug(slug: string | null | undefined): string {
  if (!slug) return "";
  const s = standardizeAmaravati(slug.toLowerCase().trim());
  return s === "slv-greenhorizon-2" ? "slv-green-horizon-2" : s;
}

/** Normalize specifications from DB — adds icon_url support */
export function normalizeSpecs(raw: unknown): SpecificationItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((s) => typeof s?.label === "string" && !s.label.startsWith("__"))
    .map((s) => ({
      label: standardizeAmaravati(s.label || ""),
      value: standardizeAmaravati(s.value ?? ""),
      icon_url: s.icon_url ?? undefined,
    }));
}

export const LOCATIONS = [
  "Vijayawada",
  "Gannavaram",
  "Guntupalli",
  "Amaravati",
  "Bhimavaram",
] as const;

export type LocationName = (typeof LOCATIONS)[number];

export function matchesLocation(project: Project, selectedLocation: string): boolean {
  if (!selectedLocation || selectedLocation === "All" || selectedLocation.toLowerCase() === "all")
    return true;

  const loc = selectedLocation.toLowerCase().trim();
  const pLoc = (project.location || "").toLowerCase();
  const pCity = (project.city || "").toLowerCase();

  if (loc === "vijayawada") {
    // Exclude Amaravati projects (e.g. Mangalagiri/Amaravati)
    const isAmaravati =
      pLoc.includes("amaravathi") ||
      pLoc.includes("amaravati") ||
      pLoc.includes("amaravati") ||
      pLoc.includes("mangalagiri") ||
      pCity.includes("amaravathi") ||
      pCity.includes("amaravati") ||
      pCity.includes("amaravati");

    if (isAmaravati) return false;

    // Exclude Bhimavaram / Undi
    if (pLoc.includes("bhimavaram") || pCity.includes("bhimavaram") || pLoc.includes("undi")) {
      return false;
    }

    // Specific Vijayawada neighborhoods & landmarks
    if (
      pLoc.includes("gunadala") ||
      pLoc.includes("ramavarappadu") ||
      pLoc.includes("nidamanuru") ||
      pLoc.includes("bhavanipuram")
    ) {
      return true;
    }

    // Projects specifically assigned Vijayawada location or city (excluding Gannavaram/Guntupalli which have dedicated filters)
    return (
      (pLoc.includes("vijayawada") &&
        !pLoc.includes("gannavaram") &&
        !pLoc.includes("guntupalli")) ||
      (pCity.includes("vijayawada") && !pLoc.includes("gannavaram") && !pLoc.includes("guntupalli"))
    );
  }

  if (loc === "gannavaram") {
    return (
      pLoc.includes("gannavaram") ||
      pCity.includes("gannavaram") ||
      pLoc.includes("vedurupavuluru") ||
      pLoc.includes("kesarapalli")
    );
  }

  if (loc === "gunthapalli" || loc === "guntupalli") {
    return (
      pLoc.includes("gunthapalli") ||
      pLoc.includes("guntupalli") ||
      pCity.includes("gunthapalli") ||
      pCity.includes("guntupalli")
    );
  }

  if (loc === "amaravathi" || loc === "amaravati" || loc === "amaravati") {
    return (
      pLoc.includes("amaravathi") ||
      pLoc.includes("amaravati") ||
      pLoc.includes("amaravati") ||
      pCity.includes("amaravathi") ||
      pCity.includes("amaravati") ||
      pCity.includes("amaravati") ||
      pLoc.includes("mangalagiri")
    );
  }

  if (loc === "bhimavaram") {
    return (
      pLoc.includes("bhimavaram") ||
      pCity.includes("bhimavaram") ||
      pLoc.includes("undi") ||
      pCity.includes("undi")
    );
  }

  return pLoc.includes(loc) || pCity.includes(loc);
}

import type { Tables } from "@/integrations/supabase/types";

export function mapSupabaseToProject(row: Tables<"projects">): Project {
  const specs = Array.isArray(row.specifications) ? (row.specifications as any[]) : [];
  const unitFromSpecs = specs.find(
    (s) => s?.label === "__area_unit" || s?.label === "Area Unit",
  )?.value;
  const areaUnit =
    (row as any).area_unit || unitFromSpecs || (row.category === "Plots" ? "sq yd" : "sqft");

  let bedrooms = row.bedrooms || "";
  if (row.name?.toLowerCase().includes("green grandeur") || row.slug === "slv-green-grandeur") {
    if (bedrooms.trim() === "G+2" || bedrooms.trim() === "G+2 ") {
      bedrooms = "G+2 Villa";
    }
  }
  if (row.name?.toLowerCase().includes("green meadows") || row.slug === "slv-green-meadows") {
    if (!bedrooms.trim()) {
      bedrooms = "3 & 4 BHK";
    }
  }

  // Location correction for Laila Towers & Laila Green Meadows
  const lowerSlug = (row.slug || "").toLowerCase();
  const lowerName = (row.name || "").toLowerCase();
  let location = row.location || "";
  if (
    lowerSlug === "slv-laila-towers" ||
    lowerSlug === "slv-laila-green-meadows" ||
    lowerName.includes("laila towers") ||
    lowerName.includes("laila green meadows")
  ) {
    location = "Kesarapalli, Gannavaram, Vijayawada";
  } else {
    location = standardizeAmaravati(location);
  }
  // Remove stray leading/trailing commas or doubled commas from database text
  location = location.replace(/^[\s,]+|[\s,]+$/g, "").replace(/\s*,\s*,+\s*/g, ", ");

  const name = standardizeAmaravati(row.name || "");
  const tagline = standardizeAmaravati(row.tagline || "");
  const description = standardizeAmaravati(row.description || "");
  const city = standardizeAmaravati(row.city || "");

  const proximity = (Array.isArray(row.nearby) ? (row.nearby as any) : []).map((item: any) => ({
    label: standardizeAmaravati(item?.label || ""),
    distance: item?.distance || "",
  }));

  return {
    id: row.id,
    reraNumber:
      typeof row.rera_number === "string" && row.rera_number.trim()
        ? row.rera_number.trim()
        : undefined,
    slug: canonicalProjectSlug(row.slug),
    name,
    tagline,
    category: (row.category as ProjectCategory) || "Apartment",
    status: (row.status as ProjectStatus) || "Ongoing",
    location,
    city,
    priceFrom: row.price_from || 0,
    bedrooms: bedrooms.trim(),
    sqftFrom: row.sqft_from || 0,
    sqftTo: (row as any).sqft_to || 0,
    areaUnit,
    launchDate: (row as any).launch_date || "",
    image: row.cover_image || "/placeholder.svg",
    gallery: Array.isArray(row.gallery) ? (row.gallery as string[]) : [],
    description,
    amenities: normalizeAmenities(row.amenities),
    specifications: normalizeSpecs(row.specifications),
    proximity,
    floorPlans: (Array.isArray(row.floor_plans) ? (row.floor_plans as any[]) : []).map(
      (fp: any) => {
        // For SLV Amaravati Grand-3, ensure Block B displays the verified 2325 – 3250 sq ft
        if (
          (row.slug === "slv-amaravathi-grand-3" ||
            row.slug === "slv-amaravati-grand-3" ||
            lowerName.includes("amaravathi grand-3") ||
            lowerName.includes("amaravati grand-3") ||
            lowerName.includes("amaravathi grand iii") ||
            lowerName.includes("amaravati grand iii") ||
            lowerName.includes("amaravati grand-3") ||
            lowerName.includes("amaravati grand iii")) &&
          fp.type?.toLowerCase().includes("block b")
        ) {
          return {
            ...fp,
            sqft: "2325 – 3250",
          };
        }
        return fp;
      },
    ),
    brochureUrl: row.brochure_url || undefined,
  };
}

/**
 * Intelligent recommendation algorithm for Project Details:
 * 1. Prioritizes projects in the same or nearby area / locality
 * 2. Gives preference to Ongoing projects when suitable matches exist
 * 3. Considers category / relevance
 * 4. Excludes the currently viewed project
 * 5. Excludes duplicate or invalid project records
 */
export function getRecommendedProjects(
  current: Project,
  candidates: Project[],
  limit = 3,
): Project[] {
  const currentSlug = (current.slug || "").toLowerCase().trim();
  const currentId = current.id;
  const currentLoc = (current.location || "").toLowerCase();
  const currentCity = (current.city || "").toLowerCase();
  const currentCat = (current.category || "").toLowerCase();

  const validCandidates = candidates.filter((p) => {
    if (!p || !p.name || !p.slug) return false;
    const slug = (p.slug || "").toLowerCase().trim();
    if (slug === currentSlug || p.id === currentId) return false;
    return true;
  });

  // Deduplicate by slug
  const seen = new Set<string>();
  const uniqueCandidates: Project[] = [];
  for (const p of validCandidates) {
    const slug = (p.slug || "").toLowerCase().trim();
    if (!seen.has(slug)) {
      seen.add(slug);
      uniqueCandidates.push(p);
    }
  }

  const scored = uniqueCandidates.map((p) => {
    let score = 0;
    const pLoc = (p.location || "").toLowerCase();
    const pCity = (p.city || "").toLowerCase();
    const pCat = (p.category || "").toLowerCase();

    // 1. Area & locality matching
    const localities = [
      "kesarapalli",
      "gunadala",
      "ramavarappadu",
      "mangalagiri",
      "gannavaram",
      "nidamanuru",
      "bhavanipuram",
      "guntupalli",
      "purushothapatnam",
      "vedurupavuluru",
      "bhimavaram",
    ];

    let sameLocality = false;
    for (const loc of localities) {
      if (
        (currentLoc.includes(loc) || currentCity.includes(loc)) &&
        (pLoc.includes(loc) || pCity.includes(loc))
      ) {
        sameLocality = true;
        break;
      }
    }

    if (sameLocality) {
      score += 60;
    } else if (
      currentCity &&
      pCity &&
      (currentCity.includes(pCity) || pCity.includes(currentCity))
    ) {
      score += 40;
    } else if (
      // Nearby corridors: Vijayawada <-> Gannavaram / Kesarapalli
      ((currentCity.includes("vijayawada") || currentLoc.includes("vijayawada")) &&
        (pCity.includes("gannavaram") ||
          pLoc.includes("gannavaram") ||
          pLoc.includes("kesarapalli"))) ||
      ((pCity.includes("vijayawada") || pLoc.includes("vijayawada")) &&
        (currentCity.includes("gannavaram") ||
          currentLoc.includes("gannavaram") ||
          currentLoc.includes("kesarapalli")))
    ) {
      score += 30;
    }

    // 2. Project Status preference: Ongoing preferred
    if (p.status === "Ongoing") {
      score += 35;
    } else if (p.status === "Upcoming") {
      score += 15;
    } else if (p.status === "Completed") {
      score += 10;
    }

    // 3. Project Relevance: same category
    if (currentCat && pCat && currentCat === pCat) {
      score += 20;
    }

    // Price similarity
    if (current.priceFrom && p.priceFrom) {
      const ratio =
        Math.min(current.priceFrom, p.priceFrom) / Math.max(current.priceFrom, p.priceFrom);
      score += Math.round(ratio * 10);
    }

    return { project: p, score };
  });

  scored.sort((a, b) => b.score - a.score);

  return scored.slice(0, limit).map((s) => s.project);
}

export const formatPrice = (value: number): string => {
  if (value >= 10000000) return `₹${(value / 10000000).toFixed(2)} Cr`;
  if (value >= 100000) return `₹${(value / 100000).toFixed(1)} L`;
  return `₹${value.toLocaleString("en-IN")}`;
};

export const formatCurrency = (value: number) => {
  return `₹${Math.round(value).toLocaleString("en-IN")}`;
};

export const testimonials = [
  {
    name: "Ramesh Babu",
    role: "Owner, SLV Anjani Heights",
    quote:
      "SLV delivered exactly what was promised — on time and with honest documentation. Living in Anjani Heights has been a wonderful experience for our family.",
  },
  {
    name: "Lakshmi Prasanna",
    role: "Resident, SLV Amaravati Pride",
    quote:
      "The quality of construction and the amenities are far beyond what we expected for the price. The team treated us like family throughout.",
  },
  {
    name: "Venkat Rao",
    role: "Investor, SLV Green Lands",
    quote:
      "Clear titles, great location near Gannavaram, and transparent pricing. SLV has earned my trust for future investments in the Amaravati region.",
  },
];

export const jobOpenings = [
  {
    id: "j1",
    title: "Senior Sales Relationship Manager",
    department: "Sales & Relationship",
    location: "Vijayawada",
    type: "Full-time",
    description:
      "Lead high-value client relationships across our residential portfolio, owning the journey from first enquiry to handover.",
  },
  {
    id: "j2",
    title: "Site Engineer (Civil)",
    department: "Projects & Execution",
    location: "Vijayawada / Amaravati",
    type: "Full-time",
    description:
      "Drive on-site execution quality, timelines, and safety across our ongoing gated community developments.",
  },
  {
    id: "j3",
    title: "Digital Marketing Executive",
    department: "Marketing",
    location: "Vijayawada",
    type: "Full-time",
    description:
      "Own brand storytelling, performance campaigns, and the digital experience that powers our lead generation.",
  },
];
