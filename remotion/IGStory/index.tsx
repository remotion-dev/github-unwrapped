import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import type { z } from "zod";
import type { ogImageSchema } from "../../src/config";
import { Gradient } from "../Gradients/NativeGradient";
import { StoryCard, StoryStats } from "./Overlay";

export const IG_STORY_WIDTH = 1036;
export const IG_STORY_HEIGHT = 1973;

type StoryProps = z.infer<typeof ogImageSchema>;

const PositionedCard: React.FC<React.PropsWithChildren> = ({ children }) => (
  <AbsoluteFill
    style={{
      transform: `matrix3d(
        1.907027, 0.231449, 0, 0.000273,
        -0.004041, 1.552152, 0, -0.000021,
        0, 0, 1, 0,
        127, 192, 0, 1
      )`,
      width: 600,
      height: 900,
      marginLeft: -100,
      transformOrigin: "0 0 0",
    }}
  >
    {children}
  </AbsoluteFill>
);

export const IgStoryContent: React.FC<StoryProps> = (props) => (
  <StoryCard>
    <StoryStats {...props} />
  </StoryCard>
);

const StoryArtwork: React.FC<React.PropsWithChildren> = ({ children }) => {
  return (
    <AbsoluteFill>
      <AbsoluteFill>
        <Gradient gradient="blueRadial" />
      </AbsoluteFill>
      <AbsoluteFill>
        <Img
          style={{
            height: 1500,
            position: "absolute",
            top: 1350,
            marginLeft: -150,
            transform: `rotate(5deg)`,
          }}
          src={staticFile("shining.png")}
        />
      </AbsoluteFill>

      <PositionedCard>
        <StoryCard>{children}</StoryCard>
      </PositionedCard>
      <AbsoluteFill>
        <div
          style={{
            backgroundImage:
              "linear-gradient(270.02deg, #d9d9ff 3.63%, #fff 99.87%)",
            backgroundClip: "text",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            fontFamily: "Mona Sans",
            fontSize: 50,
            textAlign: "center",
            paddingTop: 60,
            fontWeight: "bolder",
          }}
        >
          #GitHubUnwrapped
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const IgStory: React.FC<StoryProps> = (props) => (
  <StoryArtwork>
    <StoryStats {...props} />
  </StoryArtwork>
);

// Regenerate with: npx remotion still remotion/index.ts ig-story-card-background public/ig-story-card-background.png
export const IgStoryCardBackground: React.FC = () => <StoryArtwork />;

export const BrowserIgStory: React.FC<StoryProps> = (props) => (
  <AbsoluteFill>
    <Img
      src={staticFile("ig-story-card-background.png")}
      style={{ width: IG_STORY_WIDTH, height: IG_STORY_HEIGHT }}
    />
    <PositionedCard>
      <StoryCard withBackground={false}>
        <StoryStats {...props} />
      </StoryCard>
    </PositionedCard>
  </AbsoluteFill>
);
