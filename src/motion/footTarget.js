// three-procedural-locomotion v0.11.1 · FootTarget.ts (MIT, see public/character-licenses.txt)
import { Quaternion, Vector3 } from "three";
function createFootTarget(side) {
  return {
    side,
    phase: "PLANTED",
    position: new Vector3(),
    rotation: new Quaternion(),
    planted: new Vector3(),
    plantedRotation: new Quaternion(),
    swing: {
      start: new Vector3(),
      end: new Vector3(),
      startRotation: new Quaternion(),
      endRotation: new Quaternion(),
      landing: new Vector3(),
      landingRotation: new Quaternion(),
      startTangent: new Vector3(),
      t: 0,
      height: 0,
      heelStrike: 0,
      detour: new Vector3(),
      retargetFrom: 1,
      previousEnd: new Vector3(),
      previousEndRotation: new Quaternion(),
      dropDelay: 0
    },
    steps: 0
  };
}
const LIFT_DELAY = 0.12;
const ARC_PEAK = 0.25;
const RUN_ARC_PEAK = 0.38;
const TOE_UP_DELAY = 0.15;
function evaluateSwing(swing, t, height, outPosition, outRotation, walk = 1, pace = 0) {
  const goingUp = swing.end.y > swing.start.y;
  const h10 = t * (1 - t) * (1 - t);
  const tangent = goingUp ? 0 : walk;
  const { s, k, turn } = swingBlend(swing, t, walk, pace);
  let end = swing.end;
  let endRotation = swing.endRotation;
  if (swing.retargetFrom < 1 && t < 1) {
    const g = smoothstep((t - swing.retargetFrom) / (1 - swing.retargetFrom));
    end = retargetEnd.lerpVectors(swing.previousEnd, swing.end, g);
    endRotation = retargetRotation.slerpQuaternions(swing.previousEndRotation, swing.endRotation, g);
  }
  outPosition.lerpVectors(swing.start, end, s).addScaledVector(swing.startTangent, h10 * tangent);
  outPosition.addScaledVector(swing.detour, Math.sin(Math.PI * t) ** 2);
  outPosition.y = swing.start.y + (end.y - swing.start.y) * k + swing.startTangent.y * h10 * tangent + height * swingArc(t, walk);
  outRotation.slerpQuaternions(swing.startRotation, endRotation, turn);
}
const retargetEnd = new Vector3();
const retargetRotation = new Quaternion();
function effectiveSwingEnd(swing, t, out) {
  if (swing.retargetFrom >= 1 || t >= 1) return out.copy(swing.end);
  return out.lerpVectors(swing.previousEnd, swing.end, smoothstep((t - swing.retargetFrom) / (1 - swing.retargetFrom)));
}
function swingBlend(swing, t, walk, pace) {
  const goingUp = swing.end.y > swing.start.y;
  const delayed = smoothstep((t - LIFT_DELAY) / (1 - 2 * LIFT_DELAY));
  const delay = LIFT_DELAY * (1 - pace);
  const running = smoothstep((t - delay) / (1 - 2 * delay));
  return {
    s: goingUp ? delayed : mix(running, smoothstep(t), walk),
    k: goingUp ? smoothstep(t / 0.6) : mix(smoothstep((t - 0.4) / 0.6), swing.dropDelay > 0 ? smoothstep((t - swing.dropDelay) / (1 - swing.dropDelay)) : smoothstep(t), walk),
    turn: mix(smoothstep(t / 0.5), smoothstep((t - TOE_UP_DELAY) / (1 - TOE_UP_DELAY)), walk)
  };
}
function swingArc(t, walk = 1) {
  const peak = RUN_ARC_PEAK + (ARC_PEAK - RUN_ARC_PEAK) * walk;
  if (t >= peak) return 1 - smoothstep((t - peak) / (1 - peak));
  return mix(Math.sin(Math.PI / 2 * (t / peak)), smoothstep(t / peak), walk);
}
function mix(a, b, k) {
  return a + (b - a) * k;
}
function smoothstep(x) {
  const t = Math.min(Math.max(x, 0), 1);
  return t * t * (3 - 2 * t);
}
export {
  createFootTarget,
  effectiveSwingEnd,
  evaluateSwing,
  swingArc
};
