import { Component, Suspense, lazy, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Link, NavLink, Route, Routes, useLocation } from "react-router-dom";
import { AudioLines, Github, Menu, Moon, Sun, X } from "lucide-react";
import { LazyMotion, domAnimation, m } from "motion/react";
import { REPO, TELEGRAM_BOT } from "./config";
import Home from "./pages/Home";
import {
  isIndiaDaytime,
  millisecondsUntilIndiaThemeChange,
} from "./theme-schedule";

const Downloads = lazy(() => import("./pages/Downloads"));
const Docs = lazy(() => import("./pages/Docs"));
const Info = lazy(() => import("./pages/Info"));

function Brand() {
  return (
    <span className="brand">
      <span className="brand-mark" aria-hidden="true">
        <AudioLines size={20} />
      </span>
      SS Retro Bot<span className="brand-dot">.</span>
    </span>
  );
}

export function External({
  href,
  children,
  className,
  ariaLabel,
}: {
  href: string;
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
}) {
  return (
    <a
      href={href}
      aria-label={ariaLabel}
      className={className}
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
    </a>
  );
}

export class ErrorBoundary extends Component<
  { children: ReactNode },
  { error: boolean }
> {
  state = { error: false };

  static getDerivedStateFromError() {
    return { error: true };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="container" style={{ padding: "80px 28px" }}>
          <h1>Something went wrong</h1>
          <p className="muted" style={{ marginTop: "12px" }}>
            Please refresh the page or return to the home page.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

function NotFound() {
  return (
    <div className="container" style={{ padding: "80px 28px" }}>
      <span className="eyebrow">404</span>
      <h1 style={{ fontSize: "42px", marginBottom: "14px" }}>Page not found</h1>
      <p className="muted" style={{ marginBottom: "24px" }}>
        The route you requested does not exist on this site.
      </p>
      <Link to="/" className="btn-primary">
        Return Home
      </Link>
    </div>
  );
}

export default function App() {
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    if (typeof document !== "undefined") {
      const current = document.documentElement.dataset.theme;
      if (current === "light" || current === "dark") return current;
    }
    return isIndiaDaytime() ? "light" : "dark";
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === "light" ? "#f6f5f1" : "#111113");
  }, [theme]);

  useEffect(() => {
    const ms = millisecondsUntilIndiaThemeChange();
    const timer = window.setTimeout(() => {
      try {
        if (!localStorage.getItem("ss-retro-theme")) {
          setTheme(isIndiaDaytime() ? "light" : "dark");
        }
      } catch {
        setTheme(isIndiaDaytime() ? "light" : "dark");
      }
    }, ms);
    return () => window.clearTimeout(timer);
  }, [theme]);

  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pathname]);

  function toggleTheme() {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    try {
      localStorage.setItem("ss-retro-theme", next);
    } catch {
      /* Storage optional */
    }
  }

  return (
    <LazyMotion features={domAnimation}>
      <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
        <header className="site-header">
          <div className="container header-inner">
            <Link to="/" aria-label="SS Retro Bot Home">
              <Brand />
            </Link>

            <nav className="nav-links" aria-label="Primary navigation">
              <NavLink to="/download">Self-Host</NavLink>
              <NavLink to="/docs">Docs</NavLink>
              <NavLink to="/changelog">Changelog</NavLink>
              <NavLink to="/security">Security</NavLink>
              <NavLink to="/contact">Contact</NavLink>
            </nav>

            <div className="header-actions">
              <External
                href={REPO}
                className="icon-btn"
                ariaLabel="SS Retro Bot on GitHub"
              >
                <Github size={17} />
              </External>
              <button
                type="button"
                className="icon-btn"
                onClick={toggleTheme}
                aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
              >
                {theme === "light" ? <Moon size={17} /> : <Sun size={17} />}
              </button>
              <button
                type="button"
                className="icon-btn mobile-toggle"
                onClick={() => setMenuOpen((o) => !o)}
                aria-label="Toggle menu"
                aria-expanded={menuOpen}
              >
                {menuOpen ? <X size={18} /> : <Menu size={18} />}
              </button>
            </div>
          </div>

          {menuOpen && (
            <div
              className="container"
              style={{
                paddingBottom: "18px",
                display: "grid",
                gap: "10px",
                borderTop: "1px solid var(--line)",
                paddingTop: "14px",
              }}
            >
              <Link to="/download">Self-Host &amp; Deploy</Link>
              <Link to="/docs">Documentation</Link>
              <Link to="/changelog">Changelog</Link>
              <Link to="/security">Security</Link>
              <Link to="/contact">Contact</Link>
            </div>
          )}
        </header>

        <main id="main" style={{ flex: 1 }}>
          <ErrorBoundary>
            <Suspense
              fallback={
                <div className="container" style={{ padding: "64px 28px" }}>
                  <p className="muted">Loading...</p>
                </div>
              }
            >
              <m.div
                key={pathname}
                initial={{ opacity: 0.92 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.16 }}
              >
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/download" element={<Downloads />} />
                  <Route path="/download/linux" element={<Downloads />} />
                  <Route path="/download/windows" element={<Downloads />} />
                  <Route path="/download/macos" element={<Downloads />} />
                  <Route path="/docs" element={<Docs />} />
                  <Route path="/docs/:slug" element={<Docs />} />
                  <Route path="/changelog" element={<Info />} />
                  <Route path="/security" element={<Info />} />
                  <Route path="/privacy" element={<Info />} />
                  <Route path="/terms" element={<Info />} />
                  <Route path="/contact" element={<Info />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </m.div>
            </Suspense>
          </ErrorBoundary>
        </main>

        <footer className="site-footer">
          <div
            className="container"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: "28px",
            }}
          >
            <div>
              <Brand />
              <p className="muted" style={{ fontSize: "13px", marginTop: "12px" }}>
                Multi-provider Telegram music discovery &amp; Rust Axum open web
                portal.
              </p>
            </div>

            <div>
              <strong style={{ fontSize: "13px" }}>Product</strong>
              <div
                className="muted"
                style={{
                  display: "grid",
                  gap: "8px",
                  marginTop: "12px",
                  fontSize: "13px",
                }}
              >
                <External href={TELEGRAM_BOT}>Open @ss_retro_bot</External>
                <Link to="/download">Self-Host &amp; Deploy</Link>
                <Link to="/changelog">Changelog</Link>
              </div>
            </div>

            <div>
              <strong style={{ fontSize: "13px" }}>Documentation</strong>
              <div
                className="muted"
                style={{
                  display: "grid",
                  gap: "8px",
                  marginTop: "12px",
                  fontSize: "13px",
                }}
              >
                <Link to="/docs/installation">Installation</Link>
                <Link to="/docs/commands">Bot Commands</Link>
                <Link to="/docs/rust-web">Rust Axum Server</Link>
                <Link to="/docs/troubleshooting">Troubleshooting</Link>
              </div>
            </div>

            <div>
              <strong style={{ fontSize: "13px" }}>Project</strong>
              <div
                className="muted"
                style={{
                  display: "grid",
                  gap: "8px",
                  marginTop: "12px",
                  fontSize: "13px",
                }}
              >
                <External href={REPO}>GitHub Repository</External>
                <Link to="/security">Security</Link>
                <Link to="/privacy">Privacy</Link>
                <Link to="/terms">Terms</Link>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </LazyMotion>
  );
}
