import { Audio } from "@remotion/media";
import { transparentize } from "polished";
import React from "react";
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FPS } from "../Issues/make-ufo-positions";
import { useIsMobilePreview } from "../Opening/devices";
import { PANE_TEXT_COLOR } from "../TopLanguages/Pane";

const wheelSpring = ({
  fps,
  frame,
  delay,
}: {
  fps: number;
  frame: number;
  delay: number;
}) => {
  return spring({
    fps,
    frame,
    config: {
      mass: 10,
      damping: 200,
      stiffness: 200,
    },
    durationInFrames: 100,
    delay,
    durationRestThreshold: 0.0001,
  });
};

const WHEEL_INIT_SPEED =
  wheelSpring({ fps: FPS, frame: 10, delay: 0 }) -
  wheelSpring({ fps: FPS, frame: 0, delay: 0 });

export const Wheel: React.FC<{
  readonly value: string;
  readonly values: string[];
  readonly radius: number;
  readonly renderLabel: (value: string) => React.ReactNode;
  readonly delay: number;
  readonly soundDelay: number;
}> = ({ value, values, radius, renderLabel, delay, soundDelay }) => {
  const isMobilePreview = useIsMobilePreview();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const progress =
    wheelSpring({ fps, frame, delay }) +
    interpolate(frame, [delay - 1, delay], [-WHEEL_INIT_SPEED / 10, 0], {
      extrapolateRight: "clamp",
      extrapolateLeft: "extend",
    });
  const rotation = interpolate(progress, [0, 1], [1, 0]) % Math.PI;

  return (
    <AbsoluteFill
      style={{
        perspective: 10000,
      }}
    >
      {isMobilePreview ? null : (
        <Sequence from={soundDelay}>
          <Audio src={staticFile("stop.mp3")} volume={0.3} />
        </Sequence>
      )}
      {values.map((_, i) => {
        const index = i / values.length + rotation;
        const angle = index * Math.PI * 2;
        const facing = Math.cos(angle);
        // HTML-in-canvas can paint the back of a label despite backfaceVisibility.
        if (facing < 0) {
          return null;
        }

        const thisIndex = (i + Number(value)) % values.length;
        const zPosition = facing * radius;
        const y = Math.sin(angle) * radius;

        return (
          <AbsoluteFill
            // eslint-disable-next-line react/no-array-index-key
            key={i}
            style={{
              justifyContent: "center",
              fontSize: 65,
              transform: `translateZ(${zPosition}px) translateY(${y}px) rotateX(${angle}deg)`,
              backfaceVisibility: "hidden",
              perspective: 1000,
              color:
                Number(value) === thisIndex && frame - 5 > delay
                  ? PANE_TEXT_COLOR
                  : transparentize(0.7, PANE_TEXT_COLOR),
              fontFamily: "Mona Sans",
              fontWeight: "bold",
            }}
          >
            <div
              style={{
                transform: `rotateX(-${angle}rad)`,
                backfaceVisibility: "hidden",
                textAlign: "right",
                lineHeight: 1,
                width: 410,
                paddingRight: 50,
              }}
            >
              {renderLabel(values[thisIndex])}
            </div>
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};
