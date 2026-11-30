"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { WatchIllustration } from "./WatchIllustration";
import type { Configuration } from "./watch-data";

const WatchScene = dynamic(() => import("./WatchScene"), { ssr: false });

let webglSupported: boolean | undefined;

function supportsWebGL() {
  if (webglSupported !== undefined) return webglSupported;
  try {
    const context = document.createElement("canvas").getContext("webgl2");
    webglSupported = context !== null;
    context?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    webglSupported = false;
  }
  return webglSupported;
}

export type WatchView = {
  configuration: Configuration;
  separation?: number;
  rear?: boolean;
  anatomy?: boolean;
  activePart?: number;
  angle?: number;
  zoom?: number;
  clockMinutes?: number;
  daylight?: ReturnType<typeof import("./time-study").sampleLight>;
  chapterYaw?: number;
};

export function WatchStage(props: WatchView) {
  const stage = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [showCanvas, setShowCanvas] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (!stage.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting && supportsWebGL());
      if (!entry.isIntersecting) setShowCanvas(false);
    }, { rootMargin: "160px" });
    observer.observe(stage.current);
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    function updatePreference() { setReducedMotion(preference.matches); }
    updatePreference();
    preference.addEventListener("change", updatePreference);
    return () => {
      observer.disconnect();
      preference.removeEventListener("change", updatePreference);
    };
  }, []);

  return (
    <div className="watch-stage" ref={stage} data-renderer={showCanvas ? "webgl" : "illustration"} aria-hidden="true">
      <div className="watch-fallback" hidden={showCanvas} style={{ transform: `scale(${props.zoom ?? 1})` }}><WatchIllustration {...props} /></div>
      {inView && <WatchScene {...props} inView={inView} reducedMotion={reducedMotion} onAvailability={setShowCanvas} />}
    </div>
  );
}
