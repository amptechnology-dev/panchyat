"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { useInView } from "react-intersection-observer";

const lightboxCss = `
.lb-backdrop {
  position: fixed; inset: 0; z-index: 9999;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  background: rgba(59, 16, 27, 0.35);
  -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px);
  animation: lbFade 0.25s ease;
}
.lb-stage {
  width: 100%; height: calc(100% - 120px);
  display: flex; align-items: center; justify-content: center;
  overflow: hidden; touch-action: none;
}
.lb-img {
  max-width: 88vw; max-height: 100%;
  border-radius: 14px; user-select: none; -webkit-user-drag: none;
  box-shadow: 0 30px 70px -20px rgba(0, 0, 0, 0.55);
  transition: transform 0.18s ease-out;
  animation: lbPop 0.3s cubic-bezier(0.22, 0.61, 0.36, 1);
}
.lb-img.lb-dragging { transition: none; }
.lb-toolbar {
  position: absolute; top: 16px; right: 16px;
  display: flex; align-items: center; gap: 6px; padding: 6px;
  background: rgba(243, 241, 246, 0.92); border-radius: 999px;
}
.lb-btn {
  min-width: 34px; height: 34px; padding: 0 10px;
  border: 0; border-radius: 999px; cursor: pointer;
  font-size: 1rem; font-weight: 600; color: #111; background: transparent;
  transition: background 0.2s, transform 0.2s;
}
.lb-btn:hover { background: #fff0cc; transform: scale(1.06); }
.lb-zoom { min-width: 44px; text-align: center; font-size: 0.8rem; font-weight: 600; color: #111; }
.lb-caption {
  position: absolute; bottom: 20px; left: 50%; transform: translateX(-50%);
  padding: 8px 16px; font-size: 0.85rem; color: #111;
  background: rgba(243, 241, 246, 0.92); border-radius: 999px; white-space: nowrap;
}
@keyframes lbFade { from { opacity: 0; } to { opacity: 1; } }
@keyframes lbPop { from { opacity: 0; transform: scale(0.94); } to { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .lb-backdrop, .lb-img { animation: none; transition: none; } }
`;

const ImageLightbox = ({ image, onClose }) => {
  const [scale, setScale] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const drag = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  const zoom = (d) =>
    setScale((s) => Math.min(4, Math.max(1, +(s + d).toFixed(2))));

  useEffect(() => {
    if (scale === 1) setPos({ x: 0, y: 0 });
  }, [scale]);

  useEffect(() => {
    if (!image) return;
    setScale(1);
    setPos({ x: 0, y: 0 });
    const onKey = (e) => {
      if (e.key === "Escape") closeRef.current();
      if (e.key === "+" || e.key === "=") zoom(0.5);
      if (e.key === "-") zoom(-0.5);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [image]);

  if (!image || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="lb-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={image.alt || "Image preview"}
      onClick={onClose}
    >
      <style>{lightboxCss}</style>

      <div className="lb-toolbar" onClick={(e) => e.stopPropagation()}>
        <button
          className="lb-btn"
          onClick={() => zoom(-0.5)}
          aria-label="Zoom out"
        >
          −
        </button>
        <span className="lb-zoom">{Math.round(scale * 100)}%</span>
        <button
          className="lb-btn"
          onClick={() => zoom(0.5)}
          aria-label="Zoom in"
        >
          +
        </button>
        <button
          className="lb-btn"
          onClick={() => setScale(1)}
          aria-label="Reset zoom"
        >
          Reset
        </button>
        <button className="lb-btn" onClick={onClose} aria-label="Close">
          ✕
        </button>
      </div>

      <div
        className="lb-stage"
        onWheel={(e) => zoom(e.deltaY < 0 ? 0.25 : -0.25)}
      >
        <img
          className={`lb-img ${dragging ? "lb-dragging" : ""}`}
          src={image.src}
          alt={image.alt || ""}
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
            drag.current = {
              sx: e.clientX - pos.x,
              sy: e.clientY - pos.y,
              moved: false,
            };
            setDragging(true);
          }}
          onPointerMove={(e) => {
            if (!drag.current) return;
            const nx = e.clientX - drag.current.sx;
            const ny = e.clientY - drag.current.sy;
            if (Math.abs(nx - pos.x) + Math.abs(ny - pos.y) > 3)
              drag.current.moved = true;
            setPos({ x: nx, y: ny });
          }}
          onPointerUp={() => {
            setDragging(false);
            setTimeout(() => (drag.current = null), 0);
          }}
        />
      </div>

      {image.caption && (
        <div className="lb-caption" onClick={(e) => e.stopPropagation()}>
          {image.caption}
        </div>
      )}
    </div>,
    document.body,
  );
};

const formatMetric = (value) => {
  if (value === null || value === undefined || value === "") return "0";

  const numericValue = Number(String(value).replace(/,/g, "").trim());
  if (!Number.isFinite(numericValue)) return String(value);

  return new Intl.NumberFormat("en-US").format(numericValue);
};

const AnimatedMetric = ({ value, active }) => {
  const targetValue = useMemo(() => {
    const parsed = Number(String(value).replace(/,/g, "").trim());
    return Number.isFinite(parsed) ? parsed : null;
  }, [value]);

  const [displayValue, setDisplayValue] = useState(targetValue ?? 0);

  useEffect(() => {
    if (!active || targetValue === null) {
      setDisplayValue(targetValue ?? 0);
      return;
    }

    let frameId;
    const startTime = performance.now();
    const duration = 1400;

    const tick = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const easing = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(targetValue * easing));

      if (progress < 1) {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    setDisplayValue(0);
    frameId = window.requestAnimationFrame(tick);

    return () => {
      if (frameId) window.cancelAnimationFrame(frameId);
    };
  }, [active, targetValue]);

  return (
    <>
      {targetValue === null
        ? formatMetric(value)
        : new Intl.NumberFormat("en-US").format(displayValue)}
    </>
  );
};

// shown when the office has not published any counters yet
const fallbackItems = [
  {
    text: "Our Services",
    note: "Browse the services offered by the TRUST WEBSITE.",
    href: "/service",
  },
  {
    text: "About Us",
    note: "Learn about our village and local administration.",
    href: "/About",
  },
  {
    text: "Our Team",
    note: "Meet the people serving the community.",
    href: "/Team",
  },
  {
    text: "Grievance Cell",
    note: "Raise a concern and track it with the office.",
    href: "/grievance",
  },
  {
    text: "Citizen Services",
    note: "Access online citizen services.",
    href: "http://wbpms.in/citizen",
  },
  {
    text: "Contact Office",
    note: "Reach the office for help and information.",
    href: "/contact",
  },
  {
    text: "Photo Gallery",
    note: "See moments and events from around the village.",
    href: "/gallery",
  },
  {
    text: "Video Gallery",
    note: "Watch videos from programs and public events.",
    href: "/video-gallery",
  },
  { text: "Home", note: "Go back to the main page of the portal.", href: "/" },
];

// images = gallery API theke asha chhobir list (StatsCard theke prop hishebe ashe)
const StatsCardGrid = ({ metrics = [], images = [] }) => {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.2 });
  const [lightbox, setLightbox] = useState(null);
  const [active, setActive] = useState(0); // last hovered card stays open
  const hasData = metrics.length > 0;
  const items = hasData ? metrics : fallbackItems;

  // Valid chhobi gulo alada kore nao
  const galleryImages = useMemo(
    () =>
      (Array.isArray(images) ? images : []).filter(
        (s) => typeof s === "string" && s.trim(),
      ),
    [images],
  );

  // Priority: card er nijer image > gallery chhobi > purono static fallback
  const getImage = (item, index) =>
    item?.image ||
    (galleryImages.length
      ? galleryImages[index % galleryImages.length]
      : `/IMG${(index % 9) + 1}.jpg`);

  return (
    <div ref={ref} className="vu-stories__row">
      {items.map((item, index) => {
        const imageSrc = getImage(item, index);
        const title = item?.text || "Public metric";
        const open = () =>
          setLightbox({ src: imageSrc, alt: title, caption: title });

        return (
          <article
            key={item?._id || index}
            className={`vu-story ${active === index ? "is-active" : ""}`}
            onMouseEnter={() => setActive(index)}
            onFocus={() => setActive(index)}
            role="button"
            tabIndex={0}
            aria-label={`View image: ${title}`}
            style={{
              "--i": index,
              backgroundImage: `url("${imageSrc}")`,
              cursor: "zoom-in",
            }}
            onClick={open}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                open();
              }
            }}
          >
            {item.href ? (
              <a
                href={item.href}
                className="vu-story__arrow"
                aria-label={`Open ${title}`}
                style={{ textDecoration: "none", color: "inherit" }}
                onClick={(e) => e.stopPropagation()}
                onKeyDown={(e) => e.stopPropagation()}
              >
                ↗
              </a>
            ) : null}
            <div className="vu-story__body">
              {hasData ? (
                <h3
                  className="vu-story__value"
                  aria-label={`Metric value ${formatMetric(item?.value ?? 0)}`}
                >
                  <AnimatedMetric value={item?.value ?? 0} active={inView} />
                </h3>
              ) : null}
              <p className="vu-story__label">{title}</p>
              {item.note ? <p className="vu-story__note">{item.note}</p> : null}
            </div>
          </article>
        );
      })}

      <ImageLightbox image={lightbox} onClose={() => setLightbox(null)} />
    </div>
  );
};

export const ImpactCards = ({ items = [] }) => {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.25 });

  return (
    <div ref={ref} className="vu-impact__grid">
      {items.map((item, index) => (
        <article
          key={index}
          className="vu-impact__card"
          style={{ "--i": index }}
        >
          <h3 className="vu-impact__label">{item.label}</h3>
          <div className="vu-impact__bottom">
            <div className="vu-impact__value">
              <AnimatedMetric value={item.value} active={inView} />
              <span className="vu-impact__plus">+</span>
            </div>
            <p className="vu-impact__text">{item.text}</p>
          </div>
        </article>
      ))}
    </div>
  );
};

const socialMeta = [
  { key: "facebook", icon: "fab fa-facebook-f", label: "Facebook" },
  { key: "twitter", icon: "fab fa-twitter", label: "Twitter" },
  { key: "instagram", icon: "fab fa-instagram", label: "Instagram" },
  { key: "linkedin", icon: "fab fa-linkedin-in", label: "LinkedIn" },
  { key: "youtube", icon: "fab fa-youtube", label: "YouTube" },
];

const contactCss = `
.pc { position: relative; overflow: hidden; padding-bottom: 64px; background: #fff6ec; color: #1d1d1b; font-family: "Noto Sans", "Segoe UI", Arial, sans-serif; }
.pc__flag { height: 8px; background: linear-gradient(90deg, #ff9933 0 33.3%, #fff 33.3% 66.6%, #800020 66.6% 100%); border-bottom: 1px solid #e3d8c6; }
.pc__bgchakra { position: absolute; right: -130px; top: 70px; width: 480px; color: #64152a; opacity: 0.05; pointer-events: none; animation: pc-spin 140s linear infinite; }
@keyframes pc-spin { to { transform: rotate(360deg); } }
.pc__wrap { position: relative; max-width: 1180px; margin: 0 auto; padding: 0 20px; }

/* heading */
.pc__head { padding: 46px 0 30px; text-align: center; }
.pc__emblem { width: 62px; height: 62px; margin-bottom: 10px; color: #64152a; }
.pc__title { margin: 0; font-family: "Noto Serif", Georgia, serif; font-size: clamp(1.7rem, 3.6vw, 2.5rem); font-weight: 700; color: #64152a; }
.pc__sub { max-width: 60ch; margin: 10px auto 0; color: #5c5c55; font-size: 0.95rem; line-height: 1.7; }

/* tricolor quick tiles */
.pc__tiles { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; margin-bottom: 30px; }
.pc__tile { display: flex; align-items: center; gap: 14px; padding: 18px 20px; border-radius: 6px; text-decoration: none; transition: transform 0.2s ease, box-shadow 0.2s ease; }
a.pc__tile:hover { transform: translateY(-3px); box-shadow: 0 10px 22px rgba(100, 21, 42, 0.18); }
.pc__tile i { flex: 0 0 auto; font-size: 1.6rem; }
.pc__tile small { display: block; font-size: 0.74rem; font-weight: 600; opacity: 0.85; }
.pc__tile strong { display: block; font-size: 1.02rem; overflow-wrap: anywhere; }
.pc__tile--saffron { background: url("/civic-ribbons.svg") right bottom / auto 240% no-repeat, linear-gradient(115deg, #ffb657, #f49330); color: #54152a; }
.pc__tile--white { background: #fff; color: #64152a; border: 2px solid #64152a; }
.pc__tile--green { background: url("/civic-ribbons.svg") right bottom / auto 240% no-repeat, linear-gradient(115deg, #4d1326, #88404b); color: #fff; }

.pc__grid { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); gap: 28px; align-items: start; }

/* left: application letter */
.pc__letter { position: relative; padding: 30px 32px 28px 60px; background: #fffdf7; border: 1px solid #e3d8c6; border-radius: 4px; box-shadow: 0 14px 30px rgba(100, 21, 42, 0.1); }
.pc__letter::before { content: ""; position: absolute; top: 0; bottom: 0; left: 42px; width: 2px; background: rgba(211, 47, 47, 0.3); }
.pc__stamp { position: absolute; top: 16px; right: 20px; width: 78px; color: #e65100; opacity: 0.28; transform: rotate(-14deg); pointer-events: none; }
.pc__to { margin: 0 0 16px; font-size: 0.92rem; line-height: 1.6; }
.pc__to b { color: #64152a; }
.pc__row { display: flex; align-items: center; gap: 10px; margin-bottom: 16px; }
.pc__row label { color: #64152a; font-size: 0.9rem; font-weight: 700; white-space: nowrap; }
.pc__select, .pc__field input { border: 0; border-bottom: 2px dashed #c58a57; background: transparent; font: inherit; color: #1d1d1b; outline: 0; }
.pc__select { flex: 1; min-width: 0; padding: 6px 2px; color-scheme: light; cursor: pointer; }
.pc__select option { background: #fff; color: #1d1d1b; }
.pc__select option:checked { background: #ffe3c7; color: #64152a; }
.pc__select:focus, .pc__field input:focus, .pc__text:focus { border-bottom-color: #800020; border-bottom-style: solid; }
.pc__greet { margin: 0 0 4px; font-weight: 600; }
.pc__text { display: block; width: 100%; min-height: 160px; padding: 0 4px; border: 0; border-bottom: 2px dashed transparent; outline: 0; resize: vertical; background: repeating-linear-gradient(transparent 0 31px, #fff0cc 31px 32px) local; font: inherit; line-height: 32px; color: #1d1d1b; }
.pc__sign { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; margin-top: 18px; }
.pc__field { display: flex; flex-direction: column; gap: 2px; }
.pc__field span { color: #5c5c55; font-size: 0.74rem; font-weight: 600; }
.pc__field input { padding: 6px 2px; }
.pc__send { display: inline-flex; align-items: center; gap: 10px; margin-top: 24px; padding: 12px 26px; border: 0; border-bottom: 4px solid #ff9933; border-radius: 4px; background: #64152a; color: #fff; font: inherit; font-weight: 700; cursor: pointer; transition: background 0.2s ease; }
.pc__send:hover:not(:disabled) { background: #64152a; }
.pc__send:disabled { opacity: 0.5; cursor: not-allowed; }
.pc__note { margin: 12px 0 0; color: #800020; font-size: 0.85rem; font-weight: 600; }

/* right: office signboard + map */
.pc__board { overflow: hidden; background: url("/civic-ribbons.svg") 65% bottom / auto 100% no-repeat, radial-gradient(ellipse at top right, #88404b, transparent 65%), linear-gradient(145deg, #4d1326, #6b2036); color: #fff; border: 4px solid #fff; border-radius: 10px; box-shadow: 0 0 0 3px #64152a, 0 16px 34px rgba(100, 21, 42, 0.25); }
.pc__board-head { display: flex; align-items: center; gap: 14px; padding: 16px 20px; border-bottom: 4px solid #ff9933; }
.pc__board-chakra { flex: 0 0 auto; width: 44px; height: 44px; color: #fff; }
.pc__board-head strong { display: block; font-family: "Noto Serif", Georgia, serif; font-size: 1.15rem; line-height: 1.2; }
.pc__board-head span { display: block; margin-top: 2px; font-size: 0.8rem; opacity: 0.85; }
.pc__board-body { display: grid; gap: 16px; padding: 20px; }
.pc__info { display: flex; align-items: flex-start; gap: 14px; }
.pc__info i { display: grid; flex: 0 0 36px; place-items: center; height: 36px; border-radius: 50%; background: #fff; color: #64152a; }
.pc__info small { display: block; color: #ffc27d; font-size: 0.74rem; font-weight: 600; }
.pc__info p, .pc__info a { margin: 0; color: #fff; font-size: 0.92rem; line-height: 1.5; text-decoration: none; overflow-wrap: anywhere; }
.pc__info a:hover { text-decoration: underline; }
.pc__board-foot { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 20px; border-top: 4px solid #800020; background: rgba(53, 11, 27, .35); font-size: 0.8rem; }
.pc__socials { display: flex; gap: 8px; }
.pc__socials a { display: grid; place-items: center; width: 32px; height: 32px; border-radius: 50%; background: #fff; color: #64152a; text-decoration: none; transition: background 0.2s ease, color 0.2s ease; }
.pc__socials a:hover { background: #ff9933; }

.pc__map { margin-top: 20px; overflow: hidden; background: #fff; border: 5px solid #fff; border-radius: 10px; box-shadow: 0 0 0 2px #800020, 0 10px 24px rgba(0, 0, 0, 0.12); }
.pc__map iframe { display: block; width: 100%; height: 240px; border: 0; }
.pc__map-cap { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 8px 10px 4px; font-size: 0.8rem; font-weight: 600; color: #64152a; }
.pc__map-cap a { color: #800020; text-decoration: none; }
.pc__map-cap a:hover { text-decoration: underline; }

.pc a:focus-visible, .pc button:focus-visible { outline: 2px solid #ff9933; outline-offset: 2px; }

@media (max-width: 960px) {
  .pc__grid, .pc__tiles { grid-template-columns: 1fr; }
}
@media (max-width: 560px) {
  .pc__letter { padding: 26px 20px 24px 40px; }
  .pc__letter::before { left: 26px; }
  .pc__sign { grid-template-columns: 1fr; }
  .pc__stamp { width: 56px; }
}
@media (prefers-reduced-motion: reduce) { .pc__bgchakra { animation: none; } }
`;

// Demo map location for now. When the real address is ready, put it in info.mapQuery
// (or set this to "" and the map will use info.address).
const DEMO_MAP_QUERY = "Nandigram Gram Panchayat, Purba Medinipur, West Bengal";

const SUBJECTS = [
  "Opinion",
  "Suggestion",
  "Certificate or service enquiry",
  "Scheme information",
  "Other",
];

// 24-spoke Ashoka Chakra
const Chakra = ({ className }) => (
  <svg className={className} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
    <g fill="none" stroke="currentColor">
      <circle cx="50" cy="50" r="46" strokeWidth="4" />
      <circle cx="50" cy="50" r="7" strokeWidth="3" fill="currentColor" />
      {Array.from({ length: 24 }).map((_, i) => (
        <line
          key={i}
          x1="50"
          y1="9"
          x2="50"
          y2="43"
          strokeWidth="2.2"
          strokeLinecap="round"
          transform={`rotate(${i * 15} 50 50)`}
        />
      ))}
    </g>
  </svg>
);

export const ContactSection = ({ info }) => {
  const [form, setForm] = useState({
    subject: SUBJECTS[0],
    message: "",
    name: "",
    phone: "",
    email: "",
  });
  const [sent, setSent] = useState(false);

  const mapQuery = info.mapQuery || DEMO_MAP_QUERY || info.address;
  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=13&output=embed`;
  const mapLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;
  const ready = form.name.trim() && form.phone.trim() && form.message.trim();

  const onChange = (e) => {
    setSent(false);
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (!ready) return;
    const subject = encodeURIComponent(`[${form.subject}] from ${form.name}`);
    const body = encodeURIComponent(
      `${form.message}\n\nName: ${form.name}\nMobile: ${form.phone}${
        form.email.trim() ? `\nEmail: ${form.email}` : ""
      }`,
    );
    window.location.href = `mailto:${info.email}?subject=${subject}&body=${body}`;
    setSent(true);
  };

  return (
    <>
    <section className="pc" aria-labelledby="contact-title">
      <style dangerouslySetInnerHTML={{ __html: contactCss }} />
      <div className="pc__flag" aria-hidden="true" />
      <Chakra className="pc__bgchakra" />

      <div className="pc__wrap">
        {/* HEADING */}
        <header className="pc__head">
          <Chakra className="pc__emblem" />
          <h2 id="contact-title" className="pc__title">
            Contact the Panchayat Office
          </h2>
          <p className="pc__sub">
            Questions, suggestions or a problem in your village? Write to us or
            visit the office. Every message is read by our team.
          </p>
        </header>

        {/* TRICOLOR QUICK TILES */}
        <div className="pc__tiles">
          <a
            className="pc__tile pc__tile--saffron"
            href={`tel:${info.phone.replace(/\s/g, "")}`}
          >
            <i className="fas fa-phone-alt" aria-hidden="true" />
            <span>
              <small>Call the office</small>
              <strong>{info.phone}</strong>
            </span>
          </a>
          <a className="pc__tile pc__tile--white" href={`mailto:${info.email}`}>
            <i className="far fa-envelope" aria-hidden="true" />
            <span>
              <small>Write an email</small>
              <strong>{info.email}</strong>
            </span>
          </a>
          <div className="pc__tile pc__tile--green">
            <i className="far fa-clock" aria-hidden="true" />
            <span>
              <small>{info.hours ? "Office hours" : "Visit us"}</small>
              <strong>{info.hours || "Come to the Panchayat Office"}</strong>
            </span>
          </div>
        </div>

        <div className="pc__grid">
          {/* LEFT: letter-style message form */}
          <form className="pc__letter" onSubmit={onSubmit}>
            <Chakra className="pc__stamp" />

            <p className="pc__to">
              To,
              <br />
              <b>The Pradhan</b>
              <br />
              Gram Panchayat Office
            </p>

            <div className="pc__row">
              <label htmlFor="pc-subject">Subject:</label>
              <select
                id="pc-subject"
                className="pc__select"
                name="subject"
                value={form.subject}
                onChange={onChange}
              >
                {SUBJECTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <p className="pc__greet">Respected Sir / Madam,</p>
            <textarea
              className="pc__text"
              name="message"
              aria-label="Your message"
              placeholder="Write your message here…"
              value={form.message}
              onChange={onChange}
            />

            <p className="pc__greet" style={{ marginTop: 14 }}>
              Yours faithfully,
            </p>
            <div className="pc__sign">
              <label className="pc__field">
                <span>Your name *</span>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={onChange}
                  autoComplete="name"
                />
              </label>
              <label className="pc__field">
                <span>Mobile number *</span>
                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={onChange}
                  autoComplete="tel"
                />
              </label>
              <label className="pc__field">
                <span>Email (optional)</span>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={onChange}
                  autoComplete="email"
                />
              </label>
            </div>

            <button type="submit" className="pc__send" disabled={!ready}>
              <i className="fas fa-paper-plane" aria-hidden="true" />
              Send to Panchayat Office
            </button>
            {sent ? (
              <p className="pc__note">
                Your email app should open with the letter ready to send.
              </p>
            ) : null}
          </form>

          {/* RIGHT: office signboard + map */}
          <div>
            <div className="pc__board">
              <div className="pc__board-head">
                <Chakra className="pc__board-chakra" />
                <div>
                  <strong>Gram Panchayat Office</strong>
                  <span>গ্রাম পঞ্চায়েত কার্যালয়</span>
                </div>
              </div>

              <div className="pc__board-body">
                <div className="pc__info">
                  <i className="fas fa-location-dot" aria-hidden="true" />
                  <div>
                    <small>Address</small>
                    <p>{info.address}</p>
                  </div>
                </div>
                <div className="pc__info">
                  <i className="fas fa-phone" aria-hidden="true" />
                  <div>
                    <small>Phone</small>
                    <a href={`tel:${info.phone.replace(/\s/g, "")}`}>
                      {info.phone}
                    </a>
                  </div>
                </div>
                <div className="pc__info">
                  <i className="far fa-envelope" aria-hidden="true" />
                  <div>
                    <small>Email</small>
                    <a href={`mailto:${info.email}`}>{info.email}</a>
                  </div>
                </div>
                {info.hours ? (
                  <div className="pc__info">
                    <i className="far fa-clock" aria-hidden="true" />
                    <div>
                      <small>Office hours</small>
                      <p>{info.hours}</p>
                    </div>
                  </div>
                ) : null}
              </div>

              <div className="pc__board-foot">
                <span>Follow the Panchayat</span>
                <div className="pc__socials">
                  {socialMeta.map(({ key, icon, label }) =>
                    info.socials?.[key] ? (
                      <a
                        key={key}
                        href={info.socials[key]}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={label}
                      >
                        <i className={icon} />
                      </a>
                    ) : null,
                  )}
                </div>
              </div>
            </div>

            <div className="pc__map">
              <iframe
                title="Panchayat office location"
                src={mapSrc}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
              <div className="pc__map-cap">
                <span>Find the office</span>
                <a href={mapLink} target="_blank" rel="noreferrer">
                  Open in Google Maps
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
    
    </>
  );
};

export default StatsCardGrid;
