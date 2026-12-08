import { useNavigate } from "@tanstack/react-router";
import React, { useCallback } from "react";
import { ShareIcon } from "../../icons/ShareIcon";
import { Button } from "../Button/Button";
import { shareRoute, videoRoute } from "../routing";
import { FurtherActions } from "./Actions/FurtherActions";
import { DownloadButton } from "./Sidebar/DownloadButton";
import { StoryDownloadButton } from "./Actions/StoryDownloadButton";
import styles from "./styles.module.css";

export const MobileActionsContainer: React.FC = () => {
  const navigate = useNavigate({ from: videoRoute.id });
  const { username } = videoRoute.useParams();

  const goToFallbackSharePage = useCallback(() => {
    navigate({
      to: shareRoute.id,
      params: { username },
      search: {
        platform: undefined,
      },
    });
  }, [navigate, username]);

  return (
    <div className={styles.mobileActionsContainer}>
      <FurtherActions />

      <div style={{ display: "flex", gap: 16 }}>
        <DownloadButton style={{ flex: 3 }} />
        <Button
          hoverEffect
          style={{ flex: 1, gap: 8 }}
          onClick={goToFallbackSharePage}
        >
          <ShareIcon width={20} color="white" />
        </Button>
      </div>
      <StoryDownloadButton />
    </div>
  );
};
