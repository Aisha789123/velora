"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Component, useEffect } from "react";
import type { ReactNode } from "react";
import { Color, PMREMGenerator } from "three";
import type { Scene, Texture } from "three";
import { createStudioEnvironment } from "./studio-environment";
import { WatchModel } from "./WatchModel";
import type { WatchView } from "./WatchStage";

type SceneProps = WatchView & {
  inView: boolean;
  reducedMotion: boolean;
  onAvailability: (available: boolean) => void;
};

class RendererBoundary extends Component<{ children: ReactNode; onAvailability: SceneProps["onAvailability"] }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onAvailability(false); }

  render() { return this.state.failed ? null : this.props.children; }
}

function setStudioEnvironment(scene: Scene, texture: Texture | null) {
  scene.environment = texture;
  scene.environmentIntensity = 1.0;
}

function setReflectionStrength(scene: Scene, intensity: number) {
  scene.environmentIntensity = intensity;
}

function Studio({ onAvailability, inView, reducedMotion, anatomy, zoom = 1, daylight, clockMinutes }: Pick<SceneProps, "onAvailability" | "inView" | "reducedMotion" | "anatomy" | "zoom" | "daylight" | "clockMinutes">) {
  const { gl, scene, invalidate, size, camera } = useThree();

  useEffect(() => {
    const distance = anatomy ? (size.width / size.height > 1.3 ? 6.1 : 8.3) : (size.width / size.height > .85 ? 6.15 : 7.55);
    camera.position.setZ(distance / zoom);
    invalidate();
  }, [anatomy, camera, invalidate, size, zoom]);

  useEffect(() => {
    const studio = createStudioEnvironment();
    const generator = new PMREMGenerator(gl);
    const reflections = generator.fromScene(studio.scene, .028, .1, 30, { size: 128 });
    setStudioEnvironment(scene, reflections.texture);
    studio.dispose();
    generator.dispose();
    const hideCanvas = () => onAvailability(false);
    const showCanvas = () => { onAvailability(true); invalidate(); };
    gl.domElement.addEventListener("webglcontextlost", hideCanvas);
    gl.domElement.addEventListener("webglcontextrestored", showCanvas);
    showCanvas();

    return () => {
      gl.domElement.removeEventListener("webglcontextlost", hideCanvas);
      gl.domElement.removeEventListener("webglcontextrestored", showCanvas);
      setStudioEnvironment(scene, null);
      reflections.dispose();
    };
  }, [gl, scene, invalidate, onAvailability]);

  useEffect(() => {
    if (daylight) setReflectionStrength(scene, daylight.reflection);
    invalidate();
  }, [daylight, scene, invalidate]);

  useFrame(() => {
    if (inView && !reducedMotion && clockMinutes === undefined) invalidate();
  });

  return <>
    <ambientLight intensity={daylight ? .32 : .19} />
    <directionalLight color={daylight ? new Color(daylight.colors[0]).lerp(new Color(daylight.colors[1]), daylight.mix) : "#fff4e5"} intensity={daylight?.intensity ?? 1.52} position={daylight ? [daylight.x, daylight.y, 3.6] : [-3, 5, 6]} />
    <directionalLight color="#dce4e2" intensity={.65} position={[5, -1, 4]} />
    <directionalLight color="#edc08a" intensity={1.35} position={[1, 3, -5]} />
  </>;
}

export default function WatchScene(props: SceneProps) {
  return (
    <RendererBoundary onAvailability={props.onAvailability}>
      <Canvas fallback={<span />} dpr={[1, 1.35]} frameloop="demand"
        camera={{ position: [0, 0, 8.2], fov: props.anatomy ? 35 : 33 }}
        gl={{ alpha: true, antialias: true }}>
        <Studio {...props} />
        <WatchModel {...props} />
      </Canvas>
    </RendererBoundary>
  );
}
