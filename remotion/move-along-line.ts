import {
  getLength,
  getPointAtLength,
  getTangentAtLength,
} from "@remotion/paths";

export const moveAlongLine = (path: string, progress: number) => {
  const length = getLength(path);
  const distance = length * Math.min(1, Math.max(0, progress));
  const tan = getTangentAtLength(path, Math.min(length, distance + 0.0001));
  const offset = getPointAtLength(path, distance);

  if (!tan || !offset) {
    throw new Error("Could not sample the animation path.");
  }

  const angleInRadians = Math.atan2(tan.y, tan.x);
  const angleInDegrees = angleInRadians * (180 / Math.PI) + 90;

  return { angleInDegrees, offset, angleInRadians };
};
