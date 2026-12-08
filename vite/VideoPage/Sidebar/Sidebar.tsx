import type { PlayerRef } from "@remotion/player";
import React from "react";
import type { z } from "zod";
import type { Rocket, compositionSchema } from "../../../src/config";
import { FurtherActions } from "../Actions/FurtherActions";
import { SharingActions } from "../Actions/SharingActions";
import { RocketPicker } from "../RocketSelection/RocketPicker";
import { DownloadButton } from "./DownloadButton";
import styles from "./styles.module.css";

export const Sidebar: React.FC<{
  readonly inputProps: z.infer<typeof compositionSchema>;
  readonly setIsModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  readonly rocket: Rocket;
  readonly setIsPlaying: React.Dispatch<React.SetStateAction<boolean>>;
  readonly playerRef: React.RefObject<PlayerRef>;
}> = ({ inputProps, setIsModalOpen, rocket, setIsPlaying, playerRef }) => {
  return (
    <div className={styles.sidebarWrapper}>
      <div>
        <div className={styles.sidebarTitleContainer}>
          <RocketPicker
            rocket={rocket}
            setIsModalOpen={setIsModalOpen}
            setIsPlaying={setIsPlaying}
            playerRef={playerRef}
          />
          <div style={{ width: 16 }} />
          <h2
            style={{
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {inputProps.login}
          </h2>
        </div>
        <DownloadButton />
      </div>
      {/* Sharing Actions */}
      <SharingActions />

      {/* Further Action */}
      <FurtherActions />
    </div>
  );
};
