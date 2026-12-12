import { getOfficeData } from "../data/officeData";
import Image from "next/image";
import heroImage from "../../../public/BANNER34.png";
import HeroSection from "../components/Hero";
import ChakraParticles from "../components/ChakraParticles";

const ANNOUNCEMENT_ROUTE = "/notices";

const heroCss = `
.gp-hero {
  position: relative;
  width: 100%;
  min-height: 78vh;
  display: grid;
  place-items: center start;
  padding: 72px clamp(24px, 5vw, 72px);
  text-align: left;
  background-color: #e2e2e2;
  background-size: cover;
  background-position: center;
  overflow: hidden;
}
.gp-hero::before {
  z-index: 1;
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(0, 0, 0, 0.35), rgba(0, 0, 0, 0.55));
}
.gp-hero__inner { position: relative; z-index: 1; }
.gp-hero__title {
  margin: 0 0 28px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  max-width: 58%;
  color: #fff;
  font-family: "Anton", "Impact", sans-serif;
  font-weight: 400;
  line-height: 1.05;
  letter-spacing: 0.02em;
  text-align: left;
  text-transform: uppercase;
  text-shadow: 0 6px 30px rgba(0, 0, 0, 0.35);
}
.gp-hero__title span { white-space: nowrap; }
.gp-hero__title span:first-child { font-size: clamp(2.2rem, 6vw, 5.5rem); }
.gp-hero__title span:not(:first-child) { font-size: clamp(1.5rem, 3.6vw, 3.4rem); }
@media (max-width: 900px) {
  .gp-hero__title { max-width: 100%; }
}
.gp-hero__actions { display: flex; flex-wrap: wrap; justify-content: flex-start; gap: 12px; }
.gp-hero__btn {
  padding: 14px 30px;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  text-decoration: none;
  transition: transform 0.2s ease, background 0.2s ease, color 0.2s ease;
}
.gp-hero__btn:hover { transform: translateY(-2px); }
.gp-hero__btn--solid { background: #800020; border: 1.5px solid #800020; color: #fff; }
.gp-hero__btn--outline { background: transparent; border: 1.5px solid #fff; color: #fff; }
.gp-hero__btn--outline:hover { background: #fff; color: #1d1d1b; }

.vu-panel--dynamic {
  position: relative;
  background-size: cover !important;
  background-position: center !important;
  background-repeat: no-repeat !important;
}
.vu-panel--dynamic .vu-panel__text { position: relative; z-index: 1; }
.vu-panel--dynamic .vu-panel__line {
  color: #fff;
  text-shadow: 0 4px 24px rgba(0, 0, 0, 0.45);
}
`;

const runnerCss = `
.rn { display: flex; align-items: stretch; width: 100%; overflow: hidden; color: #fff; }

/* remove the cream gaps around the banner */
main.hero-page.hero-page--video,
main.hero-page.hero-page--video .vu-stack,
main.hero-page.hero-page--video .vu-stack__hero,
main.hero-page.hero-page--video .hero-frame,
main.hero-page.hero-page--video .hero-frame--video,
main.hero-page.hero-page--video .hero-frame--vu {
  margin: 0 !important;
  padding: 0 !important;
  gap: 0 !important;
  row-gap: 0 !important;
  border: 0 !important;
  background: transparent !important;
  min-height: 0 !important;
}
main.hero-page.hero-page--video .vu-stack > * { margin-block: 0 !important; }
main.hero-page.hero-page--video .gp-hero { margin: 0 !important; }
.rn--top, .rn--bottom { position: absolute; left: 0; right: 0; z-index: 3; }
.rn--top { top: 0; }
.rn--bottom { bottom: 0; }
.rn--blue, .rn--green { background: #800020; }
.rn__label {
  position: relative;
  z-index: 1;
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 10px;
  padding: 0 34px 0 20px;
  background: #e65100;
  clip-path: polygon(0 0, calc(100% - 16px) 0, 100% 50%, calc(100% - 16px) 100%, 0 100%);
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  white-space: nowrap;
}
.rn__view {
  display: flex;
  flex: 1;
  align-items: center;
  min-width: 0;
  overflow: hidden;
  -webkit-mask-image: linear-gradient(90deg, transparent, #000 24px, #000 calc(100% - 24px), transparent);
  mask-image: linear-gradient(90deg, transparent, #000 24px, #000 calc(100% - 24px), transparent);
}
.rn__track {
  display: flex;
  width: max-content;
  margin: 0;
  padding: 0;
  list-style: none;
  animation: rn-run var(--rn-dur, 60s) linear infinite;
}
.rn:hover .rn__track,
.rn__track:focus-within { animation-play-state: paused; }
.rn__track li { flex: 0 0 auto; padding: 12px 0; }
.rn__track a {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 0 30px;
  color: #fff;
  font-size: 0.92rem;
  font-weight: 500;
  text-decoration: none;
}
.rn__track a::after { content: "\\25C6"; position: absolute; right: -6px; color: #ffb066; font-size: 0.6rem; }
.rn__track a:hover { text-decoration: underline; }
.rn__new {
  padding: 2px 8px;
  border-radius: 999px;
  background: #e65100;
  font-size: 0.64rem;
  font-weight: 800;
  letter-spacing: 0.08em;
}
.rn__all {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  padding: 0 18px;
  background: rgba(0, 0, 0, 0.2);
  color: #fff;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-decoration: none;
  text-transform: uppercase;
}
.rn__all:hover { background: rgba(0, 0, 0, 0.35); color: #fff; }
@keyframes rn-run { to { transform: translateX(-25%); } }
@media (max-width: 640px) {
  .rn__label { padding: 0 26px 0 12px; font-size: 0.7rem; }
  .rn__label i { display: none; }
  .rn__all { padding: 0 10px; font-size: 0.65rem; }
}
@media (prefers-reduced-motion: reduce) {
  .rn__track { animation: none; }
  .rn__view { overflow-x: auto; }
  .rn__track li[aria-hidden="true"] { display: none; }
}
`;

const getFileUrl = (link) => {
  if (!link || link === "null") return "";
  const path = link.replace(/\\/g, "/");
  if (/^https?:\/\//i.test(path)) return path;
  return `${process.env.NEXT_PUBLIC_BACKPUBLIC}/${path.replace(/^public\//, "")}`;
};

async function getAnnouncements() {
  try {
    const res = await fetch(`${process.env.BACKLINK}/public/notice?type=announcement`, {
      headers: { "x-api-key": process.env.API_KEY, "office-id": process.env.OFFICE },
      next: { revalidate: 60 },
    });
    if (!res.ok) return [];
    const json = await res.json();
    const now = Date.now();

    return (Array.isArray(json?.data) ? json.data : []).map((n) => {
      const file = getFileUrl(n.link);
      const age = now - new Date(n.start_date).getTime();
      return {
        text: n.title,
        href: file || ANNOUNCEMENT_ROUTE,
        external: Boolean(file),
        isNew: age >= 0 && age <= 7 * 86400000,
      };
    });
  } catch {
    return [];
  }
}

function Runner({ label, icon, items, tone, href, place }) {
  // Kom item holeo bar ta jeno bhora thake
  const base = Array.from({ length: Math.max(items.length, 4) }, (_, i) => items[i % items.length]);
  const loop = [...base, ...base, ...base, ...base];

  return (
    <div className={`rn rn--${tone}${place ? ` rn--${place}` : ""}`} role="region" aria-label={label}>
      <div className="rn__label">
        <i className={icon} aria-hidden="true"></i>
        {label}
      </div>
      <div className="rn__view">
        <ul className="rn__track" style={{ "--rn-dur": `${base.length * 15}s` }}>
          {loop.map((item, i) => {
            const duplicate = i >= items.length;
            return (
              <li key={i} aria-hidden={duplicate ? "true" : undefined}>
                <a
                  href={item.href}
                  target={item.external ? "_blank" : undefined}
                  rel={item.external ? "noopener noreferrer" : undefined}
                  tabIndex={duplicate ? -1 : undefined}
                >
                  {item.isNew && <b className="rn__new">NEW</b>}
                  {item.text}
                </a>
              </li>
            );
          })}
        </ul>
      </div>
      <a className="rn__all" href={href}>
        View all
      </a>
    </div>
  );
}

const resolveSrc = (value) => {
  if (typeof value !== "string" || !value.trim()) return "";
  const v = value.trim();
  if (/^https?:\/\//i.test(v)) return v;
  const back = process.env.NEXT_PUBLIC_BACKPUBLIC || "";
  return `${back}/${v.replace(/^public\//, "").replace(/^\/+/, "")}`;
};

const splitLines = (text) =>
  typeof text === "string"
    ? text.split(/\n|\|/).map((t) => t.trim()).filter(Boolean)
    : [];

const splitOfficeName = (name) => {
  const manual = splitLines(name);
  if (manual.length > 1) return manual;
  const words = name.split(/\s+/);
  if (words.length <= 2) return [name];
  return [words.slice(0, 2).join(" "), words.slice(2).join(" ")];
};

export default async function videosPage({ withChakra = false } = {}) {
  const [videos, announcements] = await Promise.all([getOfficeData(), getAnnouncements()]);
  const data = videos?.data;
  const bannerUrl = data?.video_banner;

  const images = Array.isArray(data?.banner) ? data.banner : [];
  const texts = Array.isArray(data?.banner_text) ? data.banner_text : [];

  const slides = images
    .map((img, i) => ({ image: resolveSrc(img), lines: splitLines(texts[i]) }))
    .filter((s) => s.image);

  const heroSlide = bannerUrl ? null : slides[0] || null;
  const officeName = (data?.name || "").trim();
  const heroLines = heroSlide?.lines?.length
    ? heroSlide.lines
    : officeName
    ? splitOfficeName(officeName)
    : ["AMP TECHNOLOGY", "GRAM PANCHAYAT"];

  return (
    <main className="hero-page hero-page--video">
      <style dangerouslySetInnerHTML={{ __html: heroCss + runnerCss }} />
      <div className="vu-stack">
        <section
          className={`hero-frame hero-frame--video vu-stack__hero${bannerUrl ? "" : " hero-frame--vu"}`}
        >
          {bannerUrl ? (
            <HeroSection data={bannerUrl} />
          ) : (
            <div className="gp-hero">
              <Image src={heroImage} alt="" fill priority sizes="100vw" quality={75} style={{ objectFit: "cover" }} />
              {announcements.length > 0 && (
                <Runner
                  label="Announcements"
                  icon="fas fa-bell"
                  items={announcements}
                  tone="green"
                  href={ANNOUNCEMENT_ROUTE}
                  place="bottom"
                />
              )}
              {withChakra && <ChakraParticles />}
              <div className="gp-hero__inner">
                <h1 className="gp-hero__title">
                  {heroLines.map((line, i) => (
                    <span key={i}>{line}</span>
                  ))}
                </h1>
                <div className="gp-hero__actions">
                  <a href="/service" className="gp-hero__btn gp-hero__btn--solid">
                    Our Services
                  </a>
                  <a href="/grievance" className="gp-hero__btn gp-hero__btn--outline">
                    Contact Us
                  </a>
                </div>
              </div>
            </div>
          )}
        </section>

        {slides.map((slide, i) => (
          <section
            key={i}
            className={`vu-panel vu-panel--dynamic ${i % 2 === 0 ? "vu-panel--one" : "vu-panel--two"}`}
            style={{
              backgroundImage: `linear-gradient(180deg, rgba(0,0,0,0.3), rgba(0,0,0,0.5)), url(${slide.image})`,
            }}
          >
            <div className="vu-panel__text">
              {slide.lines.map((line, j) => (
                <span key={j} className="vu-panel__line">
                  {line}
                </span>
              ))}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}