"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ADS } from "../data/ads"; // ads live in data/ads.js (shared with the View all page)

const css = `
.ad { background: #fff; padding: 28px 20px; }
.ad--cream { background: #fff6ec; }
.ad__inner { max-width: 1240px; margin: 0 auto; }

/* heading row with the View all button */
.ad__more { display: flex; justify-content: flex-end; margin-top: 16px; }
.ad__tag { color: #7c6870; font-size: 0.72rem; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; }
.ad__viewall { padding: 4px 0; border: 0; background: none; color: #e65100; font-size: 0.8rem; font-weight: 700; letter-spacing: 0.1em; text-decoration: none; text-transform: uppercase; transition: color 0.2s ease; }
.ad__viewall:hover { color: #800020; text-decoration: underline; text-underline-offset: 4px; }
.ad__viewall:focus-visible { outline: 3px solid #ff9933; outline-offset: 3px; }

.ad__grid { display: grid; gap: 16px; }
.ad__grid[data-count="1"] { grid-template-columns: minmax(0, 1fr); }
.ad__grid[data-count="2"] { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.ad__grid[data-count="3"] { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.ad__grid[data-count="4"] { grid-template-columns: repeat(4, minmax(0, 1fr)); }
.ad__grid[data-many="true"] { grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); }

.ad__card { position: relative; display: block; width: 100%; padding: 0; overflow: hidden; border: 1px solid #e6e1d8; border-radius: 0; background: #fff; font: inherit; cursor: pointer; }
.ad__card:hover { border-color: #e65100; }
.ad__grid[data-count="1"] .ad__card { aspect-ratio: 970 / 200; }
.ad__grid[data-count="2"] .ad__card { aspect-ratio: 2 / 1; }
.ad__grid[data-count="3"] .ad__card { aspect-ratio: 16 / 10; }
.ad__grid[data-count="4"] .ad__card, .ad__grid[data-many="true"] .ad__card { aspect-ratio: 4 / 3; }

.ad__img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; }
.ad__ph { position: absolute; inset: 0; display: grid; place-items: center; padding: 12px; background: #fff6ec; font-family: "Anton", "Impact", sans-serif; font-size: clamp(1.1rem, 2.2vw, 1.8rem); text-transform: uppercase; color: #b8b3a8; }
.ad__label { position: absolute; left: 10px; bottom: 10px; padding: 3px 10px; background: rgba(0,0,0,0.6); color: #fff; font-size: 0.68rem; font-weight: 700; }

.ad__modal { width: min(860px, calc(100% - 32px)); max-height: 90vh; margin: auto; padding: 0; overflow: auto; border: 0; border-top: 5px solid #e65100; border-radius: 16px; background: #fff; color: #1d1d1b; }
.ad__modal::backdrop { background: rgba(0,0,0,0.6); }
body:has(.ad__modal[open]) { overflow: hidden; }
.ad__head { display: flex; justify-content: space-between; align-items: start; gap: 16px; padding: 20px 24px 0; }
.ad__head h2 { margin: 0; font-size: 1.4rem; color: #640d24; }
.ad__close { flex: none; width: 36px; height: 36px; border: 0; border-radius: 50%; background: #fff6ec; font-size: 1.4rem; line-height: 1; cursor: pointer; }
.ad__body { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px; padding: 16px 24px 24px; }
.ad__body p { margin: 0 0 14px; line-height: 1.6; overflow-wrap: anywhere; }
.ad__body a { color: #0b3d91; }
.ad__map { width: 100%; height: 100%; min-height: 280px; border: 0; border-radius: 12px; background: #eee5da; }
@media (max-width: 1100px) { .ad__grid[data-count="4"] { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 700px) { .ad__body { grid-template-columns: minmax(0, 1fr); } }

/* image zoom card */
.ad__zoom { margin: auto; padding: 0; border: 0; background: transparent; overflow: visible; max-width: none; max-height: none; }
.ad__zoom::backdrop { background: rgba(0, 0, 0, 0.75); backdrop-filter: blur(3px); }
body:has(.ad__zoom[open]) { overflow: hidden; }
.ad__zcard {
  display: flex;
  flex-direction: column;
  width: min(960px, calc(100vw - 32px));
  max-height: calc(100vh - 48px);
  overflow: hidden;
  background: #fff;
  border-top: 5px solid #e65100;
  border-radius: 16px;
  box-shadow: 0 30px 70px rgba(0, 0, 0, 0.45);
  animation: ad-zoom 0.25s ease;
}
.ad__zhead { display: flex; align-items: center; gap: 12px; padding: 14px 18px; border-bottom: 1px solid #eee5da; }
.ad__zhead h2 { flex: 1; min-width: 0; margin: 0; font-size: 1.15rem; color: #640d24; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ad__ztag { flex: none; padding: 4px 10px; border-radius: 999px; background: #e65100; color: #fff; font-size: 0.66rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; }
.ad__zclose { flex: none; width: 36px; height: 36px; border: 0; border-radius: 50%; background: #fff6ec; color: #1d1d1b; font-size: 1.4rem; line-height: 1; cursor: pointer; transition: background 0.2s ease, color 0.2s ease; }
.ad__zclose:hover { background: #e65100; color: #fff; }
.ad__zmedia { flex: 1; min-height: 0; display: grid; place-items: center; padding: 16px; background: #fff6ec; }
.ad__zmedia img { display: block; max-width: 100%; max-height: calc(100vh - 150px); object-fit: contain; border-radius: 10px; box-shadow: 0 8px 22px rgba(128, 0, 32, 0.12); }
.ad__zph {
  display: grid;
  place-items: center;
  gap: 12px;
  width: 100%;
  aspect-ratio: 16 / 9;
  max-height: calc(100vh - 150px);
  padding: 24px;
  border: 2px dashed #e6d3bd;
  border-radius: 10px;
  background: #fff;
  text-align: center;
}
.ad__zph strong { font-family: "Anton", "Impact", sans-serif; font-weight: 400; font-size: clamp(1.8rem, 5vw, 3.2rem); text-transform: uppercase; color: #b8b3a8; }
.ad__zph span { max-width: 42ch; color: #5c5c55; line-height: 1.6; }
.ad__card img { transition: transform 0.3s ease; }
.ad__card:hover img { transform: scale(1.03); }
@keyframes ad-zoom { from { opacity: 0; transform: scale(0.88); } }
@media (prefers-reduced-motion: reduce) { .ad__zcard { animation: none; } }

@media (max-width: 520px) {
  .ad { padding: 22px 16px; }
  .ad__grid[data-count] { grid-template-columns: minmax(0, 1fr); }
  .ad__grid .ad__card { aspect-ratio: 16 / 9 !important; }
  .ad__zhead { padding: 12px 14px; }
  .ad__zmedia { padding: 10px; }
}
`;

/* ===== Vendor details + map modal (disabled for now) =====
function VendorModal({ vendor, onClose }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current.open) ref.current.showModal();
  }, []);

  const query = encodeURIComponent(vendor.mapQuery || vendor.address);

  return (
    <dialog
      ref={ref}
      className="ad__modal"
      aria-label={vendor.name}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current.close()}
    >
      <div>
        <div className="ad__head">
          <h2>{vendor.name}</h2>
          <button type="button" className="ad__close" onClick={() => ref.current.close()} aria-label="Close">
            &times;
          </button>
        </div>
        <div className="ad__body">
          <div>
            {vendor.about && <p>{vendor.about}</p>}
            <p><strong>Address</strong><br />{vendor.address}</p>
            {vendor.hours && <p><strong>Opening hours</strong><br />{vendor.hours}</p>}
            {vendor.phone && <p><strong>Phone</strong><br /><a href={`tel:${vendor.phone.replace(/\s/g, "")}`}>{vendor.phone}</a></p>}
            {vendor.email && <p><strong>Email</strong><br /><a href={`mailto:${vendor.email}`}>{vendor.email}</a></p>}
            {vendor.website && <p><a href={vendor.website} target="_blank" rel="sponsored noopener noreferrer">Visit website</a></p>}
            <p><a href={`https://www.google.com/maps/search/?api=1&query=${query}`} target="_blank" rel="noopener noreferrer">Open in Google Maps</a></p>
          </div>
          <iframe
            className="ad__map"
            title={`Map showing ${vendor.name}`}
            src={`https://maps.google.com/maps?q=${query}&z=15&output=embed`}
            loading="lazy"
          />
        </div>
      </div>
    </dialog>
  );
}
===== end vendor modal ===== */

// Shows the clicked ad inside a card modal (image, or a placeholder panel)
function ImageZoom({ item, onClose }) {
  const ref = useRef(null);
  const [broken, setBroken] = useState(false); // image file missing -> show the placeholder panel

  useEffect(() => {
    if (!ref.current.open) ref.current.showModal();
  }, []);

  const title = item.label || "Advertisement";

  return (
    <dialog
      ref={ref}
      className="ad__zoom"
      aria-label={title}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current.close()}
    >
      <div className="ad__zcard">
        <div className="ad__zhead">
          <span className="ad__ztag">Sponsored</span>
          <h2>{title}</h2>
          <button type="button" className="ad__zclose" onClick={() => ref.current.close()} aria-label="Close">
            &times;
          </button>
        </div>
        <div className="ad__zmedia">
          {item.image && !broken ? (
            <img src={item.image} alt={title} onError={() => setBroken(true)} />
          ) : (
            <div className="ad__zph">
              <strong>{title}</strong>
              <span>This space is available for advertising. Contact the Gram Panchayat office to place your ad here.</span>
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}

// One ad card. If the image file is missing, it shows a clean placeholder instead of a broken icon.
function AdCard({ item, onOpen }) {
  const [broken, setBroken] = useState(false);
  const hasImage = item.image && !broken;

  return (
    <button type="button" className="ad__card" onClick={() => onOpen(item)}>
      {hasImage ? (
        <>
          <img
            className="ad__img"
            src={item.image}
            alt={item.label || "Advertisement"}
            loading="lazy"
            onError={() => setBroken(true)}
          />
          {item.label && <span className="ad__label">{item.label}</span>}
        </>
      ) : (
        <span className="ad__ph">{item.label || "Your ad here"}</span>
      )}
    </button>
  );
}

// viewAll: set to false to hide the "View all" button (the /advertisements page does this)
export default function AdSection({ slot = "default", ads, cream = false, viewAll = true }) {
  // const [vendor, setVendor] = useState(null);
  const [zoom, setZoom] = useState(null);
  const list = (ads ?? ADS[slot] ?? ADS.default).filter(Boolean);
  if (!list.length) return null;

  return (
    <section className={`ad${cream ? " ad--cream" : ""}`} aria-label="Advertisements">
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="ad__inner">
        
        <div className="ad__grid" data-count={Math.min(list.length, 4)} data-many={list.length > 4}>
          {list.map((item, i) => (
            // vendor popup (disabled): onOpen={(it) => setVendor(it.vendor || { ...SAMPLE_VENDOR, name: it.label })}
            <AdCard key={i} item={item} onOpen={setZoom} />
          ))}
        </div>
        {viewAll && (
          <div className="ad__more">
            <Link href="/advertisements" className="ad__viewall">
              View all
            </Link>
          </div>
        )}
      </div>
      {/* {vendor && <VendorModal vendor={vendor} onClose={() => setVendor(null)} />} */}
      {zoom && <ImageZoom item={zoom} onClose={() => setZoom(null)} />}
    </section>
  );
}