import * as THREE from "three";
import { addKeyLight, ballMaterial, createStage, LOGO_COLORS } from "./stage";
import { Liquid } from "./liquid";

const BALL_RADIUS = 0.225;
const INNER_RADIUS = 0.93;
const LEVEL = -0.13;
const CAMERA_DISTANCE = 5;
/** The canvas is larger than the flask box so the glass rim is never cropped. */
export const CANVAS_BLEED = 1.12;

/** The trio circles the flask on an ellipse wide enough that the balls never overlap. */
const ORBIT = { y: 0.37, rx: 0.52, ry: 0.27, speed: 0.22 };

const glassVertex = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

const glassFragment = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  float glint(vec3 dir, float size) {
    return smoothstep(size, size + 0.012, dot(normalize(vNormal), normalize(dir)));
  }
  void main() {
    float facing = clamp(dot(normalize(vNormal), vView), 0.0, 1.0);
    float rim = smoothstep(0.42, 0.24, facing);
    float haze = pow(1.0 - facing, 2.0) * 0.35;
    float light = glint(vec3(-0.62, 0.62, 0.48), 0.985) * 0.75
                + glint(vec3(-0.42, 0.78, 0.46), 0.996) * 0.6;
    vec3 color = mix(vec3(1.0), vec3(0.80, 0.84, 0.89), smoothstep(0.12, 0.0, facing));
    gl_FragColor = vec4(color, clamp(rim + haze + light, 0.0, 1.0));
    #include <colorspace_fragment>
  }
`;

export type FlaskScene = {
  /** Holds the orbit still, so a ball that is being pointed at stays under the pointer */
  setHeld: (held: boolean) => void;
  shake: () => void;
  dispose: () => void;
};

/**
 * @param onLayout receives each ball center and radius in CSS pixels, relative to the canvas,
 * and how far it has emerged from the liquid (0 to 1)
 */
export function createFlaskScene(
  canvas: HTMLCanvasElement,
  onLayout: (index: number, x: number, y: number, radius: number, emerged: number) => void,
): FlaskScene {
  const silhouette = 1 / Math.sqrt(CAMERA_DISTANCE ** 2 - 1);
  const fov = THREE.MathUtils.radToDeg(2 * Math.atan(silhouette * CANVAS_BLEED));
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 20);
  camera.position.set(0, 1.05, Math.sqrt(CAMERA_DISTANCE ** 2 - 1.05 ** 2));
  camera.lookAt(0, 0, 0);

  let width = 1;
  let height = 1;
  const stage = createStage(canvas, {
    onResize: (w, h) => {
      width = w;
      height = h;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    },
    onFrame: update,
  });

  addKeyLight(stage.scene);

  const flask = new THREE.Group();
  stage.scene.add(flask);

  const back = new THREE.Mesh(
    new THREE.SphereGeometry(0.985, 64, 48),
    new THREE.MeshBasicMaterial({ color: "#edf1f6", side: THREE.BackSide }),
  );
  const glass = new THREE.Mesh(
    new THREE.SphereGeometry(1, 96, 64),
    new THREE.ShaderMaterial({
      vertexShader: glassVertex,
      fragmentShader: glassFragment,
      transparent: true,
      depthWrite: false,
    }),
  );
  const liquid = new Liquid(INNER_RADIUS, LEVEL);
  flask.add(back, liquid.group, glass);

  const ballGeometry = new THREE.SphereGeometry(BALL_RADIUS, 48, 32);
  const balls = [LOGO_COLORS.green, LOGO_COLORS.yellow, LOGO_COLORS.blue].map((color, i) => {
    const mesh = new THREE.Mesh(ballGeometry, ballMaterial(color));
    // Start under the surface, so the page opens with the balls bubbling up
    mesh.position.set((i - 1) * 0.5, -0.5 - i * 0.06, 0);
    flask.add(mesh);
    return { mesh, velocity: new THREE.Vector3(0, 1.2 + i * 0.35, 0), wet: true };
  });

  let phase = 2.4;
  let orbitSpeed = ORBIT.speed;
  let held = false;
  const lean = { x: 0, z: 0, targetX: 0, targetZ: 0 };
  const slosh = { x: 0, z: 0 };
  let lastScroll = window.scrollY;

  const onPointerMove = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    const box = canvas.getBoundingClientRect();
    const dx = (event.clientX - box.left - box.width / 2) / window.innerWidth;
    const dy = (event.clientY - box.top - box.height / 2) / window.innerHeight;
    lean.targetZ = THREE.MathUtils.clamp(-dx * 0.35, -0.2, 0.2);
    lean.targetX = THREE.MathUtils.clamp(dy * 0.2, -0.12, 0.12);
  };
  const onScroll = () => {
    const delta = window.scrollY - lastScroll;
    lastScroll = window.scrollY;
    const push = THREE.MathUtils.clamp(delta / 120, -0.5, 0.5);
    for (const ball of balls) ball.velocity.y += push * 0.5;
    slosh.z += push * 0.6;
  };
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });

  const anchor = new THREE.Vector3();
  const gap = new THREE.Vector3();
  const projected = new THREE.Vector3();

  function update(dt: number, time: number) {
    orbitSpeed = THREE.MathUtils.damp(orbitSpeed, held ? 0 : ORBIT.speed, 6, dt);
    phase += orbitSpeed * dt;

    // The glass leans toward the pointer; the liquid lags behind it like real slosh
    const previousX = lean.x;
    const previousZ = lean.z;
    lean.x = THREE.MathUtils.damp(lean.x, lean.targetX, 3, dt);
    lean.z = THREE.MathUtils.damp(lean.z, lean.targetZ, 3, dt);
    flask.rotation.set(lean.x, 0, lean.z);
    slosh.x += (-(liquid.tiltX + lean.z) * 42 - slosh.x * 1.8) * dt + (lean.z - previousZ) * 5;
    slosh.z += (-(liquid.tiltZ - lean.x) * 42 - slosh.z * 1.8) * dt + (lean.x - previousX) * 5;
    liquid.tiltX = THREE.MathUtils.clamp(liquid.tiltX + slosh.x * dt, -0.3, 0.3);
    liquid.tiltZ = THREE.MathUtils.clamp(liquid.tiltZ + slosh.z * dt, -0.3, 0.3);

    balls.forEach((ball, i) => {
      const a = phase - (i * Math.PI * 2) / 3;
      anchor.set(
        Math.cos(a) * ORBIT.rx,
        ORBIT.y + Math.sin(a) * ORBIT.ry + Math.sin(time * 1.3 + i * 2) * 0.015,
        0.12,
      );
      ball.velocity.addScaledVector(anchor.sub(ball.mesh.position), 9 * dt);
      ball.velocity.multiplyScalar(1 - 2.1 * dt);
    });

    for (let i = 0; i < balls.length; i++) {
      for (let j = i + 1; j < balls.length; j++) {
        const a = balls[i];
        const b = balls[j];
        gap.subVectors(b.mesh.position, a.mesh.position);
        const distance = gap.length() || 0.001;
        const overlap = BALL_RADIUS * 2 + 0.01 - distance;
        if (overlap <= 0) continue;
        gap.divideScalar(distance);
        a.mesh.position.addScaledVector(gap, -overlap / 2);
        b.mesh.position.addScaledVector(gap, overlap / 2);
        const closing = gap.dot(a.velocity) - gap.dot(b.velocity);
        if (closing > 0) {
          a.velocity.addScaledVector(gap, -closing * 0.9);
          b.velocity.addScaledVector(gap, closing * 0.9);
        }
      }
    }

    balls.forEach((ball, i) => {
      const { position } = ball.mesh;
      position.addScaledVector(ball.velocity, dt);

      const limit = INNER_RADIUS - BALL_RADIUS;
      const distance = position.length();
      if (distance > limit) {
        gap.copy(position).divideScalar(distance);
        position.copy(gap).multiplyScalar(limit);
        const outward = ball.velocity.dot(gap);
        if (outward > 0) ball.velocity.addScaledVector(gap, -outward * 1.6);
      }

      const wet = position.y - BALL_RADIUS < liquid.surfaceAt(position.x, position.z);
      if (wet) liquid.disturb(position.x, position.z, ball.velocity.y * dt * 5);
      if (wet !== ball.wet) liquid.disturb(position.x, position.z, ball.velocity.y * 0.25);
      ball.wet = wet;

      projected.copy(position);
      flask.localToWorld(projected);
      const depth = projected.distanceTo(camera.position);
      projected.project(camera);
      const scale = height / 2 / Math.tan(THREE.MathUtils.degToRad(fov / 2));
      onLayout(
        i,
        ((projected.x + 1) / 2) * width,
        ((1 - projected.y) / 2) * height,
        (BALL_RADIUS * scale) / depth,
        THREE.MathUtils.smoothstep(position.y, LEVEL, LEVEL + BALL_RADIUS),
      );
    });

    liquid.update(dt);
    stage.renderer.render(stage.scene, camera);
  }

  return {
    setHeld: (value) => {
      held = value;
    },
    shake: () => {
      const side = Math.random() < 0.5 ? -1 : 1;
      slosh.x += side * 1.7;
      slosh.z += 0.8;
      balls.forEach((ball, i) => {
        ball.velocity.x += side * (i % 2 ? -2.4 : 2.4);
        ball.velocity.y += 1.4 - i * 1.2;
        liquid.disturb((i - 1) * 0.4, 0.2, -0.5);
      });
    },
    dispose: () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      stage.dispose();
    },
  };
}
