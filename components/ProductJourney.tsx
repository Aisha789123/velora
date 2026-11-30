"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import movement from "../public/movement.webp";
import { WatchStage } from "./WatchStage";
import { anatomyParts, defaultConfiguration } from "./watch-data";

const chapters = [
  { title: "Form", anchor: "meridian", start: 0, subtitle: "A continuous curve", description: "A narrow polished bevel follows the brushed titanium housing. The rubber strap curves directly away from the lugs." },
  { title: "Anatomy", anchor: "anatomy", start: .29, subtitle: "Five layers, one axis", description: "Select a component to hold the assembly open and inspect its construction." },
  { title: "Movement", anchor: "craft", start: .58, subtitle: "Inside the V01 calibre", description: "A sapphire back reveals the rotor, bridges and gear train of the V01 automatic concept." },
  { title: "Reassembly", anchor: "reassembly", start: .84, subtitle: "Back in alignment", description: "Dial, handset and crystal return to the case. Take the assembled Meridian into the studio to choose your materials." },
] as const;

function smoothBetween(value: number, start: number, end: number) {
  const fraction = Math.max(0, Math.min(1, (value - start) / (end - start)));
  return fraction * fraction * (3 - 2 * fraction);
}

export function ProductJourney() {
  const track = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0);
  const [selectedPart, setSelectedPart] = useState<number | null>(null);
  const [reduced, setReduced] = useState(false);
  const activeIndex = progress >= .84 ? 3 : progress >= .58 ? 2 : progress >= .29 ? 1 : 0;
  const chapter = chapters[activeIndex];
  const scrollSeparation = smoothBetween(progress,.12,.37) * (1 - smoothBetween(progress,.51,.69));
  const focusPart = activeIndex === 1 ? selectedPart : null;
  const separation = focusPart !== null ? 1 : reduced ? Number(activeIndex === 1) : scrollSeparation;
  const rear = activeIndex === 2;
  const yaw = focusPart !== null || reduced && activeIndex === 1 ? -1.08
    : -.33 - .42 * smoothBetween(progress, 0, .15) + .43 * smoothBetween(progress, .19, .33) - separation * .82 - 2.77 * smoothBetween(progress,.51,.69) + 2.75 * smoothBetween(progress,.77,.98);

  const detailZoom = reduced ? 1 : 1 + .25 * smoothBetween(progress, .015, .14) * (1 - smoothBetween(progress, .15, .29));
  const macroOpacity = reduced ? Number(rear) : smoothBetween(progress, .61, .69) * (1 - smoothBetween(progress, .77, .85));
  useEffect(() => {
    if (!track.current) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const update = () => {
      if (!track.current) return;
      const bounds = track.current.getBoundingClientRect();
      const distance = Math.max(1, bounds.height - window.innerHeight);
      const position = Math.round(Math.max(0, Math.min(1, -bounds.top / distance)) * 320) / 320;
      setProgress(position);
      if (position < .29 || position >= .58) setSelectedPart(null);
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    const updateMotion = () => { setReduced(motion.matches); schedule(); };
    updateMotion();
    motion.addEventListener("change", updateMotion);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      motion.removeEventListener("change", updateMotion);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <section className="journey" ref={track} aria-labelledby="journey-title" data-chapter={chapter.anchor} data-separated={separation > .6} data-macro={macroOpacity > .5}>
      {chapters.map((item) => <div key={item.anchor} className="chapter-anchor" id={item.anchor} style={{ top: `calc(var(--track) * ${item.start})` }} />)}
      <div className="journey-stage">
        <div className="journey-instrument" aria-hidden="true"><div /><div /></div>
        <div className="journey-watch">
          <WatchStage anatomy configuration={defaultConfiguration} separation={separation} activePart={focusPart ?? -1} rear={rear}
            chapterYaw={reduced ? rear ? -Math.PI : separation ? -1.08 : -.35 : yaw} zoom={detailZoom} />
        </div>
        <div className="journey-macro" style={{ opacity: macroOpacity }}>
          <Image src={movement} alt="Macro study of the Meridian rotor, engraved bridges and brass gear train" fill sizes="100vw" />
        </div>
        <div className="journey-shade" aria-hidden="true" />
        <nav className="chapter-rail" aria-label="Exhibition chapters">
          {chapters.map((item,index) => <a key={item.anchor} href={"#" + item.anchor} aria-current={index === activeIndex ? "step" : undefined}
            onClick={() => setSelectedPart(null)}><span>{String(index + 1).padStart(2,"0")}</span>{item.title}</a>)}
          <a href="#craftsmanship"><span>04</span>Surfaces</a>
        </nav>
        <div className="chapter-copy">
          <p className="technical-label">03 / {chapter.subtitle}</p>
          <h2 id="journey-title">{chapter.title}</h2>
          <p>{chapter.description}</p>
          {activeIndex === 3 && <a className="outline-action" href="#configure">Make it yours</a>}
        </div>
        {activeIndex === 1 && (
          <aside className="component-catalog" aria-label="Watch components">
            {anatomyParts.map((part, index) => <button type="button" key={part.name} aria-pressed={selectedPart === index}
              onClick={() => setSelectedPart(selectedPart === index ? null : index)}><span>{String(index + 1).padStart(2,"0")}</span>{part.name}</button>)}
            <p>{selectedPart !== null ? anatomyParts[selectedPart].detail : "Select a layer"}</p>
            {selectedPart !== null && <button type="button" className="quiet-button" onClick={() => setSelectedPart(null)}>Resume scroll sequence</button>}
          </aside>
        )}
        <div className="journey-progress" aria-hidden="true"><i style={{ transform: `scaleX(${progress})` }} /></div>
      </div>
    </section>
  );
}
