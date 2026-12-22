import * as THREE from "three";
import { createStage } from "./stage";

const THICKNESS = 0.16;

/** A coin with one logo on each face. It turns on its own and follows drags. */
export async function createCoinScene(canvas: HTMLCanvasElement, front: string, back: string) {
  const loader = new THREE.TextureLoader();
  const textures = await Promise.all([loader.loadAsync(front), loader.loadAsync(back)]);

  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 20);
  camera.position.z = 4.9;

  let spin = 0.7;
  let dragging = false;
  let lastX = 0;

  const stage = createStage(canvas, {
    onResize: (w, h) => {
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    },
    onFrame: (dt, time) => {
      if (!dragging) {
        coin.rotation.y += spin * dt;
        spin = THREE.MathUtils.damp(spin, 0.7, 1.2, dt);
      }
      coin.rotation.x = Math.sin(time * 0.8) * 0.08;
      stage.renderer.render(stage.scene, camera);
    },
  });

  const coin = new THREE.Group();
  const edge = new THREE.Mesh(
    new THREE.CylinderGeometry(1, 1, THICKNESS, 96, 1, true),
    new THREE.MeshStandardMaterial({ color: "#bcc4cd", metalness: 0.9, roughness: 0.28 }),
  );
  edge.rotation.x = Math.PI / 2;
  coin.add(edge);

  textures.forEach((texture, i) => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = stage.renderer.capabilities.getMaxAnisotropy();
    // The artwork has a thin transparent margin; crop it so it reaches the edge
    texture.repeat.setScalar(0.972);
    texture.offset.setScalar(0.014);
    const face = new THREE.Mesh(
      new THREE.CircleGeometry(1, 96),
      new THREE.MeshBasicMaterial({ map: texture }),
    );
    face.position.z = (i ? -1 : 1) * (THICKNESS / 2);
    face.rotation.y = i ? Math.PI : 0;
    coin.add(face);
  });
  stage.scene.add(coin);

  const onDown = (event: PointerEvent) => {
    dragging = true;
    lastX = event.clientX;
    canvas.setPointerCapture(event.pointerId);
  };
  const onMove = (event: PointerEvent) => {
    if (!dragging) return;
    const delta = event.clientX - lastX;
    lastX = event.clientX;
    coin.rotation.y += delta * 0.012;
    spin = THREE.MathUtils.clamp(delta * 0.6, -9, 9);
  };
  const onUp = () => {
    dragging = false;
  };
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);

  return {
    dispose: () => {
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      stage.dispose();
    },
  };
}
