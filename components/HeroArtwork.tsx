"use client";

import type { PointerEvent } from "react";

export function HeroArtwork() {
  function followPointer(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--shift-x", ((event.clientX - bounds.left) / bounds.width - 0.5) * 14 + "px");
    event.currentTarget.style.setProperty("--shift-y", ((event.clientY - bounds.top) / bounds.height - 0.5) * 10 + "px");
  }

  return <div className="hero-art" aria-hidden="true" onPointerMove={followPointer}
    onPointerLeave={(event) => {
      event.currentTarget.style.removeProperty("--shift-x");
      event.currentTarget.style.removeProperty("--shift-y");
    }} />;
}
