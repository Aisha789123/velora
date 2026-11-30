"use client";

import { handAngles } from "./time-study";
import { useId } from "react";
import { getOption, type Configuration } from "./watch-data";

const hours = Array.from({ length: 12 }, (_, index) => index);
const grooves = Array.from({ length: 29 }, (_, index) => 12 + index * 3);
const gears = [[-26, -25, 27], [28, -8, 32], [-16, 37, 23], [36, 49, 15]];

export function WatchIllustration({ configuration, separation = 0, rear = false, angle = 0, activePart = -1, anatomy = false, clockMinutes }: {
  configuration: Configuration;
  separation?: number;
  rear?: boolean;
  angle?: number;
  activePart?: number;
  anatomy?: boolean;
  clockMinutes?: number;
}) {
  const id = useId();
  const finish = getOption("finish", configuration.finish).color;
  const dial = getOption("dial", configuration.dial).color;
  const strap = getOption("strap", configuration.strap).color;
  const dialText = configuration.dial === "ivory" ? "#232620" : "#f1eee7";
  const layer = (shift: number) => `translate(${shift * separation} ${-shift * separation * .45})`;
  return (
    <svg className="watch-illustration" viewBox={anatomy ? "-300 -188 600 376" : "-200 -188 400 376"} aria-hidden="true">
      <defs>
        <linearGradient id={id + "metal"} x2=".82" y2="1">
          <stop stopColor="#f8f5ed" /><stop offset=".27" stopColor={finish} />
          <stop offset=".48" stopColor="#474940" /><stop offset=".7" stopColor={finish} /><stop offset="1" stopColor="#e0dcd0" />
        </linearGradient>
        <radialGradient id={id + "dial"} cx=".4" cy=".27">
          <stop stopColor={dial} /><stop offset=".85" stopColor={dial} />
          <stop offset="1" stopColor="#171a17" />
        </radialGradient>
      </defs>
      <g transform={`rotate(${-13 - separation * 6}) scale(${Math.max(.2, Math.abs(Math.cos(angle))) * (1 - separation * .2)} ${1 - separation * .2})`}>
        <g transform={layer(-119)} className={activePart === 3 ? "illustration-highlight" : undefined}>
          <rect x="-52" y="-176" width="104" height="352" rx="16" fill={strap} />
          {Array.from({ length: 12 }, (_, index) => configuration.strap === "bracelet"
            ? <path key={index} d={`M-50 ${-171 + index * 31}h100`} stroke="#4b4d4a" strokeWidth="3" />
            : <path key={index} d={`M${-43 + index * 8} -173v346`} stroke="#000" opacity=".24" strokeWidth="3" />)}
          <path d="M-74 -82l16 -48h20l3 38m70 0 3 -38h20l16 48M-74 82l16 48h20l3 -38m70 0 3 38h20l16 -48" fill={finish} />
          <rect x="96" y="-18" width="32" height="36" rx="7" fill={`url(#${id}metal)`} />
          <circle r="113" fill={`url(#${id}metal)`} stroke="#e7e1d2" strokeOpacity=".55" />
          <circle r="105" fill="#181b17" />
        </g>
        {(separation > 0 || rear) && (
          <g transform={layer(-66)} className={activePart === 4 ? "illustration-highlight" : undefined}>
            <circle r="93" fill="#33342d" stroke={finish} strokeWidth="9" />
            <path d="M-80 36Q-4 91 81 21M-72 -45Q-13 -77 52 -58" fill="none" stroke="#8d9188" strokeWidth="17" />
            {gears.map(([x, y, radius]) => <g key={x} transform={`translate(${x} ${y})`}>
              <circle r={radius} fill="#55483a" stroke="#c09e66" strokeWidth="6" strokeDasharray="2 3" />
              {hours.slice(0, 6).map((index) => <path key={index} transform={`rotate(${index * 60})`} d={`M0 0v-${radius - 1}`} stroke="#a58361" strokeWidth="4" />)}
              <circle r="4" fill="#d3c6ae" />
            </g>)}
          </g>
        )}
        {!rear && <>
          <g transform={layer(-4)} className={activePart === 2 ? "illustration-highlight" : undefined}>
            <circle r="99" fill={`url(#${id}dial)`} stroke={finish} strokeWidth="2" />
            {grooves.map((radius) => <circle key={radius} r={radius} fill="none" stroke="#000" opacity=".21" strokeWidth=".8" />)}
            {hours.map((index) => <path key={index} transform={`rotate(${index * 30})`} d="M-3 -89h6L0 -69Z" fill={dialText} />)}
            <text y="-34" fill={dialText} textAnchor="middle" fontSize="9" letterSpacing="2.8">VELORA</text>
            <text y="47" fill={dialText} textAnchor="middle" fontSize="5.5" letterSpacing="2">MERIDIAN V01</text>
          </g>
          <g transform={layer(52)} className={activePart === 1 ? "illustration-highlight" : undefined}>
            {clockMinutes === undefined ? <path d="M0 0L-53 -38 -13 -3 0 5Z M0 0L68 -49 13 -5 0 5Z" fill="#e0ddd2" stroke="#8e9089" /> :
              handAngles(clockMinutes).map((angle, index) => <path key={index} data-watch-hand={["hour", "minute", "second"][index]} transform={`rotate(${-angle * 180 / Math.PI})`}
                d={index === 2 ? "M-1 15V-79h2v94Z" : index === 1 ? "M-4 8L-6 -14 0 -78 6 -14 4 8Z" : "M-5 8L-8 -12 0 -55 8 -12 5 8Z"}
                fill={index === 2 ? "#b08459" : "#e0ddd2"} />)}
            {clockMinutes === undefined && <path d="M-48 55L16 -18" stroke="#bc9363" strokeWidth="1.5" />}
            <circle r="5" fill="#d2c8b6" />
          </g>
          <g transform={layer(123)} className={activePart === 0 ? "illustration-highlight" : undefined}>
            <circle r="102" fill="#b8d6e6" fillOpacity={.035 + separation * .04} stroke="#d4e2df" strokeOpacity=".4" />
            <path d="M-94 -25A97 97 0 0 1 51 -83" fill="none" stroke="#f2eee3" strokeOpacity=".32" strokeWidth="2" />
          </g>
        </>}
      </g>
    </svg>
  );
}
