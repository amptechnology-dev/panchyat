"use client";

import { useCallback, useEffect, useRef, useState } from "react";


// ===== EDIT THESE (all values are placeholders) =====
const DATA = {
  // image: put your photos in  public/images/schemes/  and use the paths below.
  schemes: [
    { name: "MGNREGA", icon: "fas fa-hard-hat", image: "/MNREGA.jpg", desc: "100 days of guaranteed wage employment to rural households.", who: "Rural job-card holders", status: "Open" },
    { name: "Pradhan Mantri Awas Yojana", icon: "fas fa-home", image: "/Awas.jpg", desc: "Financial help to build a pucca house for eligible families.", who: "Houseless / kutcha-house families", status: "Open" },
    { name: "Swasthya Sathi", icon: "fas fa-heartbeat", image: "/images/schemes/swasthya-sathi.jpg", desc: "Cashless health cover for hospital treatment.", who: "All eligible families", status: "Open" },
    { name: "Kanyashree", icon: "fas fa-graduation-cap", image: "/images/schemes/kanyashree.jpg", desc: "Education support for girl students.", who: "Girl students, class 8 and above", status: "Open" },
    { name: "Annapurna Bhandar", icon: "fas fa-hand-holding-usd", image: "/annapurna.avif", desc: "Monthly income support for women heads of family.", who: "Women aged 25 to 60", status: "Open" },
    { name: "Krishak Bandhu", icon: "fas fa-seedling", image: "/krishak.jpg", desc: "Support and insurance for farmers.", who: "Registered farmers", status: "Closed" },
  ],
};

const AUTOPLAY_MS = 5000;
const GAP = 18;

const css = `
.sd { background: #fff6ec; padding: 64px 20px; }
.sd__inner { max-width: 1240px; margin: 0 auto; }
.sd__title {
  margin: 0 0 8px;
  font-family: "Anton", "Impact", sans-serif;
  font-weight: 400;
  font-size: clamp(2rem, 4.4vw, 3.2rem);
  line-height: 1.05;
  text-transform: uppercase;
  color: #e65100;
}
.sd__sub { margin: 0 0 28px; max-width: 62ch; color: #5c5c55; line-height: 1.7; }

.sd__panel { padding: 24px; background: #fff; border-radius: 22px; box-shadow: 0 10px 28px rgba(128, 0, 32, 0.1); }

/* schemes slider */
.sd__slider { position: relative; }
.sd__strack {
  display: flex;
  gap: ${GAP}px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scroll-behavior: smooth;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
}
.sd__strack::-webkit-scrollbar { display: none; }

.sd__scard {
  --accent: #e65100;
  position: relative;
  flex: 0 0 100%;
  scroll-snap-align: start;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  min-height: 520px;
  padding: 48px 44px 44px;
  overflow: hidden;
  border-radius: 20px;
  border-bottom: 5px solid var(--accent);
  background: #222;
  color: #fff;
  isolation: isolate;
}
.sd__scard:nth-child(3n + 2) { --accent: #c65d12; }
.sd__scard:nth-child(3n) { --accent: #800020; }

/* image at the back */
.sd__sbg {
  position: absolute;
  inset: 0;
  z-index: -2;
  background-color: #e8dccb;
  background-size: cover;
  background-position: center;
  transition: transform 0.5s ease;
}
.sd__scard:hover .sd__sbg { transform: scale(1.06); }

/* black overlay for text visibility */
.sd__scard::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.85) 0%, rgba(0, 0, 0, 0.4) 50%, rgba(0, 0, 0, 0.05) 100%);
}

.sd__badge { position: absolute; top: 20px; right: 20px; padding: 4px 14px; border-radius: 999px; font-size: 0.74rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #fff; background: #5c5c55; }
.sd__badge[data-s="Open"] { background: #800020; }
.sd__badge[data-s="Closed"] { background: #5c5c55; }

.sd__sicon {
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
.sd__scname { margin: 0 0 10px; font-size: clamp(1.7rem, 3.2vw, 2.6rem); font-weight: 700; color: #fff; }
.sd__scdesc { margin: 0 0 22px; max-width: 560px; color: rgba(255, 255, 255, 0.9); font-size: 1.1rem; line-height: 1.7; }
.sd__who {
  align-self: flex-start;
  padding: 12px 26px;
  border-radius: 999px;
  background: var(--accent);
  color: #fff;
  font-size: 0.95rem;
  font-weight: 700;
}

/* arrows */
.sd__arrow {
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
.sd__arrow:hover { background: #a63d0b; color: #fff; }
.sd__arrow--prev { left: -22px; }
.sd__arrow--next { right: -22px; }

/* dots */
.sd__dots { display: flex; justify-content: center; gap: 8px; margin-top: 16px; }
.sd__dot { width: 10px; height: 10px; padding: 0; border: 0; border-radius: 999px; background: #cfcfc8; cursor: pointer; transition: width 0.25s ease, background 0.25s ease; }
.sd__dot.is-active { width: 28px; background: #e65100; }

@media (max-width: 820px) { .sd__scard { min-height: 480px; padding: 32px 26px 28px; } }
@media (max-width: 520px) {
  .sd { padding: 44px 16px; }
  .sd__panel { padding: 18px; }
  .sd__scard { min-height: 460px; padding: 26px 20px 24px; }
  .sd__arrow { width: 34px; height: 34px; margin-top: -17px; font-size: 0.85rem; } .sd__arrow--prev { left: -17px; }
  .sd__arrow--next { right: -17px; }
}
`;

export default function SchemesSection() {
  const trackRef = useRef(null);
  const pausedRef = useRef(false);
  const [active, setActive] = useState(0);

  const getStep = useCallback(() => {
    const card = trackRef.current?.querySelector(".sd__scard");
    return card ? card.offsetWidth + GAP : 0;
  }, []);

  const go = useCallback(
    (dir) => {
      const track = trackRef.current;
      if (!track) return;
      const step = getStep();
      const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
      const atStart = track.scrollLeft <= 4;
      if (dir > 0 && atEnd) track.scrollTo({ left: 0 });
      else if (dir < 0 && atStart) track.scrollTo({ left: track.scrollWidth });
      else track.scrollBy({ left: step * dir });
    },
    [getStep]
  );

  const goTo = (i) => {
    trackRef.current?.scrollTo({ left: getStep() * i });
  };

  const onScroll = () => {
    const step = getStep();
    if (step && trackRef.current) {
      setActive(Math.round(trackRef.current.scrollLeft / step));
    }
  };

  // auto scroll (pauses while hovering / touching)
  useEffect(() => {
    const id = setInterval(() => {
      if (!pausedRef.current) go(1);
    }, AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [go]);

  return (
    <>
      <section className="sd" aria-labelledby="schemes-title">
        <style dangerouslySetInnerHTML={{ __html: css }} />
        <div className="sd__inner">
          <h2 id="schemes-title" className="sd__title">
            PROJECT AND SCHEMES
          </h2>
          <p className="sd__sub">
            Government schemes you can apply for, and who each scheme is meant for.
          </p>

          <div className="sd__panel">
            <div
              className="sd__slider"
              onMouseEnter={() => (pausedRef.current = true)}
              onMouseLeave={() => (pausedRef.current = false)}
              onTouchStart={() => (pausedRef.current = true)}
              onTouchEnd={() => (pausedRef.current = false)}
            >
              <button type="button" className="sd__arrow sd__arrow--prev" onClick={() => go(-1)} aria-label="Previous scheme">
                <i className="fas fa-chevron-left" aria-hidden="true"></i>
              </button>

              <div className="sd__strack" ref={trackRef} onScroll={onScroll}>
                {DATA.schemes.map((s) => (
                  <article key={s.name} className="sd__scard">
                    <div className="sd__sbg" style={{ backgroundImage: `url(${s.image})` }} aria-hidden="true" />
                    <span className="sd__badge" data-s={s.status}>{s.status}</span>
                    <span className="sd__sicon" aria-hidden="true">
                      <i className={s.icon}></i>
                    </span>
                    <h3 className="sd__scname">{s.name}</h3>
                    <p className="sd__scdesc">{s.desc}</p>
                    <span className="sd__who">For: {s.who}</span>
                  </article>
                ))}
              </div>

              <button type="button" className="sd__arrow sd__arrow--next" onClick={() => go(1)} aria-label="Next scheme">
                <i className="fas fa-chevron-right" aria-hidden="true"></i>
              </button>
            </div>

            <div className="sd__dots">
              {DATA.schemes.map((s, i) => (
                <button
                  key={s.name}
                  type="button"
                  className={`sd__dot${i === active ? " is-active" : ""}`}
                  onClick={() => goTo(i)}
                  aria-label={`Go to ${s.name}`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>
      
    </>
  );
}