import { useState } from "react";
import { responsiveImg, imgUrl } from "@/lib/image";
import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { ALL_LANDING_PAGES, projectsForLocation } from "@/data/locations";
import { getProjectSeo } from "@/data/projectSeo";
import {
  MapPin,
  Heart,
  Download,
  Check,
  X,
  ChevronLeft,
  Maximize,
  Navigation,
  Building2,
  Ruler,
  Star,
  Home,
  Eye,
} from "lucide-react";
import {
  formatPrice,
  type Project,
  formatFloorPlanArea,
  mapSupabaseToProject,
  getRecommendedProjects,
} from "@/data/projects";
import { formatLocationCity } from "@/lib/country-codes";
import { supabase } from "@/integrations/supabase/client";
import { withRetry, DataUnavailableError } from "@/lib/supabase-retry";
import { faqJsonLd, jsonLd } from "@/lib/seo";
import { SiteVisitModal } from "@/components/SiteVisitModal";
import { useStore } from "@/store/useStore";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/projects/$slug")({
  loader: async ({ params }) => {
    // First try Supabase with both current slug and possible legacy/variant slug
    const dbSlug = params.slug === "slv-green-horizon-2" ? "slv-greenhorizon-2" : params.slug;
    const slugVariants = new Set<string>([params.slug, dbSlug]);
    if (params.slug.includes("amaravti")) {
      slugVariants.add(params.slug.replace(/amaravti/g, "amaravathi"));
      slugVariants.add(params.slug.replace(/amaravti/g, "amaravati"));
    }
    if (params.slug.includes("amaravathi")) {
      slugVariants.add(params.slug.replace(/amaravathi/g, "amaravti"));
      slugVariants.add(params.slug.replace(/amaravathi/g, "amaravati"));
    }
    if (params.slug.includes("amaravati")) {
      slugVariants.add(params.slug.replace(/amaravati/g, "amaravti"));
      slugVariants.add(params.slug.replace(/amaravati/g, "amaravathi"));
    }

    const orCondition = Array.from(slugVariants)
      .map((s) => `slug.eq.${s}`)
      .join(",");

    const { data, error } = await withRetry(() =>
      supabase.from("projects").select("*").or(orCondition).maybeSingle(),
    );
    if (error) {
      // The database didn't answer even after retries. Don't fall back to the built-in
      // copy here: it can be out of date, and a cached/indexed stale page (wrong status,
      // sizes, missing RERA) is worse than a short-lived error page that Google retries.
      console.warn(
        `[projects.$slug] Supabase query error for slug '${params.slug}':`,
        (error as { message?: string }).message,
      );
      throw new DataUnavailableError("Project details");
    }

    let project: Project | undefined;
    if (data) {
      project = mapSupabaseToProject(data);
    } else {
      // Built-in data only for projects that genuinely aren't in the database
      project = (await import("@/data/projects-static")).projects.find((p) =>
        slugVariants.has(p.slug),
      );
    }

    if (!project) throw notFound();

    // Old / misspelled URLs (e.g. /projects/slv-amaravathi-grand-3) → permanent redirect
    // to the single canonical URL so search engines consolidate ranking on one address.
    if (project.slug && params.slug !== project.slug) {
      throw redirect({
        to: "/projects/$slug",
        params: { slug: project.slug },
        statusCode: 301,
      });
    }

    // Get recommended projects: query published DB projects first, fallback to static
    const { data: moreData } = await withRetry(() =>
      supabase.from("projects").select("*").eq("is_published", true),
    );

    let candidates: Project[] = [];
    if (moreData && moreData.length > 0) {
      candidates = moreData.map(mapSupabaseToProject);
    } else {
      candidates = (await import("@/data/projects-static")).projects;
    }

    const moreProjects = getRecommendedProjects(project, candidates, 3);

    return { project, moreProjects };
  },
  head: ({ loaderData }) => {
    const p = loaderData?.project;
    const projectUrl = p
      ? `https://www.slvgroup.co.in/projects/${p.slug}`
      : "https://www.slvgroup.co.in/projects";
    // Social/search crawlers need an absolute image URL
    const rawImage = p?.image || "/slv-logo.png";
    // Share previews (WhatsApp/Facebook) reject multi-MB photos, so use a 1200px optimized copy.
    const shareImage = imgUrl(rawImage, 1200);
    const imageUrl = /^https?:\/\//i.test(shareImage)
      ? shareImage
      : `https://www.slvgroup.co.in${shareImage.startsWith("/") ? "" : "/"}${shareImage}`;

    const place = p ? formatLocationCity(p.location, p.city) : "";
    // "2 & 3 BHK Apartment", "Villa Plots", "Commercial" — avoid "Villa Plots Plots" / "N/A"
    const beds = p?.bedrooms && p.bedrooms !== "N/A" ? p.bedrooms : "";
    const kind = p
      ? beds.toLowerCase().includes((p.category || "").toLowerCase())
        ? beds
        : [beds, p.category].filter(Boolean).join(" ")
      : "";
    // e.g. "SLV Amaravati Grand-3 | 3 & 4 BHK Apartment in Gunadala, Vijayawada — SLV Group"
    // Keep titles under ~60 characters so Google shows them in full:
    // "SLV Amaravati Grand-3 | 3 & 4 BHK Apartment in Gunadala, Vijayawada" (+ brand only if it fits)
    const shortPlace = p ? (p.location || p.city || "").split(",")[0].trim() : "";
    // Completed projects say so in the search title: buyers looking for ready homes or resale
    // can tell at a glance, and it separates e.g. Grand-1/-2 (completed) from Grand-3 (ongoing).
    const doneWord = p?.status === "Completed" ? "Completed" : "";
    const titleOptions = p
      ? [
          ...(doneWord
            ? [
                `${p.name} | ${[doneWord, kind, place && `in ${place}`].filter(Boolean).join(" ")}`,
                `${p.name} | ${[doneWord, kind, shortPlace && `in ${shortPlace}`].filter(Boolean).join(" ")}`,
              ]
            : []),
          `${p.name} | ${[kind, place && `in ${place}`].filter(Boolean).join(" ")} — SLV Group`,
          `${p.name} | ${[kind, place && `in ${place}`].filter(Boolean).join(" ")}`,
          `${p.name} | ${[kind, shortPlace && `in ${shortPlace}`].filter(Boolean).join(" ")}`,
          `${p.name} | ${p.category} in ${shortPlace}`,
          `${p.name} — SLV Group`,
        ].map((t) => t.replace(/ \| (?= —|$)/, ""))
      : [];
    const seo = getProjectSeo(p?.slug);
    const title = seo?.title
      ? seo.title
      : p
        ? (titleOptions.find((t) => t.length <= 60) ?? titleOptions[titleOptions.length - 1])
        : "Project — SLV Group";

    // Search-result snippet: what it is, where, status/approval, then a call to action.
    // Parts are added in priority order and skipped if they'd push past ~160 characters,
    // so the call to action survives instead of being cut off mid-sentence.
    const statusText = p
      ? p.status === "Ongoing"
        ? "Under construction"
        : p.status === "Completed"
          ? "Completed project"
          : "Upcoming launch"
      : "";
    const reraText = p?.reraNumber && /^P\d/.test(p.reraNumber) ? "AP RERA registered" : "";
    const unit = p?.areaUnit === "sq yd" || p?.category === "Plots" ? "sq yd" : "sq ft";
    const description = seo?.description
      ? seo.description
      : p
        ? (() => {
            const lead = `${p.name}: ${[kind, place && `in ${place}`].filter(Boolean).join(" ")} by SLV Group.`;
            const status = `${[statusText, reraText].filter(Boolean).join(", ")}.`;
            const size = p.sqftFrom ? `From ${p.sqftFrom.toLocaleString("en-IN")} ${unit}.` : "";
            const ctas = [
              "See photos, floor plans & amenities, and book a free site visit.",
              "See photos & floor plans, and book a site visit.",
              "Book a free site visit.",
            ];
            // Most informative snippet that fits in ~160 characters; the call to action
            // matters more for clicks than the size, so it's kept before size is.
            const candidates = [
              ...ctas.map((c) => [lead, status, size, c]),
              ...ctas.map((c) => [lead, status, c]),
              [lead, status, size],
              [lead, status],
            ].map((parts) => parts.filter(Boolean).join(" ").replace(/\s+/g, " "));
            const fit = candidates.find((c) => c.length <= 160);
            return (
              fit ?? `${candidates[candidates.length - 1].slice(0, 157).replace(/\s+\S*$/, "")}…`
            );
          })()
        : "Residential development by SLV Group in Vijayawada & Amaravati region.";

    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:type", content: "website" },
        { property: "og:site_name", content: "SLV Group" },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:image", content: imageUrl },
        { property: "og:url", content: projectUrl },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
        { name: "twitter:image", content: imageUrl },
      ],
      links: [
        {
          rel: "canonical",
          href: projectUrl,
        },
      ],
    };
  },
  component: ProjectDetails,
  notFoundComponent: () => (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4">
      <h1 className="font-display text-3xl font-bold">Project not found</h1>
      <Link to="/projects" search={{ status: undefined }} className="text-gold underline">
        Back to projects
      </Link>
    </div>
  ),
  errorComponent: () => (
    <div className="flex min-h-screen items-center justify-center">
      <p className="text-muted-foreground">Something went wrong loading this project.</p>
    </div>
  ),
});

const SITE = "https://www.slvgroup.co.in";

const absoluteUrl = (src?: string) => {
  if (!src) return undefined;
  const u = imgUrl(src, 1200);
  return /^https?:\/\//i.test(u) ? u : `${SITE}${u.startsWith("/") ? "" : "/"}${u}`;
};

/** schema.org graph for a project page: the listing, the property itself and breadcrumbs. */
/** Descriptive image alt text: what the project is and where, for Google Images and screen readers. */
function imageAltBase(project: Project): string {
  const type =
    project.category === "Villa"
      ? "villas"
      : project.category === "Apartment"
        ? "apartments"
        : project.category === "Plots"
          ? "plots"
          : project.category === "Commercial"
            ? "commercial spaces"
            : "";
  const where = formatLocationCity(project.location, project.city);
  return [project.name, type && where ? `${type} in ${where}` : where].filter(Boolean).join(", ");
}

function projectJsonLd(project: Project) {
  const url = `${SITE}/projects/${project.slug}`;
  const residential = ["Apartment", "Villa", "Plots"].includes(project.category);
  const placeType =
    project.category === "Apartment"
      ? "ApartmentComplex"
      : project.category === "Villa"
        ? "SingleFamilyResidence"
        : "Place";
  const images = [project.image, ...project.gallery]
    .filter((v, i, a) => !!v && a.indexOf(v) === i)
    .slice(0, 6)
    .map((src) => absoluteUrl(src));
  const address = {
    "@type": "PostalAddress",
    streetAddress: project.location || undefined,
    addressLocality: project.city || "Vijayawada",
    addressRegion: "Andhra Pradesh",
    addressCountry: "IN",
  };
  // People also search the older spelling ("SLV Amaravathi Grand 3") — tell search engines
  // it's the same project without showing a second spelling on the page.
  const altNames = [
    ...(/Amaravati/.test(project.name) ? [project.name.replace(/Amaravati/g, "Amaravathi")] : []),
    ...(getProjectSeo(project.slug)?.alternateNames ?? []),
  ].filter((n, i, a) => n !== project.name && a.indexOf(n) === i);
  const alternateName = altNames.length ? altNames : undefined;
  const amenities = project.amenities
    .map((a) => (typeof a === "string" ? a : a?.name))
    .filter(Boolean)
    .slice(0, 20)
    .map((name) => ({ "@type": "LocationFeatureSpecification", name, value: true }));

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "RealEstateListing",
        "@id": `${url}#listing`,
        url,
        name: project.name,
        ...(alternateName ? { alternateName } : {}),
        description: (project.description || project.tagline || "").slice(0, 500),
        image: images,
        ...(project.reraNumber ? { identifier: project.reraNumber } : {}),
        provider: { "@id": `${SITE}/#organization` },
        about: { "@id": `${url}#property` },
      },
      {
        "@type": placeType,
        "@id": `${url}#property`,
        name: project.name,
        ...(alternateName ? { alternateName } : {}),
        url,
        image: images[0],
        address,
        ...(residential && project.bedrooms && project.bedrooms !== "N/A"
          ? { description: `${project.bedrooms} ${project.category}`.trim() }
          : {}),
        ...(project.sqftFrom
          ? {
              floorSize: {
                "@type": "QuantitativeValue",
                minValue: project.sqftFrom,
                ...(project.sqftTo && project.sqftTo > project.sqftFrom
                  ? { maxValue: project.sqftTo }
                  : {}),
                unitCode: /yd|yard/i.test(project.areaUnit ?? "") ? "YDK" : "FTK",
              },
            }
          : {}),
        ...(amenities.length ? { amenityFeature: amenities } : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
          { "@type": "ListItem", position: 2, name: "Projects", item: `${SITE}/projects` },
          { "@type": "ListItem", position: 3, name: project.name, item: url },
        ],
      },
    ],
  };
}

/**
 * Question/answer pairs for the project FAQ section and its FAQPage schema.
 * Built only from the project's own data, so every answer stays true when an admin
 * edits the project; questions without data (no RERA number, no amenities) are skipped.
 */
function projectFaqs(project: Project): { q: string; a: string }[] {
  const place = formatLocationCity(project.location, project.city);
  const unit = project.areaUnit === "sq yd" || project.category === "Plots" ? "sq yd" : "sq ft";
  const faqs: { q: string; a: string }[] = [];

  const nearby = project.proximity
    .filter((p) => p.label && p.distance)
    .slice(0, 4)
    .map((p) => `${p.label} (${p.distance})`);
  faqs.push({
    q: `Where is ${project.name} located?`,
    a: `${project.name} is in ${place}, Andhra Pradesh.${nearby.length ? ` Nearby: ${nearby.join(", ")}.` : ""}`,
  });

  const beds = project.bedrooms && project.bedrooms !== "N/A" ? project.bedrooms : "";
  if (beds || project.sqftFrom) {
    const size =
      project.sqftFrom && project.sqftTo && project.sqftTo > project.sqftFrom
        ? `from ${project.sqftFrom.toLocaleString("en-IN")} to ${project.sqftTo.toLocaleString("en-IN")} ${unit}`
        : project.sqftFrom
          ? `from ${project.sqftFrom.toLocaleString("en-IN")} ${unit}`
          : "";
    faqs.push({
      q: `What configurations are available at ${project.name}?`,
      a: `${project.name} offers ${[beds, project.category].filter(Boolean).join(" ")}${size ? `, ${size}` : ""}. See the Floor Plans tab for each layout.`,
    });
  }

  if (project.reraNumber) {
    faqs.push(
      /^P\d/.test(project.reraNumber)
        ? {
            q: `Is ${project.name} RERA approved?`,
            a: `Yes. ${project.name} is registered with AP RERA, registration number ${project.reraNumber}.`,
          }
        : {
            q: `Is ${project.name} approved?`,
            a: `Yes. ${project.name} has approval number ${project.reraNumber}.`,
          },
    );
  }

  faqs.push({
    q: `What is the current status of ${project.name}?`,
    a:
      project.status === "Ongoing"
        ? `${project.name} is under construction. Book a site visit to see the progress and available units.`
        : project.status === "Completed"
          ? `${project.name} is a completed project by SLV Group.`
          : `${project.name} is an upcoming SLV Group project. Register your interest to get launch details first.`,
  });

  const amenityNames = project.amenities
    .map((a) => (typeof a === "string" ? a : a?.name))
    .filter((a): a is string => !!a)
    .slice(0, 8);
  if (amenityNames.length) {
    faqs.push({
      q: `What amenities does ${project.name} have?`,
      a: `Amenities include ${amenityNames.join(", ")}. See the Amenities & Specs tab for the full list.`,
    });
  }

  faqs.push({
    q: `What is the price of ${project.name}?`,
    a: `Prices are shared on request. Call +91 98595 95939 or book a site visit to get the latest price list for ${project.name}.`,
  });

  faqs.push({
    q: `How can I visit ${project.name}?`,
    a: `Book a free site visit on this page or call +91 98595 95939. The SLV Group office is at SLV Tummala Complex, Gunadala, Inner Ring Road, Vijayawada.`,
  });

  return faqs;
}

const tabs = ["Overview", "Amenities & Specs", "Floor Plans"] as const;

function ProjectDetails() {
  const { project, moreProjects } = Route.useLoaderData();
  const { isWishlisted, toggleWishlist } = useStore();
  const [tab, setTab] = useState<(typeof tabs)[number]>("Overview");
  const [activeImg, setActiveImg] = useState(0);
  const [lightbox, setLightbox] = useState<string | null>(null);
  const [plan, setPlan] = useState(0);
  const [showBrochure, setShowBrochure] = useState(false);

  const wished = isWishlisted(project.id);
  const faqs = projectFaqs(project);
  const displayBedrooms =
    (project.name?.toLowerCase().includes("green grandeur") ||
      project.slug === "slv-green-grandeur") &&
    (project.bedrooms.trim() === "G+2" || project.bedrooms.trim() === "G+2 ")
      ? "G+2 Villa"
      : project.bedrooms;
  const displayGallery =
    project.gallery && project.gallery.length > 0
      ? project.gallery
      : project.image
        ? [project.image]
        : [];

  // Stat cards shown on the hero panel
  const statCards = [
    { Icon: Building2, val: project.status, sub: "Status" },
    {
      Icon: Ruler,
      val: `${project.sqftFrom.toLocaleString()}+`,
      sub: project.areaUnit
        ? project.areaUnit === "sq yd"
          ? "Sq. Yds"
          : project.areaUnit === "sqft"
            ? "Sqft"
            : project.areaUnit
        : project.category === "Plots"
          ? "Sq. Yds"
          : "Sqft",
    },
    { Icon: Home, val: project.bedrooms, sub: "Config" },
    { Icon: Star, val: project.category, sub: "Type" },
  ];

  return (
    <div className="pt-20 sm:pt-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(projectJsonLd(project)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(faqJsonLd(faqs)) }}
      />
      {/* ════════════════════════════════════════════════
          GALLERY — Cinematic Hero + Thumbnail Strip
      ════════════════════════════════════════════════ */}
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="py-4 text-sm text-muted-foreground">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link to="/" className="hover:text-foreground transition-colors">
                Home
              </Link>
            </li>
            <li aria-hidden className="opacity-50">
              /
            </li>
            <li>
              <Link
                to="/projects"
                search={{ status: undefined }}
                className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
              >
                <ChevronLeft className="h-3.5 w-3.5" /> Projects
              </Link>
            </li>
            <li aria-hidden className="opacity-50">
              /
            </li>
            <li aria-current="page" className="truncate text-foreground/80">
              {project.name}
            </li>
          </ol>
        </nav>

        <div
          className={cn(
            "w-full gap-3",
            displayGallery.length > 1
              ? "grid lg:grid-cols-[minmax(0,2.5fr)_minmax(220px,1fr)]"
              : "block",
          )}
        >
          {/* Main image */}
          <div
            className="group relative w-full cursor-pointer overflow-hidden rounded-2xl sm:rounded-3xl aspect-[4/5] min-[480px]:aspect-[4/3] sm:aspect-[16/10] lg:aspect-auto lg:h-[480px] xl:h-[520px] 2xl:h-[560px]"
            onClick={() => displayGallery[activeImg] && setLightbox(displayGallery[activeImg])}
          >
            {displayGallery.length > 0 ? (
              displayGallery.map((g: string, i: number) => (
                <img
                  key={i}
                  {...responsiveImg(g, "100vw", 1920)}
                  alt={`${imageAltBase(project)} — photo ${i + 1}`}
                  loading={i === 0 ? "eager" : "lazy"}
                  decoding="async"
                  fetchPriority={i === 0 ? "high" : "low"}
                  className={cn(
                    "absolute inset-0 h-full w-full object-cover bg-black",
                    "transition-[opacity,transform] duration-700 ease-in-out",
                    activeImg === i ? "z-[1] scale-100 opacity-100" : "z-0 scale-105 opacity-0",
                  )}
                />
              ))
            ) : (
              <div className="absolute inset-0 bg-card flex flex-col items-center justify-center p-6 text-center border border-border/50">
                <Building2 className="w-16 h-16 text-gold/30 mb-3" />
                <p className="font-display text-xl text-white font-semibold">{project.name}</p>
                <p className="text-sm text-white/50 mt-1">
                  {formatLocationCity(project.location, project.city)}
                </p>
              </div>
            )}

            {/* Gradients */}
            <div
              className="pointer-events-none absolute inset-0 z-[2]"
              style={{
                background:
                  "linear-gradient(to top, rgba(10,10,18,0.96) 0%, rgba(10,10,18,0.45) 45%, transparent 75%)",
              }}
            />

            <div
              className="pointer-events-none absolute inset-0 z-[2] hidden sm:block"
              style={{
                background: "linear-gradient(to right, rgba(10,10,18,0.55) 0%, transparent 60%)",
              }}
            />

            {/* Top bar */}
            <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between p-3 sm:p-5">
              <div
                className="flex items-center gap-1.5 rounded-full border border-white/15 px-2.5 py-1.5 sm:gap-2 sm:px-4 sm:py-2"
                style={{
                  background: "rgba(8,8,14,0.6)",
                  backdropFilter: "blur(12px)",
                }}
              >
                <span
                  className="h-1.5 w-1.5 shrink-0 rounded-full sm:h-2 sm:w-2"
                  style={{
                    background: "linear-gradient(135deg,oklch(0.84 0.1 90),oklch(0.7 0.14 78))",
                  }}
                />

                <span className="text-[8px] font-bold uppercase tracking-[0.14em] text-white/90 sm:text-[11px] sm:tracking-[0.22em]">
                  SLV Premium
                </span>
              </div>

              <div
                className="rounded-full border border-white/15 px-2.5 py-1 text-[10px] font-bold tabular-nums text-white/80 sm:px-3.5 sm:py-1.5 sm:text-xs"
                style={{
                  background: "rgba(8,8,14,0.6)",
                  backdropFilter: "blur(12px)",
                }}
              >
                {String(activeImg + 1).padStart(2, "0")} /{" "}
                {String(project.gallery.length).padStart(2, "0")}
              </div>
            </div>

            {/* Desktop stat cards */}
            <div className="pointer-events-none absolute right-4 top-1/2 z-10 hidden -translate-y-1/2 flex-col gap-2 opacity-0 translate-x-5 transition-all duration-500 group-hover:translate-x-0 group-hover:opacity-100 lg:flex">
              {statCards.map(({ Icon, val, sub }) => (
                <div
                  key={sub}
                  className="flex min-w-[76px] flex-col items-center rounded-xl border border-white/15 px-3 py-2 text-center"
                  style={{
                    background: "rgba(8,8,14,0.65)",
                    backdropFilter: "blur(14px)",
                  }}
                >
                  <Icon className="mb-0.5 h-4 w-4" style={{ color: "oklch(0.78 0.11 85)" }} />

                  <span className="max-w-[90px] truncate text-[10px] font-bold text-white">
                    {val}
                  </span>

                  <span className="text-[8px] uppercase tracking-wider text-white/45">{sub}</span>
                </div>
              ))}
            </div>

            {/* Bottom content */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 p-4 sm:p-6">
              <div className="mb-2 flex items-center gap-2 sm:gap-3">
                <div
                  className="h-px w-7 shrink-0 sm:w-12"
                  style={{
                    background:
                      "linear-gradient(to right, oklch(0.72 0.13 82), oklch(0.84 0.1 88))",
                  }}
                />

                <span
                  className="truncate text-[8px] font-bold uppercase tracking-[0.18em] sm:text-[10px] sm:tracking-[0.28em]"
                  style={{ color: "oklch(0.78 0.11 85 / 0.8)" }}
                >
                  {project.city}
                </span>
              </div>

              <h2
                className="mb-3 max-w-[90%] font-display text-xl font-bold leading-tight text-white sm:mb-4 sm:text-3xl lg:text-4xl"
                style={{
                  textShadow: "0 2px 20px rgba(0,0,0,0.7)",
                }}
              >
                {project.name}
              </h2>

              <div className="pointer-events-none flex flex-wrap items-center gap-1.5 sm:gap-2.5 z-0">
                <span
                  className="flex max-w-full items-center gap-1 rounded-full border border-white/10 px-2.5 py-1 text-[10px] font-medium text-white/90 sm:gap-1.5 sm:px-3.5 sm:py-1.5 sm:text-xs"
                  style={{
                    background: "rgba(255,255,255,0.12)",
                    backdropFilter: "blur(8px)",
                  }}
                >
                  <MapPin className="h-3 w-3 shrink-0 text-gold" />

                  <span className="truncate">{project.location}</span>
                </span>

                <span
                  className="flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold sm:gap-1.5 sm:px-3.5 sm:py-1.5 sm:text-xs"
                  style={{
                    background:
                      "linear-gradient(135deg,oklch(0.84 0.1 90),oklch(0.7 0.14 78),oklch(0.78 0.11 85))",
                    color: "oklch(0.13 0.005 265)",
                  }}
                >
                  <Eye className="h-3 w-3 shrink-0" />

                  <span className="hidden min-[400px]:inline">View Fullscreen</span>

                  <span className="min-[400px]:hidden">View</span>
                </span>

                <span
                  className="rounded-full border border-white/10 px-2.5 py-1 text-[10px] font-semibold text-white/85 sm:px-3.5 sm:py-1.5 sm:text-xs"
                  style={{
                    background: "rgba(255,255,255,0.1)",
                    backdropFilter: "blur(8px)",
                  }}
                >
                  {project.status}
                </span>
              </div>
            </div>

            <div className="pointer-events-none absolute inset-0 z-[11] rounded-2xl ring-1 ring-inset ring-white/5 transition-all duration-500 sm:rounded-3xl" />
          </div>

          {/* Thumbnail gallery */}
          {displayGallery.length > 1 && (
            <div className="grid grid-cols-3 gap-2 sm:gap-3 lg:block lg:h-[480px] lg:overflow-y-auto lg:pr-1 xl:h-[520px] 2xl:h-[560px]">
              {displayGallery.map((g: string, i: number) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveImg(i)}
                  aria-label={`View image ${i + 1}`}
                  className={cn(
                    "group relative min-w-0 overflow-hidden rounded-xl transition-all duration-300 aspect-[16/10] sm:rounded-2xl lg:mb-3 lg:block lg:h-[200px] lg:w-full lg:aspect-auto",
                    activeImg === i ? "ring-2 ring-gold" : "opacity-60 hover:opacity-100",
                  )}
                >
                  <img
                    {...responsiveImg(g, "(min-width: 1024px) 25vw, 50vw", 640)}
                    loading="lazy"
                    alt={`${project.name} photo ${i + 1} (thumbnail)`}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />

                  {activeImg === i && (
                    <>
                      <div
                        className="absolute inset-0"
                        style={{
                          background:
                            "linear-gradient(to top, rgba(180,140,45,0.3), transparent 60%)",
                        }}
                      />

                      <div
                        className="absolute inset-x-0 bottom-0 h-[3px]"
                        style={{
                          background:
                            "linear-gradient(to right, oklch(0.72 0.13 82), oklch(0.84 0.1 88))",
                        }}
                      />
                    </>
                  )}

                  <div
                    className="absolute bottom-1.5 right-1.5 rounded-full px-1.5 py-0.5 text-[9px] font-bold sm:bottom-2 sm:right-2 sm:px-2 sm:text-[10px]"
                    style={{
                      background:
                        activeImg === i
                          ? "linear-gradient(135deg,oklch(0.84 0.1 90),oklch(0.7 0.14 78))"
                          : "rgba(0,0,0,0.6)",
                      color: activeImg === i ? "oklch(0.13 0.005 265)" : "rgba(255,255,255,0.75)",
                    }}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ═══════════════════════════════════
          HEADER — title, price, wishlist
      ═══════════════════════════════════ */}
      <div className="mx-auto max-w-7xl px-6 py-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <div className="flex items-center gap-3">
              <span className="rounded-full bg-gold/20 px-3 py-1 text-xs font-semibold text-gold-foreground">
                {project.status}
              </span>
              <span className="text-sm text-muted-foreground">{project.category}</span>
            </div>
            <h1 className="mt-3 wrap-break-word font-display text-3xl font-bold leading-tight text-foreground sm:text-4xl lg:text-5xl">
              {project.name}
            </h1>
            <p className="mt-2 flex items-start gap-1.5 text-sm text-muted-foreground sm:items-center sm:text-base">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold sm:mt-0" />
              <span>{formatLocationCity(project.location, project.city)}</span>
            </p>
            {(() => {
              const seo = getProjectSeo(project.slug);
              if (!seo?.alternateNames?.length && !seo?.seeAlso) return null;
              return (
                <div className="mt-2 space-y-1 text-sm text-muted-foreground">
                  {seo.alternateNames?.length ? (
                    <p>Also known as {seo.alternateNames.slice(0, 2).join(" · ")}</p>
                  ) : null}
                  {seo.seeAlso ? (
                    <p>
                      Looking for{" "}
                      <Link
                        to="/projects/$slug"
                        params={{ slug: seo.seeAlso.slug }}
                        className="text-gold underline underline-offset-2"
                      >
                        {seo.seeAlso.label}
                      </Link>
                      ?
                    </p>
                  ) : null}
                </div>
              );
            })()}
            {project.reraNumber && (
              <p className="mt-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                {/^P\d/.test(project.reraNumber) ? "AP RERA No." : "Approval No."}{" "}
                <span className="normal-case tracking-normal text-foreground/80">
                  {project.reraNumber}
                </span>
              </p>
            )}
          </div>
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            {/* <div>
              <p className="text-xs uppercase tracking-wider text-muted-foreground">
                Starting from
              </p>
              <p className="font-display text-3xl font-bold text-foreground">
                {formatPrice(project.priceFrom)}
              </p>
            </div> */}
            <div className="flex gap-2">
              <button
                onClick={() => toggleWishlist(project.id)}
                aria-label="Wishlist"
                className={cn(
                  "flex h-12 w-12 items-center justify-center rounded-xl cursor-pointer",
                  wished ? "neu-pressed text-rose-500" : "neu-sm",
                )}
              >
                <Heart className={cn("h-5 w-5", wished && "fill-rose-500")} />
              </button>
            </div>
          </div>
        </div>

        {/* Quick stats */}
        <div className="mt-6 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:mt-8 sm:gap-4 lg:grid-cols-4">
          {[
            ["Project Type", displayBedrooms],
            [
              "Saleable Area",
              `${project.sqftFrom.toLocaleString()} - ${project.sqftTo.toLocaleString()} ${project.areaUnit || (project.category === "Plots" ? "sq yd" : "sqft")}`,
            ],
            ["Status", project.status],
            ["Category", project.category],
          ].map(([l, v]) => (
            <div key={l} className="min-w-0 rounded-2xl bg-card p-4 neu-sm sm:p-5">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground sm:text-xs">
                {l}
              </p>

              <p className="mt-1 break-words font-display text-base font-semibold text-foreground sm:text-lg">
                {v}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* ═══════ Tabs ═══════ */}
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-x-auto pb-2">
          <div className="inline-flex min-w-max gap-1.5 rounded-2xl bg-background p-2 neu-pressed sm:gap-2">
            {tabs.map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={cn(
                  "whitespace-nowrap rounded-xl px-3 py-2.5 text-xs font-medium transition-all cursor-pointer sm:px-5 sm:text-sm",
                  tab === t ? "neu text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 min-h-[300px]">
          {/* Overview */}
          {tab === "Overview" && (
            <div className="grid gap-10 lg:grid-cols-[2fr_1fr]">
              <div>
                <h2 className="font-display text-2xl font-semibold text-foreground">
                  Project Vision
                </h2>
                <p className="mt-4 leading-relaxed text-muted-foreground">{project.description}</p>
                <div className="mt-8 rounded-3xl bg-card p-6 neu">
                  <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-foreground">
                    <Navigation className="h-5 w-5 text-gold" /> Geo-Spatial Insights
                  </h3>
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    {project.proximity.map((pr: { label: string; distance: string }) => (
                      <div
                        key={pr.label}
                        className="flex items-center justify-between rounded-xl bg-background px-4 py-3 neu-sm"
                      >
                        <span className="text-sm text-muted-foreground">
                          {pr.label}
                          <span className="sr-only">: </span>
                        </span>
                        <span className="font-display text-base font-semibold text-gold-foreground">
                          {pr.distance}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <aside className="h-fit rounded-3xl bg-gradient-obsidian p-7 text-background">
                <h3 className="font-display text-xl font-semibold">Request Details</h3>
                <p className="mt-2 text-sm text-background/65">
                  Get the brochure, floor plans, and pricing.
                </p>
                {project.brochureUrl && (
                  <button
                    type="button"
                    onClick={() => setShowBrochure(true)}
                    className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-gold py-3 text-sm font-semibold text-gold-foreground cursor-pointer"
                  >
                    <Download className="h-4 w-4" /> Download Brochure
                  </button>
                )}
                <Link
                  to="/contact"
                  className="mt-3 flex items-center justify-center gap-2 rounded-xl border border-white/20 py-3 text-sm font-semibold text-background hover:bg-white/10 cursor-pointer"
                >
                  Enquire Now
                </Link>

                <SiteVisitModal
                  projectId={project.id}
                  projectName={project.name}
                  trigger={
                    <button className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-background/10 py-3.5 text-sm font-bold text-gold hover:bg-background/20 transition-all border border-gold/40 shadow-[0_0_15px_rgba(212,175,55,0.15)] cursor-pointer">
                      <MapPin className="h-4 w-4" /> Book Site Visit
                    </button>
                  }
                />
              </aside>
            </div>
          )}

          {/* Amenities & Specs */}
          {tab === "Amenities & Specs" && (
            <div className="grid gap-10 lg:grid-cols-2">
              <div>
                <h2 className="font-display text-2xl font-semibold text-foreground">Amenities</h2>
                <div className="mt-5 grid grid-cols-1 gap-3 min-[480px]:grid-cols-2">
                  {project.amenities.map((item: any, idx: number) => {
                    const name = typeof item === "string" ? item : item?.name || "";
                    const iconUrl = typeof item === "string" ? null : item?.icon_url || null;
                    if (!name) return null;
                    return (
                      <div
                        key={`${name}-${idx}`}
                        className="flex items-center gap-3 rounded-2xl glass p-4 text-sm transition-all hover:border-gold/30 hover:shadow-sm"
                      >
                        {iconUrl ? (
                          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gold/10 p-1.5 flex-shrink-0 border border-gold/20">
                            <img
                              src={iconUrl}
                              alt={name}
                              className="h-full w-full object-contain"
                              onError={(e) => {
                                // fallback if image fails
                                (e.currentTarget as HTMLElement).style.display = "none";
                              }}
                            />
                          </span>
                        ) : (
                          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-gold text-gold-foreground flex-shrink-0 shadow-xs">
                            <Check className="h-3.5 w-3.5" />
                          </span>
                        )}
                        <span className="font-medium text-foreground">{name}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div>
                <h2 className="font-display text-2xl font-semibold text-foreground">
                  Specifications
                </h2>
                <div className="mt-5 space-y-3">
                  {project.specifications
                    .filter((s: any) => typeof s?.label === "string" && !s.label.startsWith("__"))
                    .map((s: any, idx: number) => (
                      <div
                        key={`${s.label}-${idx}`}
                        className="flex items-start gap-3 rounded-2xl bg-card p-5 neu-sm transition-all hover:border-gold/30"
                      >
                        {s.icon_url && (
                          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold/10 p-2 flex-shrink-0 border border-gold/20 mt-0.5">
                            <img
                              src={s.icon_url}
                              alt={s.label}
                              className="h-full w-full object-contain"
                              onError={(e) => {
                                (e.currentTarget as HTMLElement).style.display = "none";
                              }}
                            />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-xs uppercase tracking-wider text-gold-foreground font-semibold">
                            {s.label}
                          </p>
                          <p className="mt-1 text-foreground leading-relaxed text-sm sm:text-base">
                            {s.value}
                          </p>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}

          {/* Floor Plans */}
          {tab === "Floor Plans" && (
            <div>
              <div className="max-w-full overflow-x-auto pb-2">
                <div className="inline-flex min-w-max gap-2 rounded-2xl bg-background p-2 neu-pressed">
                  {project.floorPlans.map(
                    (fp: { type: string; sqft: number | string; image: string }, i: number) => (
                      <button
                        key={`${fp.type}-${i}`}
                        onClick={() => setPlan(i)}
                        className={cn(
                          "whitespace-nowrap rounded-xl px-4 py-2.5 text-xs font-medium transition-all cursor-pointer sm:px-5 sm:text-sm",
                          plan === i ? "neu text-foreground" : "text-muted-foreground",
                        )}
                      >
                        {fp.type}
                      </button>
                    ),
                  )}
                </div>
              </div>
              <div className="mt-6 grid gap-6 lg:grid-cols-[2fr_1fr]">
                <button
                  onClick={() => setLightbox(project.floorPlans[plan].image)}
                  className="group relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-card neu sm:aspect-[16/10] sm:rounded-3xl"
                >
                  <img
                    {...responsiveImg(
                      project.floorPlans[plan].image,
                      "(min-width: 1024px) 60vw, 100vw",
                      1920,
                    )}
                    loading="lazy"
                    alt={`${project.name} ${project.floorPlans[plan].type} floor plan`}
                    className="h-full w-full object-cover opacity-90 p-2 sm:p-4"
                  />
                  <span className="absolute bottom-4 right-4 flex items-center gap-1.5 rounded-full glass px-3 py-1.5 text-xs font-medium">
                    <Maximize className="h-3.5 w-3.5" /> Zoom Plan
                  </span>
                </button>
                <div className="rounded-3xl bg-card p-7 neu">
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">
                    Configuration
                  </p>
                  <p className="font-display text-3xl font-bold text-foreground">
                    {project.floorPlans[plan].type}
                  </p>
                  <p className="mt-4 text-xs uppercase tracking-wider text-muted-foreground">
                    Saleable Area
                  </p>
                  <p className="font-display text-2xl font-semibold text-gold-foreground">
                    {formatFloorPlanArea(
                      project.floorPlans[plan].sqft,
                      project.areaUnit || (project.category === "Plots" ? "sq yd" : "sq ft"),
                    )}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ═══════ FAQ (also published as FAQPage schema) ═══════ */}
      <section
        aria-labelledby="project-faq-heading"
        className="mx-auto w-full max-w-7xl px-4 pt-14 sm:px-6 sm:pt-20 lg:px-8"
      >
        <h2
          id="project-faq-heading"
          className="font-display text-2xl font-semibold text-foreground"
        >
          {project.name} — FAQs
        </h2>
        <div className="mt-6 grid gap-3 lg:grid-cols-2">
          {faqs.map((f) => (
            <details key={f.q} className="group rounded-2xl bg-card p-5 neu-sm">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-3 font-medium text-foreground">
                <h3 className="text-base font-medium">{f.q}</h3>
                <span
                  aria-hidden
                  className="mt-0.5 shrink-0 text-gold transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* ═══════ Explore (internal links to area & property-type pages) ═══════ */}
      {(() => {
        const pages = ALL_LANDING_PAGES.filter((l) => projectsForLocation(l, [project]).length > 0);
        if (pages.length === 0) return null;
        return (
          <nav
            aria-label="Explore similar projects"
            className="mx-auto w-full max-w-7xl px-4 pt-4 sm:px-6 lg:px-8"
          >
            <p className="text-sm font-medium text-muted-foreground">Explore similar projects</p>
            <ul className="mt-3 flex flex-wrap gap-2.5">
              {pages.map((l) => (
                <li key={l.slug}>
                  <Link
                    to="/locations/$location"
                    params={{ location: l.slug }}
                    className="inline-flex rounded-full border border-border px-4 py-2 text-sm text-foreground hover:border-gold hover:text-gold transition-colors"
                  >
                    {l.kind === "collection" ? l.name : `Projects in ${l.name}`}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        );
      })()}

      {/* ═══════ Related ═══════ */}
      {moreProjects.length > 0 && (
        <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <h2 className="font-display text-2xl font-semibold text-foreground">More Projects</h2>
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {moreProjects.map((p) => (
              <Link
                key={p.id}
                to="/projects/$slug"
                params={{ slug: p.slug }}
                className="group overflow-hidden rounded-2xl bg-card neu-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="aspect-[16/10] overflow-hidden bg-black/20">
                  <img
                    {...responsiveImg(
                      p.image,
                      "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw",
                      828,
                    )}
                    loading="lazy"
                    alt={imageAltBase(p)}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-display text-lg font-semibold text-foreground group-hover:text-gold transition-colors truncate">
                      {p.name}
                    </p>
                    <span className="shrink-0 rounded-full bg-gold/15 px-2.5 py-0.5 text-[10px] font-semibold text-gold-foreground">
                      {p.status}
                    </span>
                  </div>
                  <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground truncate">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-gold" />
                    <span className="truncate">{formatLocationCity(p.location, p.city)}</span>
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ═══════ Lightbox ═══════ */}
      {lightbox && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-obsidian/90 p-3 sm:p-6"
          onClick={() => setLightbox(null)}
        >
          <button
            onClick={(e) => {
              e.stopPropagation();
              setLightbox(null);
            }}
            className="absolute right-3 top-3 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-md sm:right-6 sm:top-6"
            aria-label="Close"
          >
            <X className="h-5 w-5 sm:h-7 sm:w-7" />
          </button>
          <img
            src={imgUrl(lightbox, 1920)}
            alt="Fullscreen"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85dvh] max-w-full rounded-xl object-contain sm:max-h-[90vh] sm:rounded-2xl"
          />
        </div>
      )}

      {/* ═══════ Brochure viewer ═══════ */}
      {showBrochure && project.brochureUrl && (
        <div className="fixed inset-0 z-[80] flex flex-col bg-obsidian">
          <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 px-3 py-3 sm:px-6 sm:py-4">
            <p className="min-w-0 truncate font-display text-sm font-semibold text-background sm:text-lg">
              {project.name} — Brochure
            </p>

            <button
              onClick={() => setShowBrochure(false)}
              className="flex shrink-0 items-center gap-1.5 rounded-xl bg-white/10 px-3 py-2 text-xs font-medium text-background hover:bg-white/20 sm:gap-2 sm:px-4 sm:text-sm"
              aria-label="Close brochure"
            >
              <X className="h-4 w-4 sm:h-5 sm:w-5" />
              <span className="hidden min-[380px]:inline">Close</span>
            </button>
          </div>
          <iframe
            src={project.brochureUrl.replace("/view", "/preview")}
            title={`${project.name} Brochure`}
            className="h-full w-full flex-1 border-0"
            allow="autoplay; encrypted-media"
          />
        </div>
      )}
    </div>
  );
}
