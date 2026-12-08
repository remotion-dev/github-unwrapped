import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { Main, calculateDuration } from "../../remotion/Main";
import type { CompositionParameters } from "../../src/config";
import { YEAR_TO_REVIEW } from "../../src/helpers/year";
import { VIDEO_FPS, VIDEO_HEIGHT, VIDEO_WIDTH } from "../../types/constants";

export const downloadFilename = `github-unwrapped-${YEAR_TO_REVIEW}.mp4`;

type DownloadStatus =
  | { type: "idle" }
  | { type: "rendering"; percent: number }
  | { type: "ready"; url: string }
  | { type: "error"; message: string };

export const useVideo = (inputProps: CompositionParameters) => {
  const [status, setStatus] = useState<DownloadStatus>({ type: "idle" });
  const activeRender = useRef<AbortController | null>(null);
  const downloadUrl = useRef<string | null>(null);

  useLayoutEffect(() => {
    setStatus({ type: "idle" });
    return () => {
      activeRender.current?.abort();
      activeRender.current = null;
      if (downloadUrl.current) {
        URL.revokeObjectURL(downloadUrl.current);
        downloadUrl.current = null;
      }
    };
  }, [inputProps]);

  const startDownload = useCallback(async () => {
    if (activeRender.current || downloadUrl.current) return;
    const controller = new AbortController();
    activeRender.current = controller;
    setStatus({ type: "rendering", percent: 0 });

    try {
      const { canRenderMediaOnWeb, renderMediaOnWeb } =
        await import("@remotion/web-renderer");
      controller.signal.throwIfAborted();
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
      controller.signal.throwIfAborted();
      if (!capability.canRender) {
        throw new Error(
          "This browser cannot export an MP4. Try another browser.",
        );
      }

      const result = await renderMediaOnWeb({
        ...format,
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
        signal: controller.signal,
        licenseKey: import.meta.env.VITE_REMOTION_LICENSE_KEY || null,
        isProduction: import.meta.env.PROD,
        onProgress: ({ progress }) => {
          if (controller.signal.aborted) return;
          const percent = Math.floor(progress * 100);
          setStatus((previous) =>
            previous.type === "rendering" && previous.percent !== percent
              ? { type: "rendering", percent }
              : previous,
          );
        },
      });
      const blob = await result.getBlob();
      controller.signal.throwIfAborted();

      const url = URL.createObjectURL(blob);
      downloadUrl.current = url;
      setStatus({ type: "ready", url });
      const link = document.createElement("a");
      link.href = url;
      link.download = downloadFilename;
      document.body.appendChild(link);
      try {
        link.click();
      } finally {
        link.remove();
      }
    } catch (error) {
      if (!controller.signal.aborted && !downloadUrl.current) {
        setStatus({
          type: "error",
          message:
            error instanceof Error ? error.message : "Video export failed.",
        });
      }
    } finally {
      if (activeRender.current === controller) activeRender.current = null;
    }
  }, [inputProps]);

  return { status, startDownload };
};
