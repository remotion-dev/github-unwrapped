import { useCallback, useLayoutEffect, useRef, useState } from "react";

type DownloadStatus =
  | { type: "idle" }
  | { type: "rendering"; percent: number }
  | { type: "ready"; url: string }
  | { type: "error"; message: string };

type RenderBlob = (
  signal: AbortSignal,
  onProgress: (progress: number) => void,
) => Promise<Blob>;

const saveFile = (url: string, filename: string) => {
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  try {
    link.click();
  } finally {
    link.remove();
  }
};

export const useRenderDownload = (
  render: RenderBlob,
  filename: string,
  onRenderStart: () => void,
) => {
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
  }, [render, filename]);

  const startDownload = useCallback(async () => {
    if (activeRender.current) return;
    if (downloadUrl.current) {
      saveFile(downloadUrl.current, filename);
      return;
    }

    const controller = new AbortController();
    activeRender.current = controller;
    setStatus({ type: "rendering", percent: 0 });

    try {
      onRenderStart();
      const blob = await render(controller.signal, (progress) => {
        if (controller.signal.aborted) return;
        const percent = Math.floor(progress * 100);
        setStatus((previous) =>
          previous.type === "rendering" && previous.percent !== percent
            ? { type: "rendering", percent }
            : previous,
        );
      });
      controller.signal.throwIfAborted();
      const url = URL.createObjectURL(blob);
      downloadUrl.current = url;
      setStatus({ type: "ready", url });
      saveFile(url, filename);
    } catch (error) {
      if (!controller.signal.aborted && !downloadUrl.current) {
        setStatus({
          type: "error",
          message: error instanceof Error ? error.message : "Download failed.",
        });
      }
    } finally {
      if (activeRender.current === controller) activeRender.current = null;
    }
  }, [render, filename, onRenderStart]);

  return { status, startDownload };
};
