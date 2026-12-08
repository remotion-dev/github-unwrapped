import type { PlayerRef } from "@remotion/player";
import type { ReactNode } from "react";
import React from "react";
import type { CompositionParameters, ProfileStats } from "../src/config";
import { NotFound } from "./NotFound/NotFound";
import { useStory } from "./VideoPage/useStory";
import { useVideo } from "./VideoPage/useVideo";
import { useCompositionParams } from "./VideoPage/user-page";

type ContextType = {
  compositionParams: CompositionParameters;
  playerRef: React.RefObject<PlayerRef>;
  cancelPendingPlayRef: React.RefObject<() => void>;
  story: ReturnType<typeof useStory>;
  setRocket: React.Dispatch<
    React.SetStateAction<CompositionParameters["rocket"] | null>
  >;
} & ReturnType<typeof useVideo>;

const UserVideoContext = React.createContext<ContextType | null>(null);

const UserVideoProvider: React.FC<{
  readonly children: ReactNode;
  readonly user: ProfileStats;
}> = ({ children, user }) => {
  const { compositionParams, setRocket } = useCompositionParams(user);
  const playerRef = React.useRef<PlayerRef>(null);
  const cancelPendingPlayRef = React.useRef<() => void>(null);
  const pausePreview = React.useCallback(() => {
    cancelPendingPlayRef.current?.();
    playerRef.current?.pause();
  }, []);
  const { status, startDownload } = useVideo(compositionParams, pausePreview);

  const { status: storyStatus, startDownload: startStoryDownload } = useStory(
    user,
    pausePreview,
  );

  const contextValue: ContextType = React.useMemo(() => {
    return {
      compositionParams,
      playerRef,
      cancelPendingPlayRef,
      setRocket,
      story: { status: storyStatus, startDownload: startStoryDownload },
      status,
      startDownload,
    };
  }, [
    compositionParams,
    setRocket,
    status,
    startDownload,
    storyStatus,
    startStoryDownload,
  ]);

  return (
    <UserVideoContext.Provider value={contextValue}>
      {children}
    </UserVideoContext.Provider>
  );
};

export const UserVideoContextProvider: React.FC<{
  readonly children: ReactNode;
}> = ({ children }) => {
  const user = window.__USER__;

  if (user === "not-found") {
    return <NotFound code="404" />;
  }

  return <UserVideoProvider user={user}>{children}</UserVideoProvider>;
};

export const useUserVideo = () => {
  const context = React.useContext(UserVideoContext);
  if (context === undefined || context === null) {
    throw new Error("useUserVideo must be used within a UserVideoProvider");
  }

  return context;
};
