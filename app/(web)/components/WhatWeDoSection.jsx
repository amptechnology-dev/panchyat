"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/* ===================== 1. OUR VISION: EDIT THESE ===================== */
const VISION = {
  subtitle:
    "A self-reliant, clean and prosperous village where every family has opportunity.",
  items: [
    {
      title: "Self-reliant Village",
      text: "Strengthening local livelihoods, agriculture and small businesses so every family can earn with dignity.",
    },
    {
      title: "Clean & Green",
      text: "Safe drinking water, proper sanitation, waste management and a greener environment in every ward.",
    },
    {
      title: "Inclusive Growth",
      text: "Equal opportunity and care for women, children, the elderly, SC/ST families and persons with disabilities.",
    },
    {
      title: "Transparent Governance",
      text: "Open Gram Sabhas, public notices and fair, timely services so every resident can trust the Panchayat.",
    },
  ],
};

/* ========= 2. PANCHAYAT DEVELOPMENT & ACTIVITIES: EDIT THESE ========= */
const DATA = {
  // image: photos are in the  public/  folder; write the path as "/file name.ext".
  developments: [
    { name: "Village road repair, Ward 1 to 4", icon: "fas fa-road", image: "/road repair.jpg", place: "Gram Sansad 1 - 4", cost: 2400000, progress: 100, status: "Completed" },
    { name: "New overhead water tank", icon: "fas fa-tint", image: "/new water tank.jpg", place: "Gram Sansad 6", cost: 1850000, progress: 70, status: "Ongoing" },
    { name: "Community hall extension", icon: "fas fa-landmark", image: "/hallextension.PNG", place: "Gram Sansad 3", cost: 1200000, progress: 45, status: "Ongoing" },
    { name: "Solar street lights", icon: "fas fa-solar-panel", image: "/solarstreetlight.webp", place: "All Gram Sansads", cost: 950000, progress: 20, status: "Ongoing" },
    { name: "Primary school boundary wall", icon: "fas fa-school", image: "/primaryschool.jpg", place: "Gram Sansad 8", cost: 600000, progress: 0, status: "Planned" },
  ],
  // Gram Panchayat Development Plan
  plan: {
    year: "2026 - 27",
    total: 15000000,
    note: "Fund allocation of the annual Gram Panchayat Development Plan, by sector.",
    sectors: [
      { label: "Roads & infrastructure", amount: 4500000 },
      { label: "Drinking water & sanitation", amount: 3000000 },
      { label: "Health & nutrition", amount: 2000000 },
      { label: "Education", amount: 1800000 },
      { label: "Agriculture & livelihood", amount: 2200000 },
      { label: "Environment & others", amount: 1500000 },
    ],
  },
  activities: [
    { date: "05 Dec 2026", title: "Free health check-up camp", text: "Over 300 villagers were screened with doctors from the block hospital." },
    { date: "22 Nov 2026", title: "Gram Sabha meeting", text: "Annual plan and beneficiary list discussed with residents." },
    { date: "14 Nov 2026", title: "Village cleanliness drive", text: "Volunteers cleaned drains and public places across all Sansads." },
    { date: "02 Oct 2026", title: "Tree plantation programme", text: "500 saplings planted along roads and around the school grounds." },
  ],
};

const TABS = [
  { id: "developments", label: "Developments", icon: "fas fa-hard-hat" },
  { id: "plan", label: "Development Plan", icon: "fas fa-chart-pie" },
  { id: "activities", label: "Activities", icon: "fas fa-calendar-check" },
];

const rupees = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;
const pct = (part, whole) => (whole ? Math.round((part / whole) * 100) : 0);

const AUTOPLAY_MS = 5000;
const GAP = 18;

const css = `
/* ---------- OUR VISION ---------- */
.vu-work { padding: 72px 20px; background: #fff; }
.vu-work__inner { max-width: 1200px; margin: 0 auto; text-align: center; }
.vu-work__grid {
  margin-top: 32px;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  text-align: left;
}
.vu-work__card {
  display: block;
  padding: 22px;
  color: #1a1a1a;
  background: #f7f5f9;
  border: 1px solid rgba(128, 0, 32, 0.22);
  border-radius: 16px;
}
.vu-work__num { font-size: 0.8rem; font-weight: 700; color: #800020; }
.vu-work__title { margin: 8px 0; font-size: 1.05rem; font-weight: 700; }
.vu-work__text { margin: 0; font-size: 0.88rem; line-height: 1.6; color: #3b3b3b; }
@media (max-width: 900px) { .vu-work__grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 480px) { .vu-work__grid { grid-template-columns: 1fr; } }

/* ---------- PANCHAYAT DEVELOPMENT & ACTIVITIES ---------- */
.pd { background: #fff6ec; padding: 64px 20px; }
.pd__inner { max-width: 1240px; margin: 0 auto; }
.pd__title {
  margin: 0 0 8px;
  font-family: "Anton", "Impact", sans-serif;
  font-weight: 400;
  font-size: clamp(2rem, 4.4vw, 3.2rem);
  line-height: 1.05;
  text-transform: uppercase;
  color: #1d1d1b;
}
.pd__title span { color: #e65100; }
.pd__sub { margin: 0 0 28px; max-width: 62ch; color: #5c5c55; line-height: 1.7; }

.pd__layout { display: grid; grid-template-columns: 260px minmax(0, 1fr); gap: 22px; align-items: start; }

.pd__tabs { display: flex; flex-direction: column; gap: 8px; }
.pd__tab {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 18px;
  border: 0;
  border-left: 5px solid transparent;
  border-radius: 14px;
  background: #fff;
  color: #1d1d1b;
  font: inherit;
  font-size: 0.9rem;
  font-weight: 700;
  text-align: left;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(128, 0, 32, 0.07);
  transition: background 0.2s ease, color 0.2s ease, transform 0.2s ease;
}
.pd__tab i { width: 22px; text-align: center; color: #e65100; }
.pd__tab:hover { transform: translateX(3px); }
.pd__tab[aria-selected="true"] { background: #b54708; color: #fff; border-left-color: #e65100; }
.pd__tab[aria-selected="true"] i { color: #ffc27d; }

.pd__panel { padding: 24px; background: #fff; border-radius: 22px; box-shadow: 0 10px 28px rgba(128, 0, 32, 0.1); animation: pd-in 0.25s ease; }
@keyframes pd-in { from { opacity: 0; transform: translateY(8px); } }

/* developments slider */
.pd__slider { position: relative; }
.pd__strack {
  display: flex;
  gap: ${GAP}px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scroll-behavior: smooth;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
}
.pd__strack::-webkit-scrollbar { display: none; }

.pd__scard {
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
.pd__scard:nth-child(3n + 2) { --accent: #c65d12; }
.pd__scard:nth-child(3n) { --accent: #800020; }

.pd__sbg {
  position: absolute;
  inset: 0;
  z-index: -2;
  background-size: cover;
  background-position: center;
  transition: transform 0.5s ease;
}
.pd__scard:hover .pd__sbg { transform: scale(1.06); }
.pd__scard::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.88) 0%, rgba(0, 0, 0, 0.65) 50%, rgba(0, 0, 0, 0.5) 100%);
}

.pd__badge { padding: 2px 10px; border-radius: 999px; font-size: 0.64rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #fff; background: #5c5c55; }
.pd__badge[data-s="Completed"] { background: #800020; }
.pd__badge[data-s="Ongoing"] { background: #e65100; }
.pd__badge[data-s="Planned"] { background: #800020; }
.pd__scard .pd__badge { position: absolute; top: 20px; right: 20px; padding: 4px 14px; font-size: 0.74rem; }

.pd__sicon {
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
.pd__scname { margin: 0 0 10px; font-size: clamp(1.7rem, 3.2vw, 2.6rem); font-weight: 700; color: #fff; }
.pd__scdesc { margin: 0 0 22px; max-width: 560px; color: rgba(255, 255, 255, 0.9); font-size: 1.1rem; line-height: 1.7; }
.pd__who {
  align-self: flex-start;
  padding: 12px 26px;
  border-radius: 999px;
  background: var(--accent);
  color: #fff;
  font-size: 0.95rem;
  font-weight: 700;
}

.pd__dprog { width: 100%; max-width: 560px; margin-top: 20px; }

/* progress bars (cards + plan) */
.pd__track { height: 10px; overflow: hidden; border-radius: 999px; background: #eee5da; }
.pd__fill { display: block; height: 100%; border-radius: 999px; background: #e65100; }
.pd__fill[data-s="Completed"] { background: #800020; }
.pd__fill[data-s="Planned"] { background: #800020; }
.pd__pct { margin-top: 4px; color: #5c5c55; font-size: 0.76rem; font-weight: 700; text-align: right; }
.pd__scard .pd__track { height: 12px; background: rgba(255, 255, 255, 0.28); }
.pd__scard .pd__fill[data-s="Planned"] { background: #c58a57; }
.pd__scard .pd__pct { margin-top: 6px; color: #fff; font-size: 0.9rem; text-align: left; }

/* arrows */
.pd__arrow {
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
  color: #800020;
  font-size: 1rem;
  cursor: pointer;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.3);
  transition: background 0.2s ease, color 0.2s ease;
}
.pd__arrow:hover { background: #800020; color: #fff; }
.pd__arrow--prev { left: -16px; }
.pd__arrow--next { right: -16px; }

/* dots */
.pd__dots { display: flex; justify-content: center; gap: 8px; margin-top: 16px; }
.pd__dot { width: 10px; height: 10px; padding: 0; border: 0; border-radius: 999px; background: #cfcfc8; cursor: pointer; transition: width 0.25s ease, background 0.25s ease; }
.pd__dot.is-active { width: 28px; background: #e65100; }

/* plan */
.pd__total { display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px 16px; margin-bottom: 4px; }
.pd__big { font-family: "Anton", "Impact", sans-serif; font-size: clamp(2rem, 4vw, 2.8rem); line-height: 1; color: #800020; }
.pd__year { color: #e65100; font-size: 0.82rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; }
.pd__note { margin: 0 0 18px; color: #5c5c55; font-size: 0.88rem; }
.pd__sector { margin-bottom: 14px; }
.pd__srow { display: flex; justify-content: space-between; gap: 12px; margin-bottom: 5px; font-size: 0.86rem; font-weight: 600; color: #1d1d1b; }
.pd__srow span:last-child { color: #5c5c55; font-weight: 700; }
.pd__sector:nth-child(3n + 2) .pd__fill { background: #800020; }
.pd__sector:nth-child(3n) .pd__fill { background: #800020; }

/* activities */
.pd__tl { position: relative; margin: 0; padding: 0 0 0 26px; list-style: none; }
.pd__tl::before { content: ""; position: absolute; top: 6px; bottom: 6px; left: 7px; width: 3px; border-radius: 2px; background: #eee5da; }
.pd__ev { position: relative; padding-bottom: 20px; }
.pd__ev:last-child { padding-bottom: 0; }
.pd__ev::before { content: ""; position: absolute; top: 4px; left: -26px; width: 17px; height: 17px; border: 4px solid #e65100; border-radius: 50%; background: #fff; }
.pd__ev:nth-child(3n + 2)::before { border-color: #800020; }
.pd__ev:nth-child(3n)::before { border-color: #800020; }
.pd__date { color: #e65100; font-size: 0.74rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; }
.pd__etitle { margin: 2px 0 4px; font-size: 1rem; font-weight: 700; color: #1d1d1b; }
.pd__etext { margin: 0; color: #5c5c55; font-size: 0.88rem; line-height: 1.6; }

@media (max-width: 900px) {
  .pd__layout { grid-template-columns: 1fr; }
  .pd__tabs { flex-direction: row; overflow-x: auto; padding-bottom: 4px; }
  .pd__tab { flex: 0 0 auto; white-space: nowrap; border-left: 0; border-bottom: 4px solid transparent; }
  .pd__tab[aria-selected="true"] { border-bottom-color: #e65100; }
  .pd__tab:hover { transform: none; }
}
@media (max-width: 820px) { .pd__scard { min-height: 480px; padding: 32px 26px 28px; } }
@media (max-width: 520px) {
  .pd { padding: 44px 16px; }
  .pd__panel { padding: 18px; }
  .pd__scard { min-height: 460px; padding: 26px 20px 24px; }
  .pd__arrow { width: 34px; height: 34px; margin-top: -17px; font-size: 0.85rem; } .pd__arrow--prev { left: -12px; }
  .pd__arrow--next { right: -12px; }
}
@media (prefers-reduced-motion: reduce) { .pd__panel { animation: none; } }
`;

export default function WhatWeDoSection() {
  const [tab, setTab] = useState("developments");
  const plan = DATA.plan;

  const trackRef = useRef(null);
  const pausedRef = useRef(false);
  const [active, setActive] = useState(0);

  const getStep = useCallback(() => {
    const card = trackRef.current?.querySelector(".pd__scard");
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

  // start from the first card whenever the tab changes
  useEffect(() => {
    setActive(0);
  }, [tab]);

  // auto scroll the developments slider (pauses while hovering / touching)
  useEffect(() => {
    if (tab !== "developments") return;
    const id = setInterval(() => {
      if (!pausedRef.current) go(1);
    }, AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [tab, go]);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />

      {/* ================= 1. OUR VISION ================= */}
      <section className="vu-work" aria-labelledby="vision-title">
        <div className="vu-work__inner">
          <h2 id="vision-title" className="vu-impact__title">
            Our <span>vision</span>
          </h2>
          <p className="vu-impact__sub">{VISION.subtitle}</p>
          <div className="vu-work__grid">
            {VISION.items.map((v, i) => (
              <article key={v.title} className="vu-work__card">
                <span className="vu-work__num">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="vu-work__title">{v.title}</h3>
                <p className="vu-work__text">{v.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ============ 2. PANCHAYAT DEVELOPMENT & ACTIVITIES ============ */}
      <section className="pd" aria-labelledby="pd-title">
        <div className="pd__inner">
          <h2 id="pd-title" className="pd__title">
            Panchayat <span>Development</span> &amp; Activities
          </h2>
          <p className="pd__sub">
            Ongoing works in our villages, the yearly development plan and recent panchayat activities.
          </p>

          <div className="pd__layout">
            <div className="pd__tabs" role="tablist" aria-label="Panchayat development and activities">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  id={`pd-tab-${t.id}`}
                  aria-selected={tab === t.id}
                  aria-controls="pd-panel"
                  className="pd__tab"
                  onClick={() => setTab(t.id)}
                >
                  <i className={t.icon} aria-hidden="true"></i>
                  {t.label}
                </button>
              ))}
            </div>

            <div key={tab} className="pd__panel" role="tabpanel" id="pd-panel" aria-labelledby={`pd-tab-${tab}`}>
              {tab === "developments" && (
                <>
                  <div
                    className="pd__slider"
                    onMouseEnter={() => (pausedRef.current = true)}
                    onMouseLeave={() => (pausedRef.current = false)}
                    onTouchStart={() => (pausedRef.current = true)}
                    onTouchEnd={() => (pausedRef.current = false)}
                  >
                    <button type="button" className="pd__arrow pd__arrow--prev" onClick={() => go(-1)} aria-label="Previous development">
                      <i className="fas fa-chevron-left" aria-hidden="true"></i>
                    </button>

                    <div className="pd__strack" ref={trackRef} onScroll={onScroll}>
                      {DATA.developments.map((d) => (
                        <article key={d.name} className="pd__scard">
                          <div className="pd__sbg" style={{ backgroundImage: `url("${encodeURI(d.image)}")` }} aria-hidden="true" />
                          <span className="pd__badge" data-s={d.status}>{d.status}</span>
                          <span className="pd__sicon" aria-hidden="true">
                            <i className={d.icon}></i>
                          </span>
                          <h3 className="pd__scname">{d.name}</h3>
                          <p className="pd__scdesc">{d.place}</p>
                          <span className="pd__who">Budget {rupees(d.cost)}</span>
                          <div className="pd__dprog">
                            <div className="pd__track" role="progressbar" aria-valuenow={d.progress} aria-valuemin={0} aria-valuemax={100}>
                              <span className="pd__fill" data-s={d.status} style={{ width: `${d.progress}%` }}></span>
                            </div>
                            <div className="pd__pct">{d.progress}% complete</div>
                          </div>
                        </article>
                      ))}
                    </div>

                    <button type="button" className="pd__arrow pd__arrow--next" onClick={() => go(1)} aria-label="Next development">
                      <i className="fas fa-chevron-right" aria-hidden="true"></i>
                    </button>
                  </div>

                  <div className="pd__dots">
                    {DATA.developments.map((d, i) => (
                      <button
                        key={d.name}
                        type="button"
                        className={`pd__dot${i === active ? " is-active" : ""}`}
                        onClick={() => goTo(i)}
                        aria-label={`Go to ${d.name}`}
                      />
                    ))}
                  </div>
                </>
              )}

              {tab === "plan" && (
                <>
                  <div className="pd__total">
                    <span className="pd__big">{rupees(plan.total)}</span>
                    <span className="pd__year">Development plan {plan.year}</span>
                  </div>
                  <p className="pd__note">{plan.note}</p>
                  {plan.sectors.map((s) => (
                    <div key={s.label} className="pd__sector">
                      <div className="pd__srow">
                        <span>{s.label}</span>
                        <span>
                          {rupees(s.amount)} ({pct(s.amount, plan.total)}%)
                        </span>
                      </div>
                      <div className="pd__track">
                        <span className="pd__fill" style={{ width: `${pct(s.amount, plan.total)}%` }}></span>
                      </div>
                    </div>
                  ))}
                </>
              )}

              {tab === "activities" && (
                <ul className="pd__tl">
                  {DATA.activities.map((a) => (
                    <li key={a.title} className="pd__ev">
                      <span className="pd__date">{a.date}</span>
                      <h3 className="pd__etitle">{a.title}</h3>
                      <p className="pd__etext">{a.text}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}