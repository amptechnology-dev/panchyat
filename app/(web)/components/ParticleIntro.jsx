"use client";

import { useEffect, useRef, useState } from "react";
import { createParticleIntro, siteRevealProgress } from "./particleIntroRenderer";
import styles from "./ParticleIntro.module.css";

export { ParticleHandoff } from "./ParticleHandoff";
import { ParticleHandoff } from "./ParticleHandoff";

export default function ParticleIntro({ children }) {
  const dialogRef = useRef(null);
  const canvasRef = useRef(null);
  const [handoff, setHandoff] = useState(null);

  useEffect(() => {
    if (handoff !== null) return;

    const dialog = dialogRef.current;
    const canvas = canvasRef.current;
    const site = dialog.closest("[data-intro-site]");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finish = () => setHandoff(false);
    if (motion.matches) {
      finish();
      return;
    }

    const stop = (event) => event.preventDefault();
    const stopKeys = (event) => {
      if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"].includes(event.key)) event.preventDefault();
    };
    const keepTop = () => window.scrollTo(0, 0);
    window.addEventListener("wheel", stop, { passive: false });
    window.addEventListener("touchmove", stop, { passive: false });
    window.addEventListener("keydown", stopKeys);
    window.addEventListener("scroll", keepTop);
    const controller = new AbortController();
    const startupTimeout = window.setTimeout(finish, 3500);
    // Also cover renderer exceptions and a stalled animation after startup.
    const completionTimeout = window.setTimeout(finish, 11000);
    let renderer;
    let frame;
    let start;
    let origins;

    function animate(now) {
      try {
        start ??= now;
        const elapsed = (now - start) / 1000;
        if (!renderer.draw(elapsed)) {
          setHandoff(origins ?? []);
          return;
        }

        const reveal = siteRevealProgress(elapsed);
        if (reveal >= 0.72 && !origins) origins = renderer.sampleScatter();
        if (reveal > 0) {
          dialog.dataset.revealing = "true";
          dialog.style.opacity = 1 - reveal;
          site?.style.setProperty("--intro-reveal", reveal);
        }
        frame = window.requestAnimationFrame(animate);
      } catch (error) {
        console.warn("Opening animation stopped:", error);
        finish();
      }
    }

    async function load() {
      try {
        const response = await fetch("/intro-geography.json", { signal: controller.signal });
        if (!response.ok) throw new Error("Could not load intro geography");
        const geography = await response.json();
        if (controller.signal.aborted) return;
        renderer = createParticleIntro(canvas, geography);
        window.clearTimeout(startupTimeout);
        if (renderer) {
          dialog.showModal();
          frame = window.requestAnimationFrame(animate);
        }
        else finish();
      } catch (error) {
        if (!controller.signal.aborted) {
          console.warn("Opening animation unavailable:", error);
          finish();
        }
      }
    }

    motion.addEventListener("change", finish);
    canvas.addEventListener("webglcontextlost", finish);
    load();

    return () => {
      controller.abort();
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchmove", stop);
      window.removeEventListener("keydown", stopKeys);
      window.removeEventListener("scroll", keepTop);
      window.clearTimeout(startupTimeout);
      window.clearTimeout(completionTimeout);
      window.cancelAnimationFrame(frame);
      site?.style.removeProperty("--intro-reveal");
      motion.removeEventListener("change", finish);
      canvas.removeEventListener("webglcontextlost", finish);
      renderer?.dispose();
      dialog.close();
    };
  }, [handoff]);

  return (
    <ParticleHandoff.Provider value={handoff}>
    {handoff === null && <dialog
      ref={dialogRef}
      className={styles.intro}
      aria-label="Opening animation"
      onCancel={(event) => {
        event.preventDefault();
        setHandoff(false);
      }}
    >
      <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
      <button type="button" className={styles.skip} onClick={() => setHandoff(false)}>
        Skip intro
        <span aria-hidden="true">↗</span>
      </button>
    </dialog>}
    {children}
    </ParticleHandoff.Provider>
  );
}
