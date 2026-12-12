import FounderSection from "./FounderSection";
import ViewportCounter from "./ViewportCounter";
// ===== PANCHAYAT DETAILS: EDIT THESE (all values below are placeholders) =====
// ===== CITIZEN CORNER LINKS: EDIT THESE =====
const CERTIFICATES = [
  {
    title: "Birth Certificate",
    icon: "fas fa-baby",
    href: "/service/birth-certificate",
  },
  {
    title: "Death Certificate",
    icon: "fas fa-file-medical",
    href: "/service/death-certificate",
  },
  {
    title: "Residential Certificate",
    icon: "fas fa-home",
    href: "/service/residential-certificate",
  },
  {
    title: "Income Certificate",
    icon: "fas fa-rupee-sign",
    href: "/service/income-certificate",
  },
  {
    title: "Caste Certificate",
    icon: "fas fa-id-card",
    href: "/service/caste-certificate",
  },
  {
    title: "Trade Licence",
    icon: "fas fa-store",
    href: "/service/trade-licence",
  },
  {
    title: "Property Tax",
    icon: "fas fa-file-invoice",
    href: "/service/property-tax",
  },
  {
    title: "Water Connection",
    icon: "fas fa-tint",
    href: "/service/water-connection",
  },
];

async function getMinisters() {
  try {
    const res = await fetch(`${process.env.BACKLINK}/public/minister`, {
      headers: {
        "x-api-key": process.env.API_KEY,
        "office-id": process.env.OFFICE,
      },
      next: { revalidate: 60 },
    });
    if (!res.ok) return [];
    const list = (await res.json())?.data;

    return (Array.isArray(list) ? list : []).map((m) => ({
      id: m._id,
      name: m.name,
      role: m.role,
      src: /^https?:\/\//i.test(m.image)
        ? m.image
        : `${process.env.NEXT_PUBLIC_BACKPUBLIC}/${m.image.replace(/^public\//, "")}`,
      facts: (m.facts || []).map((f) => [f.label, f.value]),
    }));
  } catch (error) {
    console.error("[panchayat] ministers failed:", error.message);
    return [];
  }
}

// Layered mandala: the rings turn in opposite directions
function Mandala({ className }) {
  const around = (n) => Array.from({ length: n }, (_, i) => (i * 360) / n);
  return (
    <svg
      className={`mnstr__mandala ${className}`}
      viewBox="0 0 400 400"
      aria-hidden="true"
      focusable="false"
    >
      <g className="mnstr__spin">
        <circle cx="200" cy="200" r="194" strokeDasharray="2 8" />
        <circle cx="200" cy="200" r="168" />
        {around(24).map((a) => (
          <g key={a} transform={`rotate(${a} 200 200)`}>
            <path d="M178 36 Q200 -2 222 36" />
            <circle cx="200" cy="25" r="3" />
          </g>
        ))}
      </g>
      <g className="mnstr__spin mnstr__spin--back">
        <circle cx="200" cy="200" r="112" />
        {around(16).map((a) => (
          <g key={a} transform={`rotate(${a} 200 200)`}>
            <path d="M200 36 C226 62 224 96 200 116 C176 96 174 62 200 36Z" />
            <path d="M200 54 C212 70 212 84 200 100 C188 84 188 70 200 54Z" />
          </g>
        ))}
      </g>
      <g className="mnstr__spin">
        <circle cx="200" cy="200" r="76" strokeDasharray="2 6" />
        <circle cx="200" cy="200" r="30" />
        {around(12).map((a) => (
          <path
            key={a}
            transform={`rotate(${a} 200 200)`}
            d="M200 128 C216 144 214 160 200 172 C186 160 184 144 200 128Z"
          />
        ))}
      </g>
    </svg>
  );
}

// Arch-shaped portrait with a name tag
function Portrait({ name, role, src }) {
  return (
    <figure className="mnstr__item">
      <div className="mnstr__frame">
        <img src={src} alt={name} loading="lazy" />
      </div>
      <figcaption className="mnstr__tag">
        <span className="mnstr__name">{name}</span>
        {role && <span className="ld__role">{role}</span>}
      </figcaption>
    </figure>
  );
}

const PANCHAYAT = {
  // put your photo in  public/images/panchayat/  (change the file name here)
  image: "/grampanchayat.jpg",
  imageCaption: "Gram Panchayat office building",
  about:
    "A short introduction to the Gram Panchayat: the villages it serves, its history and its main work for the community.",
  facts: [
    { label: "Population", value: "12,450", icon: "fas fa-users" },
    { label: "Households", value: "2,980", icon: "fas fa-home" },
    { label: "Gram Sansads", value: "12", icon: "fas fa-map-marked-alt" },
    { label: "Villages", value: "9", icon: "fas fa-tree" },
    { label: "Schools", value: "14", icon: "fas fa-school" },
  ],
  details: [
    ["Panchayat Samiti (Block)", "Block name"],
    ["Zilla Parishad (District)", "District name"],
    ["State", "West Bengal"],
    ["PIN Code", "700000"],
    ["GP Code (LGD)", "000000"],
    ["Total Area", "00 sq km"],
    ["Established", "19XX"],
    ["Main Occupation", "Agriculture"],
  ],
  bearers: [
    { role: "Pradhan", name: "Name of Pradhan", phone: "+91 98765 43210" },
    {
      role: "Upa-Pradhan",
      name: "Name of Upa-Pradhan",
      phone: "+91 98765 43211",
    },
    { role: "Secretary", name: "Name of Secretary", phone: "+91 98765 43212" },
  ],
  office: {
    address: "Village Name, Post Office, District, West Bengal - 700000",
    hours: "Monday to Saturday, 10:00 AM to 5:00 PM",
    phone: "+91 98765 43210",
    email: "info@example.com",
  },
};

async function getOffice() {
  try {
    const res = await fetch(`${process.env.BACKLINK}/public/officeData`, {
      headers: {
        "x-api-key": process.env.API_KEY,
        "office-id": process.env.OFFICE,
      },
      next: { revalidate: 60 },
    });
    if (!res.ok) return null;
    return (await res.json())?.data ?? null;
  } catch (error) {
    console.error("[panchayat] office data failed:", error.message);
    return null;
  }
}

const isExternal = (href) => /^https?:\/\//i.test(href);

async function getAboutData() {
  try {
    const res = await fetch(`${process.env.BACKLINK}/public/about`, {
      headers: {
        "x-api-key": process.env.API_KEY,
        "office-id": process.env.OFFICE,
      },
      cache: "no-store",
    });
    if (!res.ok) {
      console.error(`Failed to fetch about data: ${res.statusText}`);
      return null;
    }
    return (await res.json())?.data ?? null;
  } catch (error) {
    console.error("Error fetching about data:", error.message);
    return null;
  }
}

const toPublicUrl = (value) => {
  const file = Array.isArray(value) ? value[0] : value;
  if (typeof file !== "string" || !file.trim()) return "";
  const path = file.trim().replace(/\\/g, "/");
  if (isExternal(path)) return path;
  return `${process.env.NEXT_PUBLIC_BACKPUBLIC}/${path.replace(/^public\//, "").replace(/^\/+/, "")}`;
};

// Editor er HTML tag thakle plain text kore
const toPlainText = (value = "") =>
  value
    .replace(/<\/(p|div|li)>|<br\s*\/?>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .trim();

async function getCounters() {
  try {
    const res = await fetch(`${process.env.BACKLINK}/public/counter`, {
      headers: {
        "x-api-key": process.env.API_KEY,
        "office-id": process.env.OFFICE,
      },
      next: { revalidate: 60 },
    });
    if (!res.ok) return [];
    return (await res.json())?.data?.counter ?? [];
  } catch (error) {
    console.error("[panchayat] counters failed:", error.message);
    return [];
  }
}

const css = `
.cc { background: #fff6ec; padding: 24px 20px 56px; }
.cc.cc--top { padding-bottom: 12px; }

.cc__inner {
  max-width: 1240px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 36px;
  align-items: start;
}

/* ---------- left: panchayat details ---------- */
.pd__title {
  margin: 0 0 10px;
  font-family: "Anton", "Impact", sans-serif;
  font-weight: 400;
  font-size: clamp(2rem, 4.4vw, 3.2rem);
  line-height: 1.05;
  text-transform: uppercase;
  color: #1d1d1b;
}
.pd__title span { color: #e65100; }
.pd__about { margin: 0 0 22px; max-width: 70ch; color: #5c5c55; line-height: 1.7; }
.pd__facts { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; margin-bottom: 18px; }
.pd__fact {
  --accent: #e65100;
  --tint: rgba(230, 81, 0, 0.12);
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 18px;
  background: #fff;
  border-top: 4px solid var(--accent);
  border-radius: 16px;
  box-shadow: 0 6px 18px rgba(11, 61, 145, 0.08);
}
.pd__fact:nth-child(3n + 2) { --accent: #0b3d91; --tint: rgba(11, 61, 145, 0.1); }
.pd__fact:nth-child(3n) { --accent: #800020; --tint: rgba(128, 0, 32, 0.1); }
.pd__facts.pd__facts--scroll { grid-template-columns: none; grid-auto-flow: column; grid-auto-columns: calc((100% - 42px) / 4); overflow-x: auto; scroll-snap-type: x mandatory; padding-bottom: 14px; scroll-behavior: smooth; scrollbar-width: none; }
.pd__facts--scroll::-webkit-scrollbar { display: none; }
.pd__slider { position: relative; }
.pd__arrow { position: absolute; top: 42%; z-index: 2; display: grid; place-items: center; width: 36px; height: 36px; border: 0; border-radius: 50%; background: #e65100; color: #fff; cursor: pointer; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25); transition: background 0.2s ease; }
.pd__arrow:hover { background: #0b3d91; }
.pd__arrow--prev { left: 6px; }
.pd__arrow--next { right: 6px; }
.pd__dots { display: flex; justify-content: center; gap: 8px; margin: 2px 0 6px; }
.pd__dot { width: 12px; height: 12px; padding: 0; border: 0; border-radius: 999px; background: #d3d0c8; cursor: pointer; transition: width 0.3s ease, background 0.3s ease; }
.pd__dot.is-active { width: 34px; background: #e65100; }
.pd__facts--scroll .pd__fact { scroll-snap-align: start; }
@media (max-width: 800px) { .pd__facts.pd__facts--scroll { grid-auto-columns: calc((100% - 14px) / 2); } }
.pd__fact i {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  margin-bottom: 6px;
  border-radius: 12px;
  background: var(--tint);
  color: var(--accent);
  font-size: 1.1rem;
}
.pd__num { font-family: "Anton", "Impact", sans-serif; font-size: 1.9rem; line-height: 1; color: #1d1d1b; }
.pd__label { color: #5c5c55; font-size: 0.78rem; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; }

.pd__panel {
  margin-bottom: 18px;
  padding: 22px 24px;
  background: #fff;
  border-radius: 18px;
  box-shadow: 0 6px 18px rgba(11, 61, 145, 0.08);
}
.pd__h {
  margin: 0 0 14px;
  padding-bottom: 10px;
  border-bottom: 2px solid #e65100;
  font-size: 0.82rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #640d24;
}
.pd__dl { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 32px; margin: 0; }
.pd__row { display: flex; justify-content: space-between; gap: 16px; padding: 10px 0; border-bottom: 1px solid #eee5da; }
.pd__row dt { color: #5c5c55; font-size: 0.84rem; }
.pd__row dd { margin: 0; font-size: 0.9rem; font-weight: 700; text-align: right; color: #1d1d1b; }

.pd__bearers { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
.pd__person { display: flex; align-items: center; gap: 12px; padding: 14px; background: #fff6ec; border-radius: 14px; }
.pd__avatar {
  display: grid;
  place-items: center;
  flex: 0 0 auto;
  width: 46px;
  height: 46px;
  border-radius: 50%;
  background: #640d24;
  color: #fff;
  font-size: 1.1rem;
}
.pd__role { display: block; color: #e65100; font-size: 0.7rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; }
.pd__name { display: block; font-size: 0.92rem; font-weight: 700; color: #1d1d1b; }
.pd__tel { font-size: 0.78rem; color: #5c5c55; text-decoration: none; }

.pd__office {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px 28px;
  padding: 22px 24px;
  background: url("/civic-ribbons.svg") right center / cover no-repeat, radial-gradient(ellipse at top right, #88404b, transparent 65%), linear-gradient(110deg, #4d1326, #701f37);
  border-radius: 18px;
  color: #fff;
}
.pd__office h3 {
  grid-column: 1 / -1;
  margin: 0;
  font-size: 0.82rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}
.pd__line { display: flex; gap: 12px; align-items: flex-start; font-size: 0.9rem; line-height: 1.5; color: #fff; text-decoration: none; }
.pd__line i { margin-top: 4px; color: #ff9a3c; }
a.pd__line:hover { color: #ffd2a1; }

/* panchayat photo banner */
.pd__photo {
  position: relative;
  height: clamp(220px, 34vw, 380px);
  margin: 0 0 22px;
  overflow: hidden;
  border-radius: 20px;
  border-bottom: 5px solid #e65100;
  background: linear-gradient(135deg, #0b3d91, #800020);
  box-shadow: 0 10px 28px rgba(11, 61, 145, 0.18);
}
.pd__photo-img { position: absolute; inset: 0; background-size: cover; background-position: center; }
.pd__photo::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.7) 0%, rgba(0, 0, 0, 0) 55%);
}
.pd__photo figcaption {
  position: absolute;
  left: 24px;
  right: 24px;
  bottom: 18px;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
  color: #fff;
}
.pd__photo figcaption strong { font-size: clamp(1.1rem, 2.4vw, 1.5rem); }
.pd__photo figcaption span { color: #ffc27d; font-size: 0.8rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; }

/* ---------- citizen corner (full width, below the details) ---------- */
.cz { overflow: hidden; background: #fff; border-radius: 18px; box-shadow: 0 10px 28px rgba(11, 61, 145, 0.14); }
.cz__head { padding: 20px 22px 16px; background: #800020; color: #fff; }
.cz__title {
  margin: 0;
  font-family: "Anton", "Impact", sans-serif;
  font-weight: 400;
  font-size: 1.8rem;
  line-height: 1.05;
  text-transform: uppercase;
}
.cz__title span { color: #ffc27d; }
.cz__sub { margin: 6px 0 0; font-size: 0.84rem; opacity: 0.92; }
.cz__list { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 4px 8px; margin: 0; padding: 10px 12px; list-style: none; }
@media (max-width: 900px) { .cz__list { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 520px) { .cz__list { grid-template-columns: 1fr; } }
.cz__link {
  --accent: #e65100;
  --tint: rgba(230, 81, 0, 0.12);
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 18px;
  color: #1d1d1b;
  font-size: 0.92rem;
  font-weight: 600;
  text-decoration: none;
  border-left: 4px solid transparent;
  transition: background 0.2s ease, border-color 0.2s ease;
}
.cz__list li:nth-child(3n + 2) .cz__link { --accent: #0b3d91; --tint: rgba(11, 61, 145, 0.1); }
.cz__list li:nth-child(3n) .cz__link { --accent: #800020; --tint: rgba(128, 0, 32, 0.1); }
.cz__link:hover { background: #fff6ec; border-left-color: var(--accent); }
.cz__icon {
  display: grid;
  place-items: center;
  flex: 0 0 auto;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: var(--tint);
  color: var(--accent);
}
.cz__name { flex: 1; }
.cz__arrow { color: var(--accent); font-size: 0.8rem; transition: transform 0.2s ease; }
.cz__link:hover .cz__arrow { transform: translateX(4px); }
.cz__more { display: block; max-width: 320px; margin: 10px auto 22px; padding: 12px; border-radius: 999px; background: #e65100; color: #fff; font-size: 0.78rem; font-weight: 700; letter-spacing: 0.06em; text-align: center; text-decoration: none; text-transform: uppercase; transition: background 0.2s ease; }
.cz__more:hover { background: #0b3d91; }

/* ---------- ministers: details on the left, scattered portraits on the right ---------- */
.ld { max-width: 1240px; margin: 40px auto 56px; }
.ld__layout { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 40px; align-items: center; }
.ld__role { display: block; margin-top: 2px; color: #800020; font-size: 0.62rem; font-weight: 700; letter-spacing: 0.04em; line-height: 1.4; text-transform: uppercase; }
.ld__item { padding: 14px 0; border-bottom: 1px solid #eadfce; }
.ld__item:last-child { padding-bottom: 0; border-bottom: 0; }
.ld__item-name { margin: 0; font-size: 1rem; font-weight: 700; color: #1d1d1b; }
.ld__facts { margin: 8px 0 0; }
.ld__fact { display: grid; grid-template-columns: 96px minmax(0, 1fr); gap: 10px; padding: 2px 0; font-size: 0.8rem; line-height: 1.5; }
.ld__fact dt { color: #e65100; font-weight: 600; }
.ld__fact dd { margin: 0; color: #5c5c55; }

/* DOM order = rank (for screen readers); CSS order + offsets create the scatter */
#impact .mnstr { display: flex; flex-direction: row; flex-wrap: nowrap; margin: 0; background: none; border: 0; border-radius: 0; box-shadow: none; align-items: flex-start; gap: 3%; padding: 12px 0; }
#impact .mnstr__item { --back: #e65100; --tilt: -2deg; position: relative; margin: 0; min-width: 0; transition: transform 0.3s ease; }
#impact .mnstr__item:nth-child(1) { order: 1; width: 36%; }
#impact .mnstr__item:nth-child(2) { order: 3; width: 32%; margin-top: 86px; --back: #800020; --tilt: 2.5deg; }
#impact .mnstr__item:nth-child(3) { order: 2; width: 29%; margin-top: 188px; --back: #0b3d91; --tilt: -1deg; }
#impact .mnstr__item:hover { transform: translateY(-6px); }
#impact .mnstr__frame { position: relative; aspect-ratio: 4 / 5; }
#impact .mnstr__frame::before { content: ""; position: absolute; inset: 0; border-radius: 999px 999px 24px 24px; background: var(--back); transform: rotate(var(--tilt)) translate(7px, 5px); opacity: 0.9; }
#impact .mnstr__frame img { position: relative; display: block; width: 100%; height: 100%; box-sizing: border-box; object-fit: cover; object-position: top center; border: 4px solid #fff; border-radius: 999px 999px 24px 24px; background: #fff; box-shadow: 0 14px 30px rgba(77, 19, 38, 0.18); }
#impact .mnstr__tag { position: relative; width: 92%; box-sizing: border-box; margin: -26px auto 0; padding: 10px 8px; text-align: center; background: #fff; border-radius: 14px; box-shadow: 0 8px 20px rgba(11, 61, 145, 0.14); transform: rotate(var(--tilt)); }
#impact .mnstr__name { display: block; font-size: 0.84rem; font-weight: 700; line-height: 1.3; color: #1d1d1b; }

@media (max-width: 800px) {
  .ld__layout { grid-template-columns: minmax(0, 1fr); }
}
@media (max-width: 520px) {
  #impact .mnstr { flex-direction: column; gap: 22px; }
  #impact .mnstr__item:nth-child(n) { order: 0; margin-top: 0; }
  #impact .mnstr__item:nth-child(1) { width: 68%; margin-left: 4%; }
  #impact .mnstr__item:nth-child(2) { width: 60%; margin-left: 36%; }
  #impact .mnstr__item:nth-child(3) { width: 55%; margin-left: 12%; }
}
@media (prefers-reduced-motion: reduce) {
  #impact .mnstr__item { transition: none; }
}

/* animated mandala art behind the portraits */
#impact .mnstr__stage { position: relative; min-width: 0; isolation: isolate; }
#impact .mnstr__stage .mnstr { position: relative; z-index: 1; }
#impact .mnstr__mandala { position: absolute; z-index: 0; aspect-ratio: 1; height: auto; max-width: none; fill: none; stroke: currentColor; stroke-width: 1.6; pointer-events: none; }
#impact .mnstr__mandala--main { top: 50%; left: 50%; width: min(100%, 620px); transform: translate(-50%, -50%); color: #e65100; opacity: 0.3; }
#impact .mnstr__mandala--top { top: -50px; right: 0; width: 220px; color: #800020; opacity: 0.22; }
#impact .mnstr__mandala--bottom { bottom: -50px; left: 0; width: 260px; color: #0b3d91; opacity: 0.18; }
#impact .mnstr__spin { transform-box: view-box; transform-origin: 200px 200px; animation: mnstr-spin 60s linear infinite; }
#impact .mnstr__spin--back { animation-direction: reverse; animation-duration: 45s; }
@keyframes mnstr-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) {
  #impact .mnstr__spin { animation: none; }
}

/* arrows get their own side gutters so they never cover the counts */
#panchayat-details .pd__slider { position: relative; padding: 0 48px; }
#panchayat-details .pd__arrow { width: 36px; height: 36px; margin: 0; transform: none; }
#panchayat-details .pd__arrow--prev { left: 0; right: auto; }
#panchayat-details .pd__arrow--next { right: 0; left: auto; }

@media (max-width: 1100px) {
  .cc__inner { grid-template-columns: minmax(0, 1fr); }
}
@media (max-width: 800px) {
  .pd__facts { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .pd__bearers { grid-template-columns: 1fr; }
  .pd__dl, .pd__office { grid-template-columns: 1fr; }
}
@media (max-width: 520px) { .cc { padding: 44px 16px; } }
`;

const formatPhone = (value) => {
  const v = String(value || "").trim();
  return /^\d{10}$/.test(v) ? `+91 ${v}` : v;
};

export default async function CitizenCorner() {
  const [office, leaders, about, facts] = await Promise.all([
    getOffice(),
    getMinisters(),
    getAboutData(),
    getCounters(),
  ]);

  const aboutText = toPlainText(about?.description) || PANCHAYAT.about;
  const aboutImage = toPublicUrl(about?.image) || PANCHAYAT.image;
  const leaderRows = Array.from(
    { length: Math.ceil(leaders.length / 3) },
    (_, i) => leaders.slice(i * 3, i * 3 + 3),
  );

  const gpName = (office?.name || "").trim() || "Your Gram Panchayat";
  const rows = [
    ["Gram Panchayat", gpName],
    ["Panchayat Samiti (Block)", office?.block],
    ["Zilla Parishad (District)", office?.district],
    ["State", office?.state],
    ["PIN Code", office?.pin_code],
    ["GP Code (LGD)", office?.gp_code],
    ["Total Area", office?.total_area],
    ["Established", office?.established],
    ["Main Occupation", office?.main_occupation],
  ].filter(([, value]) => value);

  const bearers = [
    ["pradhan", "Pradhan"],
    ["upa_pradhan", "Upa-Pradhan"],
    ["secretary", "Secretary"],
  ]
    .map(([key, role]) => ({
      role,
      name: office?.[`${key}_name`],
      tel: formatPhone(office?.[`${key}_mobile`]),
      image: toPublicUrl(office?.[`${key}_image`]),
    }))
    .filter((b) => b.name);

  const address = [office?.address, office?.landmark].filter(Boolean).join(", ");
  const phone = formatPhone(office?.mobile);

  return (
    <>
      <section className="cc cc--top" aria-label="Panchayat details">
        <style dangerouslySetInnerHTML={{ __html: css }} />

        {leaders.length > 0 && (
          <div className="ld" id="impact">
            <div className="ld__layout">
              <div className="ld__info">
                <h2 className="pd__title">
                  Our Hon&apos;ble <span>Ministers</span>
                </h2>
                {leaders.map(({ id, name, role, facts: details }) => (
                  <article key={id} className="ld__item">
                    <h3 className="ld__item-name">{name}</h3>
                    <span className="ld__role">{role}</span>
                    <dl className="ld__facts">
                      {details.map(([label, value]) => (
                        <div key={label} className="ld__fact">
                          <dt>{label}</dt>
                          <dd>{value}</dd>
                        </div>
                      ))}
                    </dl>
                  </article>
                ))}
              </div>

              <div className="mnstr__stage">
                <Mandala className="mnstr__mandala--main" />
                <Mandala className="mnstr__mandala--top" />
                <Mandala className="mnstr__mandala--bottom" />
                {leaderRows.map((row) => (
                  <div key={row[0].id} className="mnstr">
                    {row.map(({ id, name, role, src }) => (
                      <Portrait key={id} name={name} role={role} src={src} />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="cc__inner">
          <div className="pd" id="panchayat-details">
            <h2 className="pd__title">
              Panchayat <span>Details</span>
            </h2>
            <p className="pd__about" style={{ whiteSpace: "pre-line" }}>{aboutText}</p>

            <figure className="pd__photo">
              <div className="pd__photo-img" style={{ backgroundImage: `url("${aboutImage}")` }} role="img" aria-label={`${gpName} photo`} />
              <figcaption>
                <strong>{gpName}</strong>
                {PANCHAYAT.imageCaption && <span>{PANCHAYAT.imageCaption}</span>}
              </figcaption>
            </figure>

            {facts.length > 0 && (
              <div className="pd__slider">
                <div id="factsTrack" className={`pd__facts${facts.length > 4 ? " pd__facts--scroll" : ""}`}>
                  {facts.map(({ _id, icon, text, value }) => (
                    <div key={_id} className="pd__fact">
                      <i className={icon || "fas fa-users"} aria-hidden="true"></i>
                      <span className="pd__num">
                        <ViewportCounter value={Number(value)} />
                      </span>
                      <span className="pd__label">{text}</span>
                    </div>
                  ))}
                </div>
                {facts.length > 4 && (
                  <>
                    <button type="button" className="pd__arrow pd__arrow--prev" data-facts-arrow="-1" aria-label="Previous">
                      <i className="fas fa-chevron-left" aria-hidden="true"></i>
                    </button>
                    <button type="button" className="pd__arrow pd__arrow--next" data-facts-arrow="1" aria-label="Next">
                      <i className="fas fa-chevron-right" aria-hidden="true"></i>
                    </button>
                    <div id="factsDots" className="pd__dots"></div>
                    <script
                      dangerouslySetInnerHTML={{
                        __html: `(function(){var t=document.getElementById('factsTrack'),d=document.getElementById('factsDots');if(!t||!d)return;var paused=false;function step(){return t.querySelector('.pd__fact').offsetWidth+14}function count(){return Math.max(1,Math.round((t.scrollWidth-t.clientWidth)/step())+1)}function cur(){return Math.round(t.scrollLeft/step())}function go(i){t.scrollTo({left:i*step(),behavior:'smooth'})}function mark(){var k=cur(),a=d.children;for(var i=0;i<a.length;i++)a[i].className='pd__dot'+(i===k?' is-active':'')}function build(){var n=count();d.innerHTML='';for(var i=0;i<n;i++){var b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Go to slide '+(i+1));(function(i){b.onclick=function(){go(i)}})(i);d.appendChild(b)}mark()}build();t.addEventListener('scroll',mark);window.addEventListener('resize',build);var box=t.parentNode;box.addEventListener('mouseenter',function(){paused=true});box.addEventListener('mouseleave',function(){paused=false});box.addEventListener('click',function(e){var b=e.target.closest('[data-facts-arrow]');if(!b)return;var n=count(),k=cur()+Number(b.dataset.factsArrow);go(k<0?n-1:k>n-1?0:k)});setInterval(function(){if(paused)return;var n=count(),k=cur();go(k>=n-1?0:k+1)},3000)})();`,
                      }}
                    />
                  </>
                )}
              </div>
            )}

            <div className="pd__panel">
              <h3 className="pd__h">Administrative details</h3>
              <dl className="pd__dl">
                {rows.map(([label, value]) => (
                  <div key={label} className="pd__row">
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {bearers.length > 0 && (
              <div className="pd__panel">
                <h3 className="pd__h">Office bearers</h3>
                <div className="pd__bearers">
                  {bearers.map(({ role, name, tel, image }) => (
                    <div key={role} className="pd__person">
                      <span className="pd__avatar" style={{ overflow: "hidden" }}>
                        {image ? (
                          <img src={image} alt={name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        ) : (
                          <i className="fas fa-user-tie" aria-hidden="true"></i>
                        )}
                      </span>
                      <span>
                        <span className="pd__role">{role}</span>
                        <span className="pd__name">{name}</span>
                        {tel && (
                          <a className="pd__tel" href={`tel:${tel.replace(/\s/g, "")}`}>{tel}</a>
                        )}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="pd__office">
              <h3>Panchayat office</h3>
              {address && (
                <span className="pd__line">
                  <i className="fas fa-map-marker-alt" aria-hidden="true"></i>
                  {address}
                </span>
              )}
              {office?.office_hours && (
                <span className="pd__line">
                  <i className="far fa-clock" aria-hidden="true"></i>
                  {office.office_hours}
                </span>
              )}
              {phone && (
                <a className="pd__line" href={`tel:${phone.replace(/\s/g, "")}`}>
                  <i className="fas fa-phone-alt" aria-hidden="true"></i>
                  {phone}
                </a>
              )}
              {office?.email && (
                <a className="pd__line" href={`mailto:${office.email}`}>
                  <i className="far fa-envelope" aria-hidden="true"></i>
                  {office.email}
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      <FounderSection />

      <section className="cc" aria-label="Citizen corner">
        <div className="cc__inner">
          <aside className="cz" id="citizen-corner" aria-labelledby="citizen-corner-title">
            <div className="cz__head">
              <h2 id="citizen-corner-title" className="cz__title">
                Citizen <span>Corner</span>
              </h2>
              <p className="cz__sub">Apply for certificates and services online.</p>
            </div>
            <ul className="cz__list">
              {CERTIFICATES.map(({ title, icon, href }) => (
                <li key={title}>
                  <a href={href} className="cz__link" {...(isExternal(href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                    <span className="cz__icon" aria-hidden="true">
                      <i className={icon}></i>
                    </span>
                    <span className="cz__name">{title}</span>
                    <i className="fas fa-chevron-right cz__arrow" aria-hidden="true"></i>
                  </a>
                </li>
              ))}
            </ul>
            <a href="/service" className="cz__more">View all services</a>
          </aside>
        </div>
      </section>
    </>
  );
}
