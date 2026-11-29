"use client";

import { useEffect, useRef, useState } from "react";
import { WatchStage } from "./WatchStage";
import { anatomyParts, defaultConfiguration } from "./watch-data";

function separationAt(progress: number) {
  const amount = Math.min(Math.max((progress - .08) / .3, 0), Math.max((.94 - progress) / .24, 0), 1);
  return amount * amount * (3 - 2 * amount);
}

export function Anatomy() {
  const section = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0);
  const [manualPart, setManualPart] = useState<number | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const scrollPart = progress < .24 || progress > .89 ? -1 : Math.min(4, Math.floor((progress - .24) / .13));
  const activePart = manualPart ?? (reducedMotion ? 2 : scrollPart);
  const separation = manualPart === -1 ? 0 : manualPart !== null || reducedMotion ? 1 : separationAt(progress);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    function update() {
      if (!section.current) return;
      const { top, height } = section.current.getBoundingClientRect();
      const viewport = window.innerHeight;
      const travel = Math.max(height - viewport, 1);
      setProgress(Math.min(1, Math.max(0, -top / travel)));
    }
    function schedule() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    }
    function updatePreference() {
      setReducedMotion(preference.matches);
      schedule();
    }
    updatePreference();
    preference.addEventListener("change", updatePreference);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      preference.removeEventListener("change", updatePreference);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <section id="anatomy" className="anatomy" ref={section} aria-labelledby="anatomy-title">
      <div className="anatomy-sticky">
        <div className="shell anatomy-inner">
          <div className="anatomy-heading">
            <p className="eyebrow"><span /> Inside the Meridian</p>
            <h2 id="anatomy-title">Anatomy of <em>precision.</em></h2>
          </div>
          <div className="anatomy-visual">
            <WatchStage configuration={defaultConfiguration} separation={separation} anatomy activePart={activePart} />
          </div>
          <div className="anatomy-controls">
            <div className="part-options" role="group" aria-label="Watch layers">
              {anatomyParts.map((part, index) => (
                <button type="button" key={part.name} aria-pressed={activePart === index}
                  onClick={() => setManualPart(index)}>{part.name}</button>
              ))}
            </div>
            <div className="part-detail">
              <p>{anatomyParts[activePart]?.detail ?? "Scroll or select a component to separate the watch."}</p>
              {manualPart !== null && <button type="button" className="quiet-button" onClick={() => setManualPart(reducedMotion ? -1 : null)}>
                {reducedMotion ? "Assemble watch" : "Resume scroll sequence"}
              </button>}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
