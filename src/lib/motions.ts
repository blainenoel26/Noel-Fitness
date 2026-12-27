// Animated demos. Each exercise is a start pose and a finish pose for a simple
// jointed figure; Motion.tsx blends between them. Drawing space: 220 wide,
// floor at y = 150, figure faces right in side view.

export type Pt = [number, number];

// A limb can be given three ways (start and finish must use the same one):
//  to:  hand/foot position (for arms, `rel` = measured from the shoulder)
//  ang: [upper, lower] segment angles, 0 = down, 90 = forward, 180 = up
//  pts: exact [elbow/knee, hand/foot] positions
export type Limb = { to: Pt } | { rel: Pt } | { ang: Pt } | { pts: [Pt, Pt] };

export interface Pose {
  hip: Pt;
  lean: number; // torso angle: 0 upright, 90 face-down, -90 on the back
  head?: number; // head angle if different from the torso
  arm: Limb;
  arm2?: Limb; // far arm (or right arm in front view); defaults to `arm`
  leg: Limb;
  leg2?: Limb;
  shrug?: number; // shoulders lifted by this much
}

export type Held = "dbSide" | "dbEnd" | "dbUp" | "kb" | "bar";
export type Part = "upperArm" | "foreArm" | "torso" | "thigh" | "shin" | "hip" | "shoulder";

export interface Motion {
  view?: "front";
  a: Pose;
  b: Pose;
  mid?: Pose; // passes through this on the way
  say: [string, string]; // caption going start -> finish, then back
  hot: Part[]; // working areas, highlighted
  held?: Held;
  oneWeight?: boolean; // only the near hand holds it
  props?: [number, number, number, number, number][]; // fixed lines: x1 y1 x2 y2 width
  cable?: Pt; // line from here to the hand
  cableToFoot?: boolean;
  lever?: Pt; // thick machine arm from here to the hand
  footplate?: boolean;
  anklePad?: "front" | "back";
  kneePads?: boolean;
  elbow?: 1 | -1;
  torso?: number; // torso length, when foreshortened
  hold?: number; // seconds to stay in the finish pose
  walk?: boolean;
  quick?: boolean; // explosive moves play faster
  swing?: boolean; // the bell follows the forearm instead of hanging
  toe?: Pt; // fixed toe position, draws the near foot
  above?: boolean; // seen from above, so no floor line
}

const stand: Pt = [100, 84.6];
const feet: Limb = { to: [100, 148] };
const lyingFeet: Limb = { to: [136, 148] };
const frontLegs = { leg: { to: [98, 148] } as Limb, leg2: { to: [122, 148] } as Limb };
const flatBench: Motion["props"] = [[52, 116, 122, 116, 8], [62, 120, 62, 150, 5], [112, 120, 112, 150, 5]];
const onBack = (arm: Limb): Pose => ({ hip: [104, 142], lean: -90, arm, leg: lyingFeet });
const highPlank: Pose = { hip: [99, 122], lean: 67.5, head: 80, arm: { to: [140, 148] }, leg: { to: [40, 146] } };
const backswing = { hip: [80, 100] as Pt, lean: 62, leg: feet };

export const MOTIONS: Record<string, Motion> = {
  "goblet-squat": {
    a: { hip: stand, lean: 3, arm: { rel: [14, 14] }, leg: feet },
    b: { hip: [84, 118], lean: 28, head: 12, arm: { rel: [14, 14] }, leg: feet },
    say: ["Sit down slowly", "Push the floor away"], hot: ["thigh", "hip"], held: "dbUp", oneWeight: true,
  },
  "db-split-squat": {
    a: { hip: [98, 91], lean: 2, arm: { rel: [0, 43] }, leg: { to: [122, 148] }, leg2: { to: [72, 146] } },
    b: { hip: [98, 113], lean: 2, arm: { rel: [0, 43] }, leg: { to: [122, 148] }, leg2: { to: [72, 146] } },
    say: ["Drop straight down", "Push up through the front foot"], hot: ["thigh", "hip"], held: "dbSide",
  },
  "db-step-up": {
    a: { hip: [96, 91], lean: 12, arm: { rel: [0, 43] }, leg: { to: [124, 126] }, leg2: { to: [88, 148] } },
    b: { hip: [122, 64], lean: 2, arm: { rel: [0, 43] }, leg: { to: [124, 126] }, leg2: { to: [116, 126] } },
    say: ["Stand up tall on the step", "Lower yourself slowly"], hot: ["thigh", "hip"], held: "dbSide",
    props: [[106, 140, 154, 140, 20]],
  },
  "db-rdl": {
    a: { hip: stand, lean: 2, arm: { rel: [7, 42] }, leg: feet },
    b: { hip: [82, 92], lean: 74, arm: { rel: [-14, 40] }, leg: feet },
    say: ["Push your hips back", "Squeeze your glutes to stand"], hot: ["thigh", "hip"], held: "dbEnd",
  },
  "db-hip-thrust": {
    a: { hip: [97, 139], lean: -49, head: -30, arm: { to: [99, 128] }, leg: { to: [136, 148] } },
    b: { hip: [108, 112], lean: -87, head: -60, arm: { to: [106, 102] }, leg: { to: [136, 148] } },
    say: ["Drive your hips up", "Lower slowly"], hot: ["hip"], held: "dbEnd", oneWeight: true,
    props: [[24, 122, 60, 122, 10], [32, 126, 32, 150, 5], [52, 126, 52, 150, 5]],
  },
  "db-glute-bridge": {
    a: { hip: [104, 143], lean: -91, arm: { to: [101, 132] }, leg: { to: [132, 148] } },
    b: { hip: [100, 122], lean: -115, head: -90, arm: { to: [98, 111] }, leg: { to: [132, 148] } },
    say: ["Lift your hips and squeeze", "Lower slowly"], hot: ["hip"], held: "dbEnd", oneWeight: true,
  },
  "db-reverse-lunge": {
    a: { hip: [104, 85], lean: 2, arm: { rel: [0, 43] }, leg: { to: [108, 148] }, leg2: { to: [100, 148] } },
    b: { hip: [92, 113], lean: 6, arm: { rel: [0, 43] }, leg: { to: [108, 148] }, leg2: { to: [60, 146] } },
    say: ["Step back and lower", "Push through your front heel"], hot: ["thigh", "hip"], held: "dbSide",
  },
  "db-bench-press": {
    a: { hip: [110, 106], lean: -90, arm: { rel: [12, -10] }, leg: { to: [140, 148] } },
    b: { hip: [110, 106], lean: -90, arm: { rel: [2, -43] }, leg: { to: [140, 148] } },
    say: ["Press up", "Lower slowly"], hot: ["shoulder", "upperArm"], held: "dbEnd", props: flatBench,
  },
  "db-floor-press": {
    a: onBack({ rel: [15, -20] }), b: onBack({ rel: [2, -43] }),
    say: ["Press up", "Lower until your arms touch down"], hot: ["shoulder", "upperArm"], held: "dbEnd",
  },
  "db-lateral-raise": {
    view: "front",
    a: { hip: [110, 84.8], lean: 0, arm: { ang: [8, 14] }, ...frontLegs }, b: { hip: [110, 84.8], lean: 0, arm: { ang: [84, 92] }, ...frontLegs },
    say: ["Lift out to shoulder height", "Lower slowly"], hot: ["shoulder"], held: "dbEnd",
  },
  "db-pullover": {
    a: onBack({ rel: [3, -43] }), b: onBack({ rel: [-40, -14] }),
    say: ["Reach back over your head", "Pull it over your chest"], hot: ["torso", "upperArm"], held: "dbUp", oneWeight: true,
  },
  "db-hammer-curl": {
    a: { hip: stand, lean: 0, arm: { ang: [2, 8] }, leg: feet }, b: { hip: stand, lean: 0, arm: { ang: [6, 138] }, leg: feet },
    say: ["Curl up, thumbs on top", "Lower slowly"], hot: ["upperArm", "foreArm"], held: "dbSide",
  },
  "db-overhead-triceps": {
    a: { hip: stand, lean: 0, arm: { ang: [172, 292] }, leg: feet }, b: { hip: stand, lean: 0, arm: { ang: [176, 184] }, leg: feet },
    say: ["Straighten your arms", "Lower behind your head"], hot: ["upperArm"], held: "dbUp", oneWeight: true,
  },
  "dead-bug": {
    a: { hip: [104, 141], lean: -90, arm: { ang: [180, 180] }, arm2: { rel: [4, -43] }, leg: { ang: [180, 90] }, leg2: { ang: [176, 90] } },
    b: { hip: [104, 141], lean: -90, arm: { ang: [258, 258] }, arm2: { rel: [4, -43] }, leg: { ang: [180, 90] }, leg2: { ang: [98, 94] } },
    say: ["Reach opposite arm and leg away", "Return, then switch"], hot: ["torso"],
  },
  "bird-dog": {
    a: { hip: [88, 114], lean: 80, arm: { ang: [2, 2] }, arm2: { rel: [4, 42] }, leg: { ang: [0, -90] }, leg2: { ang: [0, -90] } },
    b: { hip: [88, 114], lean: 80, arm: { ang: [95, 95] }, arm2: { rel: [4, 42] }, leg: { ang: [0, -90] }, leg2: { ang: [-92, -92] } },
    say: ["Reach opposite arm and leg long", "Return, then switch"], hot: ["torso", "hip"], hold: 1.6,
  },
  "side-plank": {
    a: { hip: [106, 142], lean: -62, arm: { pts: [[86, 116], [102, 131]] }, arm2: { pts: [[66, 145], [86, 147]] }, leg: { to: [169, 146] } },
    b: { hip: [106, 126], lean: -73, arm: { pts: [[86, 100], [103, 114]] }, arm2: { pts: [[66, 145], [86, 147]] }, leg: { to: [169, 146] } },
    say: ["Lift your hips and hold", "Lower gently"], hot: ["torso"], hold: 3,
  },
  "suitcase-carry": {
    a: { hip: [100, 87], lean: 0, arm: { rel: [0, 43] }, arm2: { rel: [6, 40] }, leg: { to: [82, 148] }, leg2: { to: [118, 148] } },
    b: { hip: [100, 87], lean: 0, arm: { rel: [0, 43] }, arm2: { rel: [-4, 40] }, leg: { to: [118, 148] }, leg2: { to: [82, 148] } },
    say: ["Walk tall and slow", "Shoulders level, no leaning"], hot: ["torso"], held: "dbSide", oneWeight: true, walk: true,
  },
  "reverse-crunch": {
    a: { hip: [104, 143], lean: -90, arm: { pts: [[82, 147], [103, 147]] }, leg: { ang: [172, 84] } },
    b: { hip: [98, 134], lean: -102, head: -90, arm: { pts: [[82, 147], [103, 147]] }, leg: { ang: [222, 140] } },
    say: ["Curl your knees toward your chest", "Lower slowly"], hot: ["torso"],
  },
  "one-arm-db-row": {
    a: { hip: [84, 90], lean: 80, arm: { to: [127, 124] }, arm2: { to: [138, 120] }, leg: { to: [74, 148] }, leg2: { pts: [[88, 119], [58, 119]] } },
    b: { hip: [84, 90], lean: 80, arm: { to: [108, 94] }, arm2: { to: [138, 120] }, leg: { to: [74, 148] }, leg2: { pts: [[88, 119], [58, 119]] } },
    say: ["Pull your elbow to your hip", "Lower slowly"], hot: ["upperArm", "torso"], held: "dbSide", oneWeight: true,
    props: [[54, 127, 154, 127, 8], [64, 131, 64, 150, 5], [146, 131, 146, 150, 5]],
  },
  "db-bent-over-row": {
    a: { hip: [82, 92], lean: 66, arm: { rel: [0, 43] }, leg: feet }, b: { hip: [82, 92], lean: 66, arm: { rel: [-18, 14] }, leg: feet },
    say: ["Pull your elbows back", "Lower slowly"], hot: ["upperArm", "torso"], held: "dbSide",
  },
  "db-overhead-press": {
    a: { hip: stand, lean: 0, arm: { rel: [12, -4] }, leg: feet }, b: { hip: stand, lean: 0, arm: { rel: [3, -43] }, leg: feet },
    say: ["Press straight up", "Lower slowly"], hot: ["shoulder", "upperArm"], held: "dbSide",
  },
  "db-rear-delt-fly": {
    view: "front", torso: 26,
    a: { hip: [110, 86], lean: 0, arm: { ang: [4, 4] }, ...frontLegs }, b: { hip: [110, 86], lean: 0, arm: { ang: [80, 90] }, ...frontLegs },
    say: ["Open your arms like wings", "Lower slowly"], hot: ["shoulder"], held: "dbEnd",
  },
  "db-biceps-curl": {
    a: { hip: stand, lean: 0, arm: { ang: [2, 8] }, leg: feet }, b: { hip: stand, lean: 0, arm: { ang: [6, 142] }, leg: feet },
    say: ["Curl up, elbows still", "Lower slowly"], hot: ["upperArm"], held: "dbEnd",
  },
  "farmer-carry": {
    a: { hip: [100, 87], lean: 0, arm: { rel: [0, 43] }, arm2: { rel: [4, 42] }, leg: { to: [82, 148] }, leg2: { to: [118, 148] } },
    b: { hip: [100, 87], lean: 0, arm: { rel: [0, 43] }, arm2: { rel: [4, 42] }, leg: { to: [118, 148] }, leg2: { to: [82, 148] } },
    say: ["Short, quick steps", "Shoulders down, stand tall"], hot: ["torso"], held: "dbSide", walk: true,
  },
  "db-front-squat": {
    a: { hip: stand, lean: 2, arm: { rel: [12, -3] }, leg: feet },
    b: { hip: [84, 118], lean: 24, head: 10, arm: { rel: [13, -3] }, leg: feet },
    say: ["Sit down, elbows up", "Stand tall"], hot: ["thigh", "hip"], held: "dbEnd",
  },
  "bulgarian-split-squat": {
    a: { hip: [100, 89], lean: 6, arm: { rel: [0, 43] }, leg: { to: [120, 148] }, leg2: { to: [58, 112] } },
    b: { hip: [98, 113], lean: 12, arm: { rel: [0, 43] }, leg: { to: [120, 148] }, leg2: { to: [58, 112] } },
    say: ["Drop straight down for 2 seconds", "Drive up through the front foot"], hot: ["thigh", "hip"], held: "dbSide",
    props: [[34, 119, 66, 119, 8], [42, 123, 42, 150, 5], [58, 123, 58, 150, 5]],
  },
  "goblet-lateral-lunge": {
    view: "front",
    a: { hip: [134, 85], lean: 0, arm: { rel: [12, 20] }, arm2: { rel: [-12, 20] }, leg: { to: [126, 148] }, leg2: { to: [146, 148] } },
    b: { hip: [92, 112], lean: 4, arm: { rel: [12, 20] }, arm2: { rel: [-12, 20] }, leg: { to: [66, 148] }, leg2: { to: [146, 148] } },
    say: ["Step wide and sit into that hip", "Push back to the start"], hot: ["thigh", "hip"], held: "dbUp", oneWeight: true,
  },
  "kb-single-leg-rdl": {
    a: { hip: stand, lean: 2, arm: { rel: [6, 42] }, leg: feet, leg2: { ang: [-3, -8] } },
    b: { hip: [96, 87], lean: 78, arm: { rel: [0, 43] }, leg: feet, leg2: { ang: [-84, -88] } },
    say: ["Hinge as your free leg reaches back", "Drive your heel down to stand"], hot: ["thigh", "hip"], held: "kb", oneWeight: true,
  },
  "kb-swing": {
    a: { ...backswing, arm: { rel: [-34, 26] } },
    b: { hip: stand, lean: -2, arm: { rel: [42, 8] }, leg: feet },
    say: ["Snap your hips forward", "Let it fall, then hinge"], hot: ["thigh", "hip"], held: "kb", oneWeight: true, quick: true, swing: true,
  },
  "single-leg-calf-raise": {
    a: { hip: [97, 77.5], lean: 0, arm: { rel: [0, 43] }, arm2: { to: [138, 50] }, leg: { to: [96, 141] }, leg2: { ang: [12, -60] } },
    b: { hip: [101, 58.5], lean: 0, arm: { rel: [0, 43] }, arm2: { to: [138, 40] }, leg: { to: [100, 122] }, leg2: { ang: [12, -60] } },
    say: ["Rise as high as you can", "Lower into a full stretch"], hot: ["shin"], held: "dbSide", oneWeight: true, hold: 1, toe: [112, 134],
    props: [[112, 144, 134, 144, 14], [144, 0, 144, 150, 6]],
  },
  "push-up": {
    a: highPlank,
    b: { hip: [103, 138], lean: 82, head: 86, arm: { to: [140, 148] }, leg: { to: [40, 146] } },
    say: ["Lower your chest to the floor", "Push the floor away"], hot: ["shoulder", "upperArm"],
  },
  "half-kneeling-kb-press": {
    a: { hip: [96, 111], lean: 0, arm: { rel: [12, -4] }, arm2: { ang: [-24, 40] }, leg: { pts: [[94, 143], [64, 147]] }, leg2: { to: [130, 148] } },
    b: { hip: [96, 111], lean: 0, arm: { rel: [2, -43] }, arm2: { ang: [-24, 40] }, leg: { pts: [[94, 143], [64, 147]] }, leg2: { to: [130, 148] } },
    say: ["Press up beside your ear", "Lower to your shoulder"], hot: ["shoulder", "upperArm"], held: "dbEnd", oneWeight: true,
  },
  "kb-clean-press": {
    a: { ...backswing, arm: { rel: [-26, 34] }, arm2: { rel: [-6, 38] } },
    mid: { hip: stand, lean: 0, arm: { rel: [12, -4] }, arm2: { rel: [6, 41] }, leg: feet },
    b: { hip: stand, lean: 0, arm: { rel: [3, -43] }, arm2: { rel: [6, 41] }, leg: feet },
    say: ["Hips drive it to your shoulder, then press", "Back to the shoulder, then down"], hot: ["shoulder", "hip"], held: "dbEnd", oneWeight: true,
  },
  "db-arnold-press": {
    a: { hip: stand, lean: 0, arm: { rel: [15, -8] }, leg: feet },
    b: { hip: stand, lean: 0, arm: { rel: [3, -43] }, leg: feet },
    say: ["Turn your palms forward as you press", "Turn them back as you lower"], hot: ["shoulder", "upperArm"], held: "dbSide",
  },
  "db-chest-fly": {
    view: "front", above: true,
    a: { hip: [110, 84], lean: 0, arm: { to: [100, 52] }, arm2: { to: [120, 52] }, leg: { pts: [[98, 112], [96, 136]] }, leg2: { pts: [[122, 112], [124, 136]] } },
    b: { hip: [110, 84], lean: 0, arm: { to: [56, 50] }, arm2: { to: [164, 50] }, leg: { pts: [[98, 112], [96, 136]] }, leg2: { pts: [[122, 112], [124, 136]] } },
    say: ["From above: open wide", "Hug them back together"], hot: ["shoulder", "upperArm"], held: "dbUp",
    props: [[110, 10, 110, 100, 36]],
  },
  "db-skull-crusher": {
    a: { ...onBack({ rel: [0, 0] }), arm: { ang: [180, 182] } }, b: { ...onBack({ rel: [0, 0] }), arm: { ang: [184, 284] } },
    say: ["Bend only at your elbows", "Straighten your arms"], hot: ["upperArm"], held: "dbEnd",
  },
  "kb-gorilla-row": {
    a: { hip: [78, 102], lean: 70, arm: { to: [114, 124] }, arm2: { to: [130, 124] }, leg: feet },
    b: { hip: [78, 102], lean: 70, arm: { to: [100, 94] }, arm2: { to: [130, 124] }, leg: feet },
    say: ["Row one bell, push the other down", "Lower it, then switch"], hot: ["upperArm", "torso"], held: "kb",
  },
  "db-shrug": {
    view: "front",
    a: { hip: [110, 84.8], lean: 0, arm: { ang: [6, 4] }, ...frontLegs },
    b: { hip: [110, 84.8], lean: 0, shrug: 9, arm: { ang: [6, 4] }, ...frontLegs },
    say: ["Shrug straight up", "Lower slowly"], hot: ["shoulder"], held: "dbEnd", hold: 1.2,
  },
  "db-zottman-curl": {
    a: { hip: stand, lean: 0, arm: { ang: [2, 8] }, leg: feet }, b: { hip: stand, lean: 0, arm: { ang: [6, 142] }, leg: feet },
    say: ["Curl up, palms up", "Turn palms down, lower slowly"], hot: ["upperArm", "foreArm"], held: "dbEnd", hold: 1,
  },
  "db-thruster": {
    a: { hip: [84, 118], lean: 22, head: 8, arm: { rel: [13, -4] }, leg: feet },
    mid: { hip: [98, 87], lean: 4, arm: { rel: [12, -8] }, leg: feet },
    b: { hip: stand, lean: 0, arm: { rel: [3, -43] }, leg: feet },
    say: ["Drive up and press overhead", "Lower into the next squat"], hot: ["thigh", "hip", "shoulder"], held: "dbEnd",
  },
  "mountain-climber": {
    a: { ...highPlank, leg: { to: [106, 147] }, leg2: { to: [40, 146] } },
    mid: { ...highPlank, leg: { to: [78, 132] }, leg2: { to: [78, 132] } },
    b: { ...highPlank, leg: { to: [40, 146] }, leg2: { to: [106, 147] } },
    say: ["Drive your knee to your chest", "Switch legs, hips level"], hot: ["torso", "thigh"], quick: true,
  },
  "db-snatch": {
    a: { hip: [76, 114], lean: 60, arm: { rel: [-6, 42] }, arm2: { rel: [-14, 34] }, leg: feet },
    mid: { hip: stand, lean: 4, arm: { rel: [14, 0] }, arm2: { rel: [2, 42] }, leg: feet },
    b: { hip: stand, lean: 0, arm: { rel: [2, -43] }, arm2: { rel: [6, 41] }, leg: feet },
    say: ["Drive up and punch it overhead", "Lower it and switch hands"], hot: ["hip", "shoulder"], held: "dbSide", oneWeight: true, quick: true,
  },
  "kb-high-pull": {
    a: { ...backswing, arm: { rel: [-32, 28] } },
    b: { hip: stand, lean: 0, arm: { rel: [20, 6] }, leg: feet },
    say: ["Snap your hips, elbows high", "Let it swing back down"], hot: ["hip", "shoulder"], held: "kb", oneWeight: true, quick: true, elbow: 1,
  },
  "mcgill-curl-up": {
    a: { hip: [104, 143], lean: -90, arm: { pts: [[80, 146], [98, 147]] }, leg: lyingFeet, leg2: { to: [167, 146] } },
    b: { hip: [104, 143], lean: -80, head: -72, arm: { pts: [[80, 146], [98, 147]] }, leg: lyingFeet, leg2: { to: [167, 146] } },
    say: ["Lift just an inch and hold", "Lower gently"], hot: ["torso"], hold: 3,
  },
  "kb-plank-pull-through": {
    view: "front", above: true,
    a: { hip: [110, 84], lean: 0, arm: { to: [136, 60] }, arm2: { to: [136, 24] }, leg: { to: [86, 143] }, leg2: { to: [134, 143] } },
    b: { hip: [110, 84], lean: 0, arm: { to: [66, 62] }, arm2: { to: [136, 24] }, leg: { to: [86, 143] }, leg2: { to: [134, 143] } },
    say: ["From above: drag it across", "Set down, then switch hands"], hot: ["torso"], held: "dbEnd", oneWeight: true,
  },
  "hollow-hold": {
    a: { hip: [104, 143], lean: -90, arm: { ang: [268, 268] }, leg: { ang: [90, 90] } },
    b: { hip: [104, 143], lean: -76, head: -66, arm: { ang: [256, 256] }, leg: { ang: [102, 102] } },
    say: ["Lift arms and legs, back flat, and hold", "Lower gently"], hot: ["torso"], hold: 3,
  },
  "plank-shoulder-tap": {
    a: { ...highPlank, arm2: { to: [140, 148] } },
    b: { ...highPlank, arm: { to: [147, 112] }, arm2: { to: [140, 148] } },
    say: ["Tap your opposite shoulder", "Hand down, then switch"], hot: ["torso"],
  },
  "kb-halo": {
    view: "front",
    a: { hip: [110, 84.8], lean: 0, arm: { to: [84, 24] }, arm2: { to: [90, 24] }, ...frontLegs },
    mid: { hip: [110, 84.8], lean: 0, arm: { to: [107, 34] }, arm2: { to: [113, 34] }, ...frontLegs },
    b: { hip: [110, 84.8], lean: 0, arm: { to: [130, 24] }, arm2: { to: [136, 24] }, ...frontLegs },
    say: ["Circle it close around your head", "Then go the other way"], hot: ["shoulder"], held: "dbEnd", oneWeight: true,
  },
};
