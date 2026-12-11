"use client";

import { useCallback, useEffect, useRef, useState } from "react";


// ===== SERVICES: EDIT THESE =====
// image: photos are in the  public/  folder; write the path as "/file name.ext".
// icon: any Font Awesome class. phone / timing / tag are optional.
const SERVICES = [
  {
    title: "Ambulance Service",
    icon: "fas fa-ambulance",
    image: "/ambulance service.avif",
    desc: "Emergency patient transport to the nearest hospital or health centre.",
    timing: "24 x 7",
    phone: "+91 98765 43210",
    tag: "Emergency",
  },
  {
    title: "Water Tank & Supply",
    icon: "fas fa-tint",
    image: "/water tank.jpg",
    desc: "Overhead tank and pipeline drinking water supply to all Gram Sansads.",
    timing: "6:00 AM - 8:00 AM, 5:00 PM - 7:00 PM",
    phone: "+91 98765 43211",
  },
  {
    title: "Street Lighting",
    icon: "fas fa-lightbulb",
    image: "/street light.jpg",
    desc: "Report a faulty street light and get it repaired by the panchayat.",
    timing: "Complaints: Mon to Sat",
    phone: "+91 98765 43212",
  },
  {
    title: "Garbage Collection",
    icon: "fas fa-trash-alt",
    image: "/garbage collection.jpg",
    desc: "Door-to-door waste collection and village cleanliness drives.",
    timing: "Every morning, 7:00 AM",
  },
  {
    title: "Drainage & Sanitation",
    icon: "fas fa-water",
    image: "/drainage.jpg",
    desc: "Drain cleaning, toilet maintenance and sanitation support.",
    timing: "Mon to Sat",
    phone: "+91 98765 43213",
  },
  {
    title: "Community Hall",
    icon: "fas fa-landmark",
    image: "/community hall.avif",
    desc: "Book the community hall for weddings, meetings and local events.",
    timing: "Apply at the Panchayat office",
  },
  {
    title: "Cremation Ground",
    icon: "fas fa-dove",
    image: "/creamtion ground.webp",
    desc: "Maintained cremation and burial ground facilities for the village.",
    timing: "Open all day",
    phone: "+91 98765 43214",
  },
  {
    title: "Health Sub-centre",
    icon: "fas fa-clinic-medical",
    image: "/healthsub.avif",
    desc: "Primary healthcare, vaccination camps and mother-and-child care.",
    timing: "10:00 AM - 4:00 PM",
  },
];

const AUTOPLAY_MS = 5000;
const GAP = 18;

const css = `
.sv { background: #fff; padding: 64px 20px; }
.sv__inner { max-width: 1240px; margin: 0 auto; }
.sv__head { margin-bottom: 28px; }
.sv__title {
  margin: 0 0 8px;
  font-family: "Anton", "Impact", sans-serif;
  font-weight: 400;
  font-size: clamp(2rem, 4.4vw, 3.2rem);
  line-height: 1.05;
  text-transform: uppercase;
  color: #1d1d1b;
}
.sv__title span { color: #e65100; }
.sv__sub { margin: 0; max-width: 62ch; color: #5c5c55; line-height: 1.7; }

/* ---------- slider ---------- */
.sv__slider { position: relative; }
.sv__track {
  display: flex;
  gap: ${GAP}px;
  padding: 8px 0 14px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scroll-behavior: smooth;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
}
.sv__track::-webkit-scrollbar { display: none; }

.sv__card {
  --accent: #e65100;
  position: relative;
  flex: 0 0 100%;
  scroll-snap-align: start;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  min-height: 560px;
  padding: 48px 48px 44px;
  overflow: hidden;
  border-radius: 20px;
  border-bottom: 5px solid var(--accent);
  background: #222;
  color: #fff;
  isolation: isolate;
  cursor: zoom-in;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.sv__card:nth-child(3n + 2) { --accent: #c65d12; }
.sv__card:nth-child(3n) { --accent: #800020; }
.sv__card:hover { transform: translateY(-5px); box-shadow: 0 14px 28px rgba(0, 0, 0, 0.28); }

/* image at the back */
.sv__bg {
  position: absolute;
  inset: 0;
  z-index: -2;
  background-size: cover;
  background-position: center;
  transition: transform 0.5s ease;
}
.sv__card:hover .sv__bg { transform: scale(1.04); }

/* light overlay: only the bottom (where the text is) is dark, the rest of the photo stays clear */
.sv__card::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  background: linear-gradient(
    to top,
    rgba(0, 0, 0, 0.82) 0%,
    rgba(0, 0, 0, 0.6) 34%,
    rgba(0, 0, 0, 0.18) 66%,
    rgba(0, 0, 0, 0) 100%
  );
}

.sv__icon {
  display: grid;
  place-items: center;
  width: 78px;
  height: 78px;
  margin-bottom: 20px;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.18);
  backdrop-filter: blur(4px);
  color: #fff;
  font-size: 2rem;
}
.sv__tag {
  position: absolute;
  top: 16px;
  right: 16px;
  padding: 3px 10px;
  border-radius: 999px;
  background: #c62828;
  color: #fff;
  font-size: 0.64rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

/* "View photo" button (top-left) */
.sv__view {
  position: absolute;
  top: 16px;
  left: 16px;
  z-index: 3;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border: 1px solid rgba(255, 255, 255, 0.75);
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(4px);
  color: #fff;
  font: inherit;
  font-size: 0.74rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  cursor: pointer;
  transition: background 0.2s ease, border-color 0.2s ease;
}
.sv__view:hover { background: var(--accent); border-color: var(--accent); }
.sv__view:focus-visible { outline: 3px solid #ff9933; outline-offset: 3px; }

.sv__name { margin: 0 0 10px; font-size: clamp(1.7rem, 3.2vw, 2.6rem); font-weight: 700; color: #fff; text-shadow: 0 2px 12px rgba(0, 0, 0, 0.7); }
.sv__desc { margin: 0 0 20px; max-width: 560px; color: #fff; font-size: 1.1rem; line-height: 1.7; text-shadow: 0 2px 10px rgba(0, 0, 0, 0.7); }
.sv__time { display: flex; gap: 10px; align-items: flex-start; margin-bottom: 18px; color: #fff; font-size: 1rem; font-weight: 600; text-shadow: 0 2px 10px rgba(0, 0, 0, 0.7); }
.sv__time i { margin-top: 3px; color: #ffb74d; }
.sv__call {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  align-self: flex-start;
  padding: 14px 28px;
  border-radius: 999px;
  background: var(--accent);
  color: #fff;
  font-size: 0.95rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-decoration: none;
  cursor: pointer;
  transition: filter 0.2s ease;
}
.sv__call:hover { filter: brightness(0.88); }

/* arrows */
.sv__arrow {
  position: absolute;
  top: 50%;
  z-index: 5;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  margin-top: -22px;
  border: 0;
  border-radius: 50%;
  background: #fff;
  color: #a63d0b;
  font-size: 1rem;
  cursor: pointer;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.3);
  transition: background 0.2s ease, color 0.2s ease;
}
.sv__arrow:hover { background: #a63d0b; color: #fff; }
.sv__arrow--prev { left: -14px; }
.sv__arrow--next { right: -14px; }

/* dots */
.sv__dots { display: flex; justify-content: center; gap: 8px; margin-top: 10px; }
.sv__dot {
  width: 10px;
  height: 10px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: #cfcfc8;
  cursor: pointer;
  transition: width 0.25s ease, background 0.25s ease;
}
.sv__dot.is-active { width: 28px; background: #e65100; }

/* ---------- photo modal ---------- */
.sv__zoom { margin: auto; padding: 0; border: 0; background: transparent; overflow: visible; max-width: none; max-height: none; }
.sv__zoom::backdrop { background: rgba(0, 0, 0, 0.8); backdrop-filter: blur(3px); }
body:has(.sv__zoom[open]) { overflow: hidden; }
.sv__zbox {
  display: flex;
  flex-direction: column;
  width: min(1000px, calc(100vw - 32px));
  max-height: calc(100vh - 32px);
  overflow: hidden;
  background: #fff;
  border-top: 5px solid #e65100;
  border-radius: 16px;
  box-shadow: 0 30px 70px rgba(0, 0, 0, 0.5);
  animation: sv-pop 0.25s ease;
}
.sv__zhead { display: flex; align-items: center; gap: 12px; padding: 14px 18px; border-bottom: 1px solid #eee5da; }
.sv__zicon { flex: none; display: grid; place-items: center; width: 38px; height: 38px; border-radius: 10px; background: #fff6ec; color: #e65100; font-size: 1.1rem; }
.sv__zhead h2 { flex: 1; min-width: 0; margin: 0; overflow: hidden; color: #640d24; font-size: 1.2rem; text-overflow: ellipsis; white-space: nowrap; }
.sv__zcount { flex: none; padding: 4px 12px; border-radius: 999px; background: #e65100; color: #fff; font-size: 0.72rem; font-weight: 700; letter-spacing: 0.08em; }
.sv__zclose { flex: none; width: 36px; height: 36px; border: 0; border-radius: 50%; background: #fff6ec; color: #1d1d1b; font-size: 1.4rem; line-height: 1; cursor: pointer; transition: background 0.2s ease, color 0.2s ease; }
.sv__zclose:hover { background: #e65100; color: #fff; }

.sv__zstage { position: relative; display: grid; place-items: center; height: min(60vh, 540px); background: #15110e; }
.sv__zstage img { display: block; max-width: 100%; max-height: 100%; object-fit: contain; }
.sv__znav { position: absolute; top: 50%; transform: translateY(-50%); width: 46px; height: 46px; border: 0; border-radius: 50%; background: rgba(255, 255, 255, 0.92); color: #640d24; font-size: 1.5rem; line-height: 1; cursor: pointer; box-shadow: 0 4px 14px rgba(0, 0, 0, 0.35); transition: background 0.2s ease, color 0.2s ease; }
.sv__znav:hover { background: #e65100; color: #fff; }
.sv__znav--prev { left: 12px; }
.sv__znav--next { right: 12px; }

.sv__zfoot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 24px; padding: 14px 18px; background: #fff6ec; }
.sv__zfoot p { flex: 1 1 320px; margin: 0; color: #3b3b36; line-height: 1.6; }
.sv__zmeta { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 18px; }
.sv__ztime { color: #640d24; font-size: 0.9rem; font-weight: 600; }
.sv__ztime i { margin-right: 6px; color: #e65100; }
.sv__zcall { display: inline-flex; align-items: center; gap: 8px; padding: 10px 20px; border-radius: 999px; background: #e65100; color: #fff; font-size: 0.85rem; font-weight: 700; text-decoration: none; transition: background 0.2s ease; }
.sv__zcall:hover { background: #800020; color: #fff; }
@keyframes sv-pop { from { opacity: 0; transform: scale(0.92); } }

@media (max-width: 820px) {
  .sv__card { min-height: 500px; padding: 32px 26px 28px; }
}
@media (max-width: 520px) {
  .sv { padding: 44px 16px; }
  .sv__card { min-height: 480px; padding: 26px 20px 24px; }
  .sv__arrow--prev { left: 4px; }
  .sv__arrow--next { right: 4px; }
  .sv__zstage { height: min(46vh, 340px); }
  .sv__znav { width: 38px; height: 38px; }
}
@media (prefers-reduced-motion: reduce) { .sv__zbox { animation: none; } .sv__bg { transition: none; } }
`;

// Popup with the service photo. Arrows / arrow keys browse all service photos.
function ServiceViewer({ items, start, onClose }) {
  const ref = useRef(null);
  const [i, setI] = useState(start);
  const total = items.length;
  const item = items[i];

  const prev = () => setI((n) => (n - 1 + total) % total);
  const next = () => setI((n) => (n + 1) % total);

  useEffect(() => {
    if (!ref.current.open) ref.current.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      className="sv__zoom"
      aria-label={item.title}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current.close()}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") prev();
        if (e.key === "ArrowRight") next();
      }}
    >
      <div className="sv__zbox">
        <div className="sv__zhead">
          <span className="sv__zicon" aria-hidden="true">
            <i className={item.icon}></i>
          </span>
          <h2>{item.title}</h2>
          <span className="sv__zcount">
            {i + 1} / {total}
          </span>
          <button type="button" className="sv__zclose" onClick={() => ref.current.close()} aria-label="Close">
            &times;
          </button>
        </div>

        <div className="sv__zstage">
          <img src={encodeURI(item.image)} alt={item.title} />
          <button type="button" className="sv__znav sv__znav--prev" onClick={prev} aria-label="Previous photo">
            &#8249;
          </button>
          <button type="button" className="sv__znav sv__znav--next" onClick={next} aria-label="Next photo">
            &#8250;
          </button>
        </div>

        <div className="sv__zfoot">
          <p>{item.desc}</p>
          <div className="sv__zmeta">
            {item.timing && (
              <span className="sv__ztime">
                <i className="far fa-clock" aria-hidden="true"></i>
                {item.timing}
              </span>
            )}
            {item.phone && (
              <a className="sv__zcall" href={`tel:${item.phone.replace(/\s/g, "")}`}>
                <i className="fas fa-phone-alt" aria-hidden="true"></i> {item.phone}
              </a>
            )}
          </div>
        </div>
      </div>
    </dialog>
  );
}

export default function ServicesSection() {
  const trackRef = useRef(null);
  const pausedRef = useRef(false);
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState(null); // index of the service whose photo is open

  const getStep = () => {
    const card = trackRef.current?.querySelector(".sv__card");
    return card ? card.offsetWidth + GAP : 0;
  };

  const go = useCallback((dir) => {
    const track = trackRef.current;
    if (!track) return;
    const step = getStep();
    const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    const atStart = track.scrollLeft <= 4;
    if (dir > 0 && atEnd) track.scrollTo({ left: 0 });
    else if (dir < 0 && atStart) track.scrollTo({ left: track.scrollWidth });
    else track.scrollBy({ left: step * dir });
  }, []);

  const goTo = (i) => {
    trackRef.current?.scrollTo({ left: getStep() * i });
  };

  const onScroll = () => {
    const step = getStep();
    if (step) setActive(Math.round(trackRef.current.scrollLeft / step));
  };

  // autoplay (pauses while hovering / touching, and while the photo modal is open)
  useEffect(() => {
    if (zoom !== null) return;
    const id = setInterval(() => {
      if (!pausedRef.current) go(1);
    }, AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [go, zoom]);

  return (
    <>
      <section className="sv" aria-labelledby="services-title">
        <style dangerouslySetInnerHTML={{ __html: css }} />
        <div className="sv__inner">
          <div className="sv__head">
            <h2 id="services-title" className="sv__title">
              Panchayat <span>Services</span>
            </h2>
            <p className="sv__sub">
              Essential services available to every resident, with timings and contact numbers.
            </p>
          </div>

          <div
            className="sv__slider"
            onMouseEnter={() => (pausedRef.current = true)}
            onMouseLeave={() => (pausedRef.current = false)}
            onTouchStart={() => (pausedRef.current = true)}
            onTouchEnd={() => (pausedRef.current = false)}
          >
            <button type="button" className="sv__arrow sv__arrow--prev" onClick={() => go(-1)} aria-label="Previous services">
              <i className="fas fa-chevron-left" aria-hidden="true"></i>
            </button>

            <div className="sv__track" ref={trackRef} onScroll={onScroll}>
              {SERVICES.map(({ title, icon, image, desc, timing, phone, tag }, idx) => (
                <article key={title} className="sv__card" onClick={() => setZoom(idx)}>
                  <div className="sv__bg" style={{ backgroundImage: `url("${encodeURI(image)}")` }} aria-hidden="true" />
                  {tag && <span className="sv__tag">{tag}</span>}
                  <button
                    type="button"
                    className="sv__view"
                    onClick={(e) => {
                      e.stopPropagation();
                      setZoom(idx);
                    }}
                    aria-label={`View photo of ${title}`}
                  >
                    <i className="fas fa-expand" aria-hidden="true"></i> View photo
                  </button>
                  <span className="sv__icon" aria-hidden="true">
                    <i className={icon}></i>
                  </span>
                  <h3 className="sv__name">{title}</h3>
                  <p className="sv__desc">{desc}</p>
                  {timing && (
                    <div className="sv__time">
                      <i className="far fa-clock" aria-hidden="true"></i>
                      <span>{timing}</span>
                    </div>
                  )}
                  {phone && (
                    <a
                      className="sv__call"
                      href={`tel:${phone.replace(/\s/g, "")}`}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <i className="fas fa-phone-alt" aria-hidden="true"></i> {phone}
                    </a>
                  )}
                </article>
              ))}
            </div>

            <button type="button" className="sv__arrow sv__arrow--next" onClick={() => go(1)} aria-label="Next services">
              <i className="fas fa-chevron-right" aria-hidden="true"></i>
            </button>
          </div>

          <div className="sv__dots">
            {SERVICES.map((s, i) => (
              <button
                key={s.title}
                type="button"
                className={`sv__dot${i === active ? " is-active" : ""}`}
                onClick={() => goTo(i)}
                aria-label={`Go to ${s.title}`}
              />
            ))}
          </div>
        </div>

        {zoom !== null && <ServiceViewer items={SERVICES} start={zoom} onClose={() => setZoom(null)} />}
      </section>
      
    </>
  );
}