"use client";

import { useEffect, useState } from "react";

const css = `
/* ---------- auto-scrolling category strip ---------- */
.gc__strip {
  overflow: hidden;
  padding: 8px 0 14px;
  mask-image: linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent);
  -webkit-mask-image: linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent);
}
.gc__track {
  display: flex;
  width: max-content;
  animation: gc-scroll 50s linear infinite;
}
.gc__strip:hover .gc__track { animation-play-state: paused; }

/* ---------- plain white cards ---------- */
.gc__card {
  flex: 0 0 auto;
  width: 300px;
  margin: 0 16px 0 0;
  padding: 8px 8px 0;
  border: 0;
  border-radius: 14px;
  background: #fff;
  overflow: hidden;
  cursor: pointer;
  text-align: left;
  box-shadow: 0 10px 24px rgba(0,0,0,.35);
  transition: transform .25s ease, box-shadow .25s ease;
}
.gc__card:hover { transform: translateY(-4px); box-shadow: 0 16px 30px rgba(0,0,0,.45); }
.gc__card:focus-visible { outline: 3px solid #ff9933; outline-offset: 3px; }
.gc__card img { display: block; width: 100%; height: 190px; object-fit: cover; border-radius: 8px; }
.gc__meta { display: flex; flex-direction: column; gap: 2px; padding: 10px 4px 12px; }
.gc__name { color: #a63d0b; font-family: "Anton","Impact",sans-serif; font-size: 1.2rem; letter-spacing: .03em; text-transform: uppercase; }
.gc__count { color: #b94b18; font-size: .72rem; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; }
@keyframes gc-scroll { to { transform: translateX(-50%); } }
@media (max-width: 520px) { .gc__card { width: 240px; } .gc__card img { height: 150px; } }
@media (prefers-reduced-motion: reduce) {
  .gc__track { animation: none; }
  .gc__strip { overflow-x: auto; }
}

/* ---------- modal viewer ---------- */
.gc__modal { position: fixed; inset: 0; z-index: 2000; display: flex; flex-direction: column; align-items: center; gap: 14px; padding: 56px 20px 20px; background: rgba(59, 16, 27,.94); }
.gc__close { position: absolute; top: 14px; right: 18px; width: 40px; height: 40px; border: 0; border-radius: 50%; background: #fff; color: #64152a; font-size: 1.5rem; line-height: 1; cursor: pointer; }
.gc__title { position: absolute; top: 18px; left: 22px; margin: 0; color: #fff; font-family: "Anton","Impact",sans-serif; font-size: 1.3rem; letter-spacing: .04em; text-transform: uppercase; }
.gc__main { flex: 1 1 auto; min-height: 0; width: 100%; display: flex; align-items: center; justify-content: center; }
.gc__main img { max-width: 100%; max-height: 100%; object-fit: contain; border-radius: 10px; box-shadow: 0 14px 40px rgba(0,0,0,.5); }
.gc__thumbs { flex: 0 0 auto; display: flex; gap: 10px; max-width: 100%; padding: 4px; overflow-x: auto; }
.gc__thumb { flex: 0 0 auto; width: 110px; height: 76px; padding: 0; overflow: hidden; border: 2px solid transparent; border-radius: 8px; background: #fff; opacity: .8; cursor: pointer; transition: opacity .2s ease, border-color .2s ease, transform .2s ease; }
.gc__thumb:hover, .gc__thumb:focus-visible { opacity: 1; border-color: #ff9933; transform: translateY(-3px); outline: none; }
.gc__thumb img { display: block; width: 100%; height: 100%; object-fit: cover; }
@media (max-width: 520px) { .gc__thumb { width: 84px; height: 60px; } }
`;

export default function GalleryCategories({ categories = [] }) {
  const [list, setList] = useState(null); // list[0] = big image, list[1..] = mini previews
  const [name, setName] = useState("");

  // Repeat the categories until there are at least 6, then double them for a seamless loop
  const base = categories.length
    ? Array.from({ length: Math.max(6, categories.length) }, (_, i) => categories[i % categories.length])
    : [];
  const loop = [...base, ...base];

  const open = (cat) => {
    // category main image first, the rest under it
    setList([cat.cover, ...cat.images.filter((s) => s !== cat.cover)]);
    setName(cat.name);
  };
  const close = () => setList(null);

  // Click a mini preview: it becomes the big image and the old big image takes its place below
  const swap = (k) =>
    setList((prev) => {
      const next = [...prev];
      [next[0], next[k]] = [next[k], next[0]];
      return next;
    });

  useEffect(() => {
    if (!list) return;
    const onKey = (e) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [list]);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />

      <div className="gc__strip">
        <div className="gc__track">
          {loop.map((cat, i) => (
            <button
              key={`${cat.name}-${i}`}
              type="button"
              className="gc__card"
              onClick={() => open(cat)}
              aria-hidden={i >= base.length ? "true" : undefined}
              tabIndex={i >= base.length ? -1 : undefined}
            >
              <img src={cat.cover} alt="" loading="lazy" />
              <span className="gc__meta">
                <span className="gc__name">{cat.name}</span>
                <span className="gc__count">{cat.images.length} photos</span>
              </span>
            </button>
          ))}
        </div>
      </div>

      {list && (
        <div className="gc__modal" role="dialog" aria-modal="true" aria-label={name}>
          <h3 className="gc__title">{name}</h3>
          <button type="button" className="gc__close" onClick={close} aria-label="Close">
            &times;
          </button>

          <div className="gc__main">
            <img src={list[0]} alt={name} />
          </div>

          {list.length > 1 && (
            <div className="gc__thumbs">
              {list.slice(1).map((src, i) => (
                <button key={`${src}-${i}`} type="button" className="gc__thumb" onClick={() => swap(i + 1)} aria-label={`Show photo ${i + 2}`}>
                  <img src={src} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}