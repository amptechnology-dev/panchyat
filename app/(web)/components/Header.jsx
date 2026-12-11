"use client";
import "bootstrap/dist/css/bootstrap.min.css";
import "@fortawesome/fontawesome-free/css/all.min.css";
import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import GoogleTranslate from "./GoogleTranslate";
import { formDownloads } from "../data/formDownloads";

const navLinks = [
  { label: "Home", href: "/", icon: "fas fa-home" },
  { label: "About", href: "/About", icon: "fas fa-info-circle" },
  { label: "Services", href: "/service", icon: "fas fa-concierge-bell" },
  { label: "Team", href: "/Team", icon: "fas fa-users" },
];

// ===== EDIT THESE =====
const helplineNumber = "+91 86979 72001";
const helplineHours = "Mon – Sat, 10:00 AM – 5:00 PM";
const contactEmails = ["amptechnologyoffice@gmail.com"];
const contactPhone = "+91 86979 72001";

// TODO: replace with the real items from your old NavBar's Gallery dropdown
const galleryLinks = [
  { label: "Photo Gallery", href: "/gallery" },
  { label: "Video Gallery", href: "/video-gallery" },
];

// TODO: edit the labels, icons and links of the Citizen Corner dropdown
const citizenLinks = [
  { label: "Lodge a Complaint", href: "/complaint", icon: "fas fa-comment-dots" },
  { label: "Apply for Certificates", href: "/service", icon: "fas fa-certificate" },
  { label: "Government Schemes", href: "/schemes", icon: "fas fa-hand-holding-heart" },
  { label: "Notices & Circulars", href: "/notices", icon: "fas fa-bullhorn" },
  { label: "Right to Information", href: "/rti", icon: "fas fa-balance-scale" },
];

// The Local Business Directory button opens this page
const DIRECTORY_HREF = "/advertisements";

const Header = ({ data, links = {}, bg = "" }) => {
  const pathname = usePathname() || "/";
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [downloadsOpen, setDownloadsOpen] = useState(false);
  const [citizenOpen, setCitizenOpen] = useState(false);

  const isActive = (href) =>
    href === "/"
      ? pathname === "/"
      : pathname.toLowerCase().startsWith(href.toLowerCase());

  const resolveAssetSrc = (value) => {
    if (typeof value !== "string") return "";
    const cleaned = value.trim();
    if (!cleaned) return "";
    if (/^https?:\/\//i.test(cleaned)) return cleaned;
    return `${process.env.NEXT_PUBLIC_BACKPUBLIC}/${cleaned
      .replace(/^public\//, "")
      .replace(/^\/+/, "")}`;
  };

  const tel = (n) => `tel:${n.replace(/\s/g, "")}`;

  return (
    <header className="gh">
      {/* ===== Saffron utility bar: helpline + email ===== */}
      <div className="gh__top">
        <div className="gh__wrap gh__top-inner">
          <div className="gh__contact">
            <a href={tel(helplineNumber)}>
              <i className="fas fa-headset"></i>
              <span className="gh__label">Helpline:</span>
              <strong>{helplineNumber}</strong>
              <span className="gh__hours">({helplineHours})</span>
            </a>
            <span className="gh__divider" aria-hidden="true"></span>
            <a href={`mailto:${contactEmails[0]}`}>
              <i className="far fa-envelope"></i>
              <strong>{contactEmails[0]}</strong>
            </a>
          </div>

          <div className="gh__utils">
            <button
              type="button"
              aria-label="Toggle larger text"
              title="Toggle larger text"
              onClick={() => {
                const el = document.documentElement;
                el.style.fontSize = el.style.fontSize ? "" : "112.5%";
              }}
            >
              <i className="fas fa-universal-access"></i>
              <span>Accessibility</span>
            </button>
            <span className="gh__divider" aria-hidden="true"></span>
            <div className="gh__translate">
              <i className="fas fa-globe" aria-hidden="true"></i>
              <span>Select Language</span>
              <i className="fas fa-chevron-down" aria-hidden="true"></i>
              {/* Google's widget sits invisibly on top and receives the click */}
              <div className="gh__translate-widget">
                <GoogleTranslate />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ===== White band: brand + search + citizen corner + business directory ===== */}
      <div className="gh__main">
        <div className="gh__wrap gh__main-inner">
          <Link href="/" className="gh__brand">
            <img className="gh__emblem" src="/logo.jpg" alt="Logo" />
            <span className="gh__titles">
              <strong>{data?.name || "Panchayat"}</strong>
              <span>Official Information Center</span>
            </span>
          </Link>

          <div className="gh__tools">
            {/* ----- Citizen Corner dropdown ----- */}
            <div
              className="gh__drop gh__citizen"
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) setCitizenOpen(false);
              }}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  setCitizenOpen(false);
                  event.currentTarget.querySelector("button")?.focus();
                }
              }}
            >
              <button
                type="button"
                className="gh__citizen-btn"
                aria-expanded={citizenOpen}
                aria-controls="citizen-corner"
                onClick={() => setCitizenOpen((open) => !open)}
              >
                <i className="fas fa-user-friends" aria-hidden="true" />
                <span>Citizen Corner</span>
                <i className="fa fa-angle-down gh__caret" aria-hidden="true" />
              </button>
              <div
                id="citizen-corner"
                className={`gh__menu${citizenOpen ? " is-open" : ""}`}
              >
                <div className="gh__card">
                  {citizenLinks.map(({ label, href, icon }) => (
                    <Link
                      key={href}
                      href={href}
                      className="gh__item"
                      onClick={() => setCitizenOpen(false)}
                    >
                      <i className={icon} aria-hidden="true" />
                      {label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* ----- Local Business Directory (right of Citizen Corner) ----- */}
            <Link
              href={DIRECTORY_HREF}
              className={`gh__dir${isActive(DIRECTORY_HREF) ? " is-active" : ""}`}
            >
              <i className="fas fa-store" aria-hidden="true" />
              <span>Local Business Directory</span>
            </Link>

            <form
              className="gh__search"
              action="/search"
              method="get"
              role="search"
            >
              <input
                type="search"
                name="q"
                placeholder="Search services, notices, schemes…"
                aria-label="Search"
              />
              <button type="submit" aria-label="Search">
                <i className="fas fa-search"></i>
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* ===== Green navigation bar ===== */}
      <div className="gh__navbar">
        <nav className="gh__wrap gh__nav" aria-label="Main navigation">
          {navLinks.map(({ label, href, icon }) => (
            <Link
              key={href}
              href={href}
              className={`gh__link${isActive(href) ? " is-active" : ""}`}
            >
              <i className={icon}></i>
              <span>{label}</span>
            </Link>
          ))}

          <div className="gh__drop">
            <Link
              href="/contact"
              className={`gh__link${isActive("/contact") ? " is-active" : ""}`}
            >
              <i className="fas fa-phone-alt"></i>
              <span>Contact</span>
              <i className="fa fa-angle-down gh__caret"></i>
            </Link>
            <div className="gh__menu">
              <div className="gh__card">
                {contactEmails.map((email) => (
                  <a key={email} href={`mailto:${email}`} className="gh__item">
                    <i className="far fa-envelope"></i>
                    {email}
                  </a>
                ))}
                <a href={tel(contactPhone)} className="gh__item">
                  <i className="fa fa-phone"></i>
                  {contactPhone}
                </a>
              </div>
            </div>
          </div>

          <div className="gh__drop">
            <button
              type="button"
              className="gh__link"
              aria-expanded={galleryOpen}
              onClick={() => setGalleryOpen((o) => !o)}
            >
              <i className="fas fa-images"></i>
              <span>Gallery</span>
              <i className="fa fa-angle-down gh__caret"></i>
            </button>
            <div className={`gh__menu${galleryOpen ? " is-open" : ""}`}>
              <div className="gh__card">
                {galleryLinks.map(({ label, href }) => (
                  <Link
                    key={href}
                    href={href}
                    className="gh__item"
                    onClick={() => setGalleryOpen(false)}
                  >
                    {label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
          <div className="gh__drop gh__downloads"
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setDownloadsOpen(false);
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                setDownloadsOpen(false);
                event.currentTarget.querySelector("button")?.focus();
              }
            }}>
            <button type="button" className="gh__link"
              aria-expanded={downloadsOpen} aria-controls="form-downloads"
              onClick={() => setDownloadsOpen((open) => !open)}>
              <i className="fas fa-file-download" aria-hidden="true" />
              <span>Form Downloads</span>
              <i className="fa fa-angle-down gh__caret" aria-hidden="true" />
            </button>
            <div id="form-downloads" className={`gh__menu${downloadsOpen ? " is-open" : ""}`}>
              <div className="gh__card">
                <p className="gh__download-note">Forms & certificates<br />Downloads will be available soon.</p>
                {formDownloads.map(({ label, file }) => (
                  <div key={file} className="gh__item" aria-disabled="true">
                    <i className="far fa-file-pdf" aria-hidden="true" />
                    <span>{label}</span>
                    <small className="gh__coming-soon">Coming soon</small>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </nav>
      </div>

      <style jsx global>{`
        @import url("https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;500;600;700&family=Noto+Serif:wght@600;700&display=swap");

        .gh {
          --saffron: #ff9933;
          --saffron-dark: #e07b00;
          --green: #138808;
          --green-dark: #0e6a06;
          --navy: #000080; /* Ashoka Chakra blue */
          --ink: #1c2540;
          position: sticky;
          top: 0;
          z-index: 40;
          font-family: "Noto Sans", "Segoe UI", Arial, sans-serif;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.18);
        }
        .gh a {
          text-decoration: none;
        }
        .gh__wrap {
          width: min(1320px, calc(100% - 32px));
          margin: 0 auto;
        }

        /* --- Saffron top bar --- */
        .gh__top {
          background: #b45309; /* deep saffron, so white text is readable */
          color: #fff;
          font-size: 0.75rem;
        }
        .gh__top-inner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          min-height: 32px;
        }
        .gh__contact,
        .gh__utils {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .gh__contact a,
        .gh__utils button {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: #fff;
          background: none;
          border: 0;
          padding: 0;
          font: inherit;
          cursor: pointer;
        }
        .gh__contact a:hover,
        .gh__utils button:hover {
          color: #fff;
          text-decoration: underline;
        }
        .gh__contact i,
        .gh__utils i {
          font-size: 0.8rem;
        }
        .gh__hours {
          opacity: 0.8;
        }
        .gh__divider {
          width: 1px;
          height: 14px;
          background: rgba(255, 255, 255, 0.5);
        }
        .gh__utils button:focus-visible {
          outline-color: #fff;
        }

        /* --- Language picker: rounded glass pill --- */
        .gh__translate {
          display: flex;
          align-items: center;
          gap: 7px;
          height: 26px;
          margin: 3px 0;
          padding: 0 12px;
          border: 1px solid rgba(255, 255, 255, 0.55);
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.14);
          transition: background 0.2s ease, border-color 0.2s ease;
        }
        .gh__translate:hover,
        .gh__translate:focus-within {
          background: rgba(255, 255, 255, 0.26);
          border-color: #fff;
        }
        .gh__translate {
          position: relative;
          overflow: hidden;
          color: #fff;
          font-weight: 600;
          white-space: nowrap;
          cursor: pointer;
        }
        .gh__translate .fa-chevron-down {
          font-size: 0.6rem;
        }
        .gh__translate-widget {
          position: absolute;
          inset: 0;
          opacity: 0;
        }
        /* stretch whatever Google renders across the whole pill */
        .gh__translate-widget div,
        .gh__translate-widget a,
        .gh__translate-widget select {
          display: block !important;
          width: 100% !important;
          height: 100% !important;
          margin: 0 !important;
          padding: 0 !important;
          border: 0 !important;
          overflow: hidden;
          cursor: pointer;
        }

        /* --- White middle band --- */
        .gh__main {
          background: #fff;
          border-bottom: 1px solid #e3e6ee;
        }
        .gh__main-inner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
          padding: 8px 0;
        }
        .gh__brand {
          display: flex;
          align-items: center;
          gap: 12px;
          color: var(--navy);
          flex-shrink: 0;
        }
        .gh__emblem {
          height: 48px;
          width: auto;
          object-fit: contain;
        }
        .gh__titles {
          display: flex;
          flex-direction: column;
          line-height: 1.2;
        }
        .gh__titles strong {
          font-family: "Noto Serif", Georgia, serif;
          font-size: 1.2rem;
          font-weight: 700;
          color: var(--navy);
          letter-spacing: 0.01em;
        }
        .gh__titles span {
          font-size: 0.72rem;
          font-weight: 500;
          color: #4a5370;
          letter-spacing: 0.04em;
        }

        /* --- Search + Citizen Corner + Business Directory group --- */
        .gh__tools {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-right: 24px; /* shifts the whole group in from the right edge */
        }
        /* the search box comes first (left), the two buttons follow on its right */
        .gh__search { order: -1; }
        .gh__citizen-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          height: 38px;
          padding: 0 16px;
          border: 1px solid var(--navy);
          border-radius: 4px;
          background: #fff;
          color: var(--navy);
          font-family: inherit;
          font-size: 0.8rem;
          font-weight: 700;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          white-space: nowrap;
          cursor: pointer;
          transition: background 0.2s ease, color 0.2s ease;
        }
        .gh__citizen-btn:hover,
        .gh__citizen:focus-within .gh__citizen-btn,
        .gh__citizen-btn[aria-expanded="true"] {
          background: var(--navy);
          color: #fff;
        }
        .gh__citizen-btn:focus-visible {
          outline: 2px solid var(--saffron);
          outline-offset: 2px;
        }
        /* open under the button, aligned to its right edge */
        .gh__citizen .gh__menu {
          left: auto;
          right: 0;
          transform: translateY(6px);
          min-width: 250px;
        }
        .gh__citizen:hover .gh__menu,
        .gh__citizen:focus-within .gh__menu,
        .gh__citizen .gh__menu.is-open {
          transform: translateY(0);
        }

        /* Local Business Directory button */
        .gh__dir {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          height: 38px;
          padding: 0 16px;
          border: 1px solid #e65100;
          border-radius: 4px;
          background: #e65100;
          color: #fff;
          font-family: inherit;
          font-size: 0.8rem;
          font-weight: 700;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          white-space: nowrap;
          cursor: pointer;
          transition: background 0.2s ease, border-color 0.2s ease;
        }
        .gh__dir:hover,
        .gh__dir.is-active {
          background: #b84000;
          border-color: #b84000;
          color: #fff;
        }
        .gh__dir:focus-visible {
          outline: 2px solid var(--navy);
          outline-offset: 2px;
        }

        .gh__search {
          display: flex;
          align-items: center;
          width: min(360px, 100%);
          height: 38px;
          border: 1px solid #b8bfd3;
          border-radius: 4px;
          background: #f7f8fc;
          overflow: hidden;
          transition:
            border-color 0.2s ease,
            box-shadow 0.2s ease;
        }
        .gh__search:focus-within {
          border-color: var(--navy);
          box-shadow: 0 0 0 3px rgba(0, 0, 128, 0.12);
        }
        .gh__search input {
          flex: 1;
          min-width: 0;
          height: 100%;
          padding: 0 12px;
          background: transparent;
          border: 0;
          outline: 0;
          color: var(--ink);
          font-family: inherit;
          font-size: 0.85rem;
        }
        .gh__search input::placeholder {
          color: #6b7390;
        }
        .gh__search button {
          height: 100%;
          width: 44px;
          border: 0;
          background: var(--navy);
          color: #fff;
          font-size: 0.9rem;
          cursor: pointer;
          transition: background 0.2s ease;
        }
        .gh__search button:hover {
          background: #0a0a5c;
        }

        /* --- Green nav bar --- */
        .gh__navbar {
          background: var(--green);
          border-top: 3px solid #fff; /* white stripe of the tricolor */
        }
        .gh__nav {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          gap: 0 4px;
        }
        .gh__link {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 9px 18px;
          background: none;
          border: 0;
          border-bottom: 3px solid transparent;
          color: #fff;
          font-family: inherit;
          font-size: 0.8rem;
          font-weight: 600;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          cursor: pointer;
          transition:
            background 0.2s ease,
            border-color 0.2s ease;
        }
        .gh__link i:first-child {
          font-size: 0.95rem;
        }
        .gh__caret {
          font-size: 0.8rem;
          opacity: 0.85;
        }
        .gh__link:hover {
          color: #fff;
          background: var(--green-dark);
        }
        .gh__link.is-active {
          color: #fff;
          background: var(--green-dark);
          border-bottom-color: var(--saffron);
        }
        .gh__link:focus-visible,
        .gh__item:focus-visible,
        .gh__utils button:focus-visible {
          outline: 2px solid var(--navy);
          outline-offset: 2px;
        }

        /* --- Dropdowns --- */
        .gh__drop {
          position: relative;
        }
        .gh__menu {
          position: absolute;
          top: 100%;
          left: 50%;
          min-width: 240px;
          opacity: 0;
          visibility: hidden;
          transform: translate(-50%, 6px);
          transition: all 0.2s ease;
          z-index: 60;
        }
        .gh__drop:hover .gh__menu,
        .gh__drop:focus-within .gh__menu,
        .gh__menu.is-open {
          opacity: 1;
          visibility: visible;
          transform: translate(-50%, 0);
        }
        .gh__card {
          background: #fff;
          border-top: 3px solid var(--saffron);
          border-radius: 0 0 6px 6px;
          padding: 6px;
          box-shadow: 0 12px 28px rgba(0, 0, 0, 0.22);
        }
        .gh__item {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 8px 12px;
          border-radius: 4px;
          color: var(--ink);
          font-size: 0.8rem;
          font-weight: 500;
          white-space: nowrap;
        }
        .gh__item i {
          color: var(--saffron-dark);
          width: 14px;
          text-align: center;
        }
        .gh__item:hover {
          background: #fff4e5;
          color: var(--saffron-dark);
        }

        /* --- Responsive --- */
        .gh__downloads .gh__menu { left: auto; right: 0; transform: translateY(6px); width: min(330px, 92vw); }
        .gh__downloads:hover .gh__menu:not(.is-open),
        .gh__downloads:focus-within .gh__menu:not(.is-open) { opacity: 0; visibility: hidden; }
        .gh__downloads .gh__menu.is-open { transform: translateY(0); }
        .gh__downloads .gh__item { white-space: normal; }
        .gh__downloads .gh__item[aria-disabled="true"] { cursor: default; }
        .gh__coming-soon { margin-left: auto; flex-shrink: 0; font-size: .62rem; color: #7c6870; }
        .gh__download-note { margin: 0 6px 5px; padding: 10px 6px; border-bottom: 1px solid #eee; font-size: .72rem; color: #64152a; line-height: 1.5; }
        @media (max-width: 1250px) {
          .gh__search { width: min(260px, 100%); }
          .gh__tools { gap: 10px; margin-right: 0; }
        }
        @media (max-width: 900px) {
          .gh__hours,
          .gh__utils button span {
            display: none;
          }
          .gh__main-inner {
            flex-wrap: wrap;
            gap: 8px;
          }
          .gh__tools {
            flex-wrap: wrap;
            width: 100%;
            order: 3;
            margin-right: 0;
          }
          /* search takes the first full row, the two buttons sit below it */
          .gh__search {
            flex: 1 1 100%;
            width: auto;
          }
          .gh__nav {
            justify-content: flex-start;
          }
        }
        @media (max-width: 600px) {
          .gh__label {
            display: none;
          }
          .gh__top-inner {
            flex-wrap: wrap;
            padding: 4px 0;
          }
          .gh__emblem {
            height: 40px;
          }
          .gh__titles strong {
            font-size: 1rem;
          }
          .gh__link {
            padding: 8px 10px;
            font-size: 0.72rem;
          }
          .gh__citizen-btn,
          .gh__dir {
            padding: 0 10px;
            font-size: 0.7rem;
          }
        }
      `}</style>
    </header>
  );
};

export default Header;