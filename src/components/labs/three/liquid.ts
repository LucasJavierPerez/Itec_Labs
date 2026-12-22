import * as THREE from "three";

const GRID = 44;
const SEGMENTS = 72;
const RINGS = 14;
const ROWS = 18;

/**
 * Liquid resting inside a sphere. The surface is a small wave-equation height field,
 * and both the surface disc and the submerged wall are rebuilt from it every frame.
 */
export class Liquid {
  readonly group = new THREE.Group();
  /** Slope of the surface, driven by the flask's inertia */
  tiltX = 0;
  tiltZ = 0;

  private height = new Float32Array(GRID * GRID);
  private velocity = new Float32Array(GRID * GRID);
  private top: THREE.BufferGeometry;
  private wall: THREE.BufferGeometry;

  constructor(
    private radius: number,
    private level: number,
  ) {
    this.top = gridGeometry(RINGS, false);
    this.wall = gridGeometry(ROWS, true);
    const surface = new THREE.MeshPhysicalMaterial({
      color: "#d8352f",
      roughness: 0.45,
      clearcoat: 0.35,
      clearcoatRoughness: 0.2,
      envMapIntensity: 0.35,
      side: THREE.DoubleSide,
    });
    const body = new THREE.MeshPhysicalMaterial({
      color: "#c4202b",
      roughness: 0.3,
      clearcoat: 1,
      clearcoatRoughness: 0.1,
      envMapIntensity: 0.6,
    });
    const topMesh = new THREE.Mesh(this.top, surface);
    const wallMesh = new THREE.Mesh(this.wall, body);
    // Positions change every frame; skip culling against a stale bounding sphere
    topMesh.frustumCulled = false;
    wallMesh.frustumCulled = false;
    this.group.add(wallMesh, topMesh);
  }

  disturb(x: number, z: number, amount: number) {
    const cx = this.toGrid(x);
    const cz = this.toGrid(z);
    for (let j = -3; j <= 3; j++) {
      for (let i = -3; i <= 3; i++) {
        const gx = Math.round(cx) + i;
        const gz = Math.round(cz) + j;
        if (gx < 1 || gz < 1 || gx >= GRID - 1 || gz >= GRID - 1) continue;
        this.velocity[gz * GRID + gx] += amount * Math.exp(-(i * i + j * j) / 4);
      }
    }
  }

  update(dt: number) {
    const { height, velocity } = this;
    for (let z = 1; z < GRID - 1; z++) {
      for (let x = 1; x < GRID - 1; x++) {
        const k = z * GRID + x;
        const spread = height[k - 1] + height[k + 1] + height[k - GRID] + height[k + GRID];
        velocity[k] += (spread - 4 * height[k]) * 260 * dt - height[k] * 6 * dt;
        velocity[k] *= 1 - 1.4 * dt;
      }
    }
    for (let k = 0; k < height.length; k++) {
      height[k] = THREE.MathUtils.clamp(height[k] + velocity[k] * dt, -0.12, 0.12);
    }
    this.rebuild();
  }

  surfaceAt(x: number, z: number) {
    const gx = THREE.MathUtils.clamp(this.toGrid(x), 0, GRID - 1.001);
    const gz = THREE.MathUtils.clamp(this.toGrid(z), 0, GRID - 1.001);
    const ix = Math.floor(gx);
    const iz = Math.floor(gz);
    const fx = gx - ix;
    const fz = gz - iz;
    const k = iz * GRID + ix;
    const h = this.height;
    const wave =
      (h[k] * (1 - fx) + h[k + 1] * fx) * (1 - fz) +
      (h[k + GRID] * (1 - fx) + h[k + GRID + 1] * fx) * fz;
    return this.level + wave + this.tiltX * x + this.tiltZ * z;
  }

  private toGrid(v: number) {
    return ((v / this.radius + 1) / 2) * (GRID - 1);
  }

  private rebuild() {
    const R = this.radius;
    const rest = Math.sqrt(R * R - this.level * this.level);
    const top = this.top.attributes.position as THREE.BufferAttribute;
    const wall = this.wall.attributes.position as THREE.BufferAttribute;
    const wallNormals = this.wall.attributes.normal as THREE.BufferAttribute;

    for (let s = 0; s <= SEGMENTS; s++) {
      const a = (s / SEGMENTS) * Math.PI * 2;
      const cos = Math.cos(a);
      const sin = Math.sin(a);
      const edgeY = this.surfaceAt(cos * rest * 0.97, sin * rest * 0.97);
      const edgeAngle = Math.asin(THREE.MathUtils.clamp(edgeY / R, -0.95, 0.95));
      const edgeRadius = Math.cos(edgeAngle) * R;

      for (let r = 0; r <= RINGS; r++) {
        const d = (r / RINGS) * edgeRadius;
        const y = r === RINGS ? edgeY : this.surfaceAt(cos * d, sin * d);
        top.setXYZ(r * (SEGMENTS + 1) + s, cos * d, y, sin * d);
      }
      for (let r = 0; r <= ROWS; r++) {
        const angle = THREE.MathUtils.lerp(-Math.PI / 2, edgeAngle, r / ROWS);
        const c = Math.cos(angle);
        const y = Math.sin(angle);
        const k = r * (SEGMENTS + 1) + s;
        wall.setXYZ(k, cos * c * R, y * R, sin * c * R);
        wallNormals.setXYZ(k, cos * c, y, sin * c);
      }
    }
    top.needsUpdate = true;
    wall.needsUpdate = true;
    wallNormals.needsUpdate = true;
    this.top.computeVertexNormals();
  }
}

/** `flip` reverses the winding so the faces look outwards on the wall, upwards on the surface */
function gridGeometry(rows: number, flip: boolean) {
  const geometry = new THREE.BufferGeometry();
  const count = (rows + 1) * (SEGMENTS + 1);
  geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  geometry.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  const index: number[] = [];
  for (let r = 0; r < rows; r++) {
    for (let s = 0; s < SEGMENTS; s++) {
      const a = r * (SEGMENTS + 1) + s;
      const b = a + SEGMENTS + 1;
      if (flip) index.push(a, b, a + 1, b, b + 1, a + 1);
      else index.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  geometry.setIndex(index);
  return geometry;
}
