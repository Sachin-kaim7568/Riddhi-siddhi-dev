import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { blogPosts } from "@/data/blogPosts";

// Number of cards shown per page. The pager only shows when there are more posts than this.
// To test the pager, set this to 1 (the 3 posts will be split into 3 pages).
const POSTS_PER_PAGE = 5;

// All articles come from src/data/blogPosts.ts. Add a new post there; nothing needs to change here.

type Props = {
  category: string;
  query: string;
};

const BlogGrid = ({ category, query }: Props) => {
  const [page, setPage] = useState(1);
  const topRef = useRef<HTMLDivElement>(null);

  // The post shown in the featured card is not repeated in this list
  const featured = blogPosts.find((p) => p.featured) ?? blogPosts[0];
  const pool = blogPosts.filter((p) => p !== featured);

  const q = query.trim().toLowerCase();

  const filtered = pool.filter((p) => {
    const inCategory = category === "all" || p.category === category;
    const haystack = `${p.category} ${p.title} ${p.date} ${p.readTime} ${p.excerpt}`.toLowerCase();
    return inCategory && haystack.includes(q);
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / POSTS_PER_PAGE));
  const current = Math.min(page, totalPages);
  const visible = filtered.slice((current - 1) * POSTS_PER_PAGE, current * POSTS_PER_PAGE);

  // Go back to page 1 when the category or search changes
  useEffect(() => {
    setPage(1);
  }, [category, query]);

  const goTo = (n: number) => {
    setPage(n);
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Hide the list completely if there is no post other than the featured one
  if (pool.length === 0) return null;

  return (
    <>
      <div ref={topRef} className="rsb-grid-anchor" />

      <div className="rsb-list">
        {visible.map((p) => (
          <article className="rsb-featured" key={p.slug}>
            <div className="rsb-thumb t1 rsb-post-thumb" style={{ padding: 0, overflow: "hidden" }}>
              <img className="rsb-post-img" src={p.image} alt={p.imageAlt} loading="lazy" />
            </div>

            <div className="rsb-featured-body">
              <span className="rsb-tag">{p.category}</span>
              <h2>{p.title}</h2>
              <div className="rsb-meta">
                <span>{p.date}</span>
                <span>•</span>
                <span>{p.readTime}</span>
              </div>
              <p>{p.excerpt}</p>
              <Link to={`/blogs/${p.slug}`} className="rsb-readmore">
                Read full article →
              </Link>
            </div>
          </article>
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="rsb-empty">No articles found. Try a different search or category.</p>
      )}

      {totalPages > 1 && (
        <nav className="rsb-pager" aria-label="Blog pages">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              type="button"
              className={n === current ? "active" : ""}
              aria-label={`Page ${n}`}
              aria-current={n === current ? "page" : undefined}
              onClick={() => goTo(n)}
            >
              {n}
            </button>
          ))}
          {current < totalPages && (
            <button type="button" aria-label="Next page" onClick={() => goTo(current + 1)}>
              →
            </button>
          )}
        </nav>
      )}
    </>
  );
};

export default BlogGrid;