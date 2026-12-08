import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Clock } from "lucide-react";
import { visiblePosts } from "@/data/blog";
import { SITE_URL, jsonLd } from "@/lib/seo";

const TITLE = "SLV Group Blog | Area Guides & Home-Buying Tips";
const DESCRIPTION =
  "Area guides for Vijayawada and Amaravati, RERA checks, NRI buying and practical home-buying advice from SLV Group.";

export const Route = createFileRoute("/blog/")({
  loader: () => ({ posts: visiblePosts() }),
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "SLV Group" },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: `${SITE_URL}/blog` },
      { property: "og:image", content: `${SITE_URL}/og/blog.jpg` },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESCRIPTION },
      { name: "twitter:image", content: `${SITE_URL}/og/blog.jpg` },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/blog` }],
  }),
  component: BlogIndex,
});

function BlogIndex() {
  const { posts } = Route.useLoaderData();
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Blog",
    "@id": `${SITE_URL}/blog#blog`,
    url: `${SITE_URL}/blog`,
    name: "SLV Group Blog",
    publisher: { "@id": `${SITE_URL}/#organization` },
    blogPost: posts.map((p) => ({
      "@type": "BlogPosting",
      headline: p.title,
      url: `${SITE_URL}/blog/${p.slug}`,
      datePublished: p.published,
      dateModified: p.updated,
    })),
  };

  return (
    <div className="pt-32 pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(structuredData) }}
      />
      <div className="mx-auto max-w-7xl px-6">
        <p className="section-label text-gold">Guides</p>
        <h1 className="mt-3 font-display text-4xl font-bold text-foreground sm:text-6xl">
          SLV Group Blog
        </h1>
        <p className="mt-4 max-w-2xl text-muted-foreground">
          Area guides for Vijayawada and the Amaravati region, and practical advice for buying your
          home — from checking RERA registration to buying from abroad.
        </p>

        {posts.length === 0 ? (
          <p className="mt-12 text-muted-foreground">New guides are on the way. Check back soon.</p>
        ) : (
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <Link
                key={post.slug}
                to="/blog/$slug"
                params={{ slug: post.slug }}
                className="group flex flex-col overflow-hidden rounded-2xl bg-card neu-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="aspect-[1200/630] overflow-hidden bg-black/20">
                  <img
                    src={post.image}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  {post.draft && (
                    <span className="mb-2 w-fit rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-600">
                      Draft — preview only
                    </span>
                  )}
                  <h2 className="font-display text-lg font-semibold text-foreground group-hover:text-gold transition-colors">
                    {post.title}
                  </h2>
                  <p className="mt-2 flex-1 text-sm text-muted-foreground">{post.excerpt}</p>
                  <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" /> {post.readMinutes} min read
                    </span>
                    <span className="flex items-center gap-1 font-semibold text-gold">
                      Read <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
