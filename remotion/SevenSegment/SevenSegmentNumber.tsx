import { noise2D } from "@remotion/noise";
import React from "react";
import { Img, staticFile, useCurrentFrame } from "remotion";
import { z } from "zod";

// The sprite stacks the original PNGs in 119 × 172 cells, aligned to the left.
// Scale each glyph to the display slot just as the individual images were scaled.
const glyphWidths = [119, 108, 119, 111, 119, 119, 119, 111, 119, 119];
const spriteCellWidth = 119;

export const sevenSegmentSchema = z.object({
  num: z.number().min(0),
  fontSize: z.number().min(0),
  max: z.number().min(0).nullable(),
});

export const SevenSegment: React.FC<z.infer<typeof sevenSegmentSchema>> = ({
  num,
  fontSize,
  max,
}) => {
  const frame = useCurrentFrame();

  const digits = max ? String(max).length : String(num).length;

  const fullNum = String(num).padStart(digits, "0");

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "row",
      }}
    >
      {Array.from({ length: digits }, (_, i) => {
        const opacity = ((noise2D(i + "x", frame / 15, 0) + 1) / 2) * 0.3 + 0.7;

        const digit = Number(fullNum[i]);
        const allBeforeAreZeroes = fullNum
          .slice(0, i + 1)
          .split("")
          .every((x) => {
            return x === "0";
          });

        return (
          <div
            // eslint-disable-next-line react/no-array-index-key
            key={i}
            style={{
              aspectRatio: "119 / 172",
              display: "inline-block",
              height: fontSize,
              textAlign: "right",
              marginLeft: -fontSize / 15,
              marginRight: -fontSize / 15,
              position: "relative",
              overflow: "hidden",
            }}
          >
            <Img
              pauseWhenLoading
              style={{
                height: fontSize,
                position: "absolute",
                opacity: 0.05,
                right: 0,
              }}
              src={staticFile(`sevensegment/background.png`)}
            />
            <Img
              pauseWhenLoading
              src={staticFile("sevensegment/digits.png")}
              style={{
                position: "absolute",
                left: 0,
                top: -digit * fontSize,
                width: `${(spriteCellWidth / glyphWidths[digit]) * 100}%`,
                height: glyphWidths.length * fontSize,
                opacity: allBeforeAreZeroes ? 0 : opacity,
              }}
            />
          </div>
        );
      })}
    </div>
  );
};
