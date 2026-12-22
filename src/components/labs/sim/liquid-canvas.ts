const COLUMNS = 80;
const BALLS = [
  { x: 0.7, r: 15, color: "--ball-1" },
  { x: 0.8, r: 24, color: "--ball-2" },
  { x: 0.91, r: 11, color: "--ball-3" },
];

/**
 * 2D liquid for result panels: a row of coupled springs whose rest height follows
 * `setLevel`. Colors come from the `--liquid` and `--ball-*` tokens of the canvas.
 */
export function createLiquidCanvas(canvas: HTMLCanvasElement, initialLevel: number) {
  const context = canvas.getContext("2d");
  if (!context) return null;
  const ctx = context;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const offset = new Float32Array(COLUMNS);
  const speed = new Float32Array(COLUMNS);
  const balls = BALLS.map((ball) => ({ ...ball, y: 0, vy: 0, placed: false }));
  // Narrow panels get smaller balls, packed to the right of the main number
  const fitBalls = () => {
    const narrow = width < 480;
    balls.forEach((ball, i) => {
      ball.r = BALLS[i].r * (narrow ? 0.6 : 1);
      ball.x = narrow ? [0.84, 0.9, 0.96][i] : BALLS[i].x;
    });
  };
  let goal = initialLevel;
  let level = initialLevel;
  let width = 0;
  let height = 0;
  let frame = 0;
  let last = 0;
  let visible = false;

  const restY = (l: number) => height * (1 - (0.08 + 0.8 * Math.min(1, Math.max(0, l))));
  const surface = (t: number, time: number, phase = 0) => {
    const position = Math.min(COLUMNS - 1.001, Math.max(0, t * (COLUMNS - 1)));
    const i = Math.floor(position);
    const mix = position - i;
    return (
      restY(level) +
      offset[i] * (1 - mix) +
      offset[i + 1] * mix +
      Math.sin(t * 9 + time * 1.4 + phase) * 3
    );
  };

  function wave(time: number, phase: number, lift: number) {
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let i = 0; i <= COLUMNS; i++) {
      const t = i / COLUMNS;
      ctx.lineTo(t * width, surface(t, time, phase) - lift);
    }
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();
  }

  function draw(time: number) {
    const styles = getComputedStyle(canvas);
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = styles.getPropertyValue("--liquid");
    ctx.globalAlpha = 0.45;
    wave(time, 2.2, 9);
    ctx.globalAlpha = 1;
    for (const ball of balls) {
      const x = ball.x * width;
      const shade = ctx.createRadialGradient(
        x - ball.r * 0.35,
        ball.y - ball.r * 0.45,
        ball.r * 0.05,
        x,
        ball.y,
        ball.r,
      );
      const color = styles.getPropertyValue(ball.color).trim();
      shade.addColorStop(0, "#ffffff");
      shade.addColorStop(0.28, color);
      shade.addColorStop(1, color);
      ctx.fillStyle = shade;
      ctx.beginPath();
      ctx.arc(x, ball.y, ball.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = styles.getPropertyValue("--liquid");
    wave(time, 0, 0);
  }

  function step(dt: number, time: number) {
    const before = level;
    level += (goal - level) * (1 - Math.exp(-dt * 3.2));
    // A changing level pushes the surface up on one side, so it sloshes
    const push = (level - before) * height;
    for (let i = 0; i < COLUMNS; i++) speed[i] -= push * 3 * Math.cos((i / COLUMNS) * Math.PI);
    for (let i = 0; i < COLUMNS; i++) {
      const left = offset[Math.max(0, i - 1)];
      const right = offset[Math.min(COLUMNS - 1, i + 1)];
      speed[i] += ((left + right - 2 * offset[i]) * 900 - offset[i] * 9) * dt;
      speed[i] *= 1 - 1.5 * dt;
    }
    for (let i = 0; i < COLUMNS; i++) {
      offset[i] = Math.min(24, Math.max(-24, offset[i] + speed[i] * dt));
    }
    for (const ball of balls) {
      const target = surface(ball.x, time) - ball.r * 0.35;
      if (!ball.placed) {
        ball.y = target;
        ball.placed = true;
      }
      ball.vy += ((target - ball.y) * 70 - ball.vy * 5) * dt;
      ball.y += ball.vy * dt;
    }
  }

  const loop = (now: number) => {
    const dt = Math.min((now - last) / 1000, 1 / 60);
    last = now;
    step(dt, now / 1000);
    draw(now / 1000);
    frame = requestAnimationFrame(loop);
  };
  const drawStill = () => {
    level = goal;
    for (const ball of balls) ball.y = surface(ball.x, 0) - ball.r * 0.35;
    draw(0);
  };

  const resize = new ResizeObserver(() => {
    const ratio = Math.min(window.devicePixelRatio, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    fitBalls();
    for (const ball of balls) ball.placed = false;
    if (still) drawStill();
  });
  resize.observe(canvas);

  const visibility = new IntersectionObserver(([entry]) => {
    if (still || entry.isIntersecting === visible) return;
    visible = entry.isIntersecting;
    cancelAnimationFrame(frame);
    if (visible) {
      last = performance.now();
      frame = requestAnimationFrame(loop);
    }
  });
  visibility.observe(canvas);

  return {
    setLevel: (next: number) => {
      goal = next;
      if (still && width) drawStill();
    },
    /** `t` goes from 0 (left) to 1 (right) */
    poke: (t: number, strength: number) => {
      const center = t * COLUMNS;
      for (let i = 0; i < COLUMNS; i++) {
        speed[i] += strength * Math.exp(-((i - center) ** 2) / 18);
      }
    },
    dispose: () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      visibility.disconnect();
    },
  };
}
