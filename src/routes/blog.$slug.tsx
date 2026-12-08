import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ChevronLeft, Clock } from "lucide-react";
import { getPost } from "@/data/blog";
import { SITE_URL, jsonLd } from "@/lib/seo";

export const Route = createFileRoute("/blog/$slug")({
  loader: ({ params }) => {
    const post = getPost(params.slug);
    if (!post) throw notFound();
    return { post };
  },
  head: ({ loaderData }) => {
    const post = loaderData?.post;
    if (!post) return { meta: [{ title: "Blog — SLV Group" }] };
    const url = `${SITE_URL}/blog/${post.slug}`;
    const image = `${SITE_URL}${post.image}`;
    const title = post.title.length <= 48 ? `${post.title} | SLV Group` : post.title;
    return {
      meta: [
        { title },
        { name: "description", content: post.description },
        // Drafts are only on preview builds; keep them out of search engines regardless
        ...(post.draft ? [{ name: "robots", content: "noindex, nofollow" }] : []),
        { property: "og:type", content: "article" },
        { property: "og:site_name", content: "SLV Group" },
        { property: "og:title", content: post.title },
        { property: "og:description", content: post.description },
        { property: "og:url", content: url },
        { property: "og:image", content: image },
        { property: "og:image:width", content: "1200" },
        { property: "og:image:height", content: "630" },
        { property: "article:published_time", content: post.published },
        { property: "article:modified_time", content: post.updated },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: post.title },
        { name: "twitter:description", content: post.description },
        { name: "twitter:image", content: image },
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
  component: BlogPostView,
  notFoundComponent: () => (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4">
      <h1 className="font-display text-3xl font-bold">Article not found</h1>
      <Link to="/blog" className="text-gold underline">
        Back to the blog
      </Link>
    </div>
  ),
});

const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

function BlogPostView() {
  const { post } = Route.useLoaderData();
  const url = `${SITE_URL}/blog/${post.slug}`;

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${url}#article`,
        headline: post.title,
        description: post.description,
        image: `${SITE_URL}${post.image}`,
        datePublished: post.published,
        dateModified: post.updated,
        mainEntityOfPage: url,
        author: { "@id": `${SITE_URL}/#organization` },
        publisher: { "@id": `${SITE_URL}/#organization` },
        inLanguage: "en-IN",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
          { "@type": "ListItem", position: 3, name: post.title, item: url },
        ],
      },
    ],
  };

  return (
    <article className="pt-28 pb-20 sm:pt-32">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(structuredData) }}
      />
      <div className="mx-auto max-w-3xl px-6">
        <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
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
                to="/blog"
                className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
              >
                <ChevronLeft className="h-3.5 w-3.5" /> Blog
              </Link>
            </li>
          </ol>
        </nav>

        {post.draft && (
          <p className="mt-6 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-700">
            Draft — visible on the preview site only. It will not appear on slvgroup.co.in until it
            is approved and published.
          </p>
        )}

        <h1 className="mt-6 font-display text-3xl font-bold leading-tight text-foreground sm:text-5xl">
          {post.title}
        </h1>
        <p className="mt-4 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          <span>SLV Group</span>
          <span aria-hidden>·</span>
          <time dateTime={post.updated}>Updated {formatDate(post.updated)}</time>
          <span aria-hidden>·</span>
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" /> {post.readMinutes} min read
          </span>
        </p>

        <img
          src={post.image}
          alt=""
          className="mt-8 aspect-[1200/630] w-full rounded-2xl object-cover"
        />

        <p className="mt-8 text-lg leading-relaxed text-foreground/90">{post.excerpt}</p>

        {post.sections.map((section) => (
          <section key={section.heading} className="mt-10">
            <h2 className="font-display text-2xl font-semibold text-foreground">
              {section.heading}
            </h2>
            {section.paragraphs?.map((para) => (
              <p key={para.slice(0, 40)} className="mt-4 leading-relaxed text-muted-foreground">
                {para}
              </p>
            ))}
            {section.bullets && (
              <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed text-muted-foreground marker:text-gold">
                {section.bullets.map((b) => (
                  <li key={b.slice(0, 40)}>{b}</li>
                ))}
              </ul>
            )}
          </section>
        ))}

        {post.related.length > 0 && (
          <aside className="mt-12 rounded-2xl bg-card p-6 neu-sm">
            <h2 className="font-display text-lg font-semibold text-foreground">
              Related on SLV Group
            </h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {post.related.map((r) => (
                <li key={r.to}>
                  <a
                    href={r.to}
                    className="inline-block rounded-full border border-gold/40 px-4 py-1.5 text-sm text-foreground hover:bg-gold/10 transition-colors"
                  >
                    {r.label}
                  </a>
                </li>
              ))}
            </ul>
          </aside>
        )}

        <div className="mt-10 flex flex-wrap gap-3">
          <Link
            to="/site-visit"
            className="rounded-xl bg-gradient-gold px-6 py-3 text-sm font-semibold text-gold-foreground"
          >
            Book a site visit
          </Link>
          <Link
            to="/blog"
            className="rounded-xl border border-border px-6 py-3 text-sm font-semibold text-foreground hover:bg-muted transition-colors"
          >
            More guides
          </Link>
        </div>
      </div>
    </article>
  );
}
