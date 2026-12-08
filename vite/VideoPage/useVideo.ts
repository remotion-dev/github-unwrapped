import { useCallback } from "react";
import { Main, calculateDuration } from "../../remotion/Main";
import type { CompositionParameters } from "../../src/config";
import { YEAR_TO_REVIEW } from "../../src/helpers/year";
import { VIDEO_FPS, VIDEO_HEIGHT, VIDEO_WIDTH } from "../../types/constants";
import { useRenderDownload } from "./useRenderDownload";

export const downloadFilename = `github-unwrapped-${YEAR_TO_REVIEW}.mp4`;

export const useVideo = (
  inputProps: CompositionParameters,
  onRenderStart: () => void,
) => {
  const render = useCallback(
    async (signal: AbortSignal, onProgress: (progress: number) => void) => {
      const { canRenderMediaOnWeb, renderMediaOnWeb } =
        await import("@remotion/web-renderer");
      signal.throwIfAborted();
      const format = {
        container: "mp4",
        videoCodec: "h264",
        audioCodec: "aac",
      } as const;
      const capability = await canRenderMediaOnWeb({
        ...format,
        width: VIDEO_WIDTH,
        height: VIDEO_HEIGHT,
      });
      signal.throwIfAborted();
      if (!capability.canRender) {
        throw new Error(
          "This browser cannot export an MP4. Try another browser.",
        );
      }

      const result = await renderMediaOnWeb({
        ...format,
        allowHtmlInCanvas: true,
        composition: {
          id: "Main",
          component: Main,
          defaultProps: inputProps,
          durationInFrames: calculateDuration(inputProps),
          fps: VIDEO_FPS,
          width: VIDEO_WIDTH,
          height: VIDEO_HEIGHT,
        },
        inputProps,
        signal,
        licenseKey: import.meta.env.VITE_REMOTION_LICENSE_KEY || null,
        isProduction: import.meta.env.PROD,
        onProgress: ({ progress }) => onProgress(progress),
      });
      return result.getBlob();
    },
    [inputProps],
  );
  return useRenderDownload(render, downloadFilename, onRenderStart);
};
