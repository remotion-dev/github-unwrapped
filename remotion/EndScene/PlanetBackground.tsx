import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame } from "remotion";
import { GOLD_PLANET_BG } from ".";
import type { Planet } from "../../src/config";
import { Gradient } from "../Gradients/NativeGradient";
import { Noise } from "../Noise";
import { planetToGradient } from "../planets";
import { GoldPlanetShine } from "./GoldPlanetShine";
import { Threads } from "./Threads";

export const PlanetBackground: React.FC<{
  readonly planet: Planet;
}> = ({ planet }) => {
  const frame = useCurrentFrame();

  const opacity = interpolate(frame, [0, 30], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <>
      <AbsoluteFill style={{ opacity }}>
        <Noise translateX={0} translateY={0} />
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity }}>
        {planet !== "Gold" && <Gradient gradient={planetToGradient(planet)} />}
        {planet === "Gold" && (
          <>
            <Img pauseWhenLoading src={GOLD_PLANET_BG} />
            <Threads />
            <GoldPlanetShine />
          </>
        )}
      </AbsoluteFill>
    </>
  );
};
