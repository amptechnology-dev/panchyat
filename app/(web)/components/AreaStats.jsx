"use client";

import { useEffect, useRef, useState } from "react";

import ViewportCounter from "./ViewportCounter";

const pct = (part, whole) => (whole ? Math.round((part / whole) * 100) : 0);
const mapLink = (s) =>
  s.map ||
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${s.name}, ${s.location}`)}`;

const instCount = (x) => x.places?.length || x.count || 0;

// Counts up any number; also handles text like "96%" (counts 96, keeps the %)
function Count({ value }) {
  if (typeof value === "number") return <ViewportCounter value={value} />;
  const m = String(value ?? "").match(/^(\d[\d,]*)(.*)$/);
  if (!m) return <>{value}</>;
  return (
    <>
      <ViewportCounter value={Number(m[1].replace(/,/g, ""))} />
      {m[2]}
    </>
  );
}

// Shows the photo, or a placeholder icon if the image is missing or fails to load
function SchoolImage({ src, alt, icon = "fas fa-school" }) {
  const [failed, setFailed] = useState(false);
  return (
    <>
      <i className={`${icon} sc__ph`} aria-hidden="true"></i>
      {src && !failed && (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onError={() => setFailed(true)}
        />
      )}
    </>
  );
}

const css = `
.ar { background: #fff6ec; padding: 64px 20px; }
.ar__inner { max-width: 1240px; margin: 0 auto; }
.ar__head { margin-bottom: 26px; }
.ar__title {
  margin: 0 0 8px;
  font-family: "Anton", "Impact", sans-serif;
  font-weight: 400;
  font-size: clamp(2rem, 4.4vw, 3.2rem);
  line-height: 1.05;
  text-transform: uppercase;
  color: #1d1d1b;
}
.ar__title span { color: #e65100; }
.ar__sub { margin: 0; max-width: 62ch; color: #5c5c55; line-height: 1.7; }

.ar__cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 20px; }
.ar__card {
  --accent: #e65100;
  position: relative;
  display: flex;
  align-items: center;
  gap: 22px;
  width: 100%;
  padding: 28px;
  text-align: left;
  font: inherit;
  cursor: pointer;
  background: #fff;
  border: 0;
  border-top: 5px solid var(--accent);
  border-radius: 20px;
  box-shadow: 0 8px 22px rgba(128, 0, 32, 0.1);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.ar__card--blue { --accent: #b54708; }
.ar__card--green { --accent: #800020; }
.ar__card:hover { transform: translateY(-4px); box-shadow: 0 14px 30px rgba(128, 0, 32, 0.16); }
.ar__card:focus-visible { outline: 3px solid #800020; outline-offset: 3px; }
.ar__icon {
  display: grid;
  place-items: center;
  flex: 0 0 auto;
  width: 68px;
  height: 68px;
  border-radius: 18px;
  background: var(--accent);
  color: #fff;
  font-size: 1.7rem;
}
.ar__num { display: block; font-family: "Anton", "Impact", sans-serif; font-size: clamp(2.4rem, 4vw, 3.4rem); line-height: 1; color: #1d1d1b; }
.ar__label { display: block; margin-top: 4px; color: #5c5c55; font-size: 0.8rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; }
.ar__more { display: inline-flex; align-items: center; gap: 8px; margin-top: 12px; color: var(--accent); font-size: 0.82rem; font-weight: 700; }
.ar__card:hover .ar__more i { transform: translateX(4px); }
.ar__more i { transition: transform 0.2s ease; }

/* ---------- modal ---------- */
.am__overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: grid;
  place-items: center;
  padding: 20px;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(3px);
  animation: am-fade 0.2s ease;
}
.am {
  display: flex;
  flex-direction: column;
  width: min(880px, 100%);
  max-height: min(88vh, 760px);
  overflow: hidden;
  background: #fff;
  border-radius: 22px;
  box-shadow: 0 30px 70px rgba(0, 0, 0, 0.4);
  animation: am-pop 0.25s ease;
}
.am__top { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 18px 24px; background: #800020; color: #fff; }
.am__h {
  margin: 0;
  font-family: "Anton", "Impact", sans-serif;
  font-weight: 400;
  font-size: 1.6rem;
  letter-spacing: 0.02em;
  text-transform: uppercase;
}
.am__h span { color: #ffc27d; }
.am__close {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border: 0;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.16);
  color: #fff;
  font-size: 1.1rem;
  cursor: pointer;
  transition: background 0.2s ease;
}
.am__close:hover { background: #e65100; }

.am__top, .am__tabs { flex-shrink: 0; }
.am__tabs { display: flex; align-items: flex-end; gap: 6px; padding: 12px 24px 0; background: #fff6ec; border-bottom: 2px solid #eee5da; overflow-x: auto; overflow-y: hidden; scrollbar-width: none; }
.am__tabs::-webkit-scrollbar { display: none; }
.am__tab {
  flex-shrink: 0;
  margin-bottom: -2px;
  padding: 10px 18px 12px;
  line-height: 1.2;
  border: 0;
  border-bottom: 4px solid transparent;
  background: transparent;
  color: #5c5c55;
  font: inherit;
  font-size: 0.85rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  white-space: nowrap;
  cursor: pointer;
}
.am__tab[aria-selected="true"] { color: #e65100; border-bottom-color: #e65100; }

.am__body { flex: 1; min-height: 0; padding: 24px; overflow-y: auto; }

.am__grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
.am__stat { padding: 16px; background: #fff6ec; border-radius: 14px; }
.am__stat strong { display: block; font-family: "Anton", "Impact", sans-serif; font-size: 1.7rem; font-weight: 400; color: #800020; }
.am__stat span { color: #5c5c55; font-size: 0.74rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; }
.am__stat small { display: block; margin-top: 2px; color: #800020; font-size: 0.78rem; font-weight: 700; }

.am__sub { margin: 24px 0 10px; color: #800020; font-size: 0.82rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; }
.am__bar { display: flex; overflow: hidden; height: 16px; border-radius: 999px; background: #eee5da; }
.am__bar i { display: block; height: 100%; }
.am__legend { display: flex; flex-wrap: wrap; gap: 8px 20px; margin-top: 10px; color: #5c5c55; font-size: 0.84rem; }
.am__legend b { color: #1d1d1b; }
.am__dot { display: inline-block; width: 10px; height: 10px; margin-right: 6px; border-radius: 50%; }

.am__tablewrap { overflow-x: auto; border: 1px solid #eee5da; border-radius: 14px; }
.am__table { width: 100%; border-collapse: collapse; font-size: 0.9rem; }
.am__table th { padding: 12px 14px; background: #fff6ec; color: #800020; font-size: 0.74rem; letter-spacing: 0.08em; text-align: left; text-transform: uppercase; white-space: nowrap; }
.am__table td { padding: 12px 14px; border-top: 1px solid #eee5da; color: #1d1d1b; }
.am__table td:nth-child(n + 4), .am__table th:nth-child(n + 4) { text-align: right; }
.am__table tfoot td { font-weight: 700; background: #fff6ec; }

.am__inst { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.am__item { display: flex; align-items: center; gap: 14px; padding: 14px; background: #fff6ec; border-radius: 14px; }
.am__item i { display: grid; place-items: center; flex: 0 0 auto; width: 42px; height: 42px; border-radius: 12px; background: rgba(128, 0, 32, 0.12); color: #800020; }
.am__item b { display: block; font-family: "Anton", "Impact", sans-serif; font-size: 1.4rem; font-weight: 400; color: #1d1d1b; line-height: 1; }
.am__item span { color: #5c5c55; font-size: 0.82rem; }

/* school cards */
.sc__grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
.sc { display: flex; flex-direction: column; overflow: hidden; background: #fff; border: 1px solid #eee5da; border-radius: 16px; box-shadow: 0 4px 14px rgba(128, 0, 32, 0.06); }
.sc__media { position: relative; display: grid; place-items: center; height: 170px; background: #fff; border-bottom: 1px solid #eee5da; }
.sc__media img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.sc__ph { color: #d9cbb8; font-size: 2.6rem; }
.sc__no { position: absolute; top: 12px; left: 12px; z-index: 1; display: grid; place-items: center; width: 30px; height: 30px; border-radius: 50%; background: #800020; color: #fff; font-size: 0.8rem; font-weight: 700; }
.sc__badge { position: absolute; left: 12px; bottom: 12px; z-index: 1; padding: 4px 10px; border-radius: 999px; background: #e65100; color: #fff; font-size: 0.68rem; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; }
.sc__body { display: flex; flex: 1; flex-direction: column; gap: 10px; padding: 16px; }
.sc__name { margin: 0; font-size: 1rem; font-weight: 700; color: #1d1d1b; }
.sc__loc { display: flex; gap: 8px; margin: 0; color: #5c5c55; font-size: 0.84rem; line-height: 1.5; }
.sc__loc i { margin-top: 3px; color: #e65100; }
.sc__foot { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: auto; padding-top: 12px; border-top: 1px solid #eee5da; }
.sc__meta { display: flex; gap: 16px; color: #5c5c55; font-size: 0.8rem; }
.sc__meta b { color: #800020; font-size: 0.95rem; }
.sc__map { margin-left: auto; display: inline-flex; align-items: center; gap: 6px; color: #800020; font-size: 0.8rem; font-weight: 700; text-decoration: none; white-space: nowrap; }
.sc__map:hover { color: #e65100; }

button.am__item { width: 100%; border: 2px solid transparent; font: inherit; text-align: left; cursor: pointer; transition: border-color 0.2s ease, background 0.2s ease; }
button.am__item:hover { border-color: #f3d9bd; }
button.am__item[aria-pressed="true"] { background: #fff; border-color: #800020; box-shadow: 0 4px 14px rgba(128, 0, 32, 0.15); }
.am__empty { margin: 0; padding: 18px; border: 1px dashed #eadfce; border-radius: 14px; color: #5c5c55; font-size: 0.88rem; text-align: center; }

@keyframes am-fade { from { opacity: 0; } }
@keyframes am-pop { from { opacity: 0; transform: translateY(16px) scale(0.98); } }

@media (max-width: 760px) {
  .ar__cards { grid-template-columns: 1fr; }
  .am__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .am__inst { grid-template-columns: 1fr; }
  .sc__grid { grid-template-columns: 1fr; }
}
@media (max-width: 520px) {
  .ar { padding: 44px 16px; }
  .ar__card { padding: 20px; gap: 16px; }
  .am__body { padding: 18px; }
}
@media (prefers-reduced-motion: reduce) {
  .am__overlay, .am { animation: none; }
}

/* modal number size fix */
.am__stat strong span, .am__item b span { font: inherit; color: inherit; letter-spacing: inherit; }
`;

const TABS = [
  { id: "population", label: "Population" },
  { id: "schools", label: "Schools" },
  { id: "health", label: "Health" },
  { id: "institutions", label: "Other Institutions" },
];

export default function AreaStats({ data }) {
  const places = data?.places ?? [];
  const groupsOf = (section) =>
    (data?.groups ?? [])
      .filter((g) => g.section === section)
      .map((g) => ({
        ...g,
        places: places.filter(
          (x) => x.section === section && x.group === g._id,
        ),
      }));
  const pop = data?.population ?? {};
  const AREA = {
    population: {
      male: 0,
      female: 0,
      sc: 0,
      st: 0,
      households: 0,
      ...pop,
      total: (pop.male || 0) + (pop.female || 0),
    },
    schools: places
      .filter((x) => x.section === "school")
      .map((x) => ({ ...x, type: x.group })),
    institutions: groupsOf("institution"),
  };
  const HEALTH = {
    stats: data?.healthStats ?? [],
    facilities: groupsOf("health"),
  };
  const [tab, setTab] = useState(null); // null = modal closed
  const [inst, setInst] = useState(0); // selected institution type
  const [hf, setHf] = useState(0); // selected health facility type
  const closeRef = useRef(null);
  const lastFocus = useRef(null);

  const open = (id) => {
    lastFocus.current = document.activeElement;
    setTab(id);
  };
  const close = () => {
    setTab(null);
    lastFocus.current?.focus?.();
  };

  // Esc to close, lock page scroll, focus the close button
  useEffect(() => {
    if (!tab) return;
    const onKey = (e) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [tab]);

  const p = AREA.population;
  const others = Math.max(p.total - p.sc - p.st, 0);
  const schoolCount = AREA.schools.length;
  const healthCount = HEALTH.facilities.reduce((s, x) => s + instCount(x), 0);
  const activeInst = AREA.institutions[inst] ?? AREA.institutions[0] ?? {};
  const activeHf = HEALTH.facilities[hf] ?? HEALTH.facilities[0] ?? {};
  const totalStudents = AREA.schools.reduce((s, x) => s + (x.students || 0), 0);
  const totalTeachers = AREA.schools.reduce((s, x) => s + (x.teachers || 0), 0);

  return (
    <>
      <section className="ar" aria-labelledby="area-title">
        <style dangerouslySetInnerHTML={{ __html: css }} />
        <div className="ar__inner">
          <div className="ar__head">
            <h2 id="area-title" className="ar__title">
              Our <span>Area</span> at a glance
            </h2>
            <p className="ar__sub">
              Select a card to see the full population and education details of
              our Gram Panchayat.
            </p>
          </div>

          <div className="ar__cards">
            <button
              type="button"
              className="ar__card"
              onClick={() => open("population")}
            >
              <span className="ar__icon" aria-hidden="true">
                <i className="fas fa-users"></i>
              </span>
              <span>
                <span className="ar__num">
                  <Count value={p.total} />
                </span>
                <span className="ar__label">Total population</span>
                <span className="ar__more">
                  View details{" "}
                  <i className="fas fa-arrow-right" aria-hidden="true"></i>
                </span>
              </span>
            </button>

            <button
              type="button"
              className="ar__card ar__card--blue"
              onClick={() => open("schools")}
            >
              <span className="ar__icon" aria-hidden="true">
                <i className="fas fa-school"></i>
              </span>
              <span>
                <span className="ar__num">
                  <Count value={schoolCount} />
                </span>
                <span className="ar__label">Schools</span>
                <span className="ar__more">
                  View details{" "}
                  <i className="fas fa-arrow-right" aria-hidden="true"></i>
                </span>
              </span>
            </button>

            <button
              type="button"
              className="ar__card ar__card--green"
              onClick={() => open("health")}
            >
              <span className="ar__icon" aria-hidden="true">
                <i className="fas fa-heartbeat"></i>
              </span>
              <span>
                <span className="ar__num">
                  <Count value={healthCount} />
                </span>
                <span className="ar__label">Health facilities</span>
                <span className="ar__more">
                  View details{" "}
                  <i className="fas fa-arrow-right" aria-hidden="true"></i>
                </span>
              </span>
            </button>
          </div>
        </div>

        {tab && (
          <div
            className="am__overlay"
            onMouseDown={(e) => e.target === e.currentTarget && close()}
          >
            <div
              className="am"
              role="dialog"
              aria-modal="true"
              aria-labelledby="area-modal-title"
            >
              <div className="am__top">
                <h3 id="area-modal-title" className="am__h">
                  Area <span>Details</span>
                </h3>
                <button
                  ref={closeRef}
                  type="button"
                  className="am__close"
                  onClick={close}
                  aria-label="Close"
                >
                  <i className="fas fa-times" aria-hidden="true"></i>
                </button>
              </div>

              <div className="am__tabs" role="tablist">
                {TABS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    className="am__tab"
                    aria-selected={tab === t.id}
                    onClick={() => setTab(t.id)}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="am__body" role="tabpanel">
                {tab === "population" && (
                  <>
                    <div className="am__grid">
                      <div className="am__stat">
                        <strong>
                          <Count value={p.total} />
                        </strong>
                        <span>Total population</span>
                      </div>
                      <div className="am__stat">
                        <strong>
                          <Count value={p.male} />
                        </strong>
                        <span>Male</span>
                        <small>{pct(p.male, p.total)}%</small>
                      </div>
                      <div className="am__stat">
                        <strong>
                          <Count value={p.female} />
                        </strong>
                        <span>Female</span>
                        <small>{pct(p.female, p.total)}%</small>
                      </div>
                      <div className="am__stat">
                        <strong>
                          <Count value={p.sc} />
                        </strong>
                        <span>SC population</span>
                        <small>{pct(p.sc, p.total)}%</small>
                      </div>
                      <div className="am__stat">
                        <strong>
                          <Count value={p.st} />
                        </strong>
                        <span>ST population</span>
                        <small>{pct(p.st, p.total)}%</small>
                      </div>
                      <div className="am__stat">
                        <strong>
                          <Count value={p.households} />
                        </strong>
                        <span>Households</span>
                      </div>
                    </div>

                    <h4 className="am__sub">Community composition</h4>
                    <div
                      className="am__bar"
                      role="img"
                      aria-label={`SC ${pct(p.sc, p.total)} percent, ST ${pct(p.st, p.total)} percent, Others ${pct(others, p.total)} percent`}
                    >
                      <i
                        style={{
                          width: `${pct(p.sc, p.total)}%`,
                          background: "#e65100",
                        }}
                      ></i>
                      <i
                        style={{
                          width: `${pct(p.st, p.total)}%`,
                          background: "#800020",
                        }}
                      ></i>
                      <i
                        style={{
                          width: `${pct(others, p.total)}%`,
                          background: "#800020",
                        }}
                      ></i>
                    </div>
                    <div className="am__legend">
                      <span>
                        <i
                          className="am__dot"
                          style={{ background: "#e65100" }}
                        ></i>
                        SC{" "}
                        <b>
                          <Count value={p.sc} />
                        </b>
                      </span>
                      <span>
                        <i
                          className="am__dot"
                          style={{ background: "#800020" }}
                        ></i>
                        ST{" "}
                        <b>
                          <Count value={p.st} />
                        </b>
                      </span>
                      <span>
                        <i
                          className="am__dot"
                          style={{ background: "#800020" }}
                        ></i>
                        Others{" "}
                        <b>
                          <Count value={others} />
                        </b>
                      </span>
                      {p.literacy && (
                        <span>
                          Literacy rate{" "}
                          <b>
                            <Count value={p.literacy} />
                          </b>
                        </span>
                      )}
                    </div>
                  </>
                )}

                {tab === "schools" && (
                  <>
                    <div className="am__grid" style={{ marginBottom: 18 }}>
                      <div className="am__stat">
                        <strong>
                          <Count value={schoolCount} />
                        </strong>
                        <span>Schools</span>
                      </div>
                      <div className="am__stat">
                        <strong>
                          <Count value={totalStudents} />
                        </strong>
                        <span>Students</span>
                      </div>
                      <div className="am__stat">
                        <strong>
                          <Count value={totalTeachers} />
                        </strong>
                        <span>Teachers</span>
                      </div>
                    </div>

                    <div className="sc__grid">
                      {AREA.schools.map((s, i) => (
                        <article key={`${s.name}-${i}`} className="sc">
                          <div className="sc__media">
                            <SchoolImage src={s.image} alt={s.name} />
                            <span className="sc__no">{i + 1}</span>
                            {s.type && (
                              <span className="sc__badge">{s.type}</span>
                            )}
                          </div>
                          <div className="sc__body">
                            <h5 className="sc__name">{s.name}</h5>
                            {s.location && (
                              <p className="sc__loc">
                                <i
                                  className="fas fa-map-marker-alt"
                                  aria-hidden="true"
                                ></i>
                                {s.location}
                              </p>
                            )}
                            <div className="sc__foot">
                              <span className="sc__meta">
                                <span>
                                  <b>
                                    <Count value={s.students} />
                                  </b>{" "}
                                  students
                                </span>
                                <span>
                                  <b>
                                    <Count value={s.teachers} />
                                  </b>{" "}
                                  teachers
                                </span>
                              </span>
                              {(s.location || s.map) && (
                                <a
                                  className="sc__map"
                                  href={mapLink(s)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  <i
                                    className="fas fa-directions"
                                    aria-hidden="true"
                                  ></i>
                                  View on map
                                </a>
                              )}
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  </>
                )}

                {tab === "health" && (
                  <>
                    <div className="am__grid" style={{ marginBottom: 18 }}>
                      {HEALTH.stats.map((s) => (
                        <div className="am__stat" key={s.label}>
                          <strong>
                            <Count value={s.value} />
                          </strong>
                          <span>{s.label}</span>
                        </div>
                      ))}
                    </div>

                    <div className="am__inst">
                      {HEALTH.facilities.map((x, i) => (
                        <button
                          key={x.label}
                          type="button"
                          className="am__item"
                          aria-pressed={hf === i}
                          onClick={() => setHf(i)}
                        >
                          <i className={x.icon} aria-hidden="true"></i>
                          <div>
                            <b>
                              <Count value={instCount(x)} />
                            </b>
                            <span>{x.label}</span>
                          </div>
                        </button>
                      ))}
                    </div>

                    <h4 className="am__sub">{activeHf.label}</h4>
                    {activeHf.places?.length ? (
                      <div className="sc__grid">
                        {activeHf.places.map((s, i) => (
                          <article key={`${s.name}-${i}`} className="sc">
                            <div className="sc__media">
                              <SchoolImage
                                src={s.image}
                                alt={s.name}
                                icon={activeHf.icon}
                              />
                              <span className="sc__no">{i + 1}</span>
                            </div>
                            <div className="sc__body">
                              <h5 className="sc__name">{s.name}</h5>
                              {s.location && (
                                <p className="sc__loc">
                                  <i
                                    className="fas fa-map-marker-alt"
                                    aria-hidden="true"
                                  ></i>
                                  {s.location}
                                </p>
                              )}
                              {s.hours && (
                                <p className="sc__loc">
                                  <i
                                    className="fas fa-clock"
                                    aria-hidden="true"
                                  ></i>
                                  {s.hours}
                                </p>
                              )}
                              {s.phone && (
                                <p className="sc__loc">
                                  <i
                                    className="fas fa-phone-alt"
                                    aria-hidden="true"
                                  ></i>
                                  {s.phone}
                                </p>
                              )}
                              {(s.location || s.map) && (
                                <div className="sc__foot">
                                  <a
                                    className="sc__map"
                                    href={mapLink(s)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                  >
                                    <i
                                      className="fas fa-directions"
                                      aria-hidden="true"
                                    ></i>
                                    View on map
                                  </a>
                                </div>
                              )}
                            </div>
                          </article>
                        ))}
                      </div>
                    ) : (
                      <p className="am__empty">
                        Locations and photos will be added soon.
                      </p>
                    )}
                  </>
                )}

                {tab === "institutions" && (
                  <>
                    <div className="am__inst">
                      {AREA.institutions.map((x, i) => (
                        <button
                          key={x.label}
                          type="button"
                          className="am__item"
                          aria-pressed={inst === i}
                          onClick={() => setInst(i)}
                        >
                          <i className={x.icon} aria-hidden="true"></i>
                          <div>
                            <b>
                              <Count value={instCount(x)} />
                            </b>
                            <span>{x.label}</span>
                          </div>
                        </button>
                      ))}
                    </div>

                    <h4 className="am__sub">{activeInst.label}</h4>
                    {activeInst.places?.length ? (
                      <div className="sc__grid">
                        {activeInst.places.map((s, i) => (
                          <article key={`${s.name}-${i}`} className="sc">
                            <div className="sc__media">
                              <SchoolImage
                                src={s.image}
                                alt={s.name}
                                icon={activeInst.icon}
                              />
                              <span className="sc__no">{i + 1}</span>
                            </div>
                            <div className="sc__body">
                              <h5 className="sc__name">{s.name}</h5>
                              {s.location && (
                                <p className="sc__loc">
                                  <i
                                    className="fas fa-map-marker-alt"
                                    aria-hidden="true"
                                  ></i>
                                  {s.location}
                                </p>
                              )}
                              {(s.location || s.map) && (
                                <div className="sc__foot">
                                  <a
                                    className="sc__map"
                                    href={mapLink(s)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                  >
                                    <i
                                      className="fas fa-directions"
                                      aria-hidden="true"
                                    ></i>
                                    View on map
                                  </a>
                                </div>
                              )}
                            </div>
                          </article>
                        ))}
                      </div>
                    ) : (
                      <p className="am__empty">
                        Locations and photos will be added soon.
                      </p>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </section>
    </>
  );
}
