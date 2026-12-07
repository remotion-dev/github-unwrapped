import { Video } from "@remotion/media";
import React, { useCallback, useState } from "react";
import { Html5Video, staticFile, useRemotionEnvironment } from "remotion";
import type { Rocket } from "../src/config";
import { isWebkit } from "./Opening/devices";

export const getFlame = (
  rocket: Rocket,
  playback: "remotion" | "native" = "remotion",
) => {
  const color = rocket === "yellow" ? "orange" : rocket;
  if (color !== "blue" && color !== "orange") {
    throw new Error("Unknown rocket");
  }

  // WebKit preserves HEVC alpha in a native video tag. Remotion's WebCodecs
  // path decodes the separate alpha plane in the VP9 WebM instead.
  const nativeWebKit = playback === "native" && isWebkit();
  return staticFile(
    nativeWebKit
      ? `exhaust-${color}-hevc-safari.mp4`
      : `exhaust-${color}-vp9-chrome.webm`,
  );
};

type RocketFlameProps = { readonly rocket: Rocket } & Pick<
  React.ComponentProps<typeof Video>,
  "style" | "muted" | "trimBefore" | "objectFit"
>;

const RocketFlameVideo: React.FC<RocketFlameProps> = ({
  rocket,
  style,
  muted,
  trimBefore,
  objectFit,
}) => {
  const { isRendering } = useRemotionEnvironment();
  const nativeWebKitPreview = !isRendering && isWebkit();
  const hasVideoDecoder = typeof VideoDecoder !== "undefined";
  const [useNativeFallback, setUseNativeFallback] = useState(false);
  const onError = useCallback(() => {
    setUseNativeFallback(true);
    return "fallback" as const;
  }, []);

  if (useNativeFallback) {
    return (
      <Html5Video
        src={getFlame(rocket, "native")}
        style={objectFit === undefined ? style : { ...style, objectFit }}
        muted={muted}
        trimBefore={trimBefore}
      />
    );
  }

  return (
    <Video
      src={getFlame(
        rocket,
        nativeWebKitPreview && !hasVideoDecoder ? "native" : "remotion",
      )}
      onError={nativeWebKitPreview && hasVideoDecoder ? onError : undefined}
      style={style}
      muted={muted}
      trimBefore={trimBefore}
      objectFit={objectFit}
    />
  );
};

export const RocketFlame: React.FC<RocketFlameProps> = (props) => (
  <RocketFlameVideo key={props.rocket} {...props} />
);
