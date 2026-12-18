import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, BookOpen, Search } from "lucide-react";
import { Meta } from "../components/Meta";
import { Command } from "../components/Command";
import { DOC_GUIDES } from "../docs-content";

export default function Docs() {
  const { slug } = useParams<{ slug?: string }>();
  const [query, setQuery] = useState("");

  const filteredGuides = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return DOC_GUIDES;
    return DOC_GUIDES.filter(
      (g) =>
        g.title.toLowerCase().includes(q) ||
        g.summary.toLowerCase().includes(q) ||
        g.sections.some(
          (s) =>
            s.heading.toLowerCase().includes(q) ||
            s.paragraphs.some((p) => p.toLowerCase().includes(q)),
        ),
    );
  }, [query]);

  const currentIdx = slug
    ? DOC_GUIDES.findIndex((g) => g.slug === slug)
    : 0;
  const activeGuide =
    currentIdx >= 0 ? DOC_GUIDES[currentIdx] : DOC_GUIDES[0];
  const prevGuide = currentIdx > 0 ? DOC_GUIDES[currentIdx - 1] : null;
  const nextGuide =
    currentIdx >= 0 && currentIdx < DOC_GUIDES.length - 1
      ? DOC_GUIDES[currentIdx + 1]
      : null;

  return (
    <div className="container" style={{ paddingTop: "42px" }}>
      <Meta
        title={`${activeGuide.title} — SS Retro Bot Docs`}
        description={activeGuide.summary}
      />

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(240px, 280px) 1fr",
          gap: "32px",
          alignItems: "start",
        }}
        className="docs-grid"
      >
        {/* Sidebar */}
        <aside className="panel" style={{ padding: "18px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              marginBottom: "14px",
              fontWeight: 700,
              fontSize: "14px",
            }}
          >
            <BookOpen size={16} style={{ color: "var(--accent)" }} />
            <span>Documentation</span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "8px 10px",
              borderRadius: "10px",
              border: "1px solid var(--line)",
              background: "var(--bg)",
              marginBottom: "14px",
            }}
          >
            <Search size={14} className="muted" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter guides..."
              aria-label="Filter documentation guides"
              style={{
                width: "100%",
                background: "transparent",
                border: 0,
                outline: "none",
                color: "var(--text)",
                fontSize: "13px",
              }}
            />
          </div>

          <nav style={{ display: "grid", gap: "4px" }}>
            {filteredGuides.map((g) => {
              const isActive = g.slug === activeGuide.slug;
              return (
                <Link
                  key={g.slug}
                  to={`/docs/${g.slug}`}
                  style={{
                    padding: "9px 12px",
                    borderRadius: "10px",
                    fontSize: "13px",
                    fontWeight: isActive ? 700 : 500,
                    background: isActive
                      ? "color-mix(in srgb, var(--accent) 16%, transparent)"
                      : "transparent",
                    color: isActive ? "var(--accent)" : "var(--muted)",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span>{g.title}</span>
                  <span style={{ fontSize: "11px", opacity: 0.75 }}>{g.badge}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <article className="panel" style={{ padding: "32px" }}>
          <span className="eyebrow">{activeGuide.badge} Guide</span>
          <h1 style={{ fontSize: "clamp(28px, 4vw, 40px)", marginBottom: "12px" }}>
            {activeGuide.title}
          </h1>
          <p className="muted" style={{ fontSize: "16px", marginBottom: "28px" }}>
            {activeGuide.summary}
          </p>

          <div style={{ display: "grid", gap: "28px" }}>
            {activeGuide.sections.map((sec) => (
              <section key={sec.id} id={sec.id}>
                <h2 style={{ fontSize: "22px", marginBottom: "10px" }}>
                  {sec.heading}
                </h2>
                {sec.paragraphs.map((p, i) => (
                  <p
                    key={i}
                    className="muted"
                    style={{ fontSize: "15px", marginBottom: "12px" }}
                  >
                    {p}
                  </p>
                ))}
                {sec.bullets && (
                  <ul
                    className="muted"
                    style={{
                      paddingLeft: "20px",
                      margin: "0 0 14px",
                      fontSize: "14px",
                      lineHeight: 1.8,
                    }}
                  >
                    {sec.bullets.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                )}
                {sec.code && <Command code={sec.code} />}
              </section>
            ))}
          </div>

          {/* Prev / Next Navigation */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: "12px",
              marginTop: "36px",
              paddingTop: "20px",
              borderTop: "1px solid var(--line)",
              flexWrap: "wrap",
            }}
          >
            {prevGuide ? (
              <Link to={`/docs/${prevGuide.slug}`} className="btn-secondary">
                <ArrowLeft size={15} />
                <span>{prevGuide.title}</span>
              </Link>
            ) : (
              <span />
            )}
            {nextGuide && (
              <Link to={`/docs/${nextGuide.slug}`} className="btn-secondary">
                <span>{nextGuide.title}</span>
                <ArrowRight size={15} />
              </Link>
            )}
          </div>
        </article>
      </div>
    </div>
  );
}
