import React, { useCallback, useImperativeHandle, useRef } from "react";
import { spring } from "remotion";
import { isWebkit } from "../../../remotion/Opening/devices";
import { useUserVideo } from "../../context";
import { PlayButtonSVG } from "./PlayButtonSVG";
import styles from "./playbutton.module.css";

const HIDE_ANIMATION = 500;

export const PlayButton: React.FC<{
  readonly onPlay: (e: React.MouseEvent<HTMLButtonElement>) => void;
}> = ({ onPlay }) => {
  const { cancelPendingPlayRef } = useUserVideo();
  const ref = useRef<HTMLSpanElement>(null);
  const animationFrame = useRef<number | null>(null);
  useImperativeHandle(
    cancelPendingPlayRef,
    () => () => {
      if (animationFrame.current === null) return;
      cancelAnimationFrame(animationFrame.current);
      animationFrame.current = null;
      ref.current?.style.removeProperty("scale");
      document.body.classList.remove("videoplaying");
    },
    [],
  );

  const onClickPlayButton: React.MouseEventHandler<HTMLButtonElement> =
    useCallback(
      (e) => {
        if (animationFrame.current !== null) return;
        const start = Date.now();
        document.body.classList.add("videoplaying");

        if (isWebkit()) {
          onPlay(e);
          return;
        }

        const loop = () => {
          const { current } = ref;
          if (!current) {
            return;
          }

          const timePassed = Date.now() - start;

          const spr = spring({
            fps: 1000,
            frame: timePassed,
            reverse: true,
          });

          current.style.scale = String(spr);

          if (timePassed >= HIDE_ANIMATION) {
            animationFrame.current = null;
            onPlay(e);

            return;
          }

          animationFrame.current = requestAnimationFrame(loop);
        };

        animationFrame.current = requestAnimationFrame(loop);
      },
      [onPlay],
    );

  return (
    <button
      type="button"
      aria-label="Play video"
      className={styles.overlay}
      onClick={onClickPlayButton}
    >
      <span className={styles.playbutton}>
        <span ref={ref} style={{ display: "block", borderRadius: 119 }}>
          <PlayButtonSVG />
        </span>
      </span>
    </button>
  );
};
