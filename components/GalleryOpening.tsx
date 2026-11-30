"use client";

import Image from "next/image";
import type { PointerEvent } from "react";
import opening from "../public/presence.webp";
import { Navigation } from "./Navigation";

export function GalleryOpening() {
  function moveLens(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--shift-x", ((event.clientX - bounds.left) / bounds.width - .5) * 12 + "px");
    event.currentTarget.style.setProperty("--shift-y", ((event.clientY - bounds.top) / bounds.height - .5) * 8 + "px");
  }

  return (
    <div className="gallery-opening" id="top" onPointerMove={moveLens} onPointerLeave={(event) => {
      event.currentTarget.style.removeProperty("--shift-x");
      event.currentTarget.style.removeProperty("--shift-y");
    }}>
      <div className="opening-image">
        <Image src={opening} alt="The Meridian standing on a dark circular plinth" fill preload sizes="100vw" />
      </div>
      <div className="opening-vignette" aria-hidden="true" />
      <Navigation />
      <div className="opening-index"><span>Meridian / V01</span><span>Presence</span><span>Study in titanium</span></div>
      <h1 className="opening-title">Beyond Time</h1>
      <div className="opening-footer">
        <div className="opening-identity"><strong>The Meridian</strong><span>V01 automatic concept</span></div>
        <a className="opening-entry" href="#meridian">Explore the Meridian</a>
        <span className="opening-spec">Ø 40 mm / Grade 5 titanium</span>
      </div>
    </div>
  );
}
