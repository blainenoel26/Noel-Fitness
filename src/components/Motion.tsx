"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { EXERCISES } from "@/lib/exercises";
import { MOTIONS, type Limb, type Motion, type Part, type Pose, type Pt } from "@/lib/motions";

const TORSO = 44;
const ARM = 22; // each half
const LEG = 32; // each half
const GO = 1.3; // seconds start -> finish
const BACK = 1.9; // the way back is slower on purpose
const PAUSE = 0.6;

const rad = (d: number) => (d * Math.PI) / 180;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mixPt = (a: Pt, b: Pt, t: number): Pt => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
const down = (from: Pt, deg: number, len: number, flip = 1): Pt => [from[0] + Math.sin(rad(deg)) * len * flip, from[1] + Math.cos(rad(deg)) * len];

// Two-segment limb from `root` to `goal`: returns [middle joint, end].
function reach(root: Pt, goal: Pt, len: number, bend: number): [Pt, Pt] {
  const dx = goal[0] - root[0];
  const dy = goal[1] - root[1];
  const dist = Math.hypot(dx, dy) || 0.01;
  const d = Math.min(dist, len * 2 - 0.2);
  const ux = dx / dist;
  const uy = dy / dist;
  const h = Math.sqrt(Math.max(0, len * len - (d / 2) ** 2)) * bend;
  return [
    [root[0] + (ux * d) / 2 + uy * h, root[1] + (uy * d) / 2 - ux * h],
    [root[0] + ux * d, root[1] + uy * d],
  ];
}

function limb(a: Limb, b: Limb, t: number, root: Pt, len: number, bend: number, flip = 1): [Pt, Pt] {
  if ("ang" in a && "ang" in b) {
    const [u, l] = mixPt(a.ang, b.ang, t);
    const mid = down(root, u, len, flip);
    return [mid, down(mid, l, len, flip)];
  }
  if ("pts" in a && "pts" in b) return [mixPt(a.pts[0], b.pts[0], t), mixPt(a.pts[1], b.pts[1], t)];
  if ("rel" in a && "rel" in b) {
    const r = mixPt(a.rel, b.rel, t);
    return reach(root, [root[0] + r[0], root[1] + r[1]], len, bend);
  }
  if ("to" in a && "to" in b) return reach(root, mixPt(a.to, b.to, t), len, bend);
  throw new Error("Start and finish poses must describe a limb the same way");
}

function solve(m: Motion, t: number, returning: boolean): ReturnType<typeof solvePair> {
  if (!m.mid) return solvePair(m, t, returning);
  return t < 0.5 ? solvePair({ ...m, b: m.mid }, t * 2, returning) : solvePair({ ...m, a: m.mid }, t * 2 - 1, returning);
}

function solvePair(m: Motion, t: number, returning: boolean) {
  const { a, b } = m;
  const front = m.view === "front";
  const hip = mixPt(a.hip, b.hip, t);
  const lean = mix(a.lean, b.lean, t);
  const len = m.torso ?? TORSO;
  const neck: Pt = [hip[0] + Math.sin(rad(lean)) * len, hip[1] - Math.cos(rad(lean)) * len];
  const ha = mix(a.head ?? a.lean, b.head ?? b.lean, t);
  const headGap = m.torso ? 9 : 15;
  const head: Pt = [neck[0] + Math.sin(rad(ha)) * headGap, neck[1] - Math.cos(rad(ha)) * headGap];
  const sw = front ? 14 : 0;
  const hw = front ? 7 : 0;
  const s1: Pt = [neck[0] - sw, neck[1] + (front ? 3 : 0) - mix(a.shrug ?? 0, b.shrug ?? 0, t)];
  const s2: Pt = [neck[0] + sw, s1[1]];
  const h1: Pt = [hip[0] - hw, hip[1]];
  const h2: Pt = [hip[0] + hw, hip[1]];
  const eb = m.elbow ?? -1;
  const arm2 = (p: Pose) => p.arm2 ?? p.arm;
  const leg2 = (p: Pose) => p.leg2 ?? p.leg;
  const lift = (l: Limb, up: boolean): Limb => (m.walk && up && "to" in l ? { to: [l.to[0], l.to[1] - 10 * Math.sin(Math.PI * t)] } : l);
  return {
    front, hip, neck, head, ha, s1, s2, h1, h2,
    armNear: limb(a.arm, b.arm, t, s1, ARM, eb, front ? -1 : 1),
    armFar: limb(arm2(a), arm2(b), t, s2, ARM, front ? -eb : eb, 1),
    legNear: limb(lift(a.leg, !returning), lift(b.leg, !returning), t, h1, LEG, front ? -1 : 1, front ? -1 : 1),
    legFar: limb(lift(leg2(a), returning), lift(leg2(b), returning), t, h2, LEG, 1, 1),
  };
}

function Weight({ kind, at, turn }: { kind: NonNullable<Motion["held"]>; at: Pt; turn?: number }) {
  const [x, y] = at;
  if (kind === "bar") return <circle cx={x} cy={y} r={4.5} className="m-weight" />;
  if (kind === "dbEnd") return <circle cx={x} cy={y} r={7.5} className="m-weight" />;
  if (kind === "kb")
    return (
      <g transform={turn == null ? undefined : `rotate(${turn} ${x} ${y})`}>
        <path d={`M${x - 6} ${y + 9} Q${x - 6} ${y - 2} ${x} ${y - 2} Q${x + 6} ${y - 2} ${x + 6} ${y + 9}`} className="m-weight-line" fill="none" />
        <circle cx={x} cy={y + 15} r={10} className="m-weight" />
      </g>
    );
  return (
    <g transform={kind === "dbUp" ? `rotate(90 ${x} ${y})` : undefined}>
      <line x1={x - 9} x2={x + 9} y1={y} y2={y} className="m-weight-line" />
      <rect x={x - 13} y={y - 6} width={7} height={12} rx={2} className="m-weight" />
      <rect x={x + 6} y={y - 6} width={7} height={12} rx={2} className="m-weight" />
    </g>
  );
}

export function Figure({ m, t, returning = false }: { m: Motion; t: number; returning?: boolean }) {
  const s = solve(m, t, returning);
  const seg = (a: Pt, b: Pt, part: Part | null, far: boolean, w = 8) => (
    <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} strokeWidth={w} className={`m-limb ${far ? "far" : ""} ${part && m.hot.includes(part) ? "hot" : ""}`} />
  );
  const arm = (root: Pt, [mid, end]: [Pt, Pt], far: boolean) => (
    <>
      {seg(root, mid, "upperArm", far, 7)}
      {seg(mid, end, "foreArm", far, 6)}
    </>
  );
  const leg = (root: Pt, [mid, end]: [Pt, Pt], far: boolean) => (
    <>
      {seg(root, mid, "thigh", far, 9)}
      {seg(mid, end, "shin", far, 7)}
    </>
  );
  const f = !s.front; // in front view neither side is "far"
  const hand = s.armNear[1];
  const elbow = s.armNear[0];
  const forearm = (Math.atan2(hand[1] - elbow[1], hand[0] - elbow[0]) * 180) / Math.PI - 90;
  const foot = s.legNear[1];
  const knee = s.legNear[0];
  const face: Pt = [Math.cos(rad(s.ha)), Math.sin(rad(s.ha))];
  const plate = Math.atan2(foot[1] - s.h1[1], foot[0] - s.h1[0]) + Math.PI / 2;
  const back = m.anklePad === "back" ? -1 : 1;
  const shin = Math.atan2(foot[1] - knee[1], foot[0] - knee[0]);
  return (
    <>
      {!m.above && <line x1={8} x2={212} y1={153} y2={153} className="m-floor" />}
      {m.props?.map(([x1, y1, x2, y2, w], i) => <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth={w} className={w >= 20 ? "m-prop box" : "m-prop"} />)}
      {m.lever && <line x1={m.lever[0]} y1={m.lever[1]} x2={hand[0]} y2={hand[1]} strokeWidth={5} className="m-prop dark" />}
      {arm(s.s2, s.armFar, f)}
      {m.held && !m.oneWeight && <Weight kind={m.held} at={s.armFar[1]} />}
      {leg(s.h2, s.legFar, f)}
      {seg(s.hip, s.neck, "torso", false, s.front ? 20 : 14)}
      {s.front && seg(s.s1, s.s2, null, false, 8)}
      {leg(s.h1, s.legNear, false)}
      {m.hot.includes("hip") && (s.front ? [s.h1, s.h2] : [s.hip]).map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={s.front ? 6 : 8} className="m-hot" />)}
      {!s.front && <circle cx={s.head[0] - face[0] * 9} cy={s.head[1] - face[1] * 9} r={4.5} className="m-hair" />}
      <circle cx={s.head[0]} cy={s.head[1]} r={9} className="m-head" />
      {m.cable && <line x1={m.cable[0]} y1={m.cable[1]} x2={(m.cableToFoot ? foot : hand)[0]} y2={(m.cableToFoot ? foot : hand)[1]} strokeWidth={1.8} className="m-cable" />}
      <polyline points={[s.s1, ...s.armNear].map((p) => p.join(",")).join(" ")} className="m-edge" />
      {arm(s.s1, s.armNear, false)}
      {m.hot.includes("shoulder") && (s.front ? [s.s1, s.s2] : [s.s1]).map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={6.5} className="m-hot" />)}
      {m.held && <Weight kind={m.held} at={hand} turn={m.swing ? forearm : undefined} />}
      {m.toe && <line x1={foot[0]} y1={foot[1]} x2={m.toe[0]} y2={m.toe[1]} strokeWidth={6} className="m-limb" />}
      {m.lever && <circle cx={hand[0]} cy={hand[1]} r={4.5} className="m-weight" />}
      {m.footplate && (
        <line x1={foot[0] + Math.cos(plate) * 22 + 4} y1={foot[1] + Math.sin(plate) * 22} x2={foot[0] - Math.cos(plate) * 22 + 4} y2={foot[1] - Math.sin(plate) * 22} strokeWidth={6} className="m-prop dark" />
      )}
      {m.anklePad && <circle cx={foot[0] + Math.sin(shin) * 9 * back} cy={foot[1] - Math.cos(shin) * 9 * back} r={6} className="m-prop-fill" />}
      {m.kneePads && [s.legNear[0], s.legFar[0]].map((p, i) => <line key={i} x1={p[0] + (i ? 8 : -8)} x2={p[0] + (i ? 8 : -8)} y1={p[1] - 8} y2={p[1] + 10} strokeWidth={6} className="m-prop dark" />)}
    </>
  );
}

// Trim empty space above low exercises: highest point reached in either pose.
function topOf(m: Motion) {
  const ys = [0, 0.5, 1].flatMap((t) => {
    const s = solve(m, t, false);
    return [s.head[1] - 9, ...[s.armNear, s.armFar, s.legNear, s.legFar].flat().map((p) => p[1] - (m.held ? 14 : 6))];
  });
  const fixed = [...(m.props ?? []).flatMap((p) => [p[1], p[3]]), ...(m.lever ? [m.lever[1]] : [])].map((y) => y - 5);
  return Math.max(-18, Math.min(55, Math.min(...ys, ...fixed) - 6));
}

const ease = (x: number) => 0.5 - Math.cos(Math.PI * x) / 2;

// Looping demo: tap to pause. With "reduce motion" on it starts paused and
// tapping shows the start and finish positions one at a time.
export default function MotionDemo({ id }: { id: string }) {
  const m = MOTIONS[id];
  const ex = EXERCISES[id];
  const [clock, setClock] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [still, setStill] = useState(false);
  const base = useRef(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStill(true);
      setPlaying(false);
    }
  }, []);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let prev: number | null = null;
    const loop = (now: number) => {
      base.current += prev == null ? 0 : Math.min(0.1, (now - prev) / 1000);
      prev = now;
      setClock(base.current);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const top = useMemo(() => (m ? topOf(m) : 0), [m]);
  if (!m) return null;
  const pause = m.walk ? 0 : m.quick ? 0.15 : PAUSE;
  const hold = m.hold ?? pause;
  const go = m.walk ? 0.8 : m.quick ? 0.7 : GO;
  const back = m.walk ? 0.8 : m.quick ? 0.8 : BACK;
  const x = clock % (pause + go + hold + back);
  const returning = x >= pause + go + hold;
  const t = x < pause ? 0 : x < pause + go ? ease((x - pause) / go) : !returning ? 1 : 1 - ease((x - pause - go - hold) / back);

  const toggle = () => {
    if (!still) return setPlaying((v) => !v);
    base.current = t < 0.5 ? pause + go + 0.01 : 0; // jump between the two positions
    setClock(base.current);
  };

  return (
    <button type="button" className="motion" onClick={toggle} aria-label={`${ex.name} demo. ${m.say[0]}, then ${m.say[1].toLowerCase()}. Tap to ${still ? "see the other position" : playing ? "pause" : "play"}.`}>
      <svg viewBox={`0 ${top} 220 ${158 - top}`} aria-hidden="true">
        <Figure m={m} t={t} returning={returning} />
      </svg>
      <span className="motion-say">{m.walk ? m.say.join(". ") : still ? (t < 0.5 ? "Start position" : "Finish position") : returning ? m.say[1] : m.say[0]}</span>
      <span className="motion-hint">
        {still ? "Tap for the other position" : playing ? "Tap to pause" : "Paused. Tap to play"}
        {ex.perSide ? " · do both sides" : ""}
      </span>
    </button>
  );
}
