import * as THREE from "three";

export const LOGO_COLORS = {
  red: "#c4202b",
  green: "#3f8a48",
  yellow: "#f8df4c",
  blue: "#3b76bb",
} as const;

export type Stage = {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  dispose: () => void;
};

type StageOptions = {
  onResize: (width: number, height: number) => void;
  /** `dt` is clamped so a background tab does not produce a huge step. */
  onFrame: (dt: number, time: number) => void;
};

/**
 * Shared WebGL plumbing: transparent renderer, studio reflections, sizing to the
 * canvas box, and a loop that only runs while the canvas is on screen.
 * Throws when WebGL is unavailable, so callers can keep their static fallback.
 */
export function createStage(canvas: HTMLCanvasElement, options: StageOptions): Stage {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.NoToneMapping;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(createStudio(), 0.03);
  scene.environment = environment.texture;
  pmrem.dispose();

  let frame = 0;
  let last = 0;

  const loop = (now: number) => {
    frame = requestAnimationFrame(loop);
    const dt = Math.min((now - last) / 1000, 1 / 30);
    last = now;
    options.onFrame(dt, now / 1000);
  };
  const start = () => {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(loop);
  };
  const stop = () => {
    cancelAnimationFrame(frame);
    frame = 0;
  };

  const resize = new ResizeObserver(() => {
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight) return;
    renderer.setSize(clientWidth, clientHeight, false);
    options.onResize(clientWidth, clientHeight);
  });
  resize.observe(canvas);

  const visibility = new IntersectionObserver(([entry]) =>
    entry.isIntersecting ? start() : stop(),
  );
  visibility.observe(canvas);

  return {
    renderer,
    scene,
    dispose: () => {
      stop();
      resize.disconnect();
      visibility.disconnect();
      scene.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;
        object.geometry.dispose();
        for (const material of [object.material].flat() as THREE.Material[]) {
          if ("map" in material && material.map instanceof THREE.Texture) material.map.dispose();
          material.dispose();
        }
      });
      environment.dispose();
      renderer.dispose();
    },
  };
}

/**
 * Light tent with one softbox up and to the left. Keeping the highlight away from the
 * center matters: the balls carry text labels there.
 */
function createStudio() {
  const studio = new THREE.Scene();
  const walls = new THREE.Mesh(
    new THREE.SphereGeometry(10, 32, 16),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 0.52, 0.56), side: THREE.BackSide }),
  );
  const softbox = new THREE.Mesh(
    new THREE.PlaneGeometry(5, 3.4),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(9, 9, 9),
      side: THREE.DoubleSide,
    }),
  );
  softbox.position.set(-5, 6.5, 2);
  softbox.lookAt(0, 0, 0);
  studio.add(walls, softbox);
  return studio;
}

/** Key light shared by the ball scenes, tuned so logo colors stay close to their hex values */
export function addKeyLight(scene: THREE.Scene) {
  const key = new THREE.DirectionalLight("#ffffff", 1.5);
  key.position.set(-2.5, 4, 3);
  scene.add(key, new THREE.AmbientLight("#ffffff", 0.55));
}

export function ballMaterial(color: string) {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.55,
    clearcoat: 0.8,
    clearcoatRoughness: 0.12,
    envMapIntensity: 0.7,
  });
}
