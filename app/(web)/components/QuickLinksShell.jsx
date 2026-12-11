"use client";

import { useEffect, useRef, useState } from "react";

// ===== QUICK LINKS: EDIT THESE (hrefs are placeholders, use your real routes) =====
const LINKS = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/About" },
  { label: "All Services", href: "/service" },
  { label: "Birth Certificate", href: "/service/birth-certificate" },
  { label: "Death Certificate", href: "/service/death-certificate" },
  { label: "Residential Certificate", href: "/service/residential-certificate" },
  { label: "Income Certificate", href: "/service/income-certificate" },
  { label: "Caste Certificate", href: "/service/caste-certificate" },
  { label: "Trade Licence", href: "/service/trade-licence" },
  { label: "Property Tax", href: "/service/property-tax" },
  { label: "Water Connection", href: "/service/water-connection" },
  { label: "Notices", href: "/notices" },
  { label: "Notifications", href: "/notifications" },
  { label: "Tenders", href: "/tenders" },
  { label: "Schemes", href: "/schemes" },
  { label: "Projects & Activities", href: "/projects" },
  { label: "Our Team", href: "/team" },
  { label: "Chairman's Desk", href: "/chairman" },
  { label: "Gallery", href: "/gallery" },
  { label: "Videos", href: "/videos" },
  { label: "Grievance / Complaint", href: "/grievance" },
  { label: "RTI Information", href: "/rti" },
  { label: "Gram Sabha", href: "/gram-sabha" },
  { label: "Contact Us", href: "/contact" },
];

const isExternal = (href) => /^https?:\/\//i.test(href);

const css = `
.ql-shell { display: flex; align-items: flex-start; width: 100%; }
.ql-main { flex: 1 1 0; min-width: 0; }

.ql {
  flex: 0 0 230px;
  position: sticky;
  top: var(--ql-top, 0px);
  z-index: 20;
  display: flex;
  flex-direction: column;
  height: calc(100vh - var(--ql-top, 0px));
  background: #fff;
  border-left: 1px solid #e8d5da;
}
.ql__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 18px;
  background: #fff;
  border-bottom: 3px solid #e65100;
  color: #640d24;
  font-family: "Anton", "Impact", sans-serif;
  font-size: 1.25rem;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}
.ql__x { display: none; border: 0; background: #640d24; color: #fff; width: 32px; height: 32px; font-size: 1.3rem; line-height: 1; cursor: pointer; }

.ql__view {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  scrollbar-color: #640d24 #f7edef;
}
.ql__view::-webkit-scrollbar { width: 8px; }
.ql__view::-webkit-scrollbar-track { background: #f7edef; }
.ql__view::-webkit-scrollbar-thumb { background: #640d24; }
.ql__track { margin: 0; padding: 0; list-style: none; }

.ql__link {
  display: block;
  padding: 7px 18px;
  border-left: 4px solid transparent;
  border-bottom: 1px solid #f0e2e6;
  color: #0b3d91;
  font-size: 0.88rem;
  font-weight: 600;
  text-decoration: none;
  transition: background 0.2s ease, border-color 0.2s ease, color 0.2s ease;
}
.ql__link:hover, .ql__link:focus-visible { background: #fff6ec; border-left-color: #e65100; color: #082c6b; text-decoration: underline; outline: none; }

.ql__search { padding: 10px 14px; background: #fff; border-bottom: 1px solid #f0e2e6; }
.ql__input {
  width: 100%;
  box-sizing: border-box;
  padding: 9px 12px;
  border: 1.5px solid #d8b6c0;
  border-radius: 6px;
  background: #fcf6f8;
  color: #640d24;
  font: inherit;
  font-size: 0.85rem;
  outline: none;
  transition: border-color 0.2s ease, background 0.2s ease;
}
.ql__input::placeholder { color: #865363; }
.ql__input:focus { border-color: #e65100; background: #fff; }
.ql__empty { padding: 16px 18px; color: #79505d; font-size: 0.85rem; }

.ql__fab, .ql__backdrop { display: none; }

@media (max-width: 1100px) {
  .ql {
    position: fixed;
    top: 0;
    right: 0;
    z-index: 1001;
    width: min(280px, 84vw);
    height: 100vh;
    transform: translateX(100%);
    transition: transform 0.3s ease;
    box-shadow: -8px 0 24px rgba(100, 13, 36, 0.25);
  }
  .ql[data-open="true"] { transform: none; }
  .ql__x { display: block; }
  .ql__fab {
    position: fixed;
    top: 45%;
    right: 0;
    z-index: 999;
    display: block;
    padding: 12px 8px;
    border: 0;
    background: #640d24;
    color: #fff;
    font: inherit;
    font-size: 0.74rem;
    font-weight: 700;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    writing-mode: vertical-rl;
    cursor: pointer;
    box-shadow: -4px 6px 16px rgba(0, 0, 0, 0.25);
  }
  .ql__backdrop { position: fixed; inset: 0; z-index: 1000; display: block; background: rgba(100, 13, 36, 0.6); }
}

`;

export default function QuickLinksShell({ children }) {
  const [open, setOpen] = useState(false);
  const shellRef = useRef(null);
  const viewRef = useRef(null);
  const pausedRef = useRef(false);
  const [query, setQuery] = useState("");

  // Keep the rail directly under the sticky header
  useEffect(() => {
    const header = document.querySelector("header.gh");
    const shell = shellRef.current;
    if (!header || !shell) return;

    let raf = 0;
    const update = () => {
      raf = 0;
      const bottom = Math.max(0, Math.round(header.getBoundingClientRect().bottom));
      shell.style.setProperty("--ql-top", `${bottom}px`);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  // Search filter
  const q = query.trim().toLowerCase();
  const filtered = q ? LINKS.filter((l) => l.label.toLowerCase().includes(q)) : LINKS;

  // Auto scroll: slowly moves down, waits at the end, then jumps back to the top.
  // Stops while searching, hovering, touching or focusing a link.
  useEffect(() => {
    const el = viewRef.current;
    if (!el) return;
    el.scrollTop = 0;
    if (q) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const SPEED = 24; // pixels per second, change to go faster or slower
    const END_WAIT = 1500; // ms to wait at the bottom
    let raf = 0;
    let last = 0;
    let pos = 0;
    let wait = 0;

    const tick = (t) => {
      const dt = last ? Math.min(t - last, 64) : 0;
      last = t;
      const max = el.scrollHeight - el.clientHeight;

      if (pausedRef.current || max <= 0) {
        pos = el.scrollTop; // stay in sync if the user scrolled by hand
      } else if (wait > 0) {
        wait -= dt;
        if (wait <= 0 && pos >= max - 1) {
          pos = 0;
          el.scrollTop = 0;
        }
      } else {
        pos += (SPEED * dt) / 1000;
        if (pos >= max) {
          pos = max;
          wait = END_WAIT;
        }
        el.scrollTop = pos;
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [q]);



  return (
    <div className="ql-shell" ref={shellRef}>
      <style dangerouslySetInnerHTML={{ __html: css }} />

      <div className="ql-main">{children}</div>

      <button
        type="button"
        className="ql__fab"
        aria-expanded={open}
        aria-controls="quick-links"
        onClick={() => setOpen(true)}
      >
        Quick Links
      </button>
      {open && <div className="ql__backdrop" onClick={() => setOpen(false)} />}

      <aside id="quick-links" className="ql" data-open={open} aria-label="Quick links">
        <div className="ql__head">
          Quick Links
          <button type="button" className="ql__x" onClick={() => setOpen(false)} aria-label="Close quick links">
            &times;
          </button>
        </div>

        <div className="ql__search">
          <input
            type="search"
            className="ql__input"
            placeholder="Search links..."
            aria-label="Search quick links"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div
          className="ql__view"
          ref={viewRef}
          onMouseEnter={() => (pausedRef.current = true)}
          onMouseLeave={() => (pausedRef.current = false)}
          onFocus={() => (pausedRef.current = true)}
          onBlur={() => (pausedRef.current = false)}
          onTouchStart={() => (pausedRef.current = true)}
          onTouchEnd={() => setTimeout(() => (pausedRef.current = false), 2000)}
        >
          <ul className="ql__track">
            {filtered.length === 0 && <li className="ql__empty">No links found</li>}
            {filtered.map((l) => (
              <li key={l.label}>
                <a
                  href={l.href}
                  className="ql__link"
                  onClick={() => setOpen(false)}
                  {...(isExternal(l.href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
