"use client";

import { useEffect, useRef, useState } from "react";

type Vec = [number, number, number];
type Turn = { axis: 0 | 1 | 2; layer: -1 | 0 | 1; dir: 1 | -1 };

// Layer turns, in order. Axis: 0 = x, 1 = y, 2 = z. Edit freely: every
// quarter turn of a dotted cube lands back on the same dotted cube.
const TURNS: Turn[] = [
  { axis: 1, layer: -1, dir: 1 },
  { axis: 0, layer: 1, dir: -1 },
  { axis: 2, layer: 1, dir: 1 },
  { axis: 1, layer: 1, dir: -1 },
  { axis: 0, layer: -1, dir: 1 },
  { axis: 1, layer: 0, dir: -1 },
];

// 3x3x3 small cubes, each with a dot on its 8 corners. Hidden inner dots are
// dropped, leaving 152 on the surface, including the true edges and corners.
const STEPS = [-1, 0, 1].flatMap((n) => [n - 0.26, n + 0.26]);
const EDGE = Math.max(...STEPS);
const DOTS: Vec[] = STEPS.flatMap((x) =>
  STEPS.flatMap((y) => STEPS.map((z): Vec => [x, y, z])),
).filter((p) => p.some((n) => Math.abs(n) === EDGE));

const rotate = (p: Vec, axis: 0 | 1 | 2, angle: number): Vec => {
  const u = (axis + 1) % 3;
  const v = (axis + 2) % 3;
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const out: Vec = [...p];
  out[u] = p[u] * c - p[v] * s;
  out[v] = p[u] * s + p[v] * c;
  return out;
};

const ease = (t: number) =>
  t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;

/** Draws the cube at `progress` (0 to 1) through the whole animation. */
function draw(ctx: CanvasRenderingContext2D, box: number, progress: number) {
  const at = Math.min(progress, 0.9999) * TURNS.length;
  const turn = TURNS[Math.floor(at)];
  const angle = ease(at % 1) * turn.dir * (Math.PI / 2);
  const unit = box / 5.6; // leaves room for corners that swing out

  ctx.clearRect(0, 0, box, box);
  for (const dot of DOTS) {
    let p = dot;
    if (Math.abs(p[turn.axis] - turn.layer) <= 0.5) p = rotate(p, turn.axis, angle);
    p = rotate(p, 1, 0.3 + progress * 0.75);
    p = rotate(p, 0, -0.55);

    const scale = 11 / (11 - p[2]); // perspective
    const near = Math.min(1, Math.max(0, (p[2] + 2) / 4)); // 0 back, 1 front
    ctx.globalAlpha = 0.12 + 0.88 * near;
    ctx.beginPath();
    ctx.arc(
      box / 2 + p[0] * unit * scale,
      box / 2 + p[1] * unit * scale,
      unit * (0.02 + 0.055 * near),
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
}

type Props = {
  /** Time on screen before the fade, in ms. */
  duration?: number;
  /** Canvas size in px. The cube fills a bit over half of it. */
  size?: number;
  /** Dot color. Any CSS color. Defaults to the page text color. */
  color?: string;
  /** Backdrop color. Any CSS color. Defaults to the page background. */
  background?: string;
  onComplete?: () => void;
};

const FADE = 400;

export default function CubeLoader({
  duration = 2000,
  size = 200,
  color = "currentColor",
  background = "var(--page)",
  onComplete,
}: Props) {
  const [phase, setPhase] = useState<"run" | "fade" | "done">("run");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = canvas.height = size * dpr;
    ctx.scale(dpr, dpr);
    // Canvas can't read CSS variables, so use the color the browser resolved.
    ctx.fillStyle = getComputedStyle(canvas).color;

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    draw(ctx, size, 0);

    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, Math.max(0, (now - start) / duration));
      draw(ctx, size, progress);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    if (!still) frame = requestAnimationFrame(tick);

    const visibleFor = still ? 600 : duration;
    const fade = setTimeout(() => setPhase("fade"), visibleFor);
    const done = setTimeout(() => setPhase("done"), visibleFor + FADE);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(fade);
      clearTimeout(done);
    };
  }, [duration, size, color]);

  useEffect(() => {
    if (phase === "done") onCompleteRef.current?.();
  }, [phase]);

  if (phase === "done") return null;

  // Larger than the viewport so Safari doesn't tint its toolbars from it (see Grain).
  return (
    <div
      role="status"
      aria-label="Loading"
      onClick={() => setPhase("done")}
      className={`fixed -inset-[10%] z-50 grid place-items-center transition-opacity ${
        phase === "fade" ? "opacity-0" : "opacity-100"
      }`}
      style={{ background, transitionDuration: `${FADE}ms` }}
    >
      <canvas ref={canvasRef} aria-hidden style={{ width: size, height: size, color }} />
    </div>
  );
}
