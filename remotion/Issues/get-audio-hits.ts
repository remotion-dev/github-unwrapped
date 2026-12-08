import { staticFile } from "remotion";
import type { ShotWithShootDelay } from "./get-shots-to-fire";
import { sampleUniqueIndices } from "./sample-indices";

const MAX_SHOTS = 5;

type AudioSample = {
  type: "shot" | "explosion";
  delay: number;
  source: string;
};

const SHOT_SOUNDS = [staticFile("shot.mp3")];

export const getAudioHits = (shots: ShotWithShootDelay[]): AudioSample[] => {
  const shotSamples = sampleUniqueIndices(
    shots.length,
    Math.min(shots.length, MAX_SHOTS),
  );

  return [
    ...shotSamples.map((index): AudioSample => {
      return {
        type: "shot" as const,
        delay: shots[index].shootDelay - 5,
        source: SHOT_SOUNDS[index % SHOT_SOUNDS.length],
      };
    }),
  ];
};
