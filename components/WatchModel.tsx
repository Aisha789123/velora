"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { CanvasTexture, DoubleSide, MathUtils, Shape, SRGBColorSpace, Vector2 } from "three";
import type { Group } from "three";
import { getOption } from "./watch-data";
import type { WatchView } from "./WatchStage";

const hourMarkers = Array.from({ length: 12 }, (_, index) => index * Math.PI / 6);
const minuteMarkers = Array.from({ length: 60 }, (_, index) => index * Math.PI / 30);
const gearLayout = [
  { x: -.35, y: .34, radius: .28, teeth: 25 },
  { x: .35, y: .12, radius: .42, teeth: 36 },
  { x: -.19, y: -.34, radius: .32, teeth: 28 },
  { x: .37, y: -.54, radius: .16, teeth: 16 },
];
const bezelProfile = [[1.017, -.085], [1.043, -.045], [1.036, .025], [1.010, .084], [.957, .114], [.914, .084], [.915, -.086], [1.017, -.085]];
const housingProfile = [[.95, -.15], [1.026, -.09], [1.039, -.036], [1.031, .087], [.994, .166], [.925, .18], [.907, .146], [.913, -.15], [.95, -.15]];
const toProfile = (points: number[][]) => points.map(([radius, height]) => new Vector2(radius, height));
const bezel = toProfile(bezelProfile);
const housing = toProfile(housingProfile);
const markerShape = polygon([[-.026, -.095], [-.035, .08], [.035, .08], [.026, -.095]]);
const lugShape = polygon([[.34, .75], [.68, .67], [.65, 1.02], [.48, 1.24], [.36, 1.24]]);
const hourShape = polygon([[-.038, -.1], [-.068, .14], [0, .61], [.068, .14], [.038, -.1]]);
const minuteShape = polygon([[-.025, -.12], [-.051, .15], [0, .82], [.051, .15], [.025, -.12]]);
const markerExtrusion = { depth: .015, bevelEnabled: true, bevelSegments: 1, bevelSize: .009, bevelThickness: .009 };
const lugExtrusion = { depth: .16, bevelEnabled: true, bevelSegments: 2, bevelSize: .045, bevelThickness: .03 };

function polygon(points: number[][]) {
  const shape = new Shape();
  points.forEach(([x, y], index) => index === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y));
  shape.closePath();
  return shape;
}

function createDialTexture(color: string, isIvory: boolean) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 768;
  const context = canvas.getContext("2d")!;
  context.fillStyle = color;
  context.fillRect(0, 0, 768, 768);
  const shading = context.createRadialGradient(320, 250, 0, 384, 384, 530);
  shading.addColorStop(0, "#ffffff22");
  shading.addColorStop(.6, "#ffffff00");
  shading.addColorStop(1, "#00000077");
  context.fillStyle = shading;
  context.fillRect(0, 0, 768, 768);
  for (let radius = 12; radius < 382; radius += 4) {
    context.beginPath();
    context.arc(384, 384, radius, 0, Math.PI * 2);
    context.strokeStyle = "#00000039";
    context.stroke();
    context.beginPath();
    context.arc(384, 384, radius + 1, 0, Math.PI * 2);
    context.strokeStyle = "#ffffff12";
    context.stroke();
  }
  context.fillStyle = isIvory ? "#31342c" : "#f1ebdc";
  context.textAlign = "center";
  context.font = "600 26px Arial";
  context.letterSpacing = "7px";
  context.fillText("VELORA", 384, 256);
  context.font = "15px Arial";
  context.letterSpacing = "3px";
  context.fillText("MERIDIAN V01", 384, 526);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function Gear({ radius, teeth, position, index, reducedMotion }: {
  radius: number; teeth: number; position: [number, number, number]; index: number; reducedMotion: boolean;
}) {
  const gear = useRef<Group>(null);
  const outline = useMemo(() => polygon(Array.from({ length: teeth * 4 }, (_, point) => {
    const angle = point / (teeth * 4) * Math.PI * 2;
    const distance = radius * (point % 4 === 1 || point % 4 === 2 ? 1 : .91);
    return [Math.cos(angle) * distance, Math.sin(angle) * distance];
  })), [radius, teeth]);
  useFrame((_, delta) => {
    if (!reducedMotion && gear.current) gear.current.rotation.z += delta * (index % 2 ? -.34 : .43);
  });
  return <group position={position} ref={gear}>
    <mesh>
      <extrudeGeometry args={[outline, { depth: .035, bevelEnabled: false }]} />
      <meshStandardMaterial color="#a6854d" metalness={.78} roughness={.28} />
    </mesh>
    <mesh position-z={.04}>
      <ringGeometry args={[radius * .55, radius * .84, 40]} />
      <meshStandardMaterial color="#55452f" metalness={.65} roughness={.45} />
    </mesh>
    {hourMarkers.slice(0, 6).map((angle) => <mesh key={angle} rotation-z={angle} position-z={.043}>
      <boxGeometry args={[.027, radius * 1.5, .007]} />
      <meshStandardMaterial color="#b5965d" metalness={.81} roughness={.32} />
    </mesh>)}
  </group>;
}

export function WatchModel({ configuration, separation = 0, anatomy = false, activePart = -1, angle = 0, reducedMotion }: WatchView & { reducedMotion: boolean }) {
  const body = useRef<Group>(null);
  const sceneOffset = useRef<Group>(null);
  const minute = useRef<Group>(null);
  const hour = useRef<Group>(null);
  const second = useRef<Group>(null);
  const finish = getOption("finish", configuration.finish).color;
  const dial = getOption("dial", configuration.dial).color;
  const strap = getOption("strap", configuration.strap).color;
  const dialTexture = useMemo(() => createDialTexture(dial, configuration.dial === "ivory"), [dial, configuration.dial]);
  useEffect(() => () => dialTexture.dispose(), [dialTexture]);

  useFrame(({ pointer }, delta) => {
    if (!body.current || !sceneOffset.current) return;
    const ease = (current: number, target: number) => reducedMotion ? target : MathUtils.damp(current, target, 7, delta);
    body.current.rotation.x = ease(body.current.rotation.x, (anatomy ? .15 + separation * .13 : .13) + (reducedMotion ? 0 : pointer.y * .08));
    body.current.rotation.y = ease(body.current.rotation.y, anatomy ? -.32 - separation * .77 : -.29 + angle + (reducedMotion ? 0 : pointer.x * .16));
    body.current.rotation.z = ease(body.current.rotation.z, anatomy ? -.22 + separation * .06 : -.19);
    sceneOffset.current.position.x = ease(sceneOffset.current.position.x, separation * .17);
    const now = new Date();
    const seconds = now.getSeconds() + now.getMilliseconds() / 1000;
    if (second.current) second.current.rotation.z = reducedMotion ? 2.35 : -seconds * Math.PI / 30;
    if (minute.current) minute.current.rotation.z = reducedMotion ? -.85 : -(now.getMinutes() + seconds / 60) * Math.PI / 30;
    if (hour.current) hour.current.rotation.z = reducedMotion ? .95 : -(now.getHours() % 12 + now.getMinutes() / 60) * Math.PI / 6;
  });

  const shift = (offset: number) => separation * offset;
  const highlight = (index: number) => activePart === index ? "#49331a" : "#000000";
  return <group ref={sceneOffset}>
    <group ref={body} rotation={[.13, anatomy ? -.32 : -.29, -.19]}>
      <group position-z={shift(-1.84)}>
        <mesh rotation-x={Math.PI / 2}>
          <latheGeometry args={[housing, 96]} />
          <meshStandardMaterial color={finish} metalness={.83} roughness={.33} emissive={highlight(3)} emissiveIntensity={.32} />
        </mesh>
        {[-1, 1].flatMap((horizontal) => [-1, 1].map((vertical) => (
          <mesh key={horizontal + ":" + vertical} scale={[horizontal, vertical, 1]} position-z={-.11}>
            <extrudeGeometry args={[lugShape, lugExtrusion]} />
            <meshStandardMaterial color={finish} metalness={.81} roughness={.31} />
          </mesh>
        )))}
        <group position-x={1.065} rotation-z={Math.PI / 2}>
          <mesh>
            <cylinderGeometry args={[.135, .14, .2, 32]} />
            <meshStandardMaterial color={finish} metalness={.76} roughness={.27} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[.144, .144, .14, 32]} />
            <meshStandardMaterial color="#55534b" metalness={.84} roughness={.33} />
          </mesh>
          {minuteMarkers.filter((_, index) => index % 3 === 0).map((marker) => <group key={marker} rotation-y={marker}>
            <mesh position-z={.146}><boxGeometry args={[.021, .135, .021]} /><meshStandardMaterial color={finish} metalness={.77} roughness={.36} /></mesh>
          </group>)}
        </group>
        {[-1, 1].map((side) => <group key={side} position={[0, side * 1.34, -.14]}>
          {configuration.strap === "bracelet" ? Array.from({ length: 7 }, (_, index) => (
            <group key={index} position={[0, side * index * .135, -index * .024]} rotation-x={-side * index * .03}>
              {[-1, 0, 1].map((column) => <mesh key={column} position-x={column * .292}>
                <boxGeometry args={[.284, .123, .13]} />
                <meshStandardMaterial color={column === 0 ? "#b6b6ac" : strap} metalness={.85} roughness={.3} />
              </mesh>)}
            </group>
          )) : <>
            <mesh position={[0, side * .31, -.068]} rotation-x={-side * .13}>
              <boxGeometry args={[.86, 1.15, .142]} />
              <meshStandardMaterial color={strap} roughness={configuration.strap === "leather" ? .77 : .58} />
            </mesh>
            {Array.from({ length: configuration.strap === "leather" ? 2 : 13 }, (_, index) => (
              <mesh key={index} position={[(configuration.strap === "leather" ? .37 : .06) * (index - (configuration.strap === "leather" ? .5 : 6)), side * .31, .012]} rotation-x={-side * .13}>
                <boxGeometry args={[.028, 1.12, .02]} />
                <meshStandardMaterial color={configuration.strap === "leather" ? "#a57a58" : "#31322c"} roughness={.67} />
              </mesh>
            ))}
          </>}
        </group>)}
        <mesh position-z={-.164} rotation-x={Math.PI / 2}>
          <latheGeometry args={[bezel, 96]} />
          <meshStandardMaterial color={finish} metalness={.85} roughness={.27} />
        </mesh>
      </group>
      <group position-z={shift(-.95)}>
        <mesh position-z={-.05} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[.88, .88, .024, 80]} />
          <meshStandardMaterial color="#605e54" metalness={.73} roughness={.51} />
        </mesh>
        <mesh position-z={-.055}>
          <circleGeometry args={[.89, 80]} />
          <meshStandardMaterial color="#858276" metalness={.72} roughness={.47} side={DoubleSide} emissive={highlight(4)} emissiveIntensity={.4} />
        </mesh>
        {[-1, 1].map((side) => <group key={side} position-z={side === 1 ? -.045 : -.065} rotation-y={side === 1 ? 0 : Math.PI}>
          <mesh position-z={.014}><ringGeometry args={[.73, .85, 72]} /><meshStandardMaterial color="#aaa69a" metalness={.86} roughness={.3} /></mesh>
          {gearLayout.map((gear, index) => <Gear key={gear.x} {...gear} index={index} position={[gear.x, gear.y, .028]} reducedMotion={reducedMotion} />)}
          {hourMarkers.filter((_, index) => index % 2 === 0).map((marker) => <group key={marker} rotation-z={marker}>
            <mesh position={[0, .788, .033]}><circleGeometry args={[.038, 16]} /><meshStandardMaterial color="#c2beb1" metalness={.9} roughness={.27} /></mesh>
            <mesh position={[0, .788, .034]} rotation-z={.5}><planeGeometry args={[.061, .011]} /><meshBasicMaterial color="#383932" /></mesh>
          </group>)}
          {side === -1 && <>
            <group rotation-z={-.48} position-z={.075}>
              <mesh>
                <ringGeometry args={[.65, .86, 72, 1, Math.PI, Math.PI]} />
                <meshStandardMaterial color="#b9b4a4" metalness={.88} roughness={.36} />
              </mesh>
              {[-.64, .64].map((rotation) => <group key={rotation} rotation-z={rotation}>
                <mesh position-y={-.39}>
                  <boxGeometry args={[.115, .78, .025]} />
                  <meshStandardMaterial color="#a39c8e" metalness={.82} roughness={.34} />
                </mesh>
              </group>)}
              <mesh position-z={.021}>
                <circleGeometry args={[.141, 40]} />
                <meshStandardMaterial color="#c7bca8" metalness={.82} roughness={.26} />
              </mesh>
            </group>
            <mesh position-z={.115}>
              <circleGeometry args={[.893, 72]} />
              <meshPhysicalMaterial color="#d7e5e2" opacity={.065} transparent depthWrite={false} roughness={.17} />
            </mesh>
          </>}
        </group>)}
      </group>
      <group position-z={.102 + shift(.03)}>
        <mesh position-z={-.01}>
          <circleGeometry args={[.923, 96]} />
          <meshStandardMaterial map={dialTexture} roughness={.57} metalness={.13} emissive={highlight(2)} emissiveIntensity={.35} side={DoubleSide} />
        </mesh>
        {minuteMarkers.map((marker) => <group key={marker} rotation-z={marker}>
          <mesh position={[0, .879, 0]}><planeGeometry args={[.012, .023]} /><meshBasicMaterial color={configuration.dial === "ivory" ? "#464a42" : "#a6a395"} /></mesh>
        </group>)}
        {hourMarkers.map((marker) => <group key={marker} rotation-z={marker}>
          <mesh position={[0, .752, .006]}>
            <extrudeGeometry args={[markerShape, markerExtrusion]} />
            <meshStandardMaterial color={configuration.dial === "ivory" ? "#6d6b61" : "#e4decf"} metalness={.78} roughness={.26} />
          </mesh>
        </group>)}
      </group>
      <group position-z={.16 + shift(.86)}>
        <group ref={hour} rotation-z={.95}>
          <mesh><extrudeGeometry args={[hourShape, markerExtrusion]} /><meshStandardMaterial color="#d4cebe" metalness={.8} roughness={.26} emissive={highlight(1)} emissiveIntensity={.45} /></mesh>
        </group>
        <group ref={minute} position-z={.028} rotation-z={-.85}>
          <mesh><extrudeGeometry args={[minuteShape, markerExtrusion]} /><meshStandardMaterial color="#dedace" metalness={.82} roughness={.25} emissive={highlight(1)} emissiveIntensity={.45} /></mesh>
        </group>
        <group ref={second} position-z={.057} rotation-z={2.35}>
          <mesh position-y={.33}><boxGeometry args={[.015, 1.02, .013]} /><meshStandardMaterial color="#aa764c" metalness={.68} roughness={.22} /></mesh>
          <mesh><circleGeometry args={[.056, 32]} /><meshStandardMaterial color="#bcad97" metalness={.71} roughness={.23} /></mesh>
        </group>
      </group>
      <group position-z={.175 + shift(1.77)}>
        <mesh rotation-x={-Math.PI / 2}>
          <latheGeometry args={[bezel, 96]} />
          <meshStandardMaterial color={finish} metalness={.91} roughness={.24} />
        </mesh>
        <mesh position-z={.083}>
          <circleGeometry args={[.92, 96]} />
          <meshPhysicalMaterial color="#d7e5e2" roughness={.16} opacity={activePart === 0 ? .21 : .085} transparent depthWrite={false} clearcoat={.85} side={DoubleSide} />
        </mesh>
      </group>
    </group>
  </group>;
}
