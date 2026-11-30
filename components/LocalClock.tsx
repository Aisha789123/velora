"use client";

import { useEffect, useState } from "react";
import { formatTime, localMinutes } from "./time-study";

export function useLocalMinutes(enabled = true) {
  const [minutes, setMinutes] = useState<number | null>(null);
  useEffect(() => {
    if (!enabled) return;
    const update = () => setMinutes(localMinutes());
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [enabled]);
  return minutes;
}

export function LocalClock() {
  const minutes = useLocalMinutes();
  return <time dateTime={minutes === null ? undefined : formatTime(minutes)}>{minutes === null ? "––:––" : formatTime(minutes)}</time>;
}
