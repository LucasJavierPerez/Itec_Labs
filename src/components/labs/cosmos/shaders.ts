export const skyVertex = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = position;
    vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0);
    gl_Position = p.xyww;
  }
`;

/** Deep petrol sky with slow clouds in the tones of the logo. Never fully black. */
export const skyFragment = /* glsl */ `
  uniform float uTime;
  varying vec3 vDir;
  float hash(vec3 p) {
    p = fract(p * 0.3183 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }
  float noise(vec3 x) {
    vec3 i = floor(x), f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
      f.z);
  }
  float fbm(vec3 p) {
    float sum = 0.0, amp = 0.5;
    for (int i = 0; i < 4; i++) { sum += amp * noise(p); p = p * 2.1 + 3.7; amp *= 0.5; }
    return sum;
  }
  void main() {
    vec3 d = normalize(vDir);
    float a = fbm(d * 2.2 + uTime * 0.012);
    float b = fbm(d * 3.1 - uTime * 0.009 + 9.0);
    vec3 color = mix(vec3(0.0065, 0.026, 0.058), vec3(0.013, 0.075, 0.135), smoothstep(-0.7, 0.8, d.y + a - 0.5));
    color += vec3(0.0, 0.085, 0.12) * smoothstep(0.5, 0.85, a);
    color += vec3(0.13, 0.014, 0.032) * smoothstep(0.52, 0.86, b);
    gl_FragColor = vec4(color, 1.0);
  }
`;

export const membraneVertex = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vPos;
  varying float vNear;
  void main() {
    vec3 n = normalize(position);
    float swell = sin(n.x * 3.0 + uTime * 0.5) * sin(n.y * 2.6 - uTime * 0.4) * sin(n.z * 3.2 + uTime * 0.3);
    vec3 p = position + n * swell * 0.32;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vNormal = normalize(normalMatrix * n);
    vView = normalize(-mv.xyz);
    vPos = n;
    vNear = smoothstep(3.0, 11.0, -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;

/** The Data Lake: a soap-thin membrane that only shows where it is seen edge-on */
export const membraneFragment = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vPos;
  varying float vNear;
  void main() {
    float facing = abs(dot(normalize(vNormal), normalize(vView)));
    float rim = pow(1.0 - facing, 3.2);
    float band = 0.5 + 0.5 * sin(vPos.y * 5.0 + vPos.x * 3.0 + facing * 7.0 + uTime * 0.35);
    vec3 color = mix(vec3(0.10, 0.36, 0.85), vec3(0.45, 0.85, 1.0), band);
    color = mix(color, vec3(1.0, 0.42, 0.45), smoothstep(0.72, 1.0, band) * 0.45);
    float glint = pow(max(dot(normalize(vNormal), normalize(vec3(-0.55, 0.7, 0.45))), 0.0), 42.0);
    // Up close the edge would fill the screen with light
    rim *= 0.12 + 0.88 * vNear;
    gl_FragColor = vec4(color * rim * 0.95 + vec3(glint * 0.28) + vec3(0.006, 0.022, 0.045), uOpacity);
  }
`;

export const lakeVertex = /* glsl */ `
  uniform float uTime;
  uniform float uSize;
  uniform float uSurge;
  attribute float aSeed;
  varying float vLight;
  varying float vSeed;
  void main() {
    vec3 p = position;
    float r = length(p.xz);
    float wave = sin(r * 1.7 - uTime * 1.5) * 0.16 * exp(-r * 0.12)
      + sin(p.x * 0.9 + uTime * 0.7) * 0.13 + cos(p.z * 1.1 - uTime * 0.6) * 0.13;
    p.y += wave * (1.0 + uSurge * 1.6);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vLight = smoothstep(-0.25, 0.4, wave) * smoothstep(8.4, 7.0, r);
    vSeed = aSeed;
    gl_PointSize = uSize * (0.7 + vLight) / -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

export const lakeFragment = /* glsl */ `
  uniform float uLight;
  varying float vLight;
  varying float vSeed;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float dot_ = smoothstep(0.5, 0.2, d);
    vec3 color = mix(vec3(0.05, 0.24, 0.62), vec3(0.55, 0.85, 1.0), vLight);
    // One point in forty is a record that carries one of the logo colors
    if (vSeed > 0.99) color = vec3(1.0, 0.16, 0.18);
    else if (vSeed > 0.982) color = vec3(1.0, 0.78, 0.18);
    else if (vSeed > 0.974) color = vec3(0.2, 0.85, 0.36);
    gl_FragColor = vec4(color * uLight, dot_ * (0.18 + 0.75 * vLight));
  }
`;

export const starVertex = /* glsl */ `
  uniform float uTime;
  uniform float uSize;
  uniform float uSpeed;
  attribute float aSeed;
  varying float vTwinkle;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vTwinkle = 0.55 + 0.45 * sin(uTime * (0.6 + aSeed * 1.8) + aSeed * 40.0);
    gl_PointSize = uSize * (0.5 + aSeed * aSeed * 1.6) * (1.0 + uSpeed * 0.5) / max(6.0, -mv.z) * 10.0;
    gl_Position = projectionMatrix * mv;
  }
`;

export const starFragment = /* glsl */ `
  varying float vTwinkle;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float glow = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(vec3(0.75, 0.9, 1.0), glow * glow * vTwinkle);
  }
`;

export const cardVertex = /* glsl */ `
  uniform float uBend;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vUv = uv;
    vec3 p = position;
    // Speed pulls the middle of the card, like a sheet dragged through water
    float belly = cos((uv.x - 0.5) * 3.1416);
    p.y += belly * uBend * 0.34;
    p.z += belly * 0.16 - abs(uBend) * 0.18 * (1.0 - belly);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

export const cardFragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec3 uColor;
  uniform float uBend;
  uniform float uFocus;
  uniform float uOpacity;
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vView;
  const vec2 HALF = vec2(1.65, 1.03);
  float roundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }
  void main() {
    vec2 p = (vUv - 0.5) * 2.0 * HALF;
    float edge = roundedBox(p, HALF, 0.24);
    float inside = smoothstep(0.012, -0.012, edge);
    if (inside < 0.01) discard;
    vec2 zoom = (vUv - 0.5) * (1.0 - 0.07 * uFocus) + 0.5;
    float split = 0.002 + abs(uBend) * 0.014;
    vec3 color = vec3(
      texture2D(uMap, zoom + vec2(0.0, split)).r,
      texture2D(uMap, zoom).g,
      texture2D(uMap, zoom - vec2(0.0, split)).b);
    color *= mix(0.3, 1.0, uFocus);
    // Glass: a moving sheen, plus a lit rim
    float sheen = smoothstep(0.12, 0.0, abs(fract(vUv.x * 0.6 + vUv.y * 0.45 - uTime * 0.05) - 0.5));
    color += sheen * 0.035;
    float rim = smoothstep(-0.075, -0.012, edge);
    color = mix(color, mix(uColor, vec3(0.85, 0.95, 1.0), 0.45 + 0.4 * vUv.y), rim * (0.3 + 0.7 * uFocus));
    if (!gl_FrontFacing) color = uColor * 0.12;
    gl_FragColor = vec4(color, inside * uOpacity);
  }
`;

/** Lens: color fringes that open up with scroll speed, light grain and soft corners */
export const lensShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uSpeed: { value: 0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uSpeed;
    varying vec2 vUv;
    void main() {
      vec2 c = vUv - 0.5;
      float r2 = dot(c, c);
      vec2 split = c * r2 * (0.012 + uSpeed * 0.055);
      vec3 color = vec3(
        texture2D(tDiffuse, vUv - split).r,
        texture2D(tDiffuse, vUv).g,
        texture2D(tDiffuse, vUv + split).b);
      float grain = fract(sin(dot(gl_FragCoord.xy + mod(uTime, 10.0) * 61.0, vec2(12.9898, 78.233))) * 43758.5453);
      color += (grain - 0.5) * 0.028;
      color *= 1.0 - r2 * 0.35;
      gl_FragColor = vec4(color, 1.0);
    }
  `,
};
