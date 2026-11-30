"use client";

import { useEffect, useMemo } from "react";
import { BufferGeometry, CatmullRomCurve3, Float32BufferAttribute, Shape, Vector3 } from "three";
import type { Configuration } from "./watch-data";

const strapPath = new CatmullRomCurve3([
  [0, 1.02, -.12], [0, 1.43, -.35], [0, 1.61, -.84], [0, 1.37, -1.48],
  [0, .68, -1.85], [0, -.22, -1.91], [0, -1.08, -1.56],
  [0, -1.55, -.92], [0, -1.44, -.39], [0, -1.02, -.12],
].map(([x,y,z]) => new Vector3(x,y,z)));

const linkProfile = new Shape();
linkProfile.moveTo(-.5,-.43);
linkProfile.quadraticCurveTo(-.48,-.5,-.36,-.5);
linkProfile.lineTo(.36,-.5);
linkProfile.quadraticCurveTo(.5,-.5,.5,-.31);
linkProfile.lineTo(.5,.31);
linkProfile.quadraticCurveTo(.5,.5,.35,.5);
linkProfile.lineTo(-.35,.5);
linkProfile.quadraticCurveTo(-.5,.5,-.5,.3);
linkProfile.closePath();
const linkBevel = { depth: .078, bevelSize: .035, bevelThickness: .024, bevelSegments: 3, curveSegments: 5 };

function strapSurface(rubber: boolean) {
  const geometry = new BufferGeometry();
  const positions: number[] = [];
  const coordinates: number[] = [];
  const indices: number[] = [];
  const segments = 76;
  const across = 128;

  for (let row = 0; row <= segments; row++) {
    const fraction = row / segments;
    const center = strapPath.getPointAt(fraction);
    const tangent = strapPath.getTangentAt(fraction);
    const width = .42 - Math.sin(Math.PI * fraction) * .07;
    for (let column = 0; column <= across; column++) {
      const phase = 2 * Math.PI * column / across;
      const sine = Math.sin(phase);
      const cosine = Math.cos(phase);
      const x = Math.sign(cosine) * Math.abs(cosine) ** .37;
      const normal = Math.sign(sine) * Math.abs(sine) ** .58;
      const rib = rubber && normal > 0 ? .013 * (.5 + .5 * Math.cos(x * 38)) ** 3 : 0;
      const thickness = .064 * normal + rib;
      positions.push(width * x, center.y + tangent.z * thickness, center.z - tangent.y * thickness);
      coordinates.push(column / across, fraction);
      if (row < segments && column < across) {
        const vertex = row * (across + 1) + column;
        indices.push(vertex, vertex + across + 1, vertex + 1, vertex + 1, vertex + across + 1, vertex + across + 2);
      }
    }
  }
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new Float32BufferAttribute(coordinates, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export function StrapAssembly({ style, color }: { style: Configuration["strap"]; color: string }) {
  const isBracelet = style === "bracelet";
  const geometry = useMemo(() => isBracelet ? null : strapSurface(style === "rubber"), [isBracelet, style]);
  useEffect(() => () => geometry?.dispose(), [geometry]);

  if (geometry) {
    return <mesh geometry={geometry}>
      <meshPhysicalMaterial color={color} roughness={style === "rubber" ? .52 : .7} side={2} sheen={style === "leather" ? .58 : 0} sheenColor="#a57350" clearcoat={style === "rubber" ? .16 : .03} />
    </mesh>;
  }

  return <group>
    {Array.from({ length: 31 }, (_, index) => {
      const progress = index / 30;
      const point = strapPath.getPointAt(progress);
      const tangent = strapPath.getTangentAt(progress);
      const rotation = Math.atan2(tangent.z, tangent.y);
      const taper = 1 - Math.sin(Math.PI * progress) * .16;
      return <group key={index} position={point} rotation-x={rotation} scale-x={taper}>
        {[-1, 0, 1].map((column) => <mesh key={column} position={[column * .255, column === 0 ? .034 : -.013, -.035]} scale={[column === 0 ? .25 : .23, .176, 1]}>
          <extrudeGeometry args={[linkProfile, linkBevel]} />
          <meshPhysicalMaterial color={column === 0 ? "#838b8d" : color} metalness={.93} roughness={column === 0 ? .23 : .36} anisotropy={.6} />
        </mesh>)}
      </group>;
    })}
  </group>;
}
