"use client";

import { useEffect, useMemo, useRef, useState } from "react";

const css = `
.bd { background: #fff6ec; padding: 36px 20px 64px; }
.bd__inner { max-width: 1240px; margin: 0 auto; }

/* ---------- search + category filters ---------- */
.bd__bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 18px; margin-bottom: 16px; }
.bd__search { position: relative; flex: 1 1 320px; max-width: 460px; }
.bd__search i { position: absolute; top: 50%; left: 16px; transform: translateY(-50%); color: #7c6870; pointer-events: none; }
.bd__search input { width: 100%; height: 46px; padding: 0 16px 0 44px; border: 1px solid #e6d3bd; border-radius: 999px; outline: 0; background: #fff; color: #1d1d1b; font: inherit; font-size: 0.92rem; transition: border-color 0.2s ease, box-shadow 0.2s ease; }
.bd__search input:focus { border-color: #e65100; box-shadow: 0 0 0 3px rgba(230, 81, 0, 0.15); }
.bd__count { color: #5c5c55; font-size: 0.85rem; font-weight: 600; }

.bd__chips { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 26px; }
.bd__chip { padding: 8px 16px; border: 1px solid #e6d3bd; border-radius: 999px; background: #fff; color: #640d24; font: inherit; font-size: 0.8rem; font-weight: 700; cursor: pointer; transition: background 0.2s ease, color 0.2s ease, border-color 0.2s ease; }
.bd__chip:hover { border-color: #e65100; color: #e65100; }
.bd__chip[aria-pressed="true"] { border-color: #e65100; background: #e65100; color: #fff; }
.bd__chip small { margin-left: 6px; font-weight: 600; opacity: 0.75; }
.bd__chip:focus-visible, .bd__btn:focus-visible, .bd__media:focus-visible { outline: 3px solid #ff9933; outline-offset: 3px; }

/* ---------- business cards ---------- */
.bd__grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 24px; }
.bd__card { display: flex; flex-direction: column; overflow: hidden; border-bottom: 4px solid #e65100; border-radius: 16px; background: #fff; box-shadow: 0 8px 22px rgba(100, 13, 36, 0.1); transition: transform 0.2s ease, box-shadow 0.2s ease; }
.bd__card:hover { transform: translateY(-4px); box-shadow: 0 14px 30px rgba(100, 13, 36, 0.16); }
.bd__card:nth-child(3n + 2) { border-bottom-color: #0b3d91; }
.bd__card:nth-child(3n) { border-bottom-color: #800020; }

.bd__media { position: relative; display: block; width: 100%; aspect-ratio: 16 / 10; padding: 0; overflow: hidden; border: 0; background: #eee5da; cursor: pointer; }
.bd__media img { display: block; width: 100%; height: 100%; object-fit: cover; transition: transform 0.4s ease; }
.bd__card:hover .bd__media img { transform: scale(1.05); }
.bd__ph { position: absolute; inset: 0; display: grid; place-items: center; background: linear-gradient(135deg, #fbe9d3, #f3d3ad); color: #c58a57; font-size: 2.6rem; }
.bd__badge { position: absolute; top: 12px; left: 12px; padding: 4px 12px; border-radius: 999px; background: #640d24; color: #fff; font-size: 0.66rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; }

.bd__body { display: flex; flex: 1; flex-direction: column; gap: 10px; padding: 16px 18px 18px; }
.bd__name { margin: 0; color: #640d24; font-size: 1.1rem; font-weight: 700; line-height: 1.3; }
.bd__about { display: -webkit-box; margin: 0; overflow: hidden; color: #5c5c55; font-size: 0.88rem; line-height: 1.6; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
.bd__info { display: flex; flex-direction: column; gap: 6px; margin: 0; padding: 0; list-style: none; color: #3b3b36; font-size: 0.82rem; }
.bd__info li { display: flex; align-items: flex-start; gap: 10px; line-height: 1.5; }
.bd__info i { width: 14px; margin-top: 4px; color: #e65100; text-align: center; }
.bd__actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: auto; padding-top: 6px; }
.bd__btn { display: inline-flex; align-items: center; justify-content: center; gap: 7px; padding: 9px 16px; border: 2px solid #e65100; border-radius: 999px; background: #fff; color: #e65100; font: inherit; font-size: 0.72rem; font-weight: 700; letter-spacing: 0.06em; text-decoration: none; text-transform: uppercase; cursor: pointer; transition: background 0.2s ease, color 0.2s ease, border-color 0.2s ease; }
.bd__btn:hover { background: #e65100; color: #fff; }
.bd__btn--solid { background: #e65100; color: #fff; }
.bd__btn--solid:hover { border-color: #800020; background: #800020; }

.bd__empty { padding: 48px 16px; border: 2px dashed #e6d3bd; border-radius: 16px; background: #fff; color: #5c5c55; text-align: center; }
.bd__empty i { display: block; margin-bottom: 10px; color: #c58a57; font-size: 2rem; }

/* ---------- details popup ---------- */
.bd__dialog { margin: auto; padding: 0; overflow: visible; max-width: none; max-height: none; border: 0; background: transparent; }
.bd__dialog::backdrop { background: rgba(0, 0, 0, 0.7); backdrop-filter: blur(3px); }
body:has(.bd__dialog[open]) { overflow: hidden; }
.bd__mbox { width: min(900px, calc(100vw - 32px)); max-height: calc(100vh - 32px); overflow: auto; border-top: 5px solid #e65100; border-radius: 16px; background: #fff; box-shadow: 0 30px 70px rgba(0, 0, 0, 0.5); animation: bd-pop 0.25s ease; }
.bd__mhead { display: flex; align-items: flex-start; gap: 14px; padding: 18px 22px 0; }
.bd__mhead > div { flex: 1; min-width: 0; }
.bd__mhead h2 { margin: 0; color: #640d24; font-size: 1.4rem; }
.bd__mcat { display: inline-block; margin-top: 6px; padding: 3px 12px; border-radius: 999px; background: #fff6ec; color: #e65100; font-size: 0.68rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; }
.bd__mclose { flex: none; width: 36px; height: 36px; border: 0; border-radius: 50%; background: #fff6ec; color: #1d1d1b; font-size: 1.4rem; line-height: 1; cursor: pointer; transition: background 0.2s ease, color 0.2s ease; }
.bd__mclose:hover { background: #e65100; color: #fff; }
.bd__mbody { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 22px; padding: 16px 22px 22px; }
.bd__mimg { position: relative; aspect-ratio: 16 / 9; margin-bottom: 14px; overflow: hidden; border-radius: 12px; background: #eee5da; }
.bd__mimg img { display: block; width: 100%; height: 100%; object-fit: cover; }
.bd__mtext p { margin: 0 0 12px; line-height: 1.6; overflow-wrap: anywhere; }
.bd__mtext a { color: #0b3d91; }
.bd__map { width: 100%; height: 100%; min-height: 300px; border: 0; border-radius: 12px; background: #eee5da; }
@keyframes bd-pop { from { opacity: 0; transform: scale(0.92); } }

@media (max-width: 700px) { .bd__mbody { grid-template-columns: minmax(0, 1fr); } }
@media (max-width: 520px) {
  .bd { padding: 28px 16px 48px; }
  .bd__grid { grid-template-columns: minmax(0, 1fr); }
}
@media (prefers-reduced-motion: reduce) { .bd__mbox { animation: none; } .bd__media img, .bd__card { transition: none; } }
`;

const telHref = (p) => `tel:${String(p).replace(/\s/g, "")}`;
const mapsHref = (b) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(b.mapQuery || b.address || b.name)}`;

// Business photo; if there is none (or the file is missing) a store icon is shown instead
function BizImage({ src, alt }) {
  const [broken, setBroken] = useState(false);
  if (!src || broken) {
    return (
      <span className="bd__ph" aria-hidden="true">
        <i className="fas fa-store"></i>
      </span>
    );
  }
  return <img src={src} alt={alt} loading="lazy" onError={() => setBroken(true)} />;
}

// Popup with all details and a map
function Details({ biz, onClose }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current.open) ref.current.showModal();
  }, []);

  const query = encodeURIComponent(biz.mapQuery || biz.address || biz.name);

  return (
    <dialog
      ref={ref}
      className="bd__dialog"
      aria-label={biz.name}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current.close()}
    >
      <div className="bd__mbox">
        <div className="bd__mhead">
          <div>
            <h2>{biz.name}</h2>
            {biz.category && <span className="bd__mcat">{biz.category}</span>}
          </div>
          <button type="button" className="bd__mclose" onClick={() => ref.current.close()} aria-label="Close">
            &times;
          </button>
        </div>

        <div className="bd__mbody">
          <div className="bd__mtext">
            <div className="bd__mimg">
              <BizImage src={biz.image} alt={biz.name} />
            </div>
            {biz.about && <p>{biz.about}</p>}
            {biz.address && (
              <p>
                <strong>Address</strong>
                <br />
                {biz.address}
              </p>
            )}
            {biz.hours && (
              <p>
                <strong>Opening hours</strong>
                <br />
                {biz.hours}
              </p>
            )}
            {biz.phone && (
              <p>
                <strong>Phone</strong>
                <br />
                <a href={telHref(biz.phone)}>{biz.phone}</a>
              </p>
            )}
            {biz.email && (
              <p>
                <strong>Email</strong>
                <br />
                <a href={`mailto:${biz.email}`}>{biz.email}</a>
              </p>
            )}
            {biz.website && (
              <p>
                <a href={biz.website} target="_blank" rel="noopener noreferrer">
                  Visit website
                </a>
              </p>
            )}
            <p>
              <a href={mapsHref(biz)} target="_blank" rel="noopener noreferrer">
                Open in Google Maps
              </a>
            </p>
          </div>

          <iframe
            className="bd__map"
            title={`Map showing ${biz.name}`}
            src={`https://maps.google.com/maps?q=${query}&z=15&output=embed`}
            loading="lazy"
          />
        </div>
      </div>
    </dialog>
  );
}

export default function BusinessDirectory({ businesses = [] }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const [open, setOpen] = useState(null);

  // category buttons with counts
  const categories = useMemo(() => {
    const m = new Map();
    businesses.forEach((b) => {
      const c = b.category || "Other";
      m.set(c, (m.get(c) || 0) + 1);
    });
    return [...m.entries()];
  }, [businesses]);

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    return businesses.filter((b) => {
      const inCat = cat === "All" || (b.category || "Other") === cat;
      if (!inCat) return false;
      if (!term) return true;
      return [b.name, b.category, b.address, b.about].filter(Boolean).join(" ").toLowerCase().includes(term);
    });
  }, [businesses, q, cat]);

  return (
    <section className="bd" aria-label="Local business directory">
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="bd__inner">
        <div className="bd__bar">
          <label className="bd__search">
            <i className="fas fa-search" aria-hidden="true"></i>
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search shops, services, places…"
              aria-label="Search businesses"
            />
          </label>
          <span className="bd__count" aria-live="polite">
            Showing {list.length} of {businesses.length} businesses
          </span>
        </div>

        <div className="bd__chips" role="group" aria-label="Filter by category">
          <button type="button" className="bd__chip" aria-pressed={cat === "All"} onClick={() => setCat("All")}>
            All<small>{businesses.length}</small>
          </button>
          {categories.map(([name, count]) => (
            <button
              key={name}
              type="button"
              className="bd__chip"
              aria-pressed={cat === name}
              onClick={() => setCat(name)}
            >
              {name}
              <small>{count}</small>
            </button>
          ))}
        </div>

        {list.length === 0 ? (
          <div className="bd__empty">
            <i className="fas fa-store-slash" aria-hidden="true"></i>
            No businesses found. Try a different search or category.
          </div>
        ) : (
          <div className="bd__grid">
            {list.map((b, i) => (
              <article key={`${b.name}-${i}`} className="bd__card">
                <button
                  type="button"
                  className="bd__media"
                  onClick={() => setOpen(b)}
                  aria-label={`View details of ${b.name}`}
                >
                  <BizImage src={b.image} alt="" />
                  {b.category && <span className="bd__badge">{b.category}</span>}
                </button>

                <div className="bd__body">
                  <h3 className="bd__name">{b.name}</h3>
                  {b.about && <p className="bd__about">{b.about}</p>}

                  <ul className="bd__info">
                    {b.address && (
                      <li>
                        <i className="fas fa-map-marker-alt" aria-hidden="true"></i>
                        <span>{b.address}</span>
                      </li>
                    )}
                    {b.hours && (
                      <li>
                        <i className="far fa-clock" aria-hidden="true"></i>
                        <span>{b.hours}</span>
                      </li>
                    )}
                    {b.phone && (
                      <li>
                        <i className="fas fa-phone-alt" aria-hidden="true"></i>
                        <span>{b.phone}</span>
                      </li>
                    )}
                  </ul>

                  <div className="bd__actions">
                    {b.phone && (
                      <a className="bd__btn bd__btn--solid" href={telHref(b.phone)}>
                        <i className="fas fa-phone-alt" aria-hidden="true"></i> Call
                      </a>
                    )}
                    <a className="bd__btn" href={mapsHref(b)} target="_blank" rel="noopener noreferrer">
                      <i className="fas fa-directions" aria-hidden="true"></i> Directions
                    </a>
                    <button type="button" className="bd__btn" onClick={() => setOpen(b)}>
                      Details
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {open && <Details biz={open} onClose={() => setOpen(null)} />}
    </section>
  );
}