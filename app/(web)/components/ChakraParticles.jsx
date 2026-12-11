"use client";

import { useContext, useEffect, useRef } from "react";
import { ParticleHandoff } from "./ParticleHandoff";
import styles from "./ChakraParticles.module.css";

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

/* ---- tuning ---- */
const DOT_COLOR = "#0a1b86";          // deep navy-blue dots, no outline on individual dots
const MAX_TILT = 0.2;                 // max cursor-facing tilt in radians
const LOOK_DISTANCE = 2.4;            // x chakra size; larger = less sensitive
const TILT_FOLLOW = 5;                // tilt smoothing speed
const GAP = 0.3;                      // empty hole around the cursor, as a share of its reach (0.2 small to 0.5 big)

const ARRIVE_DELAY = 0.5;             // seconds after the page loads before the scatter-in starts
const ARRIVE_TIME = 1.3;              // seconds the dots take to spiral in and settle (faster)
const SWIRL = Math.PI * 1.25;         // how far the dots circle around the wheel while settling

function chakraPoints() {
  const points = [];
  const step = 0.006;
  const sector = Math.PI / 12;
  for (let row = -0.5, i = 0; row <= 0.5; row += step, i++) {
    for (let col = -0.5 + ((i % 2) * step) / 2; col <= 0.5; col += step) {
      const x = col + (Math.random() - 0.5) * step * 0.5;
      const y = row + (Math.random() - 0.5) * step * 0.5;
      const r = Math.hypot(x, y);
      let inside = (r <= 0.478 && r >= 0.418) || r <= 0.085;
      if (!inside && r > 0.085 && r < 0.42) {
        const a = Math.atan2(y, x);
        const spoke = Math.round(a / sector) * sector;
        const halfWidth = 0.011 - ((r - 0.085) / 0.335) * 0.008;
        inside = Math.abs(r * Math.sin(a - spoke)) <= halfWidth;
        if (!inside && r > 0.38) {
          const mid = (Math.floor(a / sector) + 0.5) * sector;
          inside = Math.hypot(x - 0.418 * Math.cos(mid), y - 0.418 * Math.sin(mid)) <= 0.02;
        }
      }
      if (inside) points.push({ x, y, scale: 0.6 + Math.random() });
    }
  }
  return points;
}

export default function ChakraParticles({ video = false }) {
  const handoff = useContext(ParticleHandoff);
  const canvasRef = useRef(null);
  const targetRef = useRef(null);

  useEffect(() => {
    if (handoff === null) return;

    const canvas = canvasRef.current;
    const target = targetRef.current;
    const context = canvas.getContext("2d");
    if (!context) return;

    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let particles = [];
    let frame;
    let visible = true;
    let elapsed = 0;
    let last = 0;
    let angle = 0;
    let tiltX = 0;
    let tiltY = 0;
    let opening = 0;
    let pointer = null;
    // the scatter-in always plays (unless the user prefers reduced motion)
    const arrival = !motion.matches;

    function schedule() {
      if (!frame && visible && particles.length) frame = requestAnimationFrame(draw);
    }

    function draw(now) {
      frame = undefined;
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      elapsed += dt;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const size = target.offsetWidth;
      if (!width || !height || !size) return;
      const ratio = Math.min(devicePixelRatio, 2);
      const pixelWidth = Math.round(width * ratio);
      const pixelHeight = Math.round(height * ratio);
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }
      const moving = !motion.matches;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, width, height);

      // wait ~2s after load before the chakra appears
      const t = elapsed - ARRIVE_DELAY;
      if (arrival && moving && t < 0) {
        schedule();
        return;
      }

      const rect = canvas.getBoundingClientRect();
      const targetBox = target.getBoundingClientRect();
      const centerX = targetBox.left - rect.left + size / 2;
      const centerY = targetBox.top - rect.top + size / 2;
      const px = pointer ? pointer[0] - rect.left : centerX;
      const py = pointer ? pointer[1] - rect.top : centerY;

      // Cursor-facing tilt: gentle
      const tiltFollow = 1 - Math.exp(-dt * TILT_FOLLOW);
      const lookDistance = size * LOOK_DISTANCE;
      const desiredX = moving ? clamp(-Math.atan2(py - centerY, lookDistance), -MAX_TILT, MAX_TILT) : 0;
      const desiredY = moving ? clamp(Math.atan2(px - centerX, lookDistance), -MAX_TILT, MAX_TILT) : 0;
      tiltX += (desiredX - tiltX) * tiltFollow;
      tiltY += (desiredY - tiltY) * tiltFollow;

      // Scatter field around the cursor
      const follow = 1 - Math.exp(-dt * 10);
      const radius = clamp(size * 0.26, 60, 128);
      const nearWheel = pointer && Math.hypot(px - centerX, py - centerY) < size / 2 + radius;
      opening += ((moving && nearWheel ? radius : 0) - opening) * follow;

      if (moving) angle += dt * 0.19;
      else angle = tiltX = tiltY = opening = 0;
      const sin = Math.sin(angle);
      const cos = Math.cos(angle);
      const sinX = Math.sin(tiltX);
      const sinY = Math.sin(tiltY);
      const cosX = Math.cos(tiltX);
      const cosY = Math.cos(tiltY);

      const settling = arrival && moving && t < ARRIVE_TIME + 0.35;
      const dotAlpha = arrival && moving ? clamp(t / 0.6, 0, 1) : 1;
      const g = arrival && moving ? clamp(t / (ARRIVE_TIME + 0.3), 0, 1) : 1;
      const glowAlpha = g * g * (3 - 2 * g);

      /* ---- prominent white glow sitting behind the whole wheel (shared, not per dot) ---- */
      const glowRadius = size * 0.72;
      const glow = context.createRadialGradient(centerX, centerY, 0, centerX, centerY, glowRadius);
      glow.addColorStop(0, "rgba(255,255,255,0.95)");
      glow.addColorStop(0.25, "rgba(255,255,255,0.8)");
      glow.addColorStop(0.45, "rgba(255,255,255,0.55)");
      glow.addColorStop(0.62, "rgba(255,255,255,0.4)");
      glow.addColorStop(0.74, "rgba(255,255,255,0.14)");
      glow.addColorStop(0.85, "rgba(255,255,255,0.03)");
      glow.addColorStop(1, "rgba(255,255,255,0)");
      context.globalAlpha = glowAlpha;
      context.fillStyle = glow;
      context.beginPath();
      context.arc(centerX, centerY, glowRadius, 0, Math.PI * 2);
      context.fill();

      /* ---- dots ---- */
      context.globalAlpha = dotAlpha;
      context.fillStyle = DOT_COLOR;
      context.shadowBlur = 0;
      context.shadowColor = "transparent";
      const dotSize = clamp(size * 0.0036, 1, 2);
      context.beginPath();
      for (const point of particles) {
        const u = (point.x * cos - point.y * sin) * size;
        const v = (point.x * sin + point.y * cos) * size;
        const depth = v * sinX * cosY - u * sinY;
        const perspective = 1 / (1 - depth / (size * 2.8));
        let x = centerX + (u * cosY + v * sinX * sinY) * perspective;
        let y = centerY + v * cosX * perspective;

        if (settling) {
          // dots start scattered, then circle around the wheel while spiralling into place
          const p = clamp((t - point.delay) / ARRIVE_TIME, 0, 1);
          const k = (1 - p) * (1 - p) * (1 - p); // fast ease-out: quick, then settles
          if (k > 0) {
            const sx = point.origin[0] * innerWidth - rect.left - centerX;
            const sy = point.origin[1] * innerHeight - rect.top - centerY;
            const tx = x - centerX;
            const ty = y - centerY;
            const vx = tx + (sx - tx) * k;
            const vy = ty + (sy - ty) * k;
            const swirl = k * SWIRL;
            const c = Math.cos(swirl);
            const s = Math.sin(swirl);
            x = centerX + vx * c - vy * s;
            y = centerY + vx * s + vy * c;
          }
        }

        const dx = x - px;
        const dy = y - py;
        const distance = Math.hypot(dx, dy);
        if (opening > 0.5 && distance < opening) {
          const f = 1 - distance / opening;
          let direction = distance > 0.01 ? Math.atan2(dy, dx) : point.x * 100;
                    direction += (point.jitter - 0.5) * 2.4 * f;
          const hole = opening * GAP;
          const away = hole + (distance / opening) * (opening - hole);
          x = px + Math.cos(direction) * away;
          y = py + Math.sin(direction) * away;
        }
        const dotRadius = dotSize * perspective * point.scale;
        context.moveTo(x + dotRadius, y);
        context.arc(x, y, dotRadius, 0, Math.PI * 2);
      }
      context.fill();
      context.globalAlpha = 1;
      if (moving) schedule();
    }

    const start = () => {
      particles = chakraPoints().map((point, index) => ({
        ...point,
        delay: (((index * 73) % 103) / 280) * 0.8,
        scale: 0.6 + ((index * 37) % 11) / 10,
        jitter: ((index * 53) % 17) / 16,
        origin: arrival
          ? Array.isArray(handoff) && handoff.length
            ? handoff[(index * 619) % handoff.length]
            : [Math.random(), Math.random()]
          : null,
      }));
      canvas.dataset.ready = "true";
      schedule();
    };
    start();

    const move = (event) => {
      if (event.pointerType !== "touch") pointer = [event.clientX, event.clientY];
    };
    const reset = () => {
      pointer = null;
    };
    const resize = new ResizeObserver(schedule);
    resize.observe(canvas);
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) schedule();
      else {
        cancelAnimationFrame(frame);
        frame = undefined;
        last = 0;
      }
    });
    intersection.observe(canvas);
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", reset);
    window.addEventListener("blur", reset);
    motion.addEventListener("change", schedule);

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      intersection.disconnect();
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", reset);
      window.removeEventListener("blur", reset);
      motion.removeEventListener("change", schedule);
    };
  }, [handoff]);

  return (
    <div className={video ? `${styles.field} ${styles.video}` : styles.field} aria-hidden="true">
      <div ref={targetRef} className={styles.target} />
      <canvas ref={canvasRef} className={styles.canvas} />
    </div>
  );
}
