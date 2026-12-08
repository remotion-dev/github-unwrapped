import { useCallback } from "react";
import { ensureMonaSans } from "../../remotion/font";
import { computeSocialImageProps, type ProfileStats } from "../../src/config";
import { useRenderDownload } from "./useRenderDownload";

export const useStory = (user: ProfileStats, onRenderStart: () => void) => {
  const render = useCallback(
    async (signal: AbortSignal) => {
      const [
        { renderStillOnWeb },
        { BrowserIgStory, IG_STORY_WIDTH, IG_STORY_HEIGHT },
      ] = await Promise.all([
        import("@remotion/web-renderer"),
        import("../../remotion/IGStory"),
        ensureMonaSans(),
      ]);
      signal.throwIfAborted();
      const inputProps = computeSocialImageProps(user);
      const result = await renderStillOnWeb({
        allowHtmlInCanvas: true,
        composition: {
          id: "ig-story",
          component: BrowserIgStory,
          defaultProps: inputProps,
          width: IG_STORY_WIDTH,
          height: IG_STORY_HEIGHT,
          fps: 30,
          durationInFrames: 1,
        },
        inputProps,
        frame: 0,
        signal,
      });
      const jpeg = await result.blob({ format: "jpeg", quality: 1 });
      if (jpeg.type !== "image/jpeg") {
        throw new Error("This browser could not encode the Story as a JPEG.");
      }

      return jpeg;
    },
    [user],
  );

  return useRenderDownload(render, `${user.username}.jpeg`, onRenderStart);
};
