"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { CanvasTexture, DoubleSide, MathUtils, Shape, SRGBColorSpace, Vector2 } from "three";
import type { Group } from "three";
import { handAngles, localMinutes } from "./time-study";
import { StrapAssembly } from "./StrapAssembly";
import { getOption } from "./watch-data";
import type { WatchView } from "./WatchStage";

const hourMarkers = Array.from({ length: 12 }, (_, index) => index * Math.PI / 6);
const minuteMarkers = Array.from({ length: 60 }, (_, index) => index * Math.PI / 30);
const bridge = polygon([[-.81, .12], [-.67, .46], [-.39,.51], [-.19,.65], [.32,.69], [.52,.59], [.48,.51], [.17,.46], [-.04,.21], [-.31,.21], [-.48,.16], [-.71,.03]]);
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
const markerShape = polygon([[0, -.107], [-.029, -.056], [-.043, .086], [0, .104], [.043, .086], [.029, -.056]]);
const lugShape = new Shape();
lugShape.moveTo(.36, .77);
lugShape.bezierCurveTo(.44, .7, .67, .65, .72, .7);
lugShape.bezierCurveTo(.66, .93, .58, 1.1, .47, 1.23);
lugShape.quadraticCurveTo(.44, 1.25, .395, 1.23);
lugShape.bezierCurveTo(.461, 1.06, .4, .94, .36, .77);
const hourShape = polygon([[-.038, -.1], [-.068, .14], [0, .61], [.068, .14], [.038, -.1]]);
const minuteShape = polygon([[-.025, -.12], [-.051, .15], [0, .82], [.051, .15], [.025, -.12]]);
const markerExtrusion = { depth: .015, bevelEnabled: true, bevelSegments: 1, bevelSize: .009, bevelThickness: .009 };
const lugExtrusion = { depth: .16, bevelEnabled: true, bevelSegments: 4, bevelSize: .024, bevelThickness: .037, curveSegments: 10 };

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

export function WatchModel({ configuration, separation = 0, anatomy = false, activePart = -1, angle = 0, chapterYaw, rear = false, clockMinutes, reducedMotion }: WatchView & { reducedMotion: boolean }) {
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
    const ease = (current: number, target: number) => reducedMotion || clockMinutes !== undefined ? target : MathUtils.damp(current, target, 7, delta);
    body.current.rotation.x = ease(body.current.rotation.x, (anatomy ? .15 + separation * .13 : .13) + (reducedMotion || clockMinutes !== undefined ? 0 : pointer.y * .08));
    body.current.rotation.y = ease(body.current.rotation.y, anatomy ? (chapterYaw ?? -.32 - separation * .77) : -.29 + angle + (reducedMotion || clockMinutes !== undefined ? 0 : pointer.x * .16));
    body.current.rotation.z = ease(body.current.rotation.z, anatomy ? -.22 + separation * .06 : -.19);
    sceneOffset.current.position.x = ease(sceneOffset.current.position.x, separation * .17);
    const [hourRotation, minuteRotation, secondRotation] = handAngles(clockMinutes ?? (reducedMotion ? 608 : localMinutes()));
    if (second.current) second.current.rotation.z = secondRotation;
    if (minute.current) minute.current.rotation.z = minuteRotation;
    if (hour.current) hour.current.rotation.z = hourRotation;
  });

  const shift = (offset: number) => {
    const delay = Math.max(0, .16 - offset * .085);
    return MathUtils.smoothstep(separation, delay, 1) * offset;
  };
  const highlight = (index: number) => activePart === index ? "#a45133" : "#000000";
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
            <meshPhysicalMaterial color={finish} metalness={.91} roughness={.33} anisotropy={.62} />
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
        <StrapAssembly style={configuration.strap} color={strap} open={rear} />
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
          <mesh position-z={.048} rotation-z={side === 1 ? 0 : 2.62}>
            <extrudeGeometry args={[bridge, { depth: .027, bevelEnabled: true, bevelSize: .014, bevelThickness: .01, bevelSegments: 2 }]} />
            <meshPhysicalMaterial color="#b5b6aa" metalness={.92} roughness={.34} anisotropy={.55} />
          </mesh>
          {[[-.55,.43], [.27,.54], [-.5,-.48]].map(([x, y]) => <group key={x} position={[x,y,.075]}>
            <mesh><ringGeometry args={[.037,.058,26]} /><meshStandardMaterial color="#77828a" metalness={.93} roughness={.22} /></mesh>
            <mesh position-z={.004}><circleGeometry args={[.033,24]} /><meshPhysicalMaterial color="#681f29" roughness={.22} metalness={.36} clearcoat={1} /></mesh>
          </group>)}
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
          <meshPhysicalMaterial color={finish} metalness={.96} roughness={.24} anisotropy={.64} />
        </mesh>
        <mesh position-z={.083}>
          <circleGeometry args={[.92, 96]} />
          <meshPhysicalMaterial color="#d7e5e2" roughness={.1} opacity={activePart === 0 ? .19 : .04} transparent depthWrite={false} clearcoat={.85} side={DoubleSide} />
        </mesh>
      </group>
    </group>
  </group>;
}
