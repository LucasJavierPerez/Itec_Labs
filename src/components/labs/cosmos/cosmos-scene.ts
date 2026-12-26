import * as THREE from "three";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { publicUrl } from "@/lib/site";
import { DEMOS } from "../demos";
import { createStage } from "../three/stage";
import * as shaders from "./shaders";
import { STATIONS, type Station, type StationName } from "./stations";

const LAKE_RADIUS = 9;
const LAKE_LEVEL = -2.9;
const DRUM_RADIUS = 3.3;
const DRUM_STEP = Math.PI / 4;

/** What each label follows. Order matches `LABELS` in Cosmos.tsx */
const ORBITS = {
  agro: { radius: 3.3, speed: 0.16, phase: 0.5, tilt: [0.16, 0.1], scale: 0.62 },
  tambo: { radius: 4.5, speed: 0.11, phase: 3.4, tilt: [0.1, -0.14], scale: 0.56 },
} as const;

export type LabelPlacement = { x: number; y: number; visible: boolean };

type Options = {
  /** Sections carrying `data-station`, in document order */
  root: HTMLElement;
  onLabels: (labels: LabelPlacement[]) => void;
  onPhase: (phase: "outside" | "inside" | "away") => void;
  onDemo: (index: number) => void;
};

type Keyframe = { at: number; station: Station };

const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

export async function createCosmosScene(canvas: HTMLCanvasElement, options: Options) {
  const pointer = new THREE.Vector2();
  const drift = new THREE.Vector2();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 200);
  let width = 1;
  let height = 1;
  let portrait = false;
  let composer: EffectComposer | null = null;

  const stage = createStage(canvas, {
    onResize: (w, h) => {
      width = w;
      height = h;
      portrait = w / h < 0.9;
      camera.aspect = w / h;
      composer?.setPixelRatio(stage.renderer.getPixelRatio());
      composer?.setSize(w, h);
      measure();
    },
    onFrame: (dt, time) => frame(dt, time),
  });
  const { renderer, scene } = stage;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  scene.add(camera);

  // ------------------------------------------------------------ sky and stars

  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(1, 32, 16),
    new THREE.ShaderMaterial({
      vertexShader: shaders.skyVertex,
      fragmentShader: shaders.skyFragment,
      uniforms: { uTime: { value: 0 } },
      side: THREE.BackSide,
      depthWrite: false,
      depthTest: false,
    }),
  );
  sky.renderOrder = -10;
  sky.frustumCulled = false;
  scene.add(sky);

  const random = mulberry(5);
  const starCount = 1900;
  const starPlaces = new Float32Array(starCount * 3);
  const starSeeds = new Float32Array(starCount);
  for (let i = 0; i < starCount; i++) {
    const direction = new THREE.Vector3().randomDirection();
    direction.multiplyScalar(13 + random() * 45);
    direction.toArray(starPlaces, i * 3);
    starSeeds[i] = random();
  }
  const starMaterial = pointsMaterial(shaders.starVertex, shaders.starFragment, {
    uTime: { value: 0 },
    uSize: { value: 5 },
    uSpeed: { value: 0 },
  });
  scene.add(new THREE.Points(pointsGeometry(starPlaces, starSeeds), starMaterial));

  // ------------------------------------------------------------ Data Lake

  const membraneMaterial = new THREE.ShaderMaterial({
    vertexShader: shaders.membraneVertex,
    fragmentShader: shaders.membraneFragment,
    uniforms: { uTime: { value: 0 }, uOpacity: { value: 1 } },
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const membrane = new THREE.Mesh(new THREE.SphereGeometry(LAKE_RADIUS, 96, 64), membraneMaterial);
  scene.add(membrane);

  const lakePlaces: number[] = [];
  const lakeSeeds: number[] = [];
  for (let x = -8.4; x <= 8.4; x += 0.15) {
    for (let z = -8.4; z <= 8.4; z += 0.15) {
      if (Math.hypot(x, z) > 8.4) continue;
      lakePlaces.push(x, 0, z);
      lakeSeeds.push(random());
    }
  }
  const lakeMaterial = pointsMaterial(shaders.lakeVertex, shaders.lakeFragment, {
    uTime: { value: 0 },
    uSize: { value: 40 },
    uSurge: { value: 0 },
    uLight: { value: 1 },
  });
  const lake = new THREE.Points(
    pointsGeometry(new Float32Array(lakePlaces), new Float32Array(lakeSeeds)),
    lakeMaterial,
  );
  lake.position.y = LAKE_LEVEL;
  scene.add(lake);

  // Constellation: fixed stars inside the lake, each tied to its nearest neighbors
  const knots: THREE.Vector3[] = [];
  while (knots.length < 70) {
    const knot = new THREE.Vector3().randomDirection().multiplyScalar(5.2 + random() * 3);
    if (knot.y > LAKE_LEVEL + 0.8) knots.push(knot);
  }
  const lines: number[] = [];
  knots.forEach((knot, i) => {
    knots
      .map((other, j) => ({ j, distance: knot.distanceTo(other) }))
      .filter(({ j, distance }) => j > i && distance < 3)
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 2)
      .forEach(({ j }) => lines.push(...knot.toArray(), ...knots[j].toArray()));
  });
  const lineMaterial = new THREE.LineBasicMaterial({
    color: "#7fc4ff",
    transparent: true,
    opacity: 0.3,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const constellation = new THREE.Group();
  constellation.add(
    new THREE.LineSegments(
      new THREE.BufferGeometry().setAttribute(
        "position",
        new THREE.Float32BufferAttribute(lines, 3),
      ),
      lineMaterial,
    ),
    new THREE.Points(
      pointsGeometry(
        new Float32Array(knots.flatMap((k) => k.toArray())),
        new Float32Array(knots.map(() => 0.6 + random() * 0.4)),
      ),
      starMaterial,
    ),
  );
  scene.add(constellation);

  // ------------------------------------------------------------ worlds

  const key = new THREE.DirectionalLight("#fff3e2", 2.1);
  key.position.set(-5, 6, 7);
  const rim = new THREE.DirectionalLight("#66b4ff", 2.4);
  rim.position.set(6, 1, -6);
  const fill = new THREE.AmbientLight("#9cc4f0", 0.5);
  const heart = new THREE.PointLight("#ffe3a6", 18, 12, 1.8);
  scene.add(key, rim, fill, heart);
  scene.environmentIntensity = 0.45;

  const analista = new THREE.Group();
  const system = new THREE.Group();
  scene.add(analista, system);

  const moons = (Object.keys(ORBITS) as (keyof typeof ORBITS)[]).map((name) => {
    const orbit = ORBITS[name];
    const plane = new THREE.Group();
    plane.rotation.set(orbit.tilt[0], 0, orbit.tilt[1]);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(orbit.radius, 0.008, 6, 200),
      new THREE.MeshBasicMaterial({
        color: name === "agro" ? "#7fd69a" : "#f3d983",
        transparent: true,
        opacity: 0.55,
      }),
    );
    ring.rotation.x = Math.PI / 2;
    const body = new THREE.Group();
    plane.add(ring, body);
    system.add(plane);
    return { ...orbit, body, ring };
  });

  // Data travelling between the center and its satellites
  const packets = moons.flatMap((moon, m) =>
    Array.from({ length: 7 }, (_, i) => {
      const packet = new THREE.Mesh(
        new THREE.SphereGeometry(0.028, 10, 8),
        new THREE.MeshBasicMaterial({ color: m === 0 ? "#a6ffbf" : "#ffe58a" }),
      );
      scene.add(packet);
      return { packet, moon, offset: i / 7 };
    }),
  );

  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  let disposed = false;
  let arrival = 0;
  let ready = false;
  let pulses: Pulses | undefined;
  Promise.all(
    (["analista", "agro", "tambo"] as const).map((name) =>
      loader.loadAsync(publicUrl(`3d/${name}.glb`)),
    ),
  )
    .then((worlds) => {
      if (disposed) return;
      worlds.forEach(({ scene: world }, i) => {
        world.traverse((object) => {
          if (!(object instanceof THREE.Mesh)) return;
          const material = object.material as THREE.MeshStandardMaterial;
          if (i === 0) {
            // Links stay under the bloom threshold so the inner layers remain readable
            material.emissiveIntensity = material.name.startsWith("node") ? 0.95 : 0.6;
            return;
          }
          // Cycles strengths are far too hot for the bloom pass
          if (material.emissiveIntensity > 1) material.emissiveIntensity = 1.3;
          else material.color.multiplyScalar(i === 2 ? 0.74 : 0.95);
        });
        if (i === 0) {
          world.traverse(({ userData }) => {
            if (Array.isArray(userData.paths)) pulses = createPulses(userData.paths, random);
          });
          if (pulses) analista.add(pulses.mesh);
        }
        (i === 0 ? analista : moons[i - 1].body).add(world);
      });
      ready = true;
    })
    .catch((error: unknown) => console.warn("3D worlds could not be loaded", error));

  // ------------------------------------------------------------ drum of demos

  const drum = new THREE.Group();
  const axle = new THREE.Group();
  drum.add(axle);
  camera.add(drum);
  const cardGeometry = curvedCard();
  const textures = DEMOS.map((demo) => {
    const texture = new THREE.TextureLoader().load(demo.still);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    return texture;
  });
  const cards = Array.from({ length: 8 }, (_, i) => {
    const material = new THREE.ShaderMaterial({
      vertexShader: shaders.cardVertex,
      fragmentShader: shaders.cardFragment,
      uniforms: {
        uMap: { value: textures[i % DEMOS.length] },
        uColor: { value: new THREE.Color(DEMOS[i % DEMOS.length].glow) },
        uBend: { value: 0 },
        uFocus: { value: 0 },
        uOpacity: { value: 0 },
        uTime: { value: 0 },
      },
      side: THREE.DoubleSide,
      transparent: true,
    });
    const card = new THREE.Mesh(cardGeometry, material);
    card.rotation.x = i * DRUM_STEP;
    axle.add(card);
    return card;
  });

  // ------------------------------------------------------------ lens

  const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
  composer = new EffectComposer(renderer, target);
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.42, 0.7, 0.86);
  const lens = new ShaderPass(shaders.lensShader);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  composer.addPass(lens);

  // ------------------------------------------------------------ scroll

  let keyframes: Keyframe[] = [];
  let hero = { start: 0, end: 1 };
  let demos = { start: 0, end: 1 };

  function measure() {
    const view = window.innerHeight;
    keyframes = [];
    for (const section of options.root.querySelectorAll<HTMLElement>("[data-station]")) {
      const box = section.getBoundingClientRect();
      const top = box.top + window.scrollY;
      const name = section.dataset.station as StationName | "hero";
      const start = Math.max(0, top - view * 0.12);
      const end = Math.max(start + 1, top + box.height - view);
      if (name === "hero") {
        hero = { start: 0, end };
        keyframes.push(
          { at: 0, station: STATIONS.outside },
          { at: end * 0.08, station: STATIONS.outside },
          { at: end * 0.62, station: STATIONS.inside },
          { at: end, station: STATIONS.inside },
        );
        continue;
      }
      if (name === "demos") demos = { start: top, end };
      keyframes.push({ at: start, station: STATIONS[name] }, { at: end, station: STATIONS[name] });
    }
  }
  const layout = new ResizeObserver(measure);
  layout.observe(options.root);

  let scroll = window.scrollY;
  let speed = 0;
  let phase = "";
  let demo = -1;
  let zoom = 1;
  let satellites = 1;
  const eye = new THREE.Vector3();
  const look = new THREE.Vector3();
  const shift = new THREE.Vector2();
  const point = new THREE.Vector3();
  const from = new THREE.Vector3();

  function placeCamera(time: number) {
    let next = keyframes.findIndex((k) => k.at > scroll);
    if (next < 0) next = keyframes.length - 1;
    const a = keyframes[Math.max(0, next - 1)];
    const b = keyframes[next];
    const t = smooth(clamp01((scroll - a.at) / Math.max(1, b.at - a.at)));
    eye.fromArray(a.station.eye).lerp(point.fromArray(b.station.eye), t);
    look.fromArray(a.station.look).lerp(point.fromArray(b.station.look), t);
    const side = portrait ? "shiftPortrait" : "shift";
    shift.fromArray(a.station[side]).lerp(new THREE.Vector2(...b.station[side]), t);

    // Narrow screens step back so the worlds still fit
    const fit = THREE.MathUtils.lerp(a.station.fit ?? 0, b.station.fit ?? 0, t);
    const reach = 1 + fit * (Math.min(1.75, Math.max(1, 1.45 / camera.aspect)) - 1);
    eye.sub(look).multiplyScalar(reach).add(look);
    drift.lerp(pointer, 0.04);
    camera.position.set(
      eye.x + drift.x * 0.5 + Math.sin(time * 0.23) * 0.1,
      eye.y - drift.y * 0.35 + Math.cos(time * 0.19) * 0.1,
      eye.z,
    );
    camera.lookAt(look);
    camera.setViewOffset(width, height, -shift.x * width, -shift.y * height, width, height);
    camera.updateMatrixWorld();
    satellites = THREE.MathUtils.lerp(a.station.satellites ?? 1, b.station.satellites ?? 1, t);
    zoom = THREE.MathUtils.lerp(a.station.zoom ?? 1, b.station.zoom ?? 1, t);
    return THREE.MathUtils.lerp(a.station.light, b.station.light, t);
  }

  function frame(dt: number, time: number) {
    if (!keyframes.length || !composer) return;
    const goal = window.scrollY;
    const before = scroll;
    // Jumps (reload, back button) should not fly through the whole page
    scroll =
      Math.abs(goal - scroll) > height * 5
        ? goal
        : scroll + (goal - scroll) * (1 - Math.exp(-dt * 7));
    const velocity = dt > 0 ? (scroll - before) / height / dt : 0;
    speed += (velocity - speed) * (1 - Math.exp(-dt * 8));
    const rush = Math.min(1, Math.abs(speed) * 0.45);

    const light = placeCamera(time);
    if (ready) arrival = Math.min(1, arrival + dt / 1.6);
    const grow = 1 - Math.pow(1 - arrival, 4);
    const spread = portrait ? 0.62 : 1;

    analista.scale.setScalar(Math.max(0.001, 1.22 * grow * zoom * (portrait ? 0.85 : 1)));
    analista.rotation.y = time * 0.07;
    analista.position.y = Math.sin(time * 0.5) * 0.06;
    system.scale.setScalar(spread * zoom);
    for (const moon of moons) {
      const angle = moon.phase + time * moon.speed;
      moon.body.position.set(Math.cos(angle) * moon.radius, 0, Math.sin(angle) * moon.radius);
      moon.body.scale.setScalar(
        Math.max(0.001, (moon.scale * grow * satellites) / Math.sqrt(spread)),
      );
      moon.body.rotation.y = time * 0.12 + moon.phase;
    }
    system.updateMatrixWorld();
    for (const { packet, moon, offset } of packets) {
      const t = (time * 0.13 + offset) % 1;
      moon.body.getWorldPosition(point);
      packet.position.lerpVectors(point, from.set(0, 0, 0), t);
      packet.position.y += Math.sin(t * Math.PI) * 0.45;
      packet.visible = arrival > 0.9 && satellites > 0.8 && t > 0.12 && t < 0.72;
    }
    pulses?.update(time);
    constellation.rotation.y = time * 0.012;

    key.intensity = 2.1 * light;
    rim.intensity = 2.4 * light;
    fill.intensity = 0.5 * light;
    heart.intensity = 18 * light;
    scene.environmentIntensity = 0.45 * light;
    lakeMaterial.uniforms.uLight.value = 0.35 + 0.65 * light;
    lakeMaterial.uniforms.uTime.value = time;
    lakeMaterial.uniforms.uSurge.value = rush;
    lakeMaterial.uniforms.uSize.value = height * renderer.getPixelRatio() * 0.05;
    starMaterial.uniforms.uTime.value = time;
    starMaterial.uniforms.uSpeed.value = rush;
    starMaterial.uniforms.uSize.value = height * renderer.getPixelRatio() * 0.0052;
    membraneMaterial.uniforms.uTime.value = time;
    membraneMaterial.uniforms.uOpacity.value = 0.55 + 0.45 * light;
    (sky.material as THREE.ShaderMaterial).uniforms.uTime.value = time;
    lens.uniforms.uTime.value = time;
    lens.uniforms.uSpeed.value = rush;

    placeDrum(time);
    placeLabels();
    composer.render(dt);
  }

  function placeDrum(time: number) {
    const enter = smooth(clamp01((scroll - demos.start + height * 0.75) / (height * 0.75)));
    const leave = smooth(clamp01((scroll - demos.end) / (height * 0.8)));
    const presence = enter * (1 - leave);
    drum.visible = presence > 0.002;
    const steps = DEMOS.length - 1;
    const raw = clamp01((scroll - demos.start) / Math.max(1, demos.end - demos.start)) * steps;
    // Each card rests a moment in front before the next one comes in
    const base = Math.min(steps, Math.floor(raw));
    const turn = base + smooth(clamp01((raw - base - 0.18) / 0.64));
    const index = Math.round(turn);
    if (index !== demo) options.onDemo((demo = index));
    if (!drum.visible) return;

    const size = portrait ? Math.min(0.62, camera.aspect * 1.12) : Math.min(1, camera.aspect / 1.6);
    drum.scale.setScalar(size);
    drum.position.set(
      portrait ? 0.2 : 1.42 * size + (camera.aspect - 1.6) * 0.5,
      (portrait ? 0.42 : 0) + (1 - enter) * -4.5 + leave * 4.5,
      -5.9 - DRUM_RADIUS * size,
    );
    drum.rotation.set(
      -drift.y * 0.05,
      (portrait ? -0.08 : -0.2) + drift.x * 0.09,
      portrait ? -0.05 : -0.1,
    );
    axle.rotation.x = -turn * DRUM_STEP + (1 - enter) * 1.6 - leave * 1.6;
    cards.forEach((card, i) => {
      const angle = Math.abs(
        THREE.MathUtils.euclideanModulo(i * DRUM_STEP + axle.rotation.x + Math.PI, Math.PI * 2) -
          Math.PI,
      );
      const { uniforms } = card.material;
      uniforms.uFocus.value = smooth(clamp01(1 - angle / DRUM_STEP));
      uniforms.uOpacity.value = presence * clamp01(2.4 - angle * 1.35);
      uniforms.uBend.value = THREE.MathUtils.clamp(speed * 0.5, -1, 1);
      uniforms.uTime.value = time;
      card.visible = uniforms.uOpacity.value > 0.01;
      card.renderOrder = 10 - angle;
    });
  }

  const labels: LabelPlacement[] = Array.from({ length: 4 }, () => ({
    x: 0,
    y: 0,
    visible: false,
  }));
  function placeLabels() {
    const next =
      scroll > hero.end + height * 0.35 ? "away" : scroll > hero.end * 0.5 ? "inside" : "outside";
    if (next !== phase) options.onPhase((phase = next));
    if (phase === "away") return;

    const project = (label: LabelPlacement, lift: number, behind: boolean) => {
      point.y += lift;
      point.project(camera);
      label.x = (point.x * 0.5 + 0.5) * width;
      label.y = (-point.y * 0.5 + 0.5) * height;
      label.visible = arrival > 0.6 && !behind && point.z < 1;
    };
    analista.getWorldPosition(point);
    const center = point.clone().project(camera);
    project(labels[0], analista.scale.x * 1.24, false);
    moons.forEach((moon, i) => {
      moon.body.getWorldPosition(point);
      const depth = point.distanceTo(camera.position) > camera.position.length();
      const flat = point.clone().project(camera);
      const near = Math.hypot((flat.x - center.x) * camera.aspect, flat.y - center.y);
      const covered = (analista.scale.x * 1.1) / (camera.position.length() * Math.tan(Math.PI / 9));
      project(labels[i + 1], moon.scale * zoom * (i === 1 ? 1.95 : 1.35), depth && near < covered);
    });
    if (phase === "outside") point.set(portrait ? 0 : -3, LAKE_RADIUS * 0.92, 0);
    else point.set(portrait ? 0 : 5, LAKE_LEVEL + 0.1, portrait ? -3 : -2.5);
    project(labels[3], 0, false);
    options.onLabels(labels);
  }

  const onPointer = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    pointer.set(event.clientX / window.innerWidth - 0.5, event.clientY / window.innerHeight - 0.5);
    pointer.multiplyScalar(2);
  };
  window.addEventListener("pointermove", onPointer, { passive: true });
  measure();

  return {
    dispose: () => {
      disposed = true;
      window.removeEventListener("pointermove", onPointer);
      layout.disconnect();
      for (const texture of textures) texture.dispose();
      pulses?.dispose();
      scene.traverse((object) => {
        if (!(object instanceof THREE.Points || object instanceof THREE.LineSegments)) return;
        object.geometry.dispose();
        (object.material as THREE.Material).dispose();
      });
      bloom.dispose();
      composer?.dispose();
      stage.dispose();
    },
  };
}

type Pulses = ReturnType<typeof createPulses>;

/**
 * Signals firing through the Analista's network. `paths` comes from build_worlds.py: routes
 * of 4 points from the core to the surface, in thousandths.
 */
function createPulses(paths: number[], random: () => number) {
  const STOPS = 4;
  const count = 44;
  const points = Array.from({ length: paths.length / 3 }, (_, i) =>
    new THREE.Vector3().fromArray(paths, i * 3).divideScalar(1000),
  );
  const routes = points.length / STOPS;
  const mesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.019, 10, 8),
    new THREE.MeshBasicMaterial({ color: "#ffffff" }),
    count,
  );
  mesh.frustumCulled = false;
  const signals = Array.from({ length: count }, () => ({
    offset: random(),
    speed: 0.16 + random() * 0.14,
    seed: Math.floor(random() * routes),
    inward: random() < 0.35,
  }));
  const matrix = new THREE.Matrix4();
  const place = new THREE.Vector3();
  return {
    mesh,
    update(time: number) {
      signals.forEach(({ offset, speed, seed, inward }, i) => {
        const life = time * speed + offset;
        const trip = Math.floor(life);
        const progress = life - trip;
        // Every trip takes another route; 37 is coprime with the 104 routes
        const start = ((seed + trip * 37) % routes) * STOPS;
        const along = (inward ? 1 - progress : progress) * (STOPS - 1);
        const leg = Math.min(STOPS - 2, Math.floor(along));
        place.lerpVectors(points[start + leg], points[start + leg + 1], along - leg);
        const size = Math.min(1, Math.sin(progress * Math.PI) * 4);
        matrix.makeScale(size, size, size).setPosition(place);
        mesh.setMatrixAt(i, matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
    dispose() {
      mesh.geometry.dispose();
      mesh.material.dispose();
      mesh.dispose();
    },
  };
}

function pointsGeometry(places: Float32Array, seeds: Float32Array) {
  return new THREE.BufferGeometry()
    .setAttribute("position", new THREE.BufferAttribute(places, 3))
    .setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
}

function pointsMaterial(
  vertexShader: string,
  fragmentShader: string,
  uniforms: Record<string, THREE.IUniform>,
) {
  return new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

/** A card bent around the drum's horizontal axis, facing outwards */
function curvedCard() {
  const cardWidth = 3.3;
  const cardHeight = 2.06;
  const geometry = new THREE.PlaneGeometry(cardWidth, cardHeight, 32, 24);
  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) {
    const angle = position.getY(i) / DRUM_RADIUS;
    position.setY(i, Math.sin(angle) * DRUM_RADIUS);
    position.setZ(i, Math.cos(angle) * DRUM_RADIUS);
  }
  geometry.computeVertexNormals();
  return geometry;
}

function mulberry(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
