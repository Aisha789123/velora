import { BoxGeometry, Mesh, MeshBasicMaterial, Scene } from "three";

const panels = [
  { position: [-3.4, 4, 3], size: [4.7, 3.8, .025], rotation: [.6, -.28, -.53], color: "#fff1df", strength: 4.4 },
  { position: [4, -.2, 2.9], size: [1.5, 6, .025], rotation: [0, .82, 0], color: "#e1eaef", strength: 2.3 },
  { position: [.25, -3.85, 3.2], size: [5.5, 1.0, .025], rotation: [-.53, 0, 0], color: "#a6a6a1", strength: .72 },
  { position: [1.5, 3, -4.4], size: [5, 2, .025], rotation: [-.5, 0, .24], color: "#f0cb9c", strength: 3.65 },
] as const;

export function createStudioEnvironment() {
  const scene = new Scene();
  const softboxes = panels.map(({ position, size, rotation, color, strength }) => {
    const panel = new Mesh(new BoxGeometry(...size), new MeshBasicMaterial({ color }));
    panel.material.color.multiplyScalar(strength);
    panel.position.set(position[0], position[1], position[2]);
    panel.rotation.set(rotation[0], rotation[1], rotation[2]);
    scene.add(panel);
    return panel;
  });

  return {
    scene,
    dispose() {
      for (const panel of softboxes) {
        panel.geometry.dispose();
        panel.material.dispose();
      }
    },
  };
}
