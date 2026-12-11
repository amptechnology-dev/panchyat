import Link from "next/link";
import AreaStats from "../components/AreaStats";
import GalleryCategories from "../components/GalleryCategories";
import MembersPreview from "../components/MembersPreview";
import ServicesSection from "../components/ServicesSection";
import SchemesSection from "../components/SchemesSection";

/* ---------- API helpers ---------- */
const getHeaders = () => ({
  "x-api-key": process.env.API_KEY,
  "office-id": process.env.OFFICE,
});

// Office data is fetched once and used by both counter and gallery
async function getOfficeData() {
  try {
    const res = await fetch(`${process.env.BACKLINK}/public/officeData`, {
      headers: getHeaders(),
      next: { revalidate: 1000 },
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json?.data ?? null;
  } catch (error) {
    console.error("[officeData] error:", error.message);
    return null;
  }
}

async function getCountData(office) {
  try {
    const isActive = office?.enabled_services?.includes("counter");
    if (!isActive) return [];

    const res = await fetch(`${process.env.BACKLINK}/public/counter`, {
      headers: getHeaders(),
      next: { revalidate: 60 },
    });
    if (!res.ok) {
      console.error(`Failed to fetch counter data: ${res.statusText}`);
      return [];
    }

    const payload = await res.json();
    return Array.isArray(payload?.data?.counter) ? payload.data.counter : [];
  } catch (error) {
    console.error("Error:", error.message);
    return [];
  }
}

// Gallery: fetch /public/gallery only when the "gallery" service is enabled
async function getGalleryData(office) {
  try {
    const isActive = office?.enabled_services?.includes("gallery");
    if (!isActive) return [];

    const res = await fetch(`${process.env.BACKLINK}/public/gallery`, {
      headers: getHeaders(),
      next: { revalidate: 60 },
    });
    if (!res.ok) {
      console.error(`Failed to fetch gallery data: ${res.statusText}`);
      return [];
    }

    const json = await res.json();
    const d = json?.data;
    return Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : [];
  } catch (error) {
    console.error("Gallery Error:", error.message);
    return [];
  }
}

/* ---------- Helpers ---------- */
// Full URL is used as-is, otherwise it is joined to the backend public URL
const resolveSrc = (value) => {
  if (typeof value !== "string" || !value.trim()) return "";
  const v = value.trim();
  if (/^https?:\/\//i.test(v)) return v;
  const back = (
    process.env.NEXT_PUBLIC_BACKPUBLIC ||
    process.env.BACKLINK ||
    ""
  ).replace(/\/+$/, "");
  return `${back}/${v.replace(/^public\//, "").replace(/^\/+/, "")}`;
};

// Finds the image value in a gallery item, whatever shape the API uses
const pickImage = (item) => {
  if (!item) return "";
  if (typeof item === "string") return item;
  const v =
    item.image ??
    item.photo ??
    item.img ??
    item.url ??
    item.src ??
    item.path ??
    item.file ??
    item.images?.[0] ??
    item.photos?.[0];
  if (typeof v === "string") return v;
  if (v && typeof v === "object") {
    return v.url || v.src || v.path || v.secure_url || "";
  }
  return "";
};

const getGalleryImage = (item) => resolveSrc(pickImage(item));

// Groups gallery items by category. Each category = { name, cover, images[] }.
// Handles both shapes: items that already hold an images array, or flat items with a category field.
const buildCategories = (items) => {
  const map = new Map();
  (Array.isArray(items) ? items : []).forEach((item) => {
    const c = item?.category;
    const name =
      (typeof c === "string" ? c : c?.name) ||
      item?.category_name ||
      item?.title ||
      item?.name ||
      "Gallery";
    const list = [item?.images, item?.photos, item?.gallery].find(Array.isArray);
    const imgs = (list ? list.map(getGalleryImage) : [getGalleryImage(item)]).filter(Boolean);
    const cover =
      resolveSrc(pickImage(item?.cover ?? item?.main_image ?? item?.thumbnail)) || imgs[0] || "";
    if (!cover) return;

    const cat = map.get(name) || { name, cover, images: [] };
    [cover, ...imgs].forEach((src) => {
      if (!cat.images.includes(src)) cat.images.push(src);
    });
    map.set(name, cat);
  });
  return [...map.values()];
};

// Local images from the Next.js /public folder (path starts with "/", no "public" in it).
// Used whenever the gallery API gives no images. EDIT these to match your real file names.
const LOCAL_GALLERY = [
  "/gallery/1.jpg",
  "/gallery/2.jpg",
  "/gallery/3.jpg",
  "/gallery/4.jpg",
  "/gallery/5.jpg",
  "/gallery/6.jpg",
];

// Demo categories: shown only when the gallery API returns no images.
// Images are generated placeholders, so they always load. Delete this block once real data is in.
const demoImg = (label, c1, c2) =>
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="560" viewBox="0 0 800 560">` +
      `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
      `<stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/>` +
      `</linearGradient></defs>` +
      `<rect width="800" height="560" fill="url(#g)"/>` +
      `<text x="400" y="300" font-family="Arial,sans-serif" font-size="46" font-weight="700" fill="#fff" text-anchor="middle">${label}</text>` +
      `</svg>`
  );

const makeDemo = (name, c1, c2, count) => {
  const images = Array.from({ length: count }, (_, i) => demoImg(`${name} ${i + 1}`, c1, c2));
  return { name, cover: images[0], images };
};
const DEMO_CATEGORIES = [
  makeDemo("Festivals", "#c58a57", "#f5d49c", 6),
  makeDemo("Gram Sabha", "#c58a57", "#f5d49c", 5),
  makeDemo("Health Camps", "#c58a57", "#f5d49c", 4),
  makeDemo("Development Works", "#c58a57", "#f5d49c", 7),
  makeDemo("Sports and Culture", "#c58a57", "#f5d49c", 5),
  makeDemo("Schools", "#c58a57", "#f5d49c", 4),
];

const formatCount = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? `${n.toLocaleString("en-IN")}+` : String(v ?? "");
};

/* ============ STATS + GALLERY MOSAIC ============ */
const galleryCss = `
.gw { position: relative; padding: 84px 20px; background: url("/civic-ribbons.svg") right top / max(100%, 1000px) auto no-repeat, radial-gradient(ellipse at 100% 5%, #bc672e 0%, transparent 55%), linear-gradient(125deg, #70291c, #993b14 62%, #69251d); overflow: hidden; }
.gw::before {
  content: "";
  position: absolute;
  inset: 0;
  background:
    url("/gallery-civic-details.svg") right top / max(100%, 1000px) 100% no-repeat,
    radial-gradient(600px 300px at 90% 0%, rgba(230, 81, 0, 0.28), transparent 70%),
    radial-gradient(500px 300px at 0% 100%, rgba(255, 193, 7, 0.25), transparent 70%);
  pointer-events: none;
}
.gw__inner { position: relative; max-width: 1240px; margin: 0 auto; }

.gw__head { max-width: 640px; margin-bottom: 36px; }
.gw__kicker {
  display: inline-block;
  padding: 5px 14px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 999px;
  color: #ffc27d;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}
.gw__title {
  margin: 14px 0 10px;
  font-family: "Anton", "Impact", sans-serif;
  font-weight: 400;
  font-size: clamp(2.2rem, 5vw, 3.6rem);
  line-height: 1.02;
  text-transform: uppercase;
  color: #fff;
}
.gw__title span { color: #ff9a3c; }
.gw__sub { margin: 0; color: rgba(255, 255, 255, 0.72); line-height: 1.7; }

/* ---------- bento mosaic ---------- */
.gw__mosaic {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  grid-auto-rows: 170px;
  grid-auto-flow: dense;
  gap: 12px;
}
.gw__tile {
  position: relative;
  overflow: hidden;
  border-radius: 18px;
  background: #800020;
  isolation: isolate;
}
.gw__tile:nth-child(3n + 2) { background: #e65100; }
.gw__tile:nth-child(3n) { background: #800020; }
.gw__tile:nth-child(1) { grid-column: span 2; grid-row: span 2; }
.gw__tile:nth-child(4) { grid-row: span 2; }
.gw__tile:nth-child(6) { grid-column: span 2; }
.gw__tile:nth-child(9) { grid-column: span 2; }

.gw__img {
  position: absolute;
  inset: 0;
  z-index: -2;
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: grayscale(0.7) contrast(1.05);
  transform: scale(1.02);
  transition: transform 0.6s ease, filter 0.6s ease;
}
.gw__tile::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  background: linear-gradient(180deg, rgba(100, 21, 42, 0.1) 20%, rgba(100, 21, 42, 0.88) 100%);
  transition: opacity 0.4s ease;
}
.gw__tile:hover .gw__img { transform: scale(1.1); filter: grayscale(0) contrast(1); }
.gw__tile:hover::after { opacity: 0.75; }

.gw__idx {
  position: absolute;
  top: 14px;
  left: 16px;
  color: rgba(255, 255, 255, 0.85);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.16em;
}
.gw__info { position: absolute; left: 18px; right: 18px; bottom: 14px; display: flex; flex-direction: column; gap: 2px; }
.gw__num {
  font-family: "Anton", "Impact", sans-serif;
  font-weight: 400;
  font-size: clamp(2rem, 3.4vw, 3rem);
  line-height: 1;
  color: transparent;
  -webkit-text-stroke: 1.5px #fff;
  transition: color 0.35s ease;
}
.gw__tile:hover .gw__num { color: #fff; }
.gw__tile:nth-child(1) .gw__num { font-size: clamp(3.2rem, 6vw, 5.2rem); }
.gw__lbl { color: #ffd2a1; font-size: 0.78rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; }

/* ---------- moments strip ---------- */
.gw__strip-title {
  margin: 44px 0 14px;
  color: rgba(255, 255, 255, 0.6);
  font-size: 0.74rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

/* ---------- browse header + View all button ---------- */
.gw__browse-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin: 44px 0 14px;
}
.gw__browse-head .gw__strip-title { margin: 0; }
.gw__viewall {
  padding: 9px 22px;
  border: 2px solid #fff;
  border-radius: 999px;
  color: #fff;
  font-size: 0.74rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-decoration: none;
  text-transform: uppercase;
  transition: transform 0.2s ease, background 0.2s ease, color 0.2s ease;
}
.gw__viewall:hover { background: #fff; color: #64152a; transform: translateY(-2px); }

.gw__strip { overflow: hidden; mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent); -webkit-mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent); }
.gw__track { display: flex; width: max-content; animation: gw-scroll 45s linear infinite; }
.gw__strip:hover .gw__track { animation-play-state: paused; }
.gw__item {
  flex: 0 0 auto;
  width: 340px;
  height: 230px;
  margin: 0 16px 0 0;
  padding: 0;
  overflow: hidden;
  border: 3px solid #fff;
  border-radius: 14px;
  background: #fff;
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.35);
  cursor: zoom-in;
  transition: transform 0.25s ease, box-shadow 0.25s ease;
}
.gw__item img { display: block; width: 100%; height: 100%; object-fit: cover; }
.gw__item:hover { transform: translateY(-4px); box-shadow: 0 16px 30px rgba(0, 0, 0, 0.45); }
.gw__item:focus-visible { outline: 3px solid #ff9933; outline-offset: 3px; }
@keyframes gw-scroll { to { transform: translateX(-50%); } }

.gw__actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 40px; }
.gw__btn {
  padding: 13px 28px;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-decoration: none;
  text-transform: uppercase;
  transition: transform 0.2s ease, background 0.2s ease, color 0.2s ease;
}
.gw__btn:hover { transform: translateY(-2px); }
.gw__btn--solid { background: #e65100; color: #fff; }
.gw__btn--solid:hover { background: #800020; }
.gw__btn--outline { border: 2px solid #fff; color: #fff; }
.gw__btn--outline:hover { background: #fff; color: #64152a; }

@media (max-width: 900px) {
  .gw__mosaic { grid-template-columns: repeat(2, minmax(0, 1fr)); grid-auto-rows: 160px; }
  .gw__tile:nth-child(n) { grid-column: span 1; grid-row: span 1; }
  .gw__tile:nth-child(1) { grid-column: span 2; grid-row: span 2; }
}
@media (max-width: 520px) { .gw { padding: 56px 16px; } .gw__item { width: 250px; height: 170px; } }
@media (prefers-reduced-motion: reduce) {
  .gw__track { animation: none; }
  .gw__strip { overflow-x: auto; }
}
`;

export default async function StatsCard({ afterStats = null }) {
  // Office data once, then everything else in parallel
  const office = await getOfficeData();

  const [data, galleryData] = await Promise.all([
    getCountData(office),
    getGalleryData(office),
  ]);

  const baseMetrics = Array.isArray(data) ? data.slice(0, 9) : [];

  /* ---------- Gallery images (from API) ---------- */
  const apiImages = (Array.isArray(galleryData) ? galleryData : [])
    .map(getGalleryImage)
    .filter(Boolean);

  // API images first; if there are none, use the local /public images
  const galleryImages = apiImages.length ? apiImages : LOCAL_GALLERY;

  const categories = apiImages.length
    ? buildCategories(galleryData)
    : DEMO_CATEGORIES;

  // DEBUG: prints in the terminal running `next dev`. Remove once images show up.
  console.log("[gallery] services:", office?.enabled_services);
  console.log("[gallery] first item:", galleryData?.[0]);
  console.log("[gallery] first src:", galleryImages[0]);

  /* ---------- Attach a gallery image to every counter tile ---------- */
  // If there are fewer images than counters, images repeat from the start
  const metrics = baseMetrics.map((m, i) => {
    if (!galleryImages.length) return m;
    const img = galleryImages[i % galleryImages.length];
    return { ...m, image: img, src: img, img };
  });

  /* ---------- Moments strip (needs at least 6 items, doubled for a seamless loop) ---------- */
  const stripBase = galleryImages.length
    ? Array.from(
        { length: Math.max(6, Math.min(galleryImages.length, 12)) },
        (_, i) => galleryImages[i % galleryImages.length]
      )
    : [];

  return (
    <>
      {/* ================= STATS + GALLERY MOSAIC ================= */}
      <section className="gw" aria-labelledby="stats-title">
        <style dangerouslySetInnerHTML={{ __html: galleryCss }} />
        <div className="gw__inner">
          <header className="gw__head">
            <span className="gw__kicker">Our Images</span>
            <h2 id="stats-title" className="gw__title">
              Gallery
            </h2>
            <p className="gw__sub">
              Key public counters, shown over moments from our village, for
              quick review by residents and officials.
            </p>
          </header>

          {metrics.length > 0 && (
            <div className="gw__mosaic">
              {metrics.map((m, i) => (
                <article key={`${m.text || m.label}-${i}`} className="gw__tile">
                  {m.image && (
                    <img className="gw__img" src={m.image} alt="" loading="lazy" />
                  )}
                  <span className="gw__idx">{String(i + 1).padStart(2, "0")}</span>
                  <div className="gw__info">
                    <strong className="gw__num">{formatCount(m.value)}</strong>
                    <span className="gw__lbl">{m.text || m.label}</span>
                  </div>
                </article>
              ))}
            </div>
          )}

          {categories.length > 0 && (
            <>
              <div className="gw__browse-head">
                <p className="gw__strip-title">Browse by category</p>
                <Link href="/gallery" className="gw__viewall">
                  View all
                </Link>
              </div>
              <GalleryCategories categories={categories} />
            </>
          )}

          <div className="gw__actions">
            <a href="/service" className="gw__btn gw__btn--solid">
              Our Services
            </a>
            <a href="/contact" className="gw__btn gw__btn--outline">
              Contact Us
            </a>
          </div>
        </div>
      </section>

      {/* What we do (comes from Home as a prop) */}
      {afterStats}

      {/* ================= POPULATION & SCHOOLS ================= */}
      <AreaStats />

      {/* ================= MEMBERS PREVIEW ================= */}
      <MembersPreview />
      <ServicesSection />
      <SchemesSection />
    </>
  );
}