import * as THREE from "three";
import { addKeyLight, ballMaterial, createStage } from "./stage";

/** Radii in CSS pixels */
const SIZES = [74, 58, 46, 36, 28, 22];

/** Balls drifting in zero gravity that the pointer can push around. */
export function createPoolScene(canvas: HTMLCanvasElement, colors: string[]) {
  const camera = new THREE.OrthographicCamera(0, 1, 1, 0, -500, 500);
  let width = 0;
  let height = 0;
  const pointer = new THREE.Vector2(-9999, -9999);
  const geometry = new THREE.SphereGeometry(1, 48, 32);

  const stage = createStage(canvas, {
    onResize: (w, h) => {
      const first = width === 0;
      width = w;
      height = h;
      camera.right = w;
      camera.top = h;
      camera.updateProjectionMatrix();
      if (first) {
        balls.forEach((ball, i) => {
          ball.mesh.position.set(
            w * (0.25 + 0.5 * ((i * 0.618) % 1)),
            h * (0.15 + 0.7 * ((i * 0.382 + 0.3) % 1)),
            0,
          );
        });
      }
    },
    onFrame: update,
  });
  addKeyLight(stage.scene);

  const balls = SIZES.map((radius, i) => {
    const mesh = new THREE.Mesh(geometry, ballMaterial(colors[i % colors.length]));
    mesh.scale.setScalar(radius);
    stage.scene.add(mesh);
    const angle = i * 2.4;
    return {
      mesh,
      radius,
      velocity: new THREE.Vector2(Math.cos(angle), Math.sin(angle)).multiplyScalar(26),
    };
  });

  const onPointerMove = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    pointer.set(event.clientX - box.left, box.bottom - event.clientY);
  };
  window.addEventListener("pointermove", onPointerMove, { passive: true });

  const gap = new THREE.Vector2();

  function update(dt: number, time: number) {
    if (!width) return;
    balls.forEach((ball, i) => {
      const { position } = ball.mesh;
      ball.velocity.x += Math.sin(time * 0.31 + i * 1.7) * 9 * dt;
      ball.velocity.y += Math.cos(time * 0.27 + i * 2.3) * 9 * dt;

      gap.set(position.x - pointer.x, position.y - pointer.y);
      const reach = ball.radius + 70;
      const distance = gap.length() || 1;
      if (distance < reach) {
        ball.velocity.addScaledVector(gap, ((reach - distance) / distance) * 14 * dt);
      }
      // Fast after a push, then back to a slow drift
      if (ball.velocity.length() > 34) ball.velocity.multiplyScalar(1 - 1.3 * dt);

      position.x += ball.velocity.x * dt;
      position.y += ball.velocity.y * dt;
      if (position.x < ball.radius) ball.velocity.x = Math.abs(ball.velocity.x);
      if (position.x > width - ball.radius) ball.velocity.x = -Math.abs(ball.velocity.x);
      if (position.y < ball.radius) ball.velocity.y = Math.abs(ball.velocity.y);
      if (position.y > height - ball.radius) ball.velocity.y = -Math.abs(ball.velocity.y);
    });

    for (let i = 0; i < balls.length; i++) {
      for (let j = i + 1; j < balls.length; j++) {
        const a = balls[i];
        const b = balls[j];
        gap.set(b.mesh.position.x - a.mesh.position.x, b.mesh.position.y - a.mesh.position.y);
        const distance = gap.length() || 1;
        const overlap = a.radius + b.radius - distance;
        if (overlap <= 0) continue;
        gap.divideScalar(distance);
        const total = a.radius ** 2 + b.radius ** 2;
        const shareA = b.radius ** 2 / total;
        const shareB = a.radius ** 2 / total;
        a.mesh.position.x -= gap.x * overlap * shareA;
        a.mesh.position.y -= gap.y * overlap * shareA;
        b.mesh.position.x += gap.x * overlap * shareB;
        b.mesh.position.y += gap.y * overlap * shareB;
        const closing = a.velocity.dot(gap) - b.velocity.dot(gap);
        if (closing > 0) {
          a.velocity.addScaledVector(gap, -closing * 1.9 * shareA);
          b.velocity.addScaledVector(gap, closing * 1.9 * shareB);
        }
      }
    }
    stage.renderer.render(stage.scene, camera);
  }

  return {
    dispose: () => {
      window.removeEventListener("pointermove", onPointerMove);
      stage.dispose();
    },
  };
}
