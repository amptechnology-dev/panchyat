"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const lbCss = `
.mlb { position: fixed; inset: 0; z-index: 9999; display: flex; align-items: center; justify-content: center; background: rgba(59, 16, 27, 0.82); -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px); animation: mlb-fade 0.2s ease; }
.mlb__stage { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; overflow: hidden; touch-action: none; padding: 70px 70px 40px; box-sizing: border-box; }
.mlb__img { max-width: 100%; max-height: 100%; object-fit: contain; border-radius: 10px; user-select: none; -webkit-user-drag: none; box-shadow: 0 30px 70px -20px rgba(0, 0, 0, 0.6); transition: transform 0.18s ease-out; }
.mlb__img.is-dragging { transition: none; }
.mlb__bar { position: absolute; top: 14px; right: 14px; z-index: 2; display: flex; align-items: center; gap: 4px; padding: 5px; background: rgba(255, 255, 255, 0.95); border-radius: 999px; }
.mlb__btn { min-width: 34px; height: 34px; padding: 0 10px; border: 0; border-radius: 999px; background: transparent; color: #64152a; font-size: 1rem; font-weight: 700; cursor: pointer; transition: background 0.2s ease; }
.mlb__btn:hover { background: #ffe3c7; }
.mlb__pct { min-width: 46px; text-align: center; color: #64152a; font-size: 0.8rem; font-weight: 700; }
.mlb__nav { position: absolute; top: 50%; z-index: 2; width: 44px; height: 44px; border: 0; border-radius: 50%; background: rgba(255, 255, 255, 0.95); color: #64152a; font-size: 1.3rem; font-weight: 700; cursor: pointer; transform: translateY(-50%); transition: background 0.2s ease; }
.mlb__nav:hover { background: #ff9933; }
.mlb__nav--prev { left: 14px; }
.mlb__nav--next { right: 14px; }
.mlb__count { position: absolute; bottom: 14px; left: 50%; transform: translateX(-50%); padding: 6px 14px; border-radius: 999px; background: rgba(255, 255, 255, 0.95); color: #64152a; font-size: 0.8rem; font-weight: 700; }
.mlb button:focus-visible { outline: 2px solid #ff9933; outline-offset: 2px; }
@keyframes mlb-fade { from { opacity: 0; } to { opacity: 1; } }
@media (max-width: 600px) { .mlb__stage { padding: 70px 12px 50px; } .mlb__nav { width: 38px; height: 38px; } }
@media (prefers-reduced-motion: reduce) { .mlb { animation: none; } .mlb__img { transition: none; } }
`;

function Lightbox({ images, index, onClose, onChange }) {
  const [scale, setScale] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const drag = useRef(null);
  const n = images.length;

  const zoom = (d) =>
    setScale((s) => Math.min(5, Math.max(1, +(s + d).toFixed(2))));
  const go = (step) => onChange((index + step + n) % n);

  // new image or back to 100% -> reset position
  useEffect(() => {
    setScale(1);
    setPos({ x: 0, y: 0 });
  }, [index]);
  useEffect(() => {
    if (scale === 1) setPos({ x: 0, y: 0 });
  }, [scale]);

  // keyboard + page scroll lock
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "+" || e.key === "=") zoom(0.5);
      else if (e.key === "-") zoom(-0.5);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  return createPortal(
    <div
      className="mlb"
      role="dialog"
      aria-modal="true"
      aria-label="Photo viewer"
      onClick={onClose}
    >
      <style>{lbCss}</style>

      <div className="mlb__bar" onClick={(e) => e.stopPropagation()}>
        <button className="mlb__btn" onClick={() => zoom(-0.5)} aria-label="Zoom out">−</button>
        <span className="mlb__pct">{Math.round(scale * 100)}%</span>
        <button className="mlb__btn" onClick={() => zoom(0.5)} aria-label="Zoom in">+</button>
        <button className="mlb__btn" onClick={() => setScale(1)} aria-label="Reset zoom">Reset</button>
        <button className="mlb__btn" onClick={onClose} aria-label="Close">✕</button>
      </div>

      {n > 1 && (
        <>
          <button
            className="mlb__nav mlb__nav--prev"
            aria-label="Previous photo"
            onClick={(e) => { e.stopPropagation(); go(-1); }}
          >
            ‹
          </button>
          <button
            className="mlb__nav mlb__nav--next"
            aria-label="Next photo"
            onClick={(e) => { e.stopPropagation(); go(1); }}
          >
            ›
          </button>
        </>
      )}

      <div
        className="mlb__stage"
        onClick={onClose}
        onWheel={(e) => zoom(e.deltaY < 0 ? 0.25 : -0.25)}
      >
        <img
          className={`mlb__img${dragging ? " is-dragging" : ""}`}
          src={images[index]}
          alt=""
          draggable={false}
          style={{
            transform: `translate(${pos.x}px, ${pos.y}px) scale(${scale})`,
            cursor: scale > 1 ? (dragging ? "grabbing" : "grab") : "zoom-in",
          }}
          onClick={(e) => {
            e.stopPropagation();
            if (drag.current?.moved) return;
            setScale((s) => (s === 1 ? 2.5 : 1));
          }}
          onPointerDown={(e) => {
            if (scale === 1) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = { sx: e.clientX - pos.x, sy: e.clientY - pos.y, moved: false };
            setDragging(true);
          }}
          onPointerMove={(e) => {
            if (!drag.current) return;
            const nx = e.clientX - drag.current.sx;
            const ny = e.clientY - drag.current.sy;
            if (Math.abs(nx - pos.x) + Math.abs(ny - pos.y) > 3) drag.current.moved = true;
            setPos({ x: nx, y: ny });
          }}
          onPointerUp={() => {
            setDragging(false);
            setTimeout(() => (drag.current = null), 0);
          }}
        />
      </div>

      <div className="mlb__count" onClick={(e) => e.stopPropagation()}>
        {index + 1} / {n}
      </div>
    </div>,
    document.body
  );
}

export default function MomentsStrip({ images = [] }) {
  const [open, setOpen] = useState(null);
  const n = images.length;
  if (!n) return null;

  return (
    <>
      <div className="gw__strip">
        <div className="gw__track">
          {[...images, ...images].map((src, i) => {
            const dup = i >= n; // second copy is only for the seamless loop
            return (
              <button
                key={i}
                type="button"
                className="gw__item"
                onClick={() => setOpen(i % n)}
                aria-label={`View photo ${(i % n) + 1} of ${n}`}
                aria-hidden={dup || undefined}
                tabIndex={dup ? -1 : 0}
              >
                <img src={src} alt="" loading="lazy" />
              </button>
            );
          })}
        </div>
      </div>

      {open !== null && (
        <Lightbox
          images={images}
          index={open}
          onClose={() => setOpen(null)}
          onChange={setOpen}
        />
      )}
    </>
  );
}