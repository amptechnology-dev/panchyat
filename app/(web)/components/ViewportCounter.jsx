"use client";

import { useEffect, useRef, useState } from "react";

export default function ViewportCounter({ value }) {
  const ref = useRef(null);
  const [count, setCount] = useState(value);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame;
    const cancel = () => window.cancelAnimationFrame(frame);
    const animate = () => {
      cancel();
      if (motion.matches) { setCount(value); return; }
      setCount(0);
      let start;
      const tick = (now) => {
        start ??= now;
        const progress = Math.min((now - start) / 1400, 1);
        setCount(Math.round(value * (1 - Math.pow(1 - progress, 3))));
        if (progress < 1) frame = window.requestAnimationFrame(tick);
      };
      frame = window.requestAnimationFrame(tick);
    };
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) animate();
      else { cancel(); setCount(value); }
    }, { threshold: 0.5 });
    const onMotionChange = () => { cancel(); setCount(value); };
    motion.addEventListener("change", onMotionChange);
    observer.observe(ref.current);
    return () => {
      cancel();
      observer.disconnect();
      motion.removeEventListener("change", onMotionChange);
    };
  }, [value]);

  return <span ref={ref} aria-label={value.toLocaleString("en-IN")} style={{ fontVariantNumeric: "tabular-nums" }}>
    <span aria-hidden="true">{count.toLocaleString("en-IN")}</span>
  </span>;
}
