export const dayLength = 1440;

export const lightStudies = [
  { label: "After Hours", time: "00:00", minute: 0, sky: "#202931", floor: "#11171e", light: "#a6c3ff", x: -4, y: 2.2, intensity: 1.8, reflection: .55, shadow: .45 },
  { label: "First Light", time: "06:00", minute: 360, sky: "#d9e1e1", floor: "#a5b8bc", light: "#bcd7ff", x: -4.8, y: 2.7, intensity: 3.4, reflection: 1.08, shadow: .24 },
  { label: "High Noon", time: "12:00", minute: 720, sky: "#f5f0df", floor: "#d8d0bc", light: "#fff8e9", x: -.7, y: 6, intensity: 4.0, reflection: 1.19, shadow: .36 },
  { label: "Golden Hour", time: "18:00", minute: 1080, sky: "#eca36f", floor: "#995a43", light: "#ffc080", x: 4.9, y: 2.2, intensity: 4.5, reflection: .89, shadow: .40 },
] as const;

export function localMinutes(date = new Date()) {
  return date.getHours() * 60 + date.getMinutes() + date.getSeconds() / 60;
}

export function formatTime(value: number) {
  const whole = Math.floor(value);
  return [Math.floor(whole / 60), whole % 60].map((part) => String(part).padStart(2, "0")).join(":");
}

export function handAngles(value: number) {
  return [-(value % 720) * Math.PI / 360, -(value % 60) * Math.PI / 30, -(value % 1) * Math.PI * 2] as const;
}

function contrastInk(first: string, second: string, mix: number) {
  const luminance = [1, 3, 5].reduce((total, start, index) => {
    const a = Number.parseInt(first.slice(start, start + 2), 16) / 255;
    const b = Number.parseInt(second.slice(start, start + 2), 16) / 255;
    const channel = a + (b - a) * mix;
    const linear = channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4;
    return total + linear * [.2126, .7152, .0722][index];
  }, 0);
  return luminance > .179 ? "#000" : "#fff";
}

export function sampleLight(value: number) {
  const quarter = value / 360;
  const start = Math.floor(quarter) % 4;
  const mix = quarter % 1;
  const first = lightStudies[start];
  const second = lightStudies[(start + 1) % 4];
  const interpolate = (a: number, b: number) => a + (b - a) * mix;
  const color = (a: string, b: string) => `color-mix(in srgb, ${a} ${(1 - mix) * 100}%, ${b})`;
  return {
    label: mix < .5 ? first.label : second.label,
    sky: color(first.sky, second.sky),
    floor: color(first.floor, second.floor),
    ink: contrastInk(first.sky, second.sky, mix),
    floorInk: contrastInk(first.floor, second.floor, mix),
    x: interpolate(first.x, second.x),
    y: interpolate(first.y, second.y),
    intensity: interpolate(first.intensity, second.intensity),
    reflection: interpolate(first.reflection, second.reflection),
    shadow: interpolate(first.shadow, second.shadow),
    colors: [first.light, second.light] as const,
    mix,
  };
}
