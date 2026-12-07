import { noise2D } from "@remotion/noise";
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import type { Rocket } from "../../src/config";
import { RocketFlame } from "../RocketFlame";
import { remapSpeed } from "../TopLanguages/remap-speed";
import Spaceship from "./RocketFront";

export const takeOffSpeedFucntion = (f: number) =>
  10 ** interpolate(f, [0, 120], [-1, 4]);
const speedFunctionShake = (f: number) =>
  10 ** interpolate(f, [0, 80, 150], [-1, 3, 1]);

export const TakeOff: React.FC<{
  readonly rocket: Rocket;
}> = ({ rocket }) => {
  const frame = useCurrentFrame();
  const acceleratedFrame = remapSpeed(frame, takeOffSpeedFucntion);
  const acceleratedShakeFrame = remapSpeed(frame, speedFunctionShake);

  const translateX = interpolate(acceleratedFrame, [0, 100], [0, -100]);

  const noiseX = noise2D("seedX", acceleratedShakeFrame / 50, 0) * 3;
  const noiseY = noise2D("seedY", frame / 10, 0) * 2;

  return (
    <AbsoluteFill style={{ top: translateX }}>
      <AbsoluteFill />
      <AbsoluteFill
        style={{
          transform: "rotate(-90deg) translateX(-200px) translateY(495px)",
        }}
      >
        <RocketFlame
          style={{
            width: 472,
          }}
          muted
          rocket={rocket}
        />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          transform: `scale(0.8) translateY(${90 + noiseY}px) translateX(${
            noiseX + 20
          }px)`,
        }}
      >
        <Spaceship rocket={rocket} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
