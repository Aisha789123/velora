"use client";

import { useState, type CSSProperties } from "react";
import { WatchStage } from "./WatchStage";
import { defaultConfiguration } from "./watch-data";
import { dayLength, formatTime, handAngles, lightStudies, sampleLight } from "./time-study";
import { useLocalMinutes } from "./LocalClock";

export function TimeStudio() {
  const [chosenTime, setChosenTime] = useState<number | null>(720);
  const localTime = useLocalMinutes(chosenTime === null);
  const minute = chosenTime ?? localTime ?? 720;
  const time = formatTime(minute);
  const light = sampleLight(minute);
  const [hourAngle, minuteAngle] = handAngles(minute);
  const lighting = {
    "--sky": light.sky, "--floor": light.floor, "--scene-ink": light.ink, "--floor-ink": light.floorInk,
    "--light-x": light.x, "--shadow-opacity": light.shadow,
    "--sun-angle": 180 - minute / dayLength * 360 + "deg",
  } as CSSProperties;

  return (
    <section className="time-studio" id="time-studio" aria-labelledby="time-title" style={lighting} data-light={light.label}>
      <div className="time-header">
        <p className="technical-label">02 / Light &amp; perception</p>
        <h2 id="time-title">A day<br />in motion.</h2>
        <p>Move through 24 hours. The watch keeps the time you set as light moves across its surfaces.</p>
      </div>
      <div className="time-object" data-hour-angle={hourAngle} data-minute-angle={minuteAngle}>
        <div className="time-orbit" aria-hidden="true"><span>12</span><span>06</span><span>18</span><span>00</span><i /></div>
        <div className="time-shadow" aria-hidden="true" />
        <WatchStage configuration={defaultConfiguration} clockMinutes={minute} daylight={light} />
      </div>
      <div className="time-readout">
        <span>{light.label}</span>
        <output htmlFor="day-timeline">{time}</output>
      </div>
      <div className="time-console">
        <label htmlFor="day-timeline">Time of day</label>
        <input id="day-timeline" type="range" min="0" max={dayLength - 1} value={Math.floor(minute)} aria-valuetext={time + " · " + light.label}
          onChange={(event) => setChosenTime(Number(event.target.value))} />
        <div className="time-presets" aria-label="Lighting studies">
          {lightStudies.map((study) => <button key={study.minute} type="button" aria-pressed={chosenTime === study.minute}
            onClick={() => setChosenTime(study.minute)}><span>{study.time}</span><strong>{study.label}</strong></button>)}
        </div>
        <button className="local-time-button" type="button" aria-pressed={chosenTime === null} onClick={() => setChosenTime(null)}>Use local time</button>
      </div>
    </section>
  );
}
